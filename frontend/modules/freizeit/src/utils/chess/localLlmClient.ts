export type Runtime = 'webgpu';
export type SourceModel =
	| 'qwen2.5-4b-instruct'
	| 'qwen3-4b-instruct'
	| 'qwen2.5-1.5b-instruct'
	| 'qwen2.5-0.5b-instruct'
	| 'fallback';

export type ModelCatalogItem = {
	company: string;
	modelId: string;
	sizeLabel: string;
	fileSizeLabel: string;
	vramRequiredMB?: number;
	isDownloaded: boolean;
};

export type SupportStatus = {
	supported: boolean;
	runtime: Runtime | 'none';
	reason?: string;
};

export type QwenDownloadStatus = 'idle' | 'downloading' | 'ready' | 'error';

export type QwenDownloadState = {
	status: QwenDownloadStatus;
	percent: number;
	message: string;
};

type GeneratorFn = (prompt: unknown, options: Record<string, unknown>) => Promise<unknown>;
type WebLLMModule = typeof import('@mlc-ai/web-llm');
type EngineWithModel = {
	engine: import('@mlc-ai/web-llm').MLCEngine;
	modelId: string;
	source: SourceModel;
};

let enginePromise: Promise<EngineWithModel> | null = null;
let preloadStarted = false;
let qwenDownloadState: QwenDownloadState = {
	status: 'idle',
	percent: 0,
	message: 'WebLLM wartet...'
};
const qwenListeners = new Set<(state: QwenDownloadState) => void>();

// Per-Model Progress Tracking
type ModelProgressState = {
	status: 'idle' | 'downloading' | 'deleting' | 'ready' | 'error';
	percent: number;
	message: string;
};

const modelProgressStates = new Map<string, ModelProgressState>();
const modelProgressListeners = new Map<string, Set<(state: ModelProgressState) => void>>();

function emitQwenState(state: QwenDownloadState): void {
	qwenDownloadState = state;
	qwenListeners.forEach((listener) => listener(state));
}

function emitModelProgress(modelId: string, state: ModelProgressState): void {
	modelProgressStates.set(modelId, state);
	const listeners = modelProgressListeners.get(modelId);
	if (listeners) {
		listeners.forEach((listener) => listener(state));
	}
}

function parseProgressPercent(progressEvent: unknown, fallback: number): number {
	const event = progressEvent as { progress?: number; loaded?: number; total?: number };

	if (typeof event.progress === 'number') {
		const scaled = event.progress <= 1 ? event.progress * 100 : event.progress;
		return Math.max(0, Math.min(100, Math.round(scaled)));
	}

	if (typeof event.loaded === 'number' && typeof event.total === 'number' && event.total > 0) {
		return Math.max(0, Math.min(100, Math.round((event.loaded / event.total) * 100)));
	}

	return fallback;
}

function hasWebGpuSupport(): boolean {
	return typeof navigator !== 'undefined' && 'gpu' in navigator;
}

export async function checkBrowserWebLLMSupport(): Promise<SupportStatus> {
	if (typeof window === 'undefined') {
		return { supported: false, runtime: 'none', reason: 'No browser context available.' };
	}

	if (!window.isSecureContext) {
		return {
			supported: false,
			runtime: 'none',
			reason: 'Secure context required (HTTPS or localhost).'
		};
	}

	if (!hasWebGpuSupport()) {
		return {
			supported: false,
			runtime: 'none',
			reason: 'WebGPU is required for WebLLM.'
		};
	}

	try {
		const gpu = (navigator as Navigator & { gpu?: { requestAdapter?: () => Promise<unknown> } }).gpu;
		const adapter = gpu?.requestAdapter ? await gpu.requestAdapter() : null;
		if (!adapter) {
			return {
				supported: false,
				runtime: 'none',
				reason: 'No WebGPU adapter available.'
			};
		}
	} catch {
		return {
			supported: false,
			runtime: 'none',
			reason: 'WebGPU adapter check failed.'
		};
	}

	return { supported: true, runtime: 'webgpu' };
}

export function subscribeQwenDownloadProgress(
	listener: (state: QwenDownloadState) => void,
): () => void {
	qwenListeners.add(listener);
	listener(qwenDownloadState);
	return () => qwenListeners.delete(listener);
}

export function subscribeModelProgress(
	modelId: string,
	listener: (state: ModelProgressState) => void
): () => void {
	if (!modelProgressListeners.has(modelId)) {
		modelProgressListeners.set(modelId, new Set());
	}
	const listeners = modelProgressListeners.get(modelId)!;
	listeners.add(listener);
	
	const current = modelProgressStates.get(modelId) ?? {
		status: 'idle',
		percent: 0,
		message: ''
	};
	listener(current);
	
	return () => listeners.delete(listener);
}

function normalizeModelId(modelId: string): string {
	return modelId.toLowerCase().replace(/\s+/g, '');
}

function pickWebLLMModelCandidates(module: WebLLMModule): string[] {
	const modelList = (module.prebuiltAppConfig?.model_list ?? []) as Array<{ model_id?: string }>;
	const ids = modelList.map((item) => String(item.model_id ?? '')).filter(Boolean);
	// Prefer qwen2.5 1.5b models as default
	const qwen25_15 = ids.filter((id) => {
		const key = normalizeModelId(id);
		return key.includes('qwen2') && key.includes('1.5');
	});

	if (qwen25_15.length === 0) {
		// fallback to any qwen3-4b if no qwen2.5-1.5 found
		throw new Error("Qwen 2.5 1.5b not found in prebuilt model list.");
	}

	return Array.from(new Set(qwen25_15));
}

function inferSourceFromModelId(modelId: string): SourceModel {
	const key = normalizeModelId(modelId);
	if ((key.includes('qwen2.5') || key.includes('qwen2p5') || key.includes('qwen2')) && key.includes('4b')) {
		return 'qwen2.5-4b-instruct';
	}
	if (key.includes('qwen3') && key.includes('4b')) return 'qwen3-4b-instruct';
	if (key.includes('qwen2') && key.includes('1.5b')) return 'qwen2.5-1.5b-instruct';
	if (key.includes('qwen2') && key.includes('0.5b')) return 'qwen2.5-0.5b-instruct';
	return 'fallback';
}

function inferCompany(modelRecord: { model?: string; model_id?: string }): string {
	const model = String(modelRecord.model ?? '').toLowerCase().trim();
	const key = normalizeModelId(String(modelRecord.model_id ?? ''));

	if (key.includes('qwen')) return 'Qwen';
	if (key.includes('gemma')) return 'Gemma';
	if (key.includes('deepseek')) return 'DeepSeek';
	if (key.includes('llama')) return 'Llama';
	if (key.includes('mistral')) return 'Mistral';
	if (key.includes('phi')) return 'Phi';

	if (model.includes('huggingface.co/')) {
		const path = model.split('huggingface.co/')[1] ?? '';
		const owner = path.split('/')[0];
		if (owner) return owner.charAt(0).toUpperCase() + owner.slice(1);
	}

	const token = String(modelRecord.model_id ?? '').split(/[-_]/)[0];
	return token || 'Other';
}

function inferModelSizeLabel(modelId: string, vramRequiredMB?: number): string {
	const match = modelId.match(/(\d+(?:\.\d+)?)\s*b/i);
	if (match?.[1]) {
		return `${match[1]}B`;
	}

	if (typeof vramRequiredMB === 'number' && Number.isFinite(vramRequiredMB) && vramRequiredMB > 0) {
		return `${Math.round(vramRequiredMB)}MB`;
	}

	return 'N/A';
}

function inferFileSizeLabel(modelId: string, vramRequiredMB?: number): string {
	let sizeMB: number | null = null;

	if (typeof vramRequiredMB === 'number' && Number.isFinite(vramRequiredMB) && vramRequiredMB > 0) {
		// Most records have VRAM requirements; use it as a practical approximation for downloadable artifact size.
		sizeMB = Math.max(64, vramRequiredMB);
	} else {
		const paramMatch = modelId.match(/(\d+(?:\.\d+)?)\s*b/i);
		const paramsB = paramMatch?.[1] ? Number(paramMatch[1]) : NaN;
		if (Number.isFinite(paramsB) && paramsB > 0) {
			const key = normalizeModelId(modelId);
			let bits = 8;
			if (key.includes('q4') || key.includes('4bit')) bits = 4;
			if (key.includes('q8') || key.includes('8bit')) bits = 8;
			if (key.includes('f16') || key.includes('fp16') || key.includes('int16')) bits = 16;
			sizeMB = Math.round(paramsB * 1000 * (bits / 8) * 1.12);
		}
	}

	if (!sizeMB) return 'N/A';
	if (sizeMB >= 1024) return `${(sizeMB / 1024).toFixed(2)} GB`;
	return `${Math.round(sizeMB)} MB`;
}

function toChatMessages(prompt: unknown): Array<{ role: 'user' | 'assistant' | 'system'; content: string }> {
	if (Array.isArray(prompt)) {
		const parsed = prompt
			.map((item) => {
				const role = String((item as { role?: string })?.role ?? 'user');
				const content = String((item as { content?: string })?.content ?? '').trim();
				if (!content) return null;
				if (role !== 'user' && role !== 'assistant' && role !== 'system') {
					return { role: 'user' as const, content };
				}
				return { role, content } as { role: 'user' | 'assistant' | 'system'; content: string };
			})
			.filter(Boolean) as Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;

		if (parsed.length > 0) return parsed;
	}

	return [{ role: 'user', content: String(prompt ?? '') }];
}

function extractContentFromCompletion(result: unknown): string {
	const response = result as {
		choices?: Array<{ message?: { content?: string } }>;
	};
	const raw = String(response?.choices?.[0]?.message?.content ?? '').trim();
	return stripReasoningOutput(raw);
}

function stripReasoningOutput(text: string): string {
	let cleaned = String(text ?? '');

	// Remove explicit reasoning blocks from Qwen-style outputs.
	cleaned = cleaned.replace(/grounded[\s\S]*?<\/think>/gi, '');
	cleaned = cleaned.replace(/grounded[\s\S]*$/gi, '');
	cleaned = cleaned.replace(/<\/think>/gi, '');

	// Remove common "thinking" code fences.
	cleaned = cleaned.replace(/```\s*think[\s\S]*?```/gi, '');
	cleaned = cleaned.replace(/```\s*thinking[\s\S]*?```/gi, '');

	return cleaned.trim();
}

async function ensureEngine(): Promise<EngineWithModel> {
	if (enginePromise) return enginePromise;

	enginePromise = (async () => {
		const support = await checkBrowserWebLLMSupport();
		if (!support.supported) throw new Error(support.reason || 'WebLLM unsupported.');

		const webllm = await import('@mlc-ai/web-llm');
		const candidates = pickWebLLMModelCandidates(webllm);

		let lastError: unknown;
		for (const modelId of candidates) {
			const source = inferSourceFromModelId(modelId);
			emitQwenState({ status: 'downloading', percent: 0, message: `Versuche Modell: ${modelId}` });
			// status emitted via emitQwenState; avoid noisy console logs

			try {
				const engine = await webllm.CreateMLCEngine(modelId, {
					initProgressCallback: (progress: unknown) => {
						const percent = parseProgressPercent(progress, qwenDownloadState.percent);
						const text = String((progress as { text?: string })?.text ?? 'WebLLM wird geladen');
						emitQwenState({
							status: percent >= 100 ? 'ready' : 'downloading',
							percent,
							message: `${text} (${percent}%)`
						});
					}
				});

				emitQwenState({ status: 'ready', percent: 100, message: `WebLLM bereit: ${modelId}` });
				return { engine, modelId, source };
			} catch (error) {
				lastError = error;
				// model failed; continue to next candidate
			}
		}

		throw lastError ?? new Error('No WebLLM model could be loaded.');
	})().catch((error) => {
		enginePromise = null;
		emitQwenState({ status: 'error', percent: 0, message: 'WebLLM Laden fehlgeschlagen' });
		throw error;
	});

	return enginePromise;
}

export async function getActiveGenerator(): Promise<{ generator: GeneratorFn; source: SourceModel; runtime: Runtime }> {
	const active = await ensureEngine();

	const generator: GeneratorFn = async (prompt, options) => {
		const messages = toChatMessages(prompt);
		const completion = await active.engine.chat.completions.create({
			messages,
			temperature: Number(options.temperature ?? 0.2),
			max_tokens: Number(options.max_new_tokens ?? 180),
			stream: false,
			top_p: Number(options.top_p ?? 0.9),
			repetition_penalty: 1.02,
			// Best-effort: newer reasoning-capable models may honor these keys.
			extra_body: {
				enable_thinking: false,
				reasoning: false,
				chat_template_kwargs: {
					enable_thinking: false
				}
			}
		} as any);

		const text = extractContentFromCompletion(completion);
		if (Array.isArray(prompt)) {
			return [{
				generated_text: [...messages, { role: 'assistant', content: text }]
			}];
		}
		return [{ generated_text: text }];
	};

	return {
		generator,
		source: active.source,
		runtime: 'webgpu'
	};
}

export function preloadLocalModelInBackground(): void {
	if (preloadStarted || typeof window === 'undefined') return;
	preloadStarted = true;

	const win = window as Window & { requestIdleCallback?: (callback: () => void) => number };
	const start = () => {
		void ensureEngine().catch(() => {
			// preload failed silently
		});
	};

	if (typeof win.requestIdleCallback === 'function') {
		win.requestIdleCallback(start);
		return;
	}

	window.setTimeout(start, 300);
}

export async function getModelCatalog(): Promise<ModelCatalogItem[]> {
	try {
		const webllm = await import('@mlc-ai/web-llm');
		const items = (webllm.prebuiltAppConfig?.model_list ?? []) as Array<any>;

		const catalog = await Promise.all(
			items
				.filter((m) => Boolean(m?.model_id))
				.map(async (m): Promise<ModelCatalogItem> => {
					const modelId = String(m.model_id);
					let isDownloaded = false;
					try {
						isDownloaded = await webllm.hasModelInCache(modelId, webllm.prebuiltAppConfig);
					} catch {
						isDownloaded = false;
					}

					return {
						company: inferCompany(m),
						modelId,
						sizeLabel: inferModelSizeLabel(modelId, Number(m?.vram_required_MB)),
						fileSizeLabel: inferFileSizeLabel(modelId, Number(m?.vram_required_MB)),
						vramRequiredMB: Number.isFinite(Number(m?.vram_required_MB)) ? Number(m.vram_required_MB) : undefined,
						isDownloaded
					};
				}),
		);

		return catalog.sort((a, b) => a.company.localeCompare(b.company) || a.modelId.localeCompare(b.modelId));
	} catch {
		return [];
	}
}

export async function activateModel(modelId: string): Promise<void> {
	if (!modelId) return;

	try {
		emitModelProgress(modelId, { status: 'downloading', percent: 0, message: 'Wird heruntergeladen...' });
		
		const webllm = await import('@mlc-ai/web-llm');
		const engine = await webllm.CreateMLCEngine(modelId, {
			initProgressCallback: (progress: unknown) => {
				const percent = parseProgressPercent(progress, 0);
				const text = String((progress as { text?: string })?.text ?? 'Modell wird geladen');
				emitModelProgress(modelId, {
					status: percent >= 100 ? 'ready' : 'downloading',
					percent,
					message: `${text}...`
				});
			}
		});

		enginePromise = Promise.resolve({ engine, modelId, source: inferSourceFromModelId(modelId) });
		emitModelProgress(modelId, { status: 'ready', percent: 100, message: 'Fertig geladen' });
        
	} catch (err) {
			emitModelProgress(modelId, { status: 'error', percent: 0, message: 'Fehler beim Laden' });
		throw err;
	}
}

export async function deleteModel(modelId: string): Promise<void> {
	if (!modelId) return;

	try {
		emitModelProgress(modelId, { status: 'deleting', percent: 0, message: 'Wird gelöscht...' });
		
		const webllm = await import('@mlc-ai/web-llm');
		await webllm.deleteModelAllInfoInCache(modelId, webllm.prebuiltAppConfig);

		const active = enginePromise ? await enginePromise.catch(() => null) : null;
		if (active?.modelId === modelId) {
			enginePromise = null;
		}

		emitModelProgress(modelId, { status: 'idle', percent: 0, message: '' });
		// if we deleted the active model, no extra action required here
	} catch (err) {
		emitModelProgress(modelId, { status: 'error', percent: 0, message: 'Fehler beim Löschen' });
		throw err;
	}
}
