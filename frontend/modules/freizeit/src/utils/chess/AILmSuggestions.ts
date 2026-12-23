import { sanitizeQuestions } from '@/utils/chess/bingoPdf';
import {
  checkBrowserWebLLMSupport,
  getActiveGenerator,
  preloadLocalModelInBackground,
  QwenDownloadState,
  subscribeQwenDownloadProgress,
} from '@/utils/chess/localLlmClient';
import siteStructureDescription from '@/utils/chess/siteStructureForPrompts';

type Runtime = 'webgpu' | 'wasm';
type SourceModel =
  | 'AI2-360m-instruct'
  | 'qwen2.5-4b-instruct'
  | 'qwen3-4b-instruct'
  | 'qwen2.5-1.5b-instruct'
  | 'qwen2.5-0.5b-instruct';

type SuggestionResult = {
  suggestions: string[];
  source: SourceModel | 'fallback';
  runtime: Runtime | 'fallback';
};

export type LocalChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

type ChatResult = {
  reply: string;
  source: SourceModel | 'fallback';
  runtime: Runtime | 'fallback' | 'none';
  reason?: string;
};

type GeneratorFn = (prompt: unknown, options: Record<string, unknown>) => Promise<unknown>;

function fallbackSuggestions(existing: string[], locale: 'de' | 'en', count: number): string[] {
  const templates =
    locale === 'de'
      ? [
          'dir erklaert, warum ihm/ihr Schach Spass macht',
          'mit dir 10 Sekunden auf einem Bein stehen kann',
          'dir einen Tipp fuer die naechste Runde gibt',
          'beim Aufraeumen sofort mit anpackt',
          'mit dir eine kurze Aufwaermuebung macht',
          'den Namen von mindestens 3 Betreuern kennt',
          'dir einen motivierenden Satz sagt',
          'bei einem Teamspiel fair bleibt',
          'eine neue Person in der Gruppe begruesst',
          'dir den Lieblingszug des Tages zeigt',
          'eine Hose trägt',
          'eine Uniform trägt',
          'ein Buch liest',
          'eine Brille trägt',
          'einen Ausdruck im Gesicht hat',
          'einen Strumpf trägt'
        ]
      : [
          'explains why they enjoy chess',
          'can stand on one leg with you for 10 seconds',
          'gives you one tip for the next round',
          'helps immediately during cleanup',
          'does a short warm-up with you',
          'knows the names of at least 3 camp coaches',
          'says one motivating sentence to you',
          'stays fair in a team game',
          'welcomes a new person in the group',
          'shows you their move of the day'
        ];

  const existingSet = new Set(existing.map((q) => q.toLowerCase()));
  return sanitizeQuestions(templates)
    .filter((q) => !existingSet.has(q.toLowerCase()))
    .slice(0, count);
}

function normalizeSuggestionText(item: string, locale: 'de' | 'en'): string {
  const cleaned = item.trim().replace(/^['"`]+|['"`]+$/g, '');
  if (locale === 'de') {
    return cleaned
      .replace(/^finde\s+jemanden\s*,?\s*der\s+/i, '')
      .replace(/^jemand\s+der\s+/i, '')
      .trim();
  }

  return cleaned
    .replace(/^find\s+someone\s*,?\s*who\s+/i, '')
    .replace(/^someone\s+who\s+/i, '')
    .trim();
}

function parseGenerated(text: string, existing: string[], count: number, locale: 'de' | 'en'): string[] {
  const existingSet = new Set(existing.map((q) => q.toLowerCase()));

  const jsonArrayMatch = text.match(/\[[\s\S]*\]/);
  if (jsonArrayMatch) {
    try {
      const parsed = JSON.parse(jsonArrayMatch[0]);
      if (Array.isArray(parsed)) {
        return sanitizeQuestions(parsed.map((item) => normalizeSuggestionText(String(item), locale)))
          .filter((item) => !existingSet.has(item.toLowerCase()))
          .slice(0, count);
      }
    } catch {
      // Fallback to plain line parsing.
    }
  }

  let body = String(text ?? '').trim();
  if (body.startsWith('[') && body.endsWith(']')) {
    body = body.slice(1, -1);
  }

  const rawItems = body.includes('\n') ? body.split('\n') : body.split(',');

  return sanitizeQuestions(
    rawItems
      .map((line) =>
        String(line)
          .replace(/^[-*\d.\s]+/, '')
          .replace(/^[["'\]]+|[["'\]]+$/g, '')
          .trim()
      )
      .map((line) => normalizeSuggestionText(line, locale))
      .filter(Boolean)
  )
    .filter((item) => !existingSet.has(item.toLowerCase()))
    .slice(0, count);
}

function buildPrompt(existing: string[], locale: 'de' | 'en', count: number): string {
  const isGerman = true; // always instruct in German
  const languageHint = 'German';
  const prefix = 'Find someone, who ...';
  return [
    "Act as an expert icebreaker activity designer. Your task is to generate ${count} unique Bingo prompts for a networking/get-knowing-each-other game.",
    "Context: Each prompt is a completion of the sentence prefix: '${prefix} ...'.",
    "Instructions:",
    "1. Topic: Prompts should focus on shared activities, highlighting unique personal traits, or discovering common ground.",
    "2. Language: The output MUST be in German.",
    "3. Format: DO NOT include the prefix '${prefix}' in your output. Provide only the completion.",
    "4. Uniqueness: Avoid duplicates. Ensure the new prompts are similar in style but distinct from the existing ones.",
    "Constraints & Output:",
    "- Output MUST be a valid JSON array of strings.",
    "- Start with '[' and end with ']'.",
    "- Never output reasoning, hidden chain-of-thought, or  Weed-Tags.",
    "- No conversational filler or markdown code blocks (unless requested).",
    `Similiar existing prompts for reference: ${existing.map((item) => `- ${item}`).join('\n')}`
  ].join('\n');
}

function buildChatMessages(messages: LocalChatMessage[]): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> {
  const system = {
    role: 'system' as const,
    content:
      'Du bist ein freundlicher Assistent fuer dieses Portfolio. Antworte knapp, hilfreich und klar auf Deutsch. Gib niemals Denkprozess, Ketten-von-Gedanken, reasoning oder  Weed-Tags aus. `WebsiteStructure: ${siteStructureDescription}`'
  };

  const history = messages
    .slice(-8)
    .map((msg) => ({ role: msg.role, content: msg.content }))
    .filter((msg) => msg.content.trim().length > 0);

  return [system, ...history];
}

function parseChatReply(text: string): string {
  return text
    .split('\nUser:')[0]
    .split('\nAssistant:')[0]
    .replace(/^\s*Assistant:\s*/i, '')
    .trim();
}

function extractChatGeneratedText(output: unknown): string {
  if (!Array.isArray(output) || output.length === 0) return '';

  const first = output[0] as {
    generated_text?: string | Array<{ role?: string; content?: string }>;
  };

  if (typeof first?.generated_text === 'string') {
    return first.generated_text;
  }

  if (Array.isArray(first?.generated_text) && first.generated_text.length > 0) {
    const last = first.generated_text[first.generated_text.length - 1] as { content?: string };
    return String(last?.content ?? '');
  }

  return '';
}

export async function generateLocalSuggestions(params: {
  existingQuestions: string[];
  count: number;
  locale: string;
}): Promise<SuggestionResult> {
  const locale = params.locale === 'de' ? 'de' : 'en';
  const count = Math.min(Math.max(params.count || 10, 1), 24);
  const existing = sanitizeQuestions(params.existingQuestions).slice(0, 200);

  try {
    const active = await getActiveGenerator();
    const output = await active.generator(buildPrompt(existing, locale, count), {
      max_new_tokens: 220,
      do_sample: true,
      temperature: 0.8,
      return_full_text: false
    });

    const generatedText = Array.isArray(output)
      ? String((output[0] as { generated_text?: string })?.generated_text ?? '')
      : String((output as { generated_text?: string })?.generated_text ?? '');

    const parsed = parseGenerated(generatedText, existing, count, locale);
    if (parsed.length > 0) {
      return {
        suggestions: parsed,
        source: active.source,
        runtime: active.runtime
      };
    }
  } catch {
    console.warn('[llm] suggestions failed');
  }

  return {
    suggestions: fallbackSuggestions(existing, locale, count),
    source: 'fallback',
    runtime: 'fallback'
  };
}

export async function generateLocalChatReply(params: {
  messages: LocalChatMessage[];
  locale: string;
}): Promise<ChatResult> {
  const messages = params.messages
    .map((msg) => ({ role: msg.role, content: msg.content.trim() }))
    .filter((msg) => msg.content.length > 0);

  const support = await checkBrowserWebLLMSupport();
  if (!support.supported) {
    return {
      reply: 'Dein Browser unterstuetzt den lokalen KI-Chat leider nicht.',
      source: 'fallback',
      runtime: 'none',
      reason: support.reason
    };
  }

  try {
    const active = await getActiveGenerator();
    const output = await active.generator(buildChatMessages(messages), {
      max_new_tokens: 180,
      do_sample: false,
      temperature: 0.2,
      return_full_text: false
    });

    const generatedText = extractChatGeneratedText(output);

    const reply = parseChatReply(generatedText);
    if (!reply) {
      return {
        reply: 'Das Modell hat keine Antwort geliefert. Bitte versuch es erneut.',
        source: 'fallback',
        runtime: 'fallback'
      };
    }

    return {
      reply,
      source: active.source,
      runtime: active.runtime
    };
  } catch {
    console.warn('[llm] chat failed');
    return {
      reply: 'Das lokale Modell konnte nicht geladen werden.',
      source: 'fallback',
      runtime: 'fallback'
    };
  }
}

export { checkBrowserWebLLMSupport, preloadLocalModelInBackground, subscribeQwenDownloadProgress };
export type { QwenDownloadState };
