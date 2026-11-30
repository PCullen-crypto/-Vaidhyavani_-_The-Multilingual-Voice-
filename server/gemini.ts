import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { createHash } from 'node:crypto';
import type { SymptomTranslationResponse } from '../src/types/healthcare.ts';
import {
  buildImmediateEmergencySymptomResponse,
  detectImmediateEmergency,
  enforceEmergencySafetyPolicy,
} from './emergencyTriage.ts';

let cachedClient: GoogleGenAI | null = null;
let cachedAlphaClient: GoogleGenAI | null = null;

export function getResolvedGeminiApiKey(): string | null {
  const candidate = (process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim();
  if (
    !candidate ||
    candidate === 'MY_GEMINI_API_KEY' ||
    candidate === 'your_gemini_api_key_here' ||
    candidate.startsWith('MY_') ||
    candidate.includes('<')
  ) {
    return null;
  }
  return candidate;
}

export function isGeminiConfigured(): boolean {
  return getResolvedGeminiApiKey() !== null;
}

function getClient(): GoogleGenAI {
  const apiKey = getResolvedGeminiApiKey();
  if (!apiKey) {
    throw new Error('API key not set');
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

function getAlphaClient(): GoogleGenAI {
  const apiKey = getResolvedGeminiApiKey();
  if (!apiKey) {
    throw new Error('API key not set');
  }
  if (!cachedAlphaClient) {
    cachedAlphaClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1alpha',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAlphaClient;
}

const MAX_CACHE_ENTRIES = 120;
const CACHE_TTL_MS = 15 * 60 * 1000;

interface CacheEntry<T = unknown> {
  value: T;
  expiresAt: number;
}

const responseCache = new Map<string, CacheEntry>();

export function clearGeminiResponseCache(): void {
  responseCache.clear();
  modelDegradedUntil.clear();
}

function makeCacheKey(namespace: string, ...parts: string[]): string {
  const hash = createHash('sha256');
  hash.update(namespace);
  for (const part of parts) {
    hash.update('\u0000');
    hash.update(part);
  }
  return hash.digest('hex');
}

function getCached<T>(key: string): T | undefined {
  const entry = responseCache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return undefined;
  }
  responseCache.delete(key);
  responseCache.set(key, entry);
  return entry.value as T;
}

function setCached(key: string, value: unknown, ttlMs = CACHE_TTL_MS): void {
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) responseCache.delete(oldestKey);
  }
  responseCache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

function stripDataUrlPrefix(base64OrDataUrl: string): string {
  const idx = base64OrDataUrl.indexOf(',');
  return idx !== -1 ? base64OrDataUrl.slice(idx + 1) : base64OrDataUrl;
}

/**
 * Incrementally extracts the value of a top-level string field from a partially
 * streamed JSON payload (e.g. "patientFriendlySummary" or "vernacularGuidance").
 */
function extractPartialJsonStringField(
  partialJson: string,
  fieldName: string
): { value: string; done: boolean } | null {
  const needle = `"${fieldName}"`;
  const keyIdx = partialJson.indexOf(needle);
  if (keyIdx === -1) return null;

  let i = keyIdx + needle.length;
  while (i < partialJson.length && /\s/.test(partialJson[i])) i++;
  if (i >= partialJson.length || partialJson[i] !== ':') return null;
  i++;
  while (i < partialJson.length && /\s/.test(partialJson[i])) i++;
  if (i >= partialJson.length || partialJson[i] !== '"') return null;
  i++;

  let out = '';
  while (i < partialJson.length) {
    const ch = partialJson[i];
    if (ch === '"') {
      return { value: out, done: true };
    }
    if (ch === '\\') {
      if (i + 1 >= partialJson.length) {
        return { value: out, done: false };
      }
      const next = partialJson[i + 1];
      if (next === 'n') out += '\n';
      else if (next === 'r') out += '\r';
      else if (next === 't') out += '\t';
      else if (next === '"' || next === '\\' || next === '/') out += next;
      else if (next === 'u') {
        if (i + 5 >= partialJson.length) {
          return { value: out, done: false };
        }
        const hex = partialJson.slice(i + 2, i + 6);
        const code = Number.parseInt(hex, 16);
        if (!Number.isNaN(code)) {
          out += String.fromCharCode(code);
        }
        i += 4;
      } else {
        out += next;
      }
      i += 2;
      continue;
    }
    out += ch;
    i++;
  }
  return { value: out, done: false };
}

export interface StreamProgressCallbacks<T> {
  onPartialSummary?: (summary: string) => void;
  onSummaryDone?: (summary: string) => void;
  onResult: (data: T) => void;
}

const MODEL_COOLDOWN_MS = 8_000;
const RATE_LIMIT_COOLDOWN_MS = 6_000;
const TIMEOUT_COOLDOWN_MS = 4_000;
const DAILY_QUOTA_COOLDOWN_MS = 10 * 60_000;

interface ModelCooldownState {
  until: number;
  isDaily: boolean;
}

const modelDegradedUntil = new Map<string, ModelCooldownState>();

function getCooldownState(model: string): ModelCooldownState | null {
  const state = modelDegradedUntil.get(model);
  if (!state) return null;
  if (Date.now() > state.until) {
    modelDegradedUntil.delete(model);
    return null;
  }
  return state;
}

function isModelDegraded(model: string): boolean {
  return Boolean(getCooldownState(model));
}

function isDailyQuotaError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err ?? '')).toLowerCase();
  return (
    msg.includes('perday') ||
    msg.includes('per_day') ||
    msg.includes('daily limit') ||
    msg.includes('generaterequestsperday')
  );
}

function parseRetryDelayMs(err: unknown): number | null {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  const secMatch = raw.match(/retryDelay["':\s]+(\d+(?:\.\d+)?)s/i) || raw.match(/retry in (\d+(?:\.\d+)?)s/i);
  if (secMatch) {
    const ms = Math.ceil(Number(secMatch[1]) * 1000);
    if (Number.isFinite(ms) && ms > 0) {
      return Math.min(ms, 8_000);
    }
  }
  return null;
}

function markModelDegraded(model: string, err?: unknown): void {
  const msg = (err instanceof Error ? err.message : String(err ?? '')).toLowerCase();
  if (isDailyQuotaError(err)) {
    modelDegradedUntil.set(model, { until: Date.now() + DAILY_QUOTA_COOLDOWN_MS, isDaily: true });
    return;
  }
  const isRateLimit = msg.includes('429') || msg.includes('resource_exhausted') || msg.includes('quota');
  const isTimeout = msg.includes('timeout') || msg.includes('timed out') || msg.includes('abort') || msg.includes('stall');
  const cooldown = isTimeout
    ? TIMEOUT_COOLDOWN_MS
    : isRateLimit
      ? (parseRetryDelayMs(err) ?? RATE_LIMIT_COOLDOWN_MS)
      : MODEL_COOLDOWN_MS;
  modelDegradedUntil.set(model, { until: Date.now() + cooldown, isDaily: false });
}

function markModelHealthy(model: string): void {
  modelDegradedUntil.delete(model);
}

function getOrderedCandidates<T extends { model: string }>(candidates: T[]): T[] {
  const nonDaily = candidates.filter((c) => !getCooldownState(c.model)?.isDaily);
  const pool = nonDaily.length > 0 ? nonDaily : candidates;
  const healthy = pool.filter((c) => !isModelDegraded(c.model));
  const degraded = pool.filter((c) => isModelDegraded(c.model));
  return [...healthy, ...degraded];
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientRetryableError(err: unknown): boolean {
  if (!isRetryableModelError(err)) return false;
  if (isDailyQuotaError(err)) return false;
  const msg = (err instanceof Error ? err.message : String(err ?? '')).toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('502') ||
    msg.includes('504') ||
    msg.includes('500') ||
    msg.includes('429') ||
    msg.includes('unavailable') ||
    msg.includes('resource_exhausted') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('deadline') ||
    msg.includes('timeout') ||
    msg.includes('timed out') ||
    msg.includes('abort') ||
    msg.includes('stall') ||
    msg.includes('empty response')
  );
}

function pickActionableError(candidateErr: unknown, existingErr: unknown): unknown {
  if (!existingErr) return candidateErr;
  if (isDailyQuotaError(existingErr) && !isDailyQuotaError(candidateErr)) {
    return candidateErr;
  }
  return existingErr;
}

function isRetryableModelError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err ?? '')).toLowerCase();
  if (!msg) return true;
  if (
    msg.includes('api_key_invalid') ||
    msg.includes('permission_denied') ||
    msg.includes('not configured')
  ) {
    return false;
  }
  return (
    msg.includes('503') ||
    msg.includes('502') ||
    msg.includes('504') ||
    msg.includes('500') ||
    msg.includes('429') ||
    msg.includes('404') ||
    msg.includes('not found') ||
    msg.includes('unavailable') ||
    msg.includes('resource_exhausted') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('deadline') ||
    msg.includes('timeout') ||
    msg.includes('timed out') ||
    msg.includes('abort') ||
    msg.includes('stall') ||
    msg.includes('econnreset') ||
    msg.includes('fetch failed') ||
    msg.includes('empty response') ||
    msg.includes('unexpected') ||
    msg.includes('json')
  );
}

export function formatGeminiError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? 'Request failed.');
  if (!raw) return 'Unable to complete request. Please try again.';

  const lower = raw.toLowerCase();
  if (
    lower.includes('api key not set') ||
    lower.includes('key not set') ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('not configured')
  ) {
    return 'API key not set — add GEMINI_API_KEY to enable live AI inference. Local guides and offline tools remain available.';
  }
  if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand') || lower.includes('overloaded')) {
    return 'The AI service is experiencing temporary high demand. Please tap retry in a moment.';
  }
  if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return 'Temporary rate limit reached. Please wait a few seconds and try again.';
  }
  if (lower.includes('abort') || lower.includes('timed out') || lower.includes('timeout') || lower.includes('stall')) {
    return 'The AI service took too long to respond. Please tap retry in a moment.';
  }

  // Unwrap nested JSON error payloads if present
  try {
    let parsed: unknown = JSON.parse(raw);
    for (let depth = 0; depth < 3 && parsed && typeof parsed === 'object'; depth++) {
      const rec = parsed as Record<string, unknown>;
      const inner = rec.error && typeof rec.error === 'object' ? (rec.error as Record<string, unknown>) : rec;
      if (typeof inner.message === 'string') {
        const msgStr = inner.message.trim();
        if (msgStr.startsWith('{')) {
          parsed = JSON.parse(msgStr);
          continue;
        }
        return msgStr;
      }
      break;
    }
  } catch {
    // Not a JSON error payload
  }

  return raw.length > 220 ? `${raw.slice(0, 217)}...` : raw;
}

function extractBalancedJson(text: string): string {
  const startObj = text.indexOf('{');
  const startArr = text.indexOf('[');
  let start = -1;
  if (startObj !== -1 && startArr !== -1) {
    start = Math.min(startObj, startArr);
  } else {
    start = startObj !== -1 ? startObj : startArr;
  }
  if (start === -1) return text;

  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === '{' || ch === '[') {
      depth++;
    } else if (ch === '}' || ch === ']') {
      depth--;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
  }
  return text.slice(start);
}

export function safeParseJson<T>(raw: string): T {
  let cleaned = raw.replace(/^\uFEFF/, '').trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  }

  // Extract balanced top-level JSON block if wrapped in prose
  if (!(cleaned.startsWith('{') && cleaned.endsWith('}')) && !(cleaned.startsWith('[') && cleaned.endsWith(']'))) {
    cleaned = extractBalancedJson(cleaned).trim();
  }

  // Strip invalid unescaped control characters inside raw response except standard whitespace
  // eslint-disable-next-line no-control-regex
  cleaned = cleaned.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    // Second pass: remove trailing commas before closing braces/brackets
    const withoutTrailingCommas = cleaned.replace(/,\s*([}\]])/g, '$1');
    return JSON.parse(withoutTrailingCommas) as T;
  }
}

const SPEED_ACCURACY_GUIDE =
  ' Output strictly valid JSON matching the schema. Keep answers fast, concise, and accurate: 1-2 crisp sentences for summaries, max 12 words per array bullet, zero filler.';

function buildStrictLanguageScriptRule(languageName: string, nativeName: string): string {
  if (languageName.trim().toLowerCase() === 'english') {
    return 'ENGLISH-ONLY OUTPUT RULE: Write ALL user-facing fields (vernacularGuidance, englishGuidance, emotionalReassuranceOpening, englishEmotionalReassuranceOpening, emotionalReassuranceClosing, englishEmotionalReassuranceClosing, emergencyGuidance, englishEmergencyGuidance, pathyamDietaryPrecautions, englishPathyamPrecautions, warningSigns, englishWarningSigns, detectedSymptoms, nativeDetectedSymptoms, regionalDietGuide, and clinicalSummary) strictly in clear, warm English ONLY. Do NOT include any Indian regional language or non-English script anywhere.';
  }
  return `STRICT BILINGUAL LANGUAGE & SCRIPT RULE: Write ALL native/vernacular fields (vernacularGuidance, emotionalReassuranceOpening, emotionalReassuranceClosing, emergencyGuidance, pathyamDietaryPrecautions, warningSigns, nativeDetectedSymptoms, and regionalDietGuide.native*) strictly in ${languageName} (${nativeName}) using authentic native ${languageName} script and vocabulary (including native duration expressions and symptom labels). Do NOT leave English sentences in native fields; keep only medical drug names/units where standard. Write ALL English fields (englishGuidance, englishEmotionalReassuranceOpening, englishEmotionalReassuranceClosing, englishEmergencyGuidance, englishPathyamPrecautions, englishWarningSigns, detectedSymptoms, regionalDietGuide.english*, and clinicalSummary) strictly in clear English.`;
}

const STRUCTURED_MODEL_CANDIDATES: Array<{ model: string; thinkingLevel: ThinkingLevel }> = [
  { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
  { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
];

function buildGenerationConfig(
  model: string,
  thinkingLevel: ThinkingLevel | undefined,
  extra: Record<string, unknown> = {}
): Record<string, unknown> {
  // Gemini 4 models reject temperature/topP/topK with 400 INVALID_ARGUMENT; apply low temperature 0.2 on all other models
  const isGemini4 = model.startsWith('gemini-4-');
  return {
    ...extra,
    ...(!isGemini4 ? { temperature: 0.2 } : {}),
    ...(thinkingLevel ? { thinkingConfig: { thinkingLevel } } : {}),
  };
}

async function runStreamingStructured<T>(params: {
  cacheKey?: string;
  model?: string;
  thinkingLevel?: ThinkingLevel;
  candidates?: Array<{ model: string; thinkingLevel: ThinkingLevel }>;
  contents: unknown;
  systemInstruction: string;
  responseSchema: Record<string, unknown>;
  summaryField: string;
  callbacks: StreamProgressCallbacks<T>;
}): Promise<T> {
  if (params.cacheKey) {
    const hit = getCached<T>(params.cacheKey);
    if (hit) {
      const hitRecord = hit as Record<string, unknown>;
      const cachedSummary =
        typeof hitRecord[params.summaryField] === 'string'
          ? (hitRecord[params.summaryField] as string)
          : '';
      if (cachedSummary) {
        params.callbacks.onSummaryDone?.(cachedSummary);
      }
      params.callbacks.onResult(hit);
      return hit;
    }
  }

  const ai = getClient();
  const isMultimodal =
    typeof params.contents === 'object' && params.contents !== null && 'parts' in params.contents;
  const firstChunkTimeoutMs = isMultimodal ? 8_500 : 5_000;
  const interChunkTimeoutMs = isMultimodal ? 7_500 : 5_000;
  const totalTimeoutMs = isMultimodal ? 16_000 : 11_000;
  const nonStreamTimeoutMs = isMultimodal ? 12_000 : 9_000;
  const modelList = params.candidates ?? STRUCTURED_MODEL_CANDIDATES;
  let lastError: unknown;

  // Pass 1: Low-latency streaming across ordered fallback chain
  const pass1Candidates = getOrderedCandidates(modelList);
  for (const candidate of pass1Candidates) {
    const controller = new AbortController();
    let gotFirstChunk = false;
    let partialEmitted = false;
    let inactivityTimer: ReturnType<typeof setTimeout> | undefined;

    const resetInactivityTimer = () => {
      if (inactivityTimer) clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(() => {
        controller.abort(new Error('Model stream stalled mid-response.'));
      }, interChunkTimeoutMs);
    };

    const ttfbTimer = setTimeout(() => {
      if (!gotFirstChunk) controller.abort(new Error('Model response timed out before first token.'));
    }, firstChunkTimeoutMs);
    const totalTimer = setTimeout(() => {
      controller.abort(new Error('Model response timed out.'));
    }, totalTimeoutMs);

    try {
      const stream = await ai.models.generateContentStream({
        model: candidate.model,
        contents: params.contents as never,
        config: buildGenerationConfig(candidate.model, candidate.thinkingLevel, {
          abortSignal: controller.signal,
          systemInstruction: params.systemInstruction + SPEED_ACCURACY_GUIDE,
          responseMimeType: 'application/json',
          responseSchema: params.responseSchema as never,
        }) as never,
      });

      let fullJson = '';
      let lastSummaryLen = 0;
      let summaryFinished = false;

      for await (const chunk of stream) {
        const delta = chunk.text ?? '';
        if (!delta) continue;
        if (!gotFirstChunk) {
          gotFirstChunk = true;
          clearTimeout(ttfbTimer);
        }
        resetInactivityTimer();
        fullJson += delta;

        if (!summaryFinished) {
          const extracted = extractPartialJsonStringField(fullJson, params.summaryField);
          if (extracted) {
            if (extracted.value.length > lastSummaryLen) {
              lastSummaryLen = extracted.value.length;
              partialEmitted = true;
              params.callbacks.onPartialSummary?.(extracted.value);
            }
            if (extracted.done) {
              summaryFinished = true;
              params.callbacks.onSummaryDone?.(extracted.value);
            }
          }
        }
      }

      const clean = fullJson.trim();
      if (!clean) {
        throw new Error('Empty response received from Gemini.');
      }
      const parsed = safeParseJson<T>(clean);
      markModelHealthy(candidate.model);

      if (!summaryFinished) {
        const rec = parsed as Record<string, unknown>;
        if (typeof rec[params.summaryField] === 'string') {
          params.callbacks.onSummaryDone?.(rec[params.summaryField] as string);
        }
      }
      if (params.cacheKey) {
        setCached(params.cacheKey, parsed);
      }
      params.callbacks.onResult(parsed);
      return parsed;
    } catch (err) {
      lastError = pickActionableError(err, lastError);
      if (!isRetryableModelError(err)) {
        throw new Error(formatGeminiError(err));
      }
      markModelDegraded(candidate.model, err);
      if (partialEmitted) {
        // Clear partial stream state cleanly if switching models on failure
        lastError = err;
      }
    } finally {
      clearTimeout(ttfbTimer);
      if (inactivityTimer) clearTimeout(inactivityTimer);
      clearTimeout(totalTimer);
    }
  }

  // Pass 2: Fast jittered backoff + deterministic non-streaming fallback on transient errors
  const backoffPasses = [400, 1_000];
  for (const baseDelay of backoffPasses) {
    if (lastError && !isTransientRetryableError(lastError)) {
      break;
    }
    const retryWait = parseRetryDelayMs(lastError) ?? baseDelay;
    const jitter = Math.floor(Math.random() * 150);
    await sleep(retryWait + jitter);

    const retryCandidates = getOrderedCandidates(modelList);
    for (const candidate of retryCandidates) {
      try {
        const response = await ai.models.generateContent({
          model: candidate.model,
          contents: params.contents as never,
          config: buildGenerationConfig(candidate.model, candidate.thinkingLevel, {
            abortSignal: AbortSignal.timeout(nonStreamTimeoutMs),
            systemInstruction: params.systemInstruction + SPEED_ACCURACY_GUIDE,
            responseMimeType: 'application/json',
            responseSchema: params.responseSchema as never,
          }) as never,
        });
        const clean = (response.text ?? '').trim();
        if (!clean) {
          throw new Error('Empty response received from Gemini.');
        }
        const parsed = safeParseJson<T>(clean);
        markModelHealthy(candidate.model);
        const rec = parsed as Record<string, unknown>;
        if (typeof rec[params.summaryField] === 'string') {
          params.callbacks.onSummaryDone?.(rec[params.summaryField] as string);
        }
        if (params.cacheKey) {
          setCached(params.cacheKey, parsed);
        }
        params.callbacks.onResult(parsed);
        return parsed;
      } catch (err) {
        lastError = pickActionableError(err, lastError);
        if (!isRetryableModelError(err)) {
          throw new Error(formatGeminiError(err));
        }
        markModelDegraded(candidate.model, err);
      }
    }
  }

  throw new Error(formatGeminiError(lastError));
}

const REGIONAL_DIET_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    conditionFocus: { type: Type.STRING },
    nativeMilletAndStapleOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
    englishMilletAndStapleOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
    nativeHydrationTip: { type: Type.STRING },
    englishHydrationTip: { type: Type.STRING },
    nativeSmartSwaps: { type: Type.ARRAY, items: { type: Type.STRING } },
    englishSmartSwaps: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    'conditionFocus',
    'nativeMilletAndStapleOptions',
    'englishMilletAndStapleOptions',
    'nativeHydrationTip',
    'englishHydrationTip',
    'nativeSmartSwaps',
    'englishSmartSwaps',
  ],
};


const SYMPTOM_TEXT_SCHEMA = {
  type: Type.OBJECT,
  propertyOrdering: [
    'vernacularGuidance',
    'englishGuidance',
    'detectedMedicineSystem',
    'emotionalReassuranceOpening',
    'englishEmotionalReassuranceOpening',
    'redFlagsDetected',
    'emergencyGuidance',
    'englishEmergencyGuidance',
    'detectedSymptoms',
    'nativeDetectedSymptoms',
    'pathyamDietaryPrecautions',
    'englishPathyamPrecautions',
    'regionalDietGuide',
    'warningSigns',
    'englishWarningSigns',
    'emotionalReassuranceClosing',
    'englishEmotionalReassuranceClosing',
    'clinicalSummary',
  ],
  properties: {
    vernacularGuidance: { type: Type.STRING },
    englishGuidance: { type: Type.STRING },
    detectedMedicineSystem: {
      type: Type.STRING,
      description: 'Automatically inferred care system if medicines/remedies are mentioned: Allopathy, Ayurveda, Homeopathy, Unani, Mixed / Integrative, or General Care.',
    },
    emotionalReassuranceOpening: { type: Type.STRING },
    englishEmotionalReassuranceOpening: { type: Type.STRING },
    emotionalReassuranceClosing: { type: Type.STRING },
    englishEmotionalReassuranceClosing: { type: Type.STRING },
    pathyamDietaryPrecautions: { type: Type.ARRAY, items: { type: Type.STRING } },
    englishPathyamPrecautions: { type: Type.ARRAY, items: { type: Type.STRING } },
    warningSigns: { type: Type.ARRAY, items: { type: Type.STRING } },
    englishWarningSigns: { type: Type.ARRAY, items: { type: Type.STRING } },
    detectedSymptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
    nativeDetectedSymptoms: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Detected symptoms expressed in the target Indian language native script.',
    },
    redFlagsDetected: { type: Type.BOOLEAN },
    emergencyGuidance: { type: Type.STRING },
    englishEmergencyGuidance: { type: Type.STRING },
    regionalDietGuide: REGIONAL_DIET_SCHEMA,
    clinicalSummary: {
      type: Type.OBJECT,
      properties: {
        chiefComplaint: { type: Type.STRING },
        duration: { type: Type.STRING },
        severity: { type: Type.STRING },
        redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
        possibleDifferentials: { type: Type.ARRAY, items: { type: Type.STRING } },
        recommendedTriageAction: { type: Type.STRING },
      },
      required: [
        'chiefComplaint',
        'duration',
        'severity',
        'redFlags',
        'possibleDifferentials',
        'recommendedTriageAction',
      ],
    },
  },
  required: [
    'vernacularGuidance',
    'englishGuidance',
    'emotionalReassuranceOpening',
    'englishEmotionalReassuranceOpening',
    'emotionalReassuranceClosing',
    'englishEmotionalReassuranceClosing',
    'pathyamDietaryPrecautions',
    'englishPathyamPrecautions',
    'warningSigns',
    'englishWarningSigns',
    'detectedSymptoms',
    'nativeDetectedSymptoms',
    'redFlagsDetected',
    'emergencyGuidance',
    'englishEmergencyGuidance',
    'clinicalSummary',
  ],
};

export async function translateDialectSymptomsWithGemini(params: {
  transcript: string;
  ageGroup: string;
  languageCode?: string;
  languageName: string;
  nativeName: string;
}): Promise<Omit<SymptomTranslationResponse, 'id'>> {
  let result!: Omit<SymptomTranslationResponse, 'id'>;
  await streamDialectSymptomsWithGemini(params, {
    onResult: (data) => {
      result = data;
    },
  });
  return result;
}

export async function streamDialectSymptomsWithGemini(
  params: {
    transcript: string;
    ageGroup: string;
    languageCode?: string;
    languageName: string;
    nativeName: string;
  },
  callbacks: StreamProgressCallbacks<Omit<SymptomTranslationResponse, 'id'>>
): Promise<Omit<SymptomTranslationResponse, 'id'>> {
  // Zero-wait pre-LLM emergency detection: respond empathetically with hospitalization/ambulance only (no diet)
  const immediateEmergency = detectImmediateEmergency(params.transcript);
  if (immediateEmergency) {
    const emergencyData = buildImmediateEmergencySymptomResponse({
      transcript: params.transcript,
      category: immediateEmergency,
      languageCode: params.languageCode,
      languageName: params.languageName,
      nativeName: params.nativeName,
    });
    callbacks.onSummaryDone?.(emergencyData.vernacularGuidance);
    callbacks.onResult(emergencyData);
    return emergencyData;
  }

  if (!isGeminiConfigured()) {
    throw new Error('API key not set');
  }

  const isEnglish =
    (params.languageCode || '').trim().toLowerCase() === 'en' ||
    params.languageName.trim().toLowerCase() === 'english';
  const isTelugu =
    (params.languageCode || '').trim().toLowerCase() === 'te' ||
    params.languageName.trim().toLowerCase() === 'telugu';

  const cacheKey = makeCacheKey(
    'symptoms-text-bi-v8',
    params.languageCode || params.languageName,
    params.ageGroup || 'Adult',
    params.transcript.trim()
  );

  const langRule = buildStrictLanguageScriptRule(params.languageName, params.nativeName);
  const ambulanceRule = isTelugu
    ? 'immediate hospital or 108 or 112 ("108 లేదా 112" in Telugu; never write "108/112" with a slash)'
    : 'immediate hospital or 108 or 112 (never write "108/112" with a slash)';
  const outputModeLine = isEnglish
    ? 'Return concise ENGLISH-ONLY symptom care across all fields (no Indian regional script):'
    : `Return concise BILINGUAL symptom care (${params.languageName} + English):`;

  try {
    return await runStreamingStructured<Omit<SymptomTranslationResponse, 'id'>>({
      cacheKey,
      contents: `Patient symptoms (dialect of ${params.languageName}): "${params.transcript}"
Context: ${params.ageGroup || 'Adult'}
${langRule}
Infer detectedMedicineSystem if mentioned (Emergency Care for red flags / Allopathy / Ayurveda / Homeopathy / Unani / Mixed / Integrative / General Care).
${outputModeLine}
- If emergency/red flags exist (chest pain, breathlessness, stroke, heavy bleeding, poisoning, snakebite, unconscious, pregnancy danger): set redFlagsDetected=true, detectedMedicineSystem="Emergency Care", keep pathyamDietaryPrecautions & englishPathyamPrecautions EMPTY [], OMIT regionalDietGuide, and give ONLY calm empathetic speech + ${ambulanceRule} ambulance instructions.
- Otherwise (non-emergency): give warm vernacularGuidance & englishGuidance, emotional openings/closings, detectedSymptoms & nativeDetectedSymptoms, 2-3 concise pathyamDietaryPrecautions, regionalDietGuide (Indian millets, hydration, swaps), 2-3 warningSigns, and English clinicalSummary.`,
      systemInstruction: isEnglish
        ? `You are VaidyaVani, a fast, empathetic English clinical triage assistant. ${langRule} For emergency symptoms, NEVER output dietary or regional diet advice—provide calm reassurance and ${ambulanceRule} ambulance instructions only.`
        : `You are VaidyaVani, a fast, empathetic Pan-India bilingual triage assistant. ${langRule} For emergency symptoms, NEVER output dietary or regional diet advice—provide calm reassurance and ${ambulanceRule} ambulance instructions only.`,
      responseSchema: SYMPTOM_TEXT_SCHEMA,
      summaryField: 'vernacularGuidance',
      callbacks: {
        onPartialSummary: callbacks.onPartialSummary,
        onSummaryDone: callbacks.onSummaryDone,
        onResult: (raw) => {
          const safe = enforceEmergencySafetyPolicy(
            raw,
            params.languageCode,
            params.languageName
          );
          if (safe.redFlagsDetected) {
            setCached(cacheKey, safe);
          }
          callbacks.onResult(safe);
        },
      },
    });
  } catch (err) {
    // Secondary safety net: if emergency-like keywords exist, never block user on AI failure
    const fallbackCategory = detectImmediateEmergency(params.transcript);
    if (fallbackCategory) {
      const safeFallback = buildImmediateEmergencySymptomResponse({
        transcript: params.transcript,
        category: fallbackCategory,
        languageCode: params.languageCode,
        languageName: params.languageName,
        nativeName: params.nativeName,
      });
      callbacks.onSummaryDone?.(safeFallback.vernacularGuidance);
      callbacks.onResult(safeFallback);
      return safeFallback;
    }
    throw err;
  }
}


const SYMPTOM_VOICE_SCHEMA = {
  type: Type.OBJECT,
  propertyOrdering: [
    'vernacularGuidance',
    'englishGuidance',
    'detectedMedicineSystem',
    'emotionalReassuranceOpening',
    'englishEmotionalReassuranceOpening',
    'transcript',
    'redFlagsDetected',
    'emergencyGuidance',
    'englishEmergencyGuidance',
    'detectedSymptoms',
    'nativeDetectedSymptoms',
    'pathyamDietaryPrecautions',
    'englishPathyamPrecautions',
    'regionalDietGuide',
    'warningSigns',
    'englishWarningSigns',
    'emotionalReassuranceClosing',
    'englishEmotionalReassuranceClosing',
    'clinicalSummary',
  ],
  properties: {
    vernacularGuidance: { type: Type.STRING },
    englishGuidance: { type: Type.STRING },
    detectedMedicineSystem: { type: Type.STRING },
    emotionalReassuranceOpening: { type: Type.STRING },
    englishEmotionalReassuranceOpening: { type: Type.STRING },
    emotionalReassuranceClosing: { type: Type.STRING },
    englishEmotionalReassuranceClosing: { type: Type.STRING },
    pathyamDietaryPrecautions: { type: Type.ARRAY, items: { type: Type.STRING } },
    englishPathyamPrecautions: { type: Type.ARRAY, items: { type: Type.STRING } },
    warningSigns: { type: Type.ARRAY, items: { type: Type.STRING } },
    englishWarningSigns: { type: Type.ARRAY, items: { type: Type.STRING } },
    transcript: { type: Type.STRING },
    detectedSymptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
    nativeDetectedSymptoms: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Detected symptoms expressed in the target Indian language native script.',
    },
    redFlagsDetected: { type: Type.BOOLEAN },
    emergencyGuidance: { type: Type.STRING },
    englishEmergencyGuidance: { type: Type.STRING },
    regionalDietGuide: REGIONAL_DIET_SCHEMA,
    clinicalSummary: {
      type: Type.OBJECT,
      properties: {
        chiefComplaint: { type: Type.STRING },
        duration: { type: Type.STRING },
        severity: { type: Type.STRING },
        redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
        possibleDifferentials: { type: Type.ARRAY, items: { type: Type.STRING } },
        recommendedTriageAction: { type: Type.STRING },
      },
      required: [
        'chiefComplaint',
        'duration',
        'severity',
        'redFlags',
        'possibleDifferentials',
        'recommendedTriageAction',
      ],
    },
  },
  required: [
    'vernacularGuidance',
    'englishGuidance',
    'emotionalReassuranceOpening',
    'englishEmotionalReassuranceOpening',
    'emotionalReassuranceClosing',
    'englishEmotionalReassuranceClosing',
    'pathyamDietaryPrecautions',
    'englishPathyamPrecautions',
    'warningSigns',
    'englishWarningSigns',
    'transcript',
    'detectedSymptoms',
    'nativeDetectedSymptoms',
    'redFlagsDetected',
    'emergencyGuidance',
    'englishEmergencyGuidance',
    'clinicalSummary',
  ],
};

export async function translateVoiceSymptomsWithGemini(params: {
  audioBase64: string;
  mimeType: string;
  ageGroup: string;
  languageCode?: string;
  languageName: string;
  nativeName: string;
}): Promise<Omit<SymptomTranslationResponse, 'id'> & { transcript: string }> {
  let result!: Omit<SymptomTranslationResponse, 'id'> & { transcript: string };
  await streamVoiceSymptomsWithGemini(params, {
    onResult: (data) => {
      result = data;
    },
  });
  return result;
}

export async function streamVoiceSymptomsWithGemini(
  params: {
    audioBase64: string;
    mimeType: string;
    ageGroup: string;
    languageCode?: string;
    languageName: string;
    nativeName: string;
  },
  callbacks: StreamProgressCallbacks<Omit<SymptomTranslationResponse, 'id'> & { transcript: string }>
): Promise<Omit<SymptomTranslationResponse, 'id'> & { transcript: string }> {
  const cleanBase64 = stripDataUrlPrefix(params.audioBase64);
  if (!isGeminiConfigured()) {
    throw new Error('API key not set');
  }
  const isEnglish =
    (params.languageCode || '').trim().toLowerCase() === 'en' ||
    params.languageName.trim().toLowerCase() === 'english';
  const isTelugu =
    (params.languageCode || '').trim().toLowerCase() === 'te' ||
    params.languageName.trim().toLowerCase() === 'telugu';

  const cacheKey = makeCacheKey(
    'symptoms-voice-bi-v8',
    params.languageCode || params.languageName,
    params.ageGroup || 'Adult',
    cleanBase64
  );

  const langRule = buildStrictLanguageScriptRule(params.languageName, params.nativeName);
  const ambulanceRule = isTelugu
    ? 'immediate hospital or 108 or 112 ("108 లేదా 112" in Telugu; never write "108/112" with a slash)'
    : 'immediate hospital or 108 or 112 (never write "108/112" with a slash)';
  const outputModeLine = isEnglish
    ? 'Return concise ENGLISH-ONLY symptom care across all fields (no Indian regional script):'
    : `Return concise BILINGUAL symptom care (${params.languageName} + English):`;

  // Fast transcription first so spoken emergencies bypass any full reasoning LLM call cleanly
  try {
    const transcript = await transcribeAudioWithGemini({
      audioBase64: cleanBase64,
      mimeType: params.mimeType,
      languageName: params.languageName,
      nativeName: params.nativeName,
    });
    const triage = await streamDialectSymptomsWithGemini(
      {
        transcript,
        ageGroup: params.ageGroup,
        languageCode: params.languageCode,
        languageName: params.languageName,
        nativeName: params.nativeName,
      },
      {
        onPartialSummary: callbacks.onPartialSummary,
        onSummaryDone: callbacks.onSummaryDone,
        onResult: () => {},
      }
    );
    const combined = enforceEmergencySafetyPolicy(
      { transcript, ...triage },
      params.languageCode,
      params.languageName
    );
    setCached(cacheKey, combined);
    callbacks.onResult(combined);
    return combined;
  } catch {
    return runStreamingStructured<Omit<SymptomTranslationResponse, 'id'> & { transcript: string }>({
      cacheKey,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: params.mimeType || 'audio/webm',
              data: cleanBase64,
            },
          },
          {
            text: `Listen to this patient voice clip (${params.languageName}, ${params.ageGroup || 'Adult'}).
${langRule}
${outputModeLine}
- If emergency/red flags exist (chest pain, pain radiating to left arm, sweating, shortness of breath, breathing difficulty, stroke, heavy bleeding, poisoning, snakebite, unconscious, pregnancy danger): set redFlagsDetected=true, detectedMedicineSystem="Emergency Care", keep pathyamDietaryPrecautions & englishPathyamPrecautions EMPTY [], OMIT regionalDietGuide, and give ONLY calm empathetic speech + ${ambulanceRule} ambulance guidance.
- Otherwise: concise vernacularGuidance, englishGuidance, transcript, detectedSymptoms, nativeDetectedSymptoms, clinicalSummary, 2-3 pathyamDietaryPrecautions, regionalDietGuide, 2-3 warningSigns, and calm opening/closing.`,
          },
        ],
      },
      systemInstruction: isEnglish
        ? `You are VaidyaVani, a fast English voice triage assistant. ${langRule} For emergency symptoms, NEVER provide dietary or regional diet advice—give calm reassurance and ${ambulanceRule} ambulance instructions only.`
        : `You are VaidyaVani, a fast bilingual voice triage assistant. ${langRule} For emergency symptoms, NEVER provide dietary or regional diet advice—give calm reassurance and ${ambulanceRule} ambulance instructions only.`,
      responseSchema: SYMPTOM_VOICE_SCHEMA,
      summaryField: 'vernacularGuidance',
      callbacks: {
        onPartialSummary: callbacks.onPartialSummary,
        onSummaryDone: callbacks.onSummaryDone,
        onResult: (raw) => {
          const safe = enforceEmergencySafetyPolicy(
            raw,
            params.languageCode,
            params.languageName
          );
          if (safe.redFlagsDetected) {
            setCached(cacheKey, safe);
          }
          callbacks.onResult(safe);
        },
      },
    });
  }
}


function buildInitialSpeechStyle(languageName: string): string {
  return `Warm, calm, clear healthcare assistant speaking naturally and strictly in ${languageName} at a steady, reassuring pace`;
}

const TTS_MODEL_CANDIDATES = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
const MIN_TTS_INTERVAL_MS = 750;
let ttsPacingChain: Promise<void> = Promise.resolve();
let lastTtsDispatchAt = 0;

function withTtsPacing<T>(task: () => Promise<T>): Promise<T> {
  const run = async (): Promise<T> => {
    const elapsed = Date.now() - lastTtsDispatchAt;
    if (elapsed < MIN_TTS_INTERVAL_MS) {
      await sleep(MIN_TTS_INTERVAL_MS - elapsed);
    }
    lastTtsDispatchAt = Date.now();
    return task();
  };
  const next = ttsPacingChain.then(run, run);
  ttsPacingChain = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export async function generateVernacularSpeechWithGemini(params: {
  text: string;
  languageName: string;
  voiceStyle?: 'soothing' | 'calm';
}): Promise<{ audioBase64: string; mimeType: string }> {
  const cacheKey = makeCacheKey('tts-kore-orig-v2', params.languageName, params.text.trim());
  const hit = getCached<{ audioBase64: string; mimeType: string }>(cacheKey);
  if (hit) return hit;

  const ai = getAlphaClient();
  const styleText = buildInitialSpeechStyle(params.languageName);
  let lastError: unknown;
  const backoffPasses = [0, 2_200, 4_200];

  for (let pass = 0; pass < backoffPasses.length; pass++) {
    if (backoffPasses[pass] > 0) {
      if (lastError && !isTransientRetryableError(lastError)) break;
      const delay = parseRetryDelayMs(lastError) ?? backoffPasses[pass];
      await sleep(delay + Math.floor(Math.random() * 200));
    }

    const candidates = getOrderedCandidates(TTS_MODEL_CANDIDATES.map((model) => ({ model })));
    for (const candidate of candidates) {
      try {
        const response = await withTtsPacing(() =>
          ai.models.generateContent({
            model: candidate.model,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: params.text,
                    speechMetadata: {
                      style: styleText,
                    },
                  },
                ],
              },
            ],
            config: {
              abortSignal: AbortSignal.timeout(22_000),
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
              },
            },
          })
        );

        const base64Audio =
          response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) {
          throw new Error('TTS model did not return audio data.');
        }

        markModelHealthy(candidate.model);
        const result = {
          audioBase64: base64Audio,
          mimeType: 'audio/wav',
        };
        setCached(cacheKey, result);
        return result;
      } catch (err) {
        lastError = pickActionableError(err, lastError);
        if (!isRetryableModelError(err)) {
          throw new Error(formatGeminiError(err));
        }
        markModelDegraded(candidate.model, err);
      }
    }
  }

  throw new Error(formatGeminiError(lastError));
}

export async function* streamVernacularSpeechChunks(params: {
  text: string;
  languageName: string;
  voiceStyle?: 'soothing' | 'calm';
}): AsyncGenerator<string, void, unknown> {
  const chunkCacheKey = makeCacheKey('tts-stream-v2', params.languageName, params.text.trim());
  const cachedChunks = getCached<string[]>(chunkCacheKey);
  if (cachedChunks && cachedChunks.length > 0) {
    for (const chunk of cachedChunks) {
      yield chunk;
    }
    return;
  }

  const ai = getAlphaClient();
  const styleText = buildInitialSpeechStyle(params.languageName);
  let lastError: unknown;
  const backoffPasses = [0, 2_200, 4_200];

  for (let pass = 0; pass < backoffPasses.length; pass++) {
    if (backoffPasses[pass] > 0) {
      if (lastError && !isTransientRetryableError(lastError)) break;
      const delay = parseRetryDelayMs(lastError) ?? backoffPasses[pass];
      await sleep(delay + Math.floor(Math.random() * 200));
    }

    const candidates = getOrderedCandidates(TTS_MODEL_CANDIDATES.map((model) => ({ model })));
    for (const candidate of candidates) {
      let emittedAny = false;
      const collected: string[] = [];
      const controller = new AbortController();
      const ttfbTimer = setTimeout(() => {
        if (!emittedAny) controller.abort(new Error('TTS stream timed out before first chunk.'));
      }, 15_000);
      const totalTimer = setTimeout(() => {
        controller.abort(new Error('TTS stream timed out.'));
      }, 28_000);

      try {
        const stream = await withTtsPacing(() =>
          ai.models.generateContentStream({
            model: candidate.model,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: params.text,
                    speechMetadata: {
                      style: styleText,
                    },
                  },
                ],
              },
            ],
            config: {
              abortSignal: controller.signal,
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
              },
            },
          })
        );

        for await (const chunk of stream) {
          const data = chunk.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (data) {
            if (!emittedAny) {
              emittedAny = true;
              clearTimeout(ttfbTimer);
            }
            markModelHealthy(candidate.model);
            collected.push(data);
            yield data;
          }
        }

        if (emittedAny) {
          setCached(chunkCacheKey, collected);
          return;
        }
        throw new Error('TTS stream returned no audio chunks.');
      } catch (err) {
        lastError = pickActionableError(err, lastError);
        if (emittedAny || !isRetryableModelError(err)) {
          throw new Error(formatGeminiError(err));
        }
        markModelDegraded(candidate.model, err);
      } finally {
        clearTimeout(ttfbTimer);
        clearTimeout(totalTimer);
      }
    }
  }

  throw new Error(formatGeminiError(lastError));
}

export async function transcribeAudioWithGemini(params: {
  audioBase64: string;
  mimeType: string;
  languageName: string;
  nativeName: string;
}): Promise<string> {
  const ai = getClient();
  const aiAlpha = getAlphaClient();
  const cleanBase64 = stripDataUrlPrefix(params.audioBase64);
  const langRule = buildStrictLanguageScriptRule(params.languageName, params.nativeName);
  const baseCandidates: Array<{ model: string; thinkingLevel?: ThinkingLevel; useAlpha?: boolean }> = [
    { model: 'gemini-3.5-transcribe', useAlpha: true },
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
  ];
  let lastError: unknown;
  const backoffPasses = [0, 600];

  for (let pass = 0; pass < backoffPasses.length; pass++) {
    if (backoffPasses[pass] > 0) {
      if (lastError && !isTransientRetryableError(lastError)) break;
      await sleep((parseRetryDelayMs(lastError) ?? backoffPasses[pass]) + Math.floor(Math.random() * 200));
    }

    const candidates = getOrderedCandidates(baseCandidates);
    for (const candidate of candidates) {
      try {
        const client = candidate.useAlpha ? aiAlpha : ai;
        const response = await client.models.generateContent({
          model: candidate.model,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: params.mimeType || 'audio/webm',
                  data: cleanBase64,
                },
              },
              {
                text:
                  params.languageName.trim().toLowerCase() === 'english'
                    ? 'Transcribe this patient audio accurately in clear English. Return only the transcribed spoken text.'
                    : `Transcribe this patient audio accurately in ${params.languageName} (${params.nativeName}) native script. ${langRule} Return only the transcribed spoken text.`,
              },
            ],
          },
          config: buildGenerationConfig(candidate.model, candidate.thinkingLevel, {
            abortSignal: AbortSignal.timeout(10_000),
          }) as never,
        });
        const text = (response.text ?? '').trim();
        if (text) {
          markModelHealthy(candidate.model);
          return text;
        }
        throw new Error('Empty transcription response.');
      } catch (err) {
        lastError = pickActionableError(err, lastError);
        if (!isRetryableModelError(err)) {
          throw new Error(formatGeminiError(err));
        }
        markModelDegraded(candidate.model, err);
      }
    }
  }

  throw new Error(formatGeminiError(lastError));
}
