import { useCallback, useEffect, useRef, useState } from 'react';
import type { IndianLanguage } from '../types/healthcare';
import { normalizeEmergencyHelplinesForSpeech } from '../utils/holisticSpeechBuilder';
import { getOfflineTtsAudio, saveOfflineTtsAudio } from '../utils/offlineHealthStore';

const PCM_SAMPLE_RATE = 24000;

function splitSpeechIntoChunks(text: string, maxChars = 2400): string[] {
  const normalized = text.trim();
  if (!normalized) return [];
  if (normalized.length <= maxChars) return [normalized];

  const paragraphs = normalized
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  const pushSentence = (sentence: string) => {
    const s = sentence.trim();
    if (!s) return;
    if (s.length > maxChars) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      for (let i = 0; i < s.length; i += maxChars) {
        chunks.push(s.slice(i, i + maxChars).trim());
      }
      return;
    }
    if (!current) {
      current = s;
    } else if (current.length + 1 + s.length <= maxChars) {
      current = `${current} ${s}`;
    } else {
      chunks.push(current);
      current = s;
    }
  };

  for (const para of paragraphs) {
    if (para.length <= maxChars) {
      if (!current) {
        current = para;
      } else if (current.length + 1 + para.length <= maxChars) {
        current = `${current} ${para}`;
      } else {
        chunks.push(current);
        current = para;
      }
      continue;
    }

    const sentences = para.split(/(?<=[.!?।؟])\s+/);
    for (const sentence of sentences) {
      pushSentence(sentence);
    }
  }

  if (current) {
    chunks.push(current);
  }

  return chunks;
}

function decodeBase64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function pcm16ToFloat32(bytes: Uint8Array, leftoverByte: number | null): {
  samples: Float32Array;
  nextLeftover: number | null;
} {
  let merged = bytes;
  if (leftoverByte !== null) {
    merged = new Uint8Array(bytes.length + 1);
    merged[0] = leftoverByte;
    merged.set(bytes, 1);
  }

  const evenLength = merged.length - (merged.length % 2);
  const nextLeftover = merged.length % 2 === 1 ? merged[merged.length - 1] : null;
  const sampleCount = evenLength / 2;
  const samples = new Float32Array(sampleCount);

  const view = new DataView(merged.buffer, merged.byteOffset, evenLength);
  for (let i = 0; i < sampleCount; i++) {
    samples[i] = view.getInt16(i * 2, true) / 32768;
  }

  return { samples, nextLeftover };
}

function encodeFloat32ToWavDataUrl(samples: Float32Array, sampleRate: number): string {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

export function useHealingVoice() {
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);
  const bufferCacheRef = useRef<Map<string, AudioBuffer>>(new Map());
  const urlCacheRef = useRef<Map<string, string>>(new Map());
  const requestIdRef = useRef(0);
  const isPausedRef = useRef(false);
  const ttsKeyMissingRef = useRef(false);
  const resumeResolversRef = useRef<Array<() => void>>([]);

  const resolveResumeWaiters = useCallback(() => {
    const waiters = resumeResolversRef.current.splice(0);
    for (const resolve of waiters) {
      resolve();
    }
  }, []);

  const waitWhilePaused = useCallback((myReqId: number) => {
    if (!isPausedRef.current || requestIdRef.current !== myReqId) {
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      resumeResolversRef.current.push(resolve);
    });
  }, []);

  const getOrCreateAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      try {
        audioCtxRef.current = new AudioCtx({ sampleRate: PCM_SAMPLE_RATE });
      } catch {
        // Older iOS Safari fallback: native hardware sample rate; buffers auto-resample
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const stop = useCallback(() => {
    requestIdRef.current += 1;
    isPausedRef.current = false;
    resolveResumeWaiters();

    abortControllerRef.current?.abort();
    abortControllerRef.current = null;

    for (const src of activeSourcesRef.current) {
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    activeSourcesRef.current = [];

    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore iOS Safari speechSynthesis edge errors
      }
    }
    setIsLoadingAudio(false);
    setIsPlaying(false);
    setIsPaused(false);
    setActiveKey(null);
  }, [resolveResumeWaiters]);

  const pause = useCallback(() => {
    if (!activeKey || isPausedRef.current) return;
    isPausedRef.current = true;
    setIsPaused(true);
    setIsPlaying(false);

    if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
      void audioCtxRef.current.suspend().catch(() => {});
    }
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
          window.speechSynthesis.pause();
        }
      } catch {
        // Ignore browser speechSynthesis pause quirks
      }
    }
  }, [activeKey]);

  const resume = useCallback(() => {
    if (!activeKey || !isPausedRef.current) return;
    isPausedRef.current = false;
    setIsPaused(false);
    setIsPlaying(true);
    resolveResumeWaiters();

    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => {});
    }
    if (audioRef.current && audioRef.current.paused) {
      void audioRef.current.play().catch(() => {});
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch {
        // Ignore browser speechSynthesis resume quirks
      }
    }
  }, [activeKey, resolveResumeWaiters]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      // Pre-warm asynchronous browser voice list so soft voices are immediately ready
      const warmVoices = () => {
        try {
          window.speechSynthesis.getVoices();
        } catch {
          // Ignore browser voice query quirks
        }
      };
      warmVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', warmVoices);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', warmVoices);
        stop();
        if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
          audioCtxRef.current.close().catch(() => {});
        }
      };
    }

    return () => {
      stop();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stop]);

  const speakWithBrowserFallback = useCallback(
    (
      text: string,
      language: IndianLanguage,
      key?: string,
      myReqId?: number,
      voiceStyle: 'soothing' | 'calm' = 'calm'
    ) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }

      const chunks = splitSpeechIntoChunks(text, 240);
      if (chunks.length === 0) return;

      const reqToken = myReqId ?? requestIdRef.current;
      const itemKey = key ?? text.slice(0, 24);
      let matchedVoice: SpeechSynthesisVoice | undefined;

      try {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          const langPrefix = language.speechLang.split('-')[0].toLowerCase();
          const candidates = voices.filter((v) => {
            const vl = v.lang.toLowerCase();
            return vl === language.speechLang.toLowerCase() || vl.startsWith(langPrefix);
          });
          const indianEnglishPool = voices.filter((v) => v.lang.toLowerCase() === 'en-in');
          const englishPool = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
          const pool =
            candidates.length > 0
              ? candidates
              : indianEnglishPool.length > 0
                ? indianEnglishPool
                : englishPool.length > 0
                  ? englishPool
                  : voices;

          const softVoiceKeywords = [
            'natural',
            'neural',
            'wavenet',
            'online',
            'siri',
            'google',
            'samantha',
            'lekha',
            'veena',
            'vani',
            'shruti',
            'swara',
            'heera',
            'priya',
            'aditi',
            'kalpana',
            'raveena',
            'kanya',
            'neerja',
            'aria',
            'jenny',
            'ava',
            'sonia',
            'zoe',
            'nicky',
          ];
          const harshVoiceKeywords = ['espeak', 'compact', 'eloquence', 'albert', 'fred'];

          const scoreVoice = (v: SpeechSynthesisVoice) => {
            const name = v.name.toLowerCase();
            let score = v.lang.toLowerCase() === language.speechLang.toLowerCase() ? 12 : 6;
            for (const kw of softVoiceKeywords) {
              if (name.includes(kw)) score += 7;
            }
            for (const bad of harshVoiceKeywords) {
              if (name.includes(bad)) score -= 8;
            }
            if (!v.localService) score += 3;
            return score;
          };

          matchedVoice = [...pool].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
        }
      } catch {
        // Ignore voice lookup issues
      }

      void voiceStyle;
      let index = 0;

      const speakNext = () => {
        if (requestIdRef.current !== reqToken) return;
        if (index >= chunks.length) {
          setIsPlaying(false);
          setIsPaused(false);
          setActiveKey(null);
          return;
        }
        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        utterance.lang = matchedVoice?.lang || language.speechLang;
        utterance.rate = 0.96;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }
        utterance.onstart = () => {
          if (requestIdRef.current !== reqToken) return;
          setIsLoadingAudio(false);
          if (!isPausedRef.current) {
            setIsPlaying(true);
          }
          setActiveKey(itemKey);
        };
        utterance.onend = () => {
          if (requestIdRef.current !== reqToken) return;
          index += 1;
          speakNext();
        };
        utterance.onerror = () => {
          if (requestIdRef.current !== reqToken) return;
          setIsLoadingAudio(false);
          setIsPlaying(false);
          setIsPaused(false);
          setActiveKey(null);
        };
        try {
          window.speechSynthesis.speak(utterance);
        } catch {
          setIsLoadingAudio(false);
          setIsPlaying(false);
          setIsPaused(false);
          setActiveKey(null);
        }
      };

      speakNext();
    },
    []
  );

  const playAudioBuffer = useCallback(
    (
      ctx: AudioContext,
      buffer: AudioBuffer,
      myReqId: number
    ) => {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = 1.0;
      source.connect(ctx.destination);
      activeSourcesRef.current.push(source);
      source.onended = () => {
        if (requestIdRef.current !== myReqId) return;
        activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
        setIsPlaying(false);
        setIsPaused(false);
        setActiveKey(null);
      };
      setIsLoadingAudio(false);
      setIsPaused(false);
      setIsPlaying(true);
      source.start();
    },
    []
  );

  const playDataUrl = useCallback(
    async (
      dataUrl: string,
      trimmed: string,
      language: IndianLanguage,
      itemKey: string,
      myReqId: number,
      voiceStyle: 'soothing' | 'calm' = 'calm'
    ) => {
      if (requestIdRef.current !== myReqId) return false;
      const audio = new Audio(dataUrl);
      audio.setAttribute('playsinline', 'true');
      audio.playbackRate = 1.0;
      audioRef.current = audio;
      audio.onended = () => {
        if (requestIdRef.current !== myReqId) return;
        setIsPlaying(false);
        setIsPaused(false);
        setActiveKey(null);
      };
      audio.onerror = () => {
        if (requestIdRef.current !== myReqId) return;
        setIsPlaying(false);
        setIsPaused(false);
        setActiveKey(null);
        speakWithBrowserFallback(trimmed, language, itemKey, myReqId, voiceStyle);
      };
      setIsLoadingAudio(false);
      setIsPaused(false);
      setIsPlaying(true);
      try {
        await audio.play();
        return true;
      } catch {
        speakWithBrowserFallback(trimmed, language, itemKey, myReqId, voiceStyle);
        return false;
      }
    },
    [speakWithBrowserFallback]
  );

  const speak = useCallback(
    async (
      text: string,
      language: IndianLanguage,
      key?: string,
      options?: { voiceStyle?: 'soothing' | 'calm'; forceRestart?: boolean; skipRemoteTts?: boolean }
    ) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const spokenText = normalizeEmergencyHelplinesForSpeech(trimmed, language.code);

      const itemKey = key ?? spokenText.slice(0, 32);
      const voiceStyle = options?.voiceStyle ?? 'calm';

      if (!options?.forceRestart) {
        if (isPlaying && activeKey === itemKey) {
          stop();
          return;
        }
        if (isPaused && activeKey === itemKey) {
          resume();
          return;
        }
      }

      stop();
      const myReqId = ++requestIdRef.current;
      isPausedRef.current = false;
      setIsPaused(false);
      setActiveKey(itemKey);

      // Unlock AudioContext synchronously within the user gesture (critical for iOS Safari)
      const ctx = getOrCreateAudioContext();

      const cacheKey = `vv-voice-orig-v3::${language.code}::${spokenText}`;

      // 1. Instant 0ms playback from in-memory AudioBuffer or cached URL
      const cachedBuffer = bufferCacheRef.current.get(cacheKey);
      if (cachedBuffer && ctx) {
        playAudioBuffer(ctx, cachedBuffer, myReqId);
        return;
      }

      const cachedUrl = urlCacheRef.current.get(cacheKey);
      if (cachedUrl) {
        await playDataUrl(cachedUrl, spokenText, language, itemKey, myReqId, voiceStyle);
        return;
      }

      // 2. Durable Offline IndexedDB TTS Cache (replays saved guidance even without internet!)
      const offlineUrl = await getOfflineTtsAudio(cacheKey);
      if (requestIdRef.current !== myReqId) return;
      if (offlineUrl) {
        urlCacheRef.current.set(cacheKey, offlineUrl);
        await playDataUrl(offlineUrl, spokenText, language, itemKey, myReqId, voiceStyle);
        return;
      }

      // If offline or server TTS keys are not set, use native Web Speech immediately with zero wait
      if (
        options?.skipRemoteTts ||
        ttsKeyMissingRef.current ||
        (typeof navigator !== 'undefined' && navigator.onLine === false)
      ) {
        speakWithBrowserFallback(spokenText, language, itemKey, myReqId, voiceStyle);
        return;
      }

      // 3. Progressive chunked streaming PCM playback via /api/tts/stream
      const controller = new AbortController();
      abortControllerRef.current = controller;
      setIsLoadingAudio(true);

      const textChunks = splitSpeechIntoChunks(spokenText, 2400);
      let streamStartedAudio = false;
      let skipUnaryFallback = false;

      if (ctx) {
        try {
          let leftoverByte: number | null = null;
          let nextStartTime = 0;
          let firstChunkStarted = false;
          const collectedChunks: Float32Array[] = [];
          let totalSamples = 0;
          let lastSource: AudioBufferSourceNode | null = null;
          let allStreamsCompleted = false;

          const schedulePcmBase64 = (b64: string, addSectionGap: boolean) => {
            const bytes = decodeBase64ToBytes(b64);
            const { samples, nextLeftover } = pcm16ToFloat32(bytes, leftoverByte);
            leftoverByte = nextLeftover;
            if (samples.length === 0) return;

            collectedChunks.push(samples);
            totalSamples += samples.length;

            const buf = ctx.createBuffer(1, samples.length, PCM_SAMPLE_RATE);
            buf.getChannelData(0).set(samples);

            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.playbackRate.value = 1.0;
            src.connect(ctx.destination);

            const now = ctx.currentTime;
            if (!firstChunkStarted) {
              firstChunkStarted = true;
              streamStartedAudio = true;
              nextStartTime = now + 0.03;
              setIsLoadingAudio(false);
              if (!isPausedRef.current) {
                setIsPlaying(true);
              }
            } else {
              const gap = addSectionGap ? 0.25 : 0.01;
              if (nextStartTime < now) {
                nextStartTime = now + gap;
              } else if (addSectionGap) {
                nextStartTime += 0.22;
              }
            }

            src.start(nextStartTime);
            nextStartTime += buf.duration;
            activeSourcesRef.current.push(src);
            lastSource = src;

            src.onended = () => {
              activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== src);
              if (allStreamsCompleted && lastSource === src && requestIdRef.current === myReqId) {
                setIsPlaying(false);
                setIsPaused(false);
                setActiveKey(null);
              }
            };
          };

          const fetchTtsSegment = async (segmentText: string): Promise<Response> => {
            const segTimeout = new AbortController();
            const segTimer = window.setTimeout(() => segTimeout.abort(), 7_000);
            const onAbort = () => segTimeout.abort();
            controller.signal.addEventListener('abort', onAbort, { once: true });
            try {
              return await fetch('/api/tts/stream', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  text: segmentText,
                  languageCode: language.code,
                  languageName: language.englishName,
                  voiceStyle,
                }),
                signal: segTimeout.signal,
              });
            } finally {
              window.clearTimeout(segTimer);
              controller.signal.removeEventListener('abort', onAbort);
            }
          };

          let nextFetchPromise: Promise<Response> | null =
            textChunks.length > 0 ? fetchTtsSegment(textChunks[0]) : null;

          for (let chunkIdx = 0; chunkIdx < textChunks.length; chunkIdx++) {
            await waitWhilePaused(myReqId);
            if (requestIdRef.current !== myReqId) return;

            leftoverByte = null;
            let isFirstFrameOfSegment = chunkIdx > 0;

            const currentFetchPromise =
              nextFetchPromise ?? fetchTtsSegment(textChunks[chunkIdx]);
            nextFetchPromise =
              chunkIdx + 1 < textChunks.length
                ? fetchTtsSegment(textChunks[chunkIdx + 1])
                : null;

            const res = await currentFetchPromise;

            if (requestIdRef.current !== myReqId) return;
            if (res.status === 503) {
              ttsKeyMissingRef.current = true;
              skipUnaryFallback = true;
              throw new Error('TTS API key not set');
            }
            if (!res.ok || !res.body) {
              throw new Error('TTS stream unavailable');
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let lineBuffer = '';

            while (true) {
              const { done, value } = await reader.read();
              if (requestIdRef.current !== myReqId) return;
              if (value) {
                lineBuffer += decoder.decode(value, { stream: !done });
                let newlineIdx = lineBuffer.indexOf('\n');
                while (newlineIdx !== -1) {
                  const line = lineBuffer.slice(0, newlineIdx).trim();
                  lineBuffer = lineBuffer.slice(newlineIdx + 1);
                  if (line) {
                    try {
                      const parsed = JSON.parse(line) as { audio?: string };
                      if (parsed.audio) {
                        schedulePcmBase64(parsed.audio, isFirstFrameOfSegment);
                        isFirstFrameOfSegment = false;
                      }
                    } catch {
                      // Ignore malformed audio frame
                    }
                  }
                  newlineIdx = lineBuffer.indexOf('\n');
                }
              }
              if (done) break;
            }

            if (lineBuffer.trim()) {
              try {
                const parsed = JSON.parse(lineBuffer.trim()) as { audio?: string };
                if (parsed.audio) {
                  schedulePcmBase64(parsed.audio, isFirstFrameOfSegment);
                }
              } catch {
                // Ignore malformed trailing frame
              }
            }
          }

          allStreamsCompleted = true;

          if (totalSamples > 0) {
            const fullBuffer = ctx.createBuffer(1, totalSamples, PCM_SAMPLE_RATE);
            const channel = fullBuffer.getChannelData(0);
            let offset = 0;
            for (const c of collectedChunks) {
              channel.set(c, offset);
              offset += c.length;
            }
            if (bufferCacheRef.current.size > 30) {
              const oldest = bufferCacheRef.current.keys().next().value;
              if (oldest) bufferCacheRef.current.delete(oldest);
            }
            bufferCacheRef.current.set(cacheKey, fullBuffer);

            // Persist compact WAV asynchronously to IndexedDB for offline replay
            try {
              const wavDataUrl = encodeFloat32ToWavDataUrl(channel, PCM_SAMPLE_RATE);
              void saveOfflineTtsAudio(cacheKey, wavDataUrl);
            } catch {
              // Ignore encoding errors
            }

            if (activeSourcesRef.current.length === 0 && requestIdRef.current === myReqId) {
              setIsPlaying(false);
              setIsPaused(false);
              setActiveKey(null);
            }
            return;
          }
        } catch (err) {
          if (controller.signal.aborted || requestIdRef.current !== myReqId) {
            return;
          }
          // Fall through cleanly to immediate browser speech fallback if streaming TTS failed after playing 0 chunks
        }
      }

      // 4. Fallback: unary /api/tts WAV endpoint whenever streaming did not start audio
      if (!streamStartedAudio && !skipUnaryFallback && !ttsKeyMissingRef.current) {
        const unaryTimeout = new AbortController();
        const unaryTimer = window.setTimeout(() => unaryTimeout.abort(), 7_000);
        const onMainAbort = () => unaryTimeout.abort();
        controller.signal.addEventListener('abort', onMainAbort, { once: true });
        try {
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: spokenText,
              languageCode: language.code,
              languageName: language.englishName,
              voiceStyle,
            }),
            signal: unaryTimeout.signal,
          });

          if (requestIdRef.current !== myReqId) return;
          if (res.status === 503) {
            ttsKeyMissingRef.current = true;
            throw new Error('TTS API key not set');
          }
          if (!res.ok) throw new Error('TTS unavailable');

          const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
          if (!data.audioBase64) throw new Error('Missing audio payload');

          const dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
          urlCacheRef.current.set(cacheKey, dataUrl);
          void saveOfflineTtsAudio(cacheKey, dataUrl);

          await playDataUrl(dataUrl, spokenText, language, itemKey, myReqId, voiceStyle);
          return;
        } catch (err) {
          if (controller.signal.aborted || requestIdRef.current !== myReqId) {
            return;
          }
          void err;
        } finally {
          window.clearTimeout(unaryTimer);
          controller.signal.removeEventListener('abort', onMainAbort);
        }
      }

      setIsLoadingAudio(false);
      speakWithBrowserFallback(spokenText, language, itemKey, myReqId, voiceStyle);
    },
    [
      activeKey,
      getOrCreateAudioContext,
      isPaused,
      isPlaying,
      playAudioBuffer,
      playDataUrl,
      resume,
      speakWithBrowserFallback,
      stop,
      waitWhilePaused,
    ]
  );

  const clearTransientAudioCache = useCallback(() => {
    stop();
    bufferCacheRef.current.clear();
    urlCacheRef.current.clear();
  }, [stop]);

  return {
    isLoadingAudio,
    isPlaying,
    isPaused,
    activeKey,
    speak,
    pause,
    resume,
    stop,
    clearTransientAudioCache,
  };
}
