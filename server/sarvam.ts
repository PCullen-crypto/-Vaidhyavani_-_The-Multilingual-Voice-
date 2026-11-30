import { createHash } from 'node:crypto';

const SARVAM_TTS_URL = 'https://api.sarvam.ai/text-to-speech';
const SARVAM_STT_URL = 'https://api.sarvam.ai/speech-to-text';
const TARGET_PCM_SAMPLE_RATE = 24000;
const STREAM_PCM_FRAME_BYTES = 16384; // 8192 samples (~341ms) at 24kHz mono 16-bit LE
const MAX_STT_BYTES = 15 * 1024 * 1024;
const MAX_SARVAM_CACHE_ENTRIES = 80;
const SARVAM_CACHE_TTL_MS = 15 * 60 * 1000;

interface SarvamCacheEntry<T> {
  value: T;
  expiresAt: number;
}

const sarvamWavCache = new Map<string, SarvamCacheEntry<{ audioBase64: string; mimeType: string }>>();
const sarvamPcmChunkCache = new Map<string, SarvamCacheEntry<string[]>>();
const sarvamSttCache = new Map<string, SarvamCacheEntry<string>>();

export function clearSarvamCaches(): void {
  sarvamWavCache.clear();
  sarvamPcmChunkCache.clear();
  sarvamSttCache.clear();
}

const CODE_TO_SARVAM_LANG: Record<string, string> = {
  te: 'te-IN',
  'te-in': 'te-IN',
  en: 'en-IN',
  'en-in': 'en-IN',
  'en-us': 'en-IN',
  'en-gb': 'en-IN',
  hi: 'hi-IN',
  'hi-in': 'hi-IN',
  ta: 'ta-IN',
  'ta-in': 'ta-IN',
  kn: 'kn-IN',
  'kn-in': 'kn-IN',
  ml: 'ml-IN',
  'ml-in': 'ml-IN',
  mr: 'mr-IN',
  'mr-in': 'mr-IN',
  gu: 'gu-IN',
  'gu-in': 'gu-IN',
  bn: 'bn-IN',
  'bn-in': 'bn-IN',
  pa: 'pa-IN',
  'pa-in': 'pa-IN',
  or: 'od-IN',
  od: 'od-IN',
  'od-in': 'od-IN',
  'or-in': 'od-IN',
};

const NAME_TO_SARVAM_LANG: Record<string, string> = {
  telugu: 'te-IN',
  english: 'en-IN',
  hindi: 'hi-IN',
  tamil: 'ta-IN',
  kannada: 'kn-IN',
  malayalam: 'ml-IN',
  marathi: 'mr-IN',
  gujarati: 'gu-IN',
  bengali: 'bn-IN',
  bangla: 'bn-IN',
  punjabi: 'pa-IN',
  odia: 'od-IN',
  oriya: 'od-IN',
};

function getSarvamApiKey(): string | null {
  const key = process.env.SARVAM_API_KEY?.trim();
  if (!key || key === 'MY_SARVAM_API_KEY') return null;
  return key;
}

export function isSarvamConfigured(): boolean {
  return getSarvamApiKey() !== null;
}

export function resolveSarvamLanguageCode(params: {
  languageCode?: string;
  languageName?: string;
}): string | null {
  const codeKey = params.languageCode?.trim().toLowerCase();
  if (codeKey && CODE_TO_SARVAM_LANG[codeKey]) {
    return CODE_TO_SARVAM_LANG[codeKey];
  }
  const nameKey = params.languageName?.trim().toLowerCase();
  if (nameKey && NAME_TO_SARVAM_LANG[nameKey]) {
    return NAME_TO_SARVAM_LANG[nameKey];
  }
  return null;
}

function makeCacheKey(prefix: string, ...parts: string[]): string {
  const hash = createHash('sha256');
  hash.update(prefix);
  for (const part of parts) {
    hash.update('\u0000');
    hash.update(part);
  }
  return hash.digest('hex');
}

function getLru<T>(cache: Map<string, SarvamCacheEntry<T>>, key: string): T | undefined {
  const hit = cache.get(key);
  if (!hit) return undefined;
  if (Date.now() > hit.expiresAt) {
    cache.delete(key);
    return undefined;
  }
  cache.delete(key);
  cache.set(key, hit);
  return hit.value;
}

function setLru<T>(cache: Map<string, SarvamCacheEntry<T>>, key: string, value: T): void {
  if (cache.size >= MAX_SARVAM_CACHE_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(key, { value, expiresAt: Date.now() + SARVAM_CACHE_TTL_MS });
}

function stripDataUrlPrefix(base64OrDataUrl: string): string {
  const idx = base64OrDataUrl.indexOf(',');
  return idx !== -1 ? base64OrDataUrl.slice(idx + 1) : base64OrDataUrl;
}

function splitTextForSarvam(
  text: string,
  firstChunkMax = 550,
  subsequentChunkMax = 1400
): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];

  const chunks: string[] = [];
  let remaining = clean;

  while (remaining.length > 0) {
    const limit = chunks.length === 0 ? firstChunkMax : subsequentChunkMax;
    if (remaining.length <= limit) {
      chunks.push(remaining);
      break;
    }

    const slice = remaining.slice(0, limit);
    let splitIdx = -1;
    const minCutoff = Math.floor(limit * 0.45);
    for (let i = slice.length - 1; i >= minCutoff; i--) {
      const ch = slice[i];
      if (ch === '.' || ch === '!' || ch === '?' || ch === '।' || ch === '؟' || ch === '\n') {
        splitIdx = i + 1;
        break;
      }
    }
    if (splitIdx === -1) {
      splitIdx = slice.lastIndexOf(' ');
    }
    if (splitIdx <= 0) {
      splitIdx = limit;
    }

    const piece = remaining.slice(0, splitIdx).trim();
    if (piece) chunks.push(piece);
    remaining = remaining.slice(splitIdx).trim();
  }

  return chunks;
}

/**
 * Extracts raw PCM samples from a WAV buffer and normalizes to mono 16-bit signed LE at 24kHz.
 * If the buffer does not start with RIFF/WAVE, treats it as raw 24kHz PCM16 LE.
 */
function wavBufferToMono24kPcm16(wavBuf: Buffer): Buffer {
  if (
    wavBuf.length < 44 ||
    wavBuf.toString('ascii', 0, 4) !== 'RIFF' ||
    wavBuf.toString('ascii', 8, 12) !== 'WAVE'
  ) {
    const evenLen = wavBuf.length - (wavBuf.length % 2);
    return wavBuf.subarray(0, evenLen);
  }

  let sampleRate = TARGET_PCM_SAMPLE_RATE;
  let channels = 1;
  let bitsPerSample = 16;
  let dataStart = -1;
  let dataLength = 0;

  let offset = 12;
  while (offset + 8 <= wavBuf.length) {
    const chunkId = wavBuf.toString('ascii', offset, offset + 4);
    const chunkSize = wavBuf.readUInt32LE(offset + 4);
    const bodyStart = offset + 8;

    if (chunkId === 'fmt ' && bodyStart + 16 <= wavBuf.length) {
      channels = Math.max(1, wavBuf.readUInt16LE(bodyStart + 2));
      sampleRate = wavBuf.readUInt32LE(bodyStart + 4) || TARGET_PCM_SAMPLE_RATE;
      bitsPerSample = wavBuf.readUInt16LE(bodyStart + 14) || 16;
    } else if (chunkId === 'data') {
      dataStart = bodyStart;
      const remaining = wavBuf.length - bodyStart;
      dataLength =
        chunkSize === 0 || chunkSize === 0xffffffff
          ? remaining
          : Math.min(chunkSize, remaining);
      break;
    }

    const paddedSize = chunkSize + (chunkSize % 2);
    offset = bodyStart + paddedSize;
  }

  if (dataStart < 0 || dataLength <= 0) {
    return Buffer.alloc(0);
  }

  const rawData = wavBuf.subarray(dataStart, dataStart + dataLength);
  if (bitsPerSample !== 16) {
    const evenLen = rawData.length - (rawData.length % 2);
    return rawData.subarray(0, evenLen);
  }

  const bytesPerFrame = channels * 2;
  const frameCount = Math.floor(rawData.length / bytesPerFrame);
  if (frameCount === 0) return Buffer.alloc(0);

  if (channels === 1 && sampleRate === TARGET_PCM_SAMPLE_RATE) {
    return rawData.subarray(0, frameCount * 2);
  }

  // Convert to mono Int16 at source rate
  const monoSamples = new Int16Array(frameCount);
  if (channels === 1) {
    for (let i = 0; i < frameCount; i++) {
      monoSamples[i] = rawData.readInt16LE(i * 2);
    }
  } else {
    for (let i = 0; i < frameCount; i++) {
      let sum = 0;
      const base = i * bytesPerFrame;
      for (let c = 0; c < channels; c++) {
        sum += rawData.readInt16LE(base + c * 2);
      }
      monoSamples[i] = Math.round(sum / channels);
    }
  }

  if (sampleRate === TARGET_PCM_SAMPLE_RATE) {
    return Buffer.from(monoSamples.buffer, monoSamples.byteOffset, monoSamples.byteLength);
  }

  // Linear resample mono PCM16 to 24kHz so Web Audio playback pitch and duration match accurately
  const ratio = sampleRate / TARGET_PCM_SAMPLE_RATE;
  const outFrames = Math.max(1, Math.round(frameCount / ratio));
  const outBuf = Buffer.allocUnsafe(outFrames * 2);
  for (let i = 0; i < outFrames; i++) {
    const srcPos = i * ratio;
    const idx = Math.floor(srcPos);
    const frac = srcPos - idx;
    const s0 = monoSamples[Math.min(idx, frameCount - 1)];
    const s1 = monoSamples[Math.min(idx + 1, frameCount - 1)];
    const interpolated = Math.max(-32768, Math.min(32767, Math.round(s0 + (s1 - s0) * frac)));
    outBuf.writeInt16LE(interpolated, i * 2);
  }
  return outBuf;
}

function buildWavFromPcm24k(pcmBuf: Buffer): Buffer {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + pcmBuf.length, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM linear format
  header.writeUInt16LE(1, 22); // Mono
  header.writeUInt32LE(TARGET_PCM_SAMPLE_RATE, 24);
  header.writeUInt32LE(TARGET_PCM_SAMPLE_RATE * 2, 28);
  header.writeUInt16LE(2, 32); // Block align
  header.writeUInt16LE(16, 34); // Bits per sample
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(pcmBuf.length, 40);
  return Buffer.concat([header, pcmBuf]);
}

async function synthesizeSarvamSegmentWav(
  text: string,
  sarvamLang: string,
  voiceStyle?: 'soothing' | 'calm'
): Promise<Buffer> {
  const apiKey = getSarvamApiKey();
  if (!apiKey) {
    throw new Error('SARVAM_API_KEY unavailable');
  }

  const preferredSpeaker = voiceStyle === 'soothing' ? 'kavitha' : 'priya';
  const pace = voiceStyle === 'soothing' ? 0.94 : 0.98;

  const payloadAttempts: Array<Record<string, unknown>> = [
    {
      text,
      target_language_code: sarvamLang,
      speaker: preferredSpeaker,
      model: 'bulbul:v3',
      speech_sample_rate: TARGET_PCM_SAMPLE_RATE,
      pace,
      temperature: 0.6,
    },
    {
      text,
      target_language_code: sarvamLang,
      speaker: 'shubh',
      model: 'bulbul:v3',
      speech_sample_rate: TARGET_PCM_SAMPLE_RATE,
      pace,
    },
    {
      inputs: [text],
      target_language_code: sarvamLang,
      speaker: 'anushka',
      model: 'bulbul:v2',
      speech_sample_rate: TARGET_PCM_SAMPLE_RATE,
      pace,
    },
  ];

  let lastStatus = 0;

  for (let i = 0; i < payloadAttempts.length; i++) {
    const res = await fetch(SARVAM_TTS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': apiKey,
      },
      body: JSON.stringify(payloadAttempts[i]),
      signal: AbortSignal.timeout(10_000),
    });

    lastStatus = res.status;
    if (res.ok) {
      const json = (await res.json()) as { audios?: string[] };
      const audioB64 = json?.audios?.[0];
      if (!audioB64) {
        throw new Error('Sarvam TTS returned empty audio payload.');
      }
      return Buffer.from(audioB64, 'base64');
    }

    // Retry alternative payload shapes only for schema/parameter mismatches (400/422)
    if (res.status !== 400 && res.status !== 422) {
      break;
    }
  }

  throw new Error(`Sarvam TTS request failed with status ${lastStatus}`);
}

export async function generateSarvamSpeechWav(params: {
  text: string;
  languageName: string;
  languageCode?: string;
  voiceStyle?: 'soothing' | 'calm';
}): Promise<{ audioBase64: string; mimeType: string } | null> {
  const apiKey = getSarvamApiKey();
  const sarvamLang = resolveSarvamLanguageCode({
    languageCode: params.languageCode,
    languageName: params.languageName,
  });
  if (!apiKey || !sarvamLang) return null;

  const cleanText = params.text.trim();
  if (!cleanText) return null;

  const style = params.voiceStyle ?? 'calm';
  const cacheKey = makeCacheKey('sarvam-wav-v3', sarvamLang, style, cleanText);
  const hit = getLru(sarvamWavCache, cacheKey);
  if (hit) return hit;

  const textChunks = splitTextForSarvam(cleanText, 1600, 1800);
  if (textChunks.length === 0) return null;

  const wavBuffers = await Promise.all(
    textChunks.map((chunk) => synthesizeSarvamSegmentWav(chunk, sarvamLang, style))
  );
  const pcmSegments = wavBuffers.map((wavBuf) => wavBufferToMono24kPcm16(wavBuf));
  const fullPcm = Buffer.concat(pcmSegments);
  if (fullPcm.length === 0) return null;

  const fullWav = buildWavFromPcm24k(fullPcm);
  const result = {
    audioBase64: fullWav.toString('base64'),
    mimeType: 'audio/wav',
  };
  setLru(sarvamWavCache, cacheKey, result);
  return result;
}

export async function* streamSarvamSpeechPcmChunks(params: {
  text: string;
  languageName: string;
  languageCode?: string;
  voiceStyle?: 'soothing' | 'calm';
}): AsyncGenerator<string, void, unknown> {
  const apiKey = getSarvamApiKey();
  const sarvamLang = resolveSarvamLanguageCode({
    languageCode: params.languageCode,
    languageName: params.languageName,
  });
  if (!apiKey || !sarvamLang) return;

  const cleanText = params.text.trim();
  if (!cleanText) return;

  const style = params.voiceStyle ?? 'calm';
  const cacheKey = makeCacheKey('sarvam-pcm-v3', sarvamLang, style, cleanText);
  const cachedFrames = getLru(sarvamPcmChunkCache, cacheKey);
  if (cachedFrames && cachedFrames.length > 0) {
    for (const frame of cachedFrames) {
      yield frame;
    }
    return;
  }

  const textChunks = splitTextForSarvam(cleanText, 550, 1400);
  if (textChunks.length === 0) return;

  const collectedFrames: string[] = [];
  let nextPromise: Promise<Buffer> | null = synthesizeSarvamSegmentWav(
    textChunks[0],
    sarvamLang,
    style
  );

  for (let i = 0; i < textChunks.length; i++) {
    const currentPromise =
      nextPromise ?? synthesizeSarvamSegmentWav(textChunks[i], sarvamLang, style);
    nextPromise =
      i + 1 < textChunks.length
        ? synthesizeSarvamSegmentWav(textChunks[i + 1], sarvamLang, style)
        : null;

    // Prevent unhandled rejection if an earlier chunk fails while prefetching next chunk
    nextPromise?.catch(() => {});

    const wavBuf = await currentPromise;
    const pcm24k = wavBufferToMono24kPcm16(wavBuf);

    for (let offset = 0; offset < pcm24k.length; offset += STREAM_PCM_FRAME_BYTES) {
      const end = Math.min(offset + STREAM_PCM_FRAME_BYTES, pcm24k.length);
      const alignedEnd = end - ((end - offset) % 2);
      if (alignedEnd <= offset) continue;
      const frameB64 = pcm24k.subarray(offset, alignedEnd).toString('base64');
      collectedFrames.push(frameB64);
      yield frameB64;
    }
  }

  if (collectedFrames.length > 0) {
    setLru(sarvamPcmChunkCache, cacheKey, collectedFrames);
  }
}

function normalizeAudioMime(rawMime: string | undefined): { mime: string; ext: string } {
  const base = (rawMime || 'audio/webm').split(';')[0].trim().toLowerCase();
  if (base.includes('wav')) return { mime: 'audio/wav', ext: 'wav' };
  if (base.includes('mpeg') || base.includes('mp3')) return { mime: 'audio/mpeg', ext: 'mp3' };
  if (base.includes('ogg') || base.includes('opus')) return { mime: 'audio/ogg', ext: 'ogg' };
  if (base.includes('mp4') || base.includes('m4a')) return { mime: 'audio/mp4', ext: 'm4a' };
  if (base.includes('aac')) return { mime: 'audio/aac', ext: 'aac' };
  if (base.includes('flac')) return { mime: 'audio/flac', ext: 'flac' };
  return { mime: 'audio/webm', ext: 'webm' };
}

export async function transcribeAudioWithSarvam(params: {
  audioBase64: string;
  mimeType: string;
  languageName: string;
  languageCode?: string;
}): Promise<string | null> {
  const apiKey = getSarvamApiKey();
  if (!apiKey) return null;

  const sarvamLang = resolveSarvamLanguageCode({
    languageCode: params.languageCode,
    languageName: params.languageName,
  });
  // Preserve native non-Sarvam scripts (Urdu, Assamese, Santali, etc.) via Gemini fallback
  if (!sarvamLang) return null;

  const cleanBase64 = stripDataUrlPrefix(params.audioBase64);
  if (!cleanBase64) return null;

  const audioBuffer = Buffer.from(cleanBase64, 'base64');
  if (audioBuffer.length === 0 || audioBuffer.length > MAX_STT_BYTES) {
    return null;
  }

  const { mime, ext } = normalizeAudioMime(params.mimeType);
  const cacheKey = makeCacheKey('sarvam-stt-v2', sarvamLang, mime, cleanBase64);
  const hit = getLru(sarvamSttCache, cacheKey);
  if (hit) return hit;

  const sttModels = ['saaras:v4', 'saaras:v3', 'saarika:v2.5'] as const;

  for (const model of sttModels) {
    const formData = new FormData();
    const audioBlob = new Blob([audioBuffer], { type: mime });
    formData.append('file', audioBlob, `patient-audio.${ext}`);
    formData.append('model', model);
    formData.append('language_code', sarvamLang);
    if (model.startsWith('saaras:')) {
      formData.append('mode', 'transcribe');
    }

    const res = await fetch(SARVAM_STT_URL, {
      method: 'POST',
      headers: {
        'api-subscription-key': apiKey,
      },
      body: formData,
      signal: AbortSignal.timeout(11_000),
    });

    if (res.ok) {
      const json = (await res.json()) as { transcript?: string };
      const transcript = json?.transcript?.trim();
      if (transcript) {
        setLru(sarvamSttCache, cacheKey, transcript);
        return transcript;
      }
      return null;
    }

    if (res.status !== 400 && res.status !== 422) {
      throw new Error(`Sarvam STT failed with status ${res.status}`);
    }
  }

  return null;
}
