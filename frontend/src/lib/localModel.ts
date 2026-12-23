/** Small model that runs in the browser. Used only after an explicit click, it is a download of about 1 GB. */
import type { ChatMessage } from './chat';

const MODEL = 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC';
type Engine = Awaited<ReturnType<typeof import('@mlc-ai/web-llm')['CreateMLCEngine']>>;
let engine: Promise<Engine> | null = null;

export async function localModelPossible() {
  const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
  return Boolean(gpu && (await gpu.requestAdapter().catch(() => null)));
}

export function loadLocalModel(onProgress: (percent: number) => void) {
  engine ??= import('@mlc-ai/web-llm')
    .then((m) => m.CreateMLCEngine(MODEL, { initProgressCallback: (p) => onProgress(Math.round(p.progress * 100)) }))
    .catch((err) => {
      engine = null;
      throw err;
    });
  return engine;
}

export async function askLocal(question: string, history: ChatMessage[], facts: string, locale: string, onText: (text: string) => void) {
  const model = await loadLocalModel(() => {});
  const stream = await model.chat.completions.create({
    stream: true,
    max_tokens: 250,
    temperature: 0.3,
    messages: [
      { role: 'system', content: `You answer visitors of Alexander Chen's portfolio in ${locale === 'de' ? 'German' : 'English'}, in at most four sentences. Use only these facts and say so if they do not cover the question:\n${facts || '(nothing found)'}` },
      ...history.slice(-4),
      { role: 'user', content: question },
    ],
  });
  for await (const chunk of stream) onText(chunk.choices[0]?.delta?.content ?? '');
}
