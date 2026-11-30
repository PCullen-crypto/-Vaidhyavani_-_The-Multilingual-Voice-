import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {
  clearGeminiResponseCache,
  generateVernacularSpeechWithGemini,
  isGeminiConfigured,
  streamDialectSymptomsWithGemini,
  streamVernacularSpeechChunks,
  streamVoiceSymptomsWithGemini,
  transcribeAudioWithGemini,
  translateDialectSymptomsWithGemini,
  translateVoiceSymptomsWithGemini,
} from './server/gemini.ts';
import {
  clearSarvamCaches,
  generateSarvamSpeechWav,
  isSarvamConfigured,
  streamSarvamSpeechPcmChunks,
  transcribeAudioWithSarvam,
} from './server/sarvam.ts';
import { addConsultation } from './server/store.ts';
import type { ConsultationRecord } from './src/types/healthcare.ts';
import { normalizeEmergencyHelplinesForSpeech } from './src/utils/holisticSpeechBuilder.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '30mb' }));
app.use(express.urlencoded({ extended: false }));

// Health check (strictly booleans only; never expose secrets)
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'VaidyaVani API',
    voiceProviders: {
      sarvamConfigured: isSarvamConfigured(),
      geminiConfigured: isGeminiConfigured(),
    },
  });
});

async function trySarvamTranscription(params: {
  audioBase64: string;
  mimeType: string;
  languageName: string;
  languageCode?: string;
}): Promise<string | null> {
  if (!isSarvamConfigured()) return null;
  try {
    return await transcribeAudioWithSarvam(params);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Sarvam STT unavailable';
    console.warn(`[Voice Fallback] Sarvam STT unavailable (${msg}); falling back to Gemini.`);
    return null;
  }
}

function beginNdjsonStream(res: express.Response) {
  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();
  return (payload: Record<string, unknown>) => {
    if (!res.destroyed) {
      res.write(JSON.stringify(payload) + '\n');
    }
  };
}

// 1. Dialect Symptom Translator
app.post('/api/symptoms/translate', async (req, res) => {
  try {
    const {
      transcript,
      patientName,
      ageGroup,
      languageCode,
      languageName,
      nativeName,
    } = req.body as {
      transcript?: string;
      patientName?: string;
      ageGroup?: string;
      languageCode?: string;
      languageName?: string;
      nativeName?: string;
    };

    if (!transcript || !transcript.trim()) {
      res.status(400).json({ error: 'Please speak or type your symptoms first.' });
      return;
    }

    const analysis = await translateDialectSymptomsWithGemini({
      transcript: transcript.trim(),
      ageGroup: ageGroup || 'Adult',
      languageCode: languageCode || 'te',
      languageName: languageName || 'Telugu',
      nativeName: nativeName || 'తెలుగు',
    });

    const record: ConsultationRecord = {
      id: `cons-${Date.now()}`,
      createdAt: new Date().toISOString(),
      patientName: patientName?.trim() || 'Anonymous Patient',
      ageGroup: ageGroup?.trim() || 'Adult',
      languageCode: languageCode || 'te',
      languageName: languageName || 'Telugu',
      nativeLanguageName: nativeName || 'తెలుగు',
      dialectTranscript: transcript.trim(),
      vernacularGuidance: analysis.vernacularGuidance,
      redFlagsDetected: analysis.redFlagsDetected,
      clinicalSummary: analysis.clinicalSummary,
      status: analysis.redFlagsDetected ? 'Escalated' : 'Pending Review',
      source: 'Voice Web App',
    };

    addConsultation(record);

    res.json({
      id: record.id,
      ...analysis,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to translate symptoms.';
    const status = /key not set/i.test(message) ? 503 : 500;
    res.status(status).json({ error: message });
  }
});

// 1b. Single-call Dialect Voice Recording/Upload -> Triage
app.post('/api/symptoms/voice', async (req, res) => {
  try {
    const {
      audioBase64,
      mimeType,
      patientName,
      ageGroup,
      languageCode,
      languageName,
      nativeName,
    } = req.body as {
      audioBase64?: string;
      mimeType?: string;
      patientName?: string;
      ageGroup?: string;
      languageCode?: string;
      languageName?: string;
      nativeName?: string;
    };

    if (!audioBase64) {
      res.status(400).json({ error: 'Voice recording or audio upload is required.' });
      return;
    }

    const effectiveLangName = languageName || 'Telugu';
    const effectiveNativeName = nativeName || 'తెలుగు';
    const effectiveAge = ageGroup || 'Adult';
    const effectiveMime = mimeType || 'audio/webm';

    let analysis: Awaited<ReturnType<typeof translateVoiceSymptomsWithGemini>> | null = null;
    const sarvamTranscript = await trySarvamTranscription({
      audioBase64,
      mimeType: effectiveMime,
      languageName: effectiveLangName,
      languageCode,
    });

    if (sarvamTranscript) {
      const textAnalysis = await translateDialectSymptomsWithGemini({
        transcript: sarvamTranscript,
        ageGroup: effectiveAge,
        languageCode: languageCode || 'te',
        languageName: effectiveLangName,
        nativeName: effectiveNativeName,
      });
      analysis = { transcript: sarvamTranscript, ...textAnalysis };
    } else {
      analysis = await translateVoiceSymptomsWithGemini({
        audioBase64,
        mimeType: effectiveMime,
        ageGroup: effectiveAge,
        languageCode: languageCode || 'te',
        languageName: effectiveLangName,
        nativeName: effectiveNativeName,
      });
    }

    const record: ConsultationRecord = {
      id: `cons-${Date.now()}`,
      createdAt: new Date().toISOString(),
      patientName: patientName?.trim() || 'Voice Patient',
      ageGroup: ageGroup?.trim() || 'Adult',
      languageCode: languageCode || 'te',
      languageName: effectiveLangName,
      nativeLanguageName: effectiveNativeName,
      dialectTranscript: analysis.transcript,
      vernacularGuidance: analysis.vernacularGuidance,
      redFlagsDetected: analysis.redFlagsDetected,
      clinicalSummary: analysis.clinicalSummary,
      status: analysis.redFlagsDetected ? 'Escalated' : 'Pending Review',
      source: 'Voice Web App',
    };

    addConsultation(record);

    res.json({
      id: record.id,
      ...analysis,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to process voice symptoms.';
    const status = /key not set/i.test(message) ? 503 : 500;
    res.status(status).json({ error: message });
  }
});

// 1c. Streaming Dialect Symptom Translator
app.post('/api/symptoms/stream', async (req, res) => {
  const {
    transcript,
    patientName,
    ageGroup,
    languageCode,
    languageName,
    nativeName,
  } = req.body as {
    transcript?: string;
    patientName?: string;
    ageGroup?: string;
    languageCode?: string;
    languageName?: string;
    nativeName?: string;
  };
  if (!transcript || !transcript.trim()) {
    res.status(400).json({ error: 'Please speak or type your symptoms first.' });
    return;
  }
  const writeEvent = beginNdjsonStream(res);
  try {
    await streamDialectSymptomsWithGemini(
      {
        transcript: transcript.trim(),
        ageGroup: ageGroup || 'Adult',
        languageCode: languageCode || 'te',
        languageName: languageName || 'Telugu',
        nativeName: nativeName || 'తెలుగు',
      },
      {
        onPartialSummary: (summary) => writeEvent({ type: 'partial_summary', summary }),
        onSummaryDone: (summary) => writeEvent({ type: 'summary_done', summary }),
        onResult: (analysis) => {
          const record: ConsultationRecord = {
            id: `cons-${Date.now()}`,
            createdAt: new Date().toISOString(),
            patientName: patientName?.trim() || 'Anonymous Patient',
            ageGroup: ageGroup?.trim() || 'Adult',
            languageCode: languageCode || 'te',
            languageName: languageName || 'Telugu',
            nativeLanguageName: nativeName || 'తెలుగు',
            dialectTranscript: transcript.trim(),
            vernacularGuidance: analysis.vernacularGuidance,
            redFlagsDetected: analysis.redFlagsDetected,
            clinicalSummary: analysis.clinicalSummary,
            status: analysis.redFlagsDetected ? 'Escalated' : 'Pending Review',
            source: 'Voice Web App',
          };
          addConsultation(record);
          writeEvent({ type: 'result', data: { id: record.id, ...analysis } });
        },
      }
    );
  } catch (err) {
    writeEvent({
      type: 'error',
      error: err instanceof Error ? err.message : 'Failed to translate symptoms.',
    });
  } finally {
    res.end();
  }
});

// 1d. Streaming Voice Recording/Upload -> Triage
app.post('/api/symptoms/voice-stream', async (req, res) => {
  const {
    audioBase64,
    mimeType,
    patientName,
    ageGroup,
    languageCode,
    languageName,
    nativeName,
  } = req.body as {
    audioBase64?: string;
    mimeType?: string;
    patientName?: string;
    ageGroup?: string;
    languageCode?: string;
    languageName?: string;
    nativeName?: string;
  };
  if (!audioBase64) {
    res.status(400).json({ error: 'Voice recording or audio upload is required.' });
    return;
  }
  const writeEvent = beginNdjsonStream(res);
  try {
    const effectiveLangName = languageName || 'Telugu';
    const effectiveNativeName = nativeName || 'తెలుగు';
    const effectiveAge = ageGroup || 'Adult';
    const effectiveMime = mimeType || 'audio/webm';

    const sarvamTranscript = await trySarvamTranscription({
      audioBase64,
      mimeType: effectiveMime,
      languageName: effectiveLangName,
      languageCode,
    });

    const emitResult = (analysis: Awaited<ReturnType<typeof translateVoiceSymptomsWithGemini>>) => {
      const record: ConsultationRecord = {
        id: `cons-${Date.now()}`,
        createdAt: new Date().toISOString(),
        patientName: patientName?.trim() || 'Voice Patient',
        ageGroup: ageGroup?.trim() || 'Adult',
        languageCode: languageCode || 'te',
        languageName: effectiveLangName,
        nativeLanguageName: effectiveNativeName,
        dialectTranscript: analysis.transcript,
        vernacularGuidance: analysis.vernacularGuidance,
        redFlagsDetected: analysis.redFlagsDetected,
        clinicalSummary: analysis.clinicalSummary,
        status: analysis.redFlagsDetected ? 'Escalated' : 'Pending Review',
        source: 'Voice Web App',
      };
      addConsultation(record);
      writeEvent({ type: 'result', data: { id: record.id, ...analysis } });
    };

    if (sarvamTranscript) {
      await streamDialectSymptomsWithGemini(
        {
          transcript: sarvamTranscript,
          ageGroup: effectiveAge,
          languageCode: languageCode || 'te',
          languageName: effectiveLangName,
          nativeName: effectiveNativeName,
        },
        {
          onPartialSummary: (summary) => writeEvent({ type: 'partial_summary', summary }),
          onSummaryDone: (summary) => writeEvent({ type: 'summary_done', summary }),
          onResult: (textAnalysis) =>
            emitResult({ transcript: sarvamTranscript, ...textAnalysis }),
        }
      );
    } else {
      await streamVoiceSymptomsWithGemini(
        {
          audioBase64,
          mimeType: effectiveMime,
          ageGroup: effectiveAge,
          languageCode: languageCode || 'te',
          languageName: effectiveLangName,
          nativeName: effectiveNativeName,
        },
        {
          onPartialSummary: (summary) => writeEvent({ type: 'partial_summary', summary }),
          onSummaryDone: (summary) => writeEvent({ type: 'summary_done', summary }),
          onResult: emitResult,
        }
      );
    }
  } catch (err) {
    writeEvent({
      type: 'error',
      error: err instanceof Error ? err.message : 'Failed to process voice symptoms.',
    });
  } finally {
    res.end();
  }
});

// 2. Indian-Language Natural Text-to-Speech (Sarvam AI primary, Gemini fallback; WAV output)
app.post('/api/tts', async (req, res) => {
  try {
    const { text, languageName, languageCode, voiceStyle } = req.body as {
      text?: string;
      languageName?: string;
      languageCode?: string;
      voiceStyle?: 'soothing' | 'calm';
    };
    if (!text || !text.trim()) {
      res.status(400).json({ error: 'Text for speech synthesis is required.' });
      return;
    }
    const cleanText = normalizeEmergencyHelplinesForSpeech(
      text.trim().slice(0, 8000),
      languageCode || 'te'
    );
    const effectiveLang = languageName || 'Telugu';

    if (isSarvamConfigured()) {
      try {
        const sarvamSpeech = await generateSarvamSpeechWav({
          text: cleanText,
          languageName: effectiveLang,
          languageCode,
          voiceStyle,
        });
        if (sarvamSpeech) {
          res.json(sarvamSpeech);
          return;
        }
      } catch (sarvamErr) {
        const msg = sarvamErr instanceof Error ? sarvamErr.message : 'Sarvam TTS unavailable';
        console.warn(`[Voice Fallback] Sarvam TTS unavailable (${msg}); falling back to Gemini.`);
      }
    }

    if (!isGeminiConfigured()) {
      res.status(503).json({ error: 'API key not set' });
      return;
    }

    const speech = await generateVernacularSpeechWithGemini({
      text: cleanText,
      languageName: effectiveLang,
      voiceStyle,
    });
    res.json(speech);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate speech audio.';
    res.status(500).json({ error: message });
  }
});

// 2b. Streaming Natural Text-to-Speech (Sarvam AI primary -> Gemini fallback; NDJSON stream of 24kHz L16 PCM frames)
app.post('/api/tts/stream', async (req, res) => {
  try {
    const { text, languageName, languageCode, voiceStyle } = req.body as {
      text?: string;
      languageName?: string;
      languageCode?: string;
      voiceStyle?: 'soothing' | 'calm';
    };
    if (!text || !text.trim()) {
      res.status(400).json({ error: 'Text for speech synthesis is required.' });
      return;
    }

    const cleanText = normalizeEmergencyHelplinesForSpeech(
      text.trim().slice(0, 8000),
      languageCode || 'te'
    );
    const effectiveLang = languageName || 'Telugu';
    let headersFlushed = false;

    const flushNdjsonHeaders = () => {
      if (!headersFlushed) {
        res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders?.();
        headersFlushed = true;
      }
    };

    if (isSarvamConfigured()) {
      try {
        const sarvamStream = streamSarvamSpeechPcmChunks({
          text: cleanText,
          languageName: effectiveLang,
          languageCode,
          voiceStyle,
        });
        for await (const audioData of sarvamStream) {
          if (res.destroyed) break;
          flushNdjsonHeaders();
          res.write(JSON.stringify({ audio: audioData }) + '\n');
        }
        if (headersFlushed || res.destroyed) {
          res.end();
          return;
        }
      } catch (sarvamErr) {
        if (headersFlushed) {
          res.end();
          return;
        }
        const msg = sarvamErr instanceof Error ? sarvamErr.message : 'Sarvam stream unavailable';
        console.warn(`[Voice Fallback] Sarvam stream unavailable (${msg}); falling back to Gemini.`);
      }
    }

    if (!isGeminiConfigured()) {
      res.status(503).json({ error: 'API key not set' });
      return;
    }

    const stream = streamVernacularSpeechChunks({
      text: cleanText,
      languageName: effectiveLang,
      voiceStyle,
    });

    for await (const audioData of stream) {
      if (res.destroyed) break;
      flushNdjsonHeaders();
      res.write(JSON.stringify({ audio: audioData }) + '\n');
    }
    res.end();
  } catch (err) {
    if (!res.headersSent) {
      const message = err instanceof Error ? err.message : 'Failed to stream speech audio.';
      res.status(500).json({ error: message });
    } else {
      res.end();
    }
  }
});

// 3. Audio Transcription (Sarvam AI STT primary, Gemini STT fallback)
app.post('/api/transcribe', async (req, res) => {
  try {
    const { audioBase64, mimeType, languageCode, languageName, nativeName } = req.body as {
      audioBase64?: string;
      mimeType?: string;
      languageCode?: string;
      languageName?: string;
      nativeName?: string;
    };
    if (!audioBase64) {
      res.status(400).json({ error: 'Audio recording is required.' });
      return;
    }

    const effectiveLangName = languageName || 'Telugu';
    const effectiveNativeName = nativeName || 'తెలుగు';
    const effectiveMime = mimeType || 'audio/webm';

    const sarvamTranscript = await trySarvamTranscription({
      audioBase64,
      mimeType: effectiveMime,
      languageName: effectiveLangName,
      languageCode,
    });
    if (sarvamTranscript) {
      res.json({ transcript: sarvamTranscript });
      return;
    }

    const transcript = await transcribeAudioWithGemini({
      audioBase64,
      mimeType: effectiveMime,
      languageName: effectiveLangName,
      nativeName: effectiveNativeName,
    });
    res.json({ transcript });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to transcribe audio.';
    const status = /key not set/i.test(message) ? 503 : 500;
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  clearGeminiResponseCache();
  clearSarvamCaches();
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(process.cwd(), 'dist'));
  const httpServer = http.createServer(app);

  if (isProd) {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`VaidyaVani server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
