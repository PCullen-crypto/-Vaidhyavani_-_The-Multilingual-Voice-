import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileAudio,
  Loader2,
  Mic,
  MicOff,
  PhoneCall,
  Printer,
  Send,
  Stethoscope,
} from 'lucide-react';
import {
  ENGLISH_BASE_STRINGS,
  ENGLISH_LANGUAGE,
  formatBilingual,
  getLocalizedStrings,
} from '../../data/languages';
import type {
  IndianLanguage,
  SavedHealthRecord,
  SymptomTranslationResponse,
} from '../../types/healthcare';
import { readAudioFileAsDataUrl } from '../../utils/imageOptimizer';
import {
  buildImmediateEmergencySymptomResponse,
  detectImmediateEmergency,
  enforceEmergencySafetyPolicy,
} from '../../utils/emergencyTriage';
import { consumeNdjsonStream } from '../../utils/instantCache';
import {
  getSavedHealthRecords,
  inferConditionsFromSymptom,
  saveHealthRecord,
} from '../../utils/offlineHealthStore';
import {
  HERB_DRUG_INTERACTION_WARNING,
  analyzeActiveAndSavedMedicineSystems,
  buildSymptomCorpus,
} from '../../utils/medicineSystemDetector';
import {
  buildSymptomHolisticSpeech,
  localizeMultiSystemNotice,
} from '../../utils/holisticSpeechBuilder';
import {
  getEmergencyCallLabels,
  getSymptomWorsenAdvice,
  getWarningDoctorAdvice,
} from '../../utils/warningGuidance';
import { DoctorVisitPrintSheet } from '../DoctorVisitPrintSheet';
import { EmpatheticBanner } from '../EmpatheticBanner';
import { OfflineSavedRecordsPanel } from '../OfflineSavedRecordsPanel';
import { PostQuerySavePrompt, type PostQuerySaveStatus } from '../PostQuerySavePrompt';
import { RegionalDietPathyamCard } from '../RegionalDietPathyamCard';
import { VoicePlayerCard } from '../VoicePlayerCard';
import { WhatsAppSandboxCard } from '../WhatsAppSandboxCard';

interface SymptomTranslatorModuleProps {
  language: IndianLanguage;
  voice: {
    isLoadingAudio: boolean;
    isPlaying: boolean;
    isPaused: boolean;
    activeKey: string | null;
    speak: (
      text: string,
      language: IndianLanguage,
      key?: string,
      options?: { voiceStyle?: 'soothing' | 'calm'; forceRestart?: boolean; skipRemoteTts?: boolean }
    ) => void;
    pause: () => void;
    resume: () => void;
    stop: () => void;
  };
  activeSessionRecords?: SavedHealthRecord[];
  onActiveRecordUpdate?: (record: SavedHealthRecord) => void;
  onConsultationLogged?: () => void;
  onRecordsChanged?: () => void;
  onBeginNewSession?: () => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const SILENCE_AUTO_UPLOAD_MS = 4500;
const MAX_AUDIO_UPLOAD_BYTES = 20 * 1024 * 1024;

function resolveAudioUploadMime(file: File): string {
  if (file.type && file.type.startsWith('audio/')) {
    return file.type;
  }
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith('.wav')) return 'audio/wav';
  if (lowerName.endsWith('.mp3')) return 'audio/mpeg';
  if (lowerName.endsWith('.m4a') || lowerName.endsWith('.mp4')) return 'audio/mp4';
  if (lowerName.endsWith('.ogg') || lowerName.endsWith('.opus')) return 'audio/ogg';
  if (lowerName.endsWith('.aac')) return 'audio/aac';
  if (lowerName.endsWith('.flac')) return 'audio/flac';
  return 'audio/webm';
}

function formatAudioFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const SymptomTranslatorModule: React.FC<SymptomTranslatorModuleProps> = ({
  language,
  voice,
  activeSessionRecords = [],
  onActiveRecordUpdate,
  onConsultationLogged,
  onRecordsChanged,
  onBeginNewSession,
}) => {
  const strings = getLocalizedStrings(language.code);
  const emergencyCalls = getEmergencyCallLabels(language.code);
  const isEnglish = language.code === 'en';
  const [patientName, setPatientName] = useState('');
  const [ageGroup, setAgeGroup] = useState('Adult (18-59 yrs)');
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [streamingGuidance, setStreamingGuidance] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SymptomTranslationResponse | null>(null);
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);
  const [savedRefresh, setSavedRefresh] = useState(0);
  const [saveStatus, setSaveStatus] = useState<PostQuerySaveStatus>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [persistedRecords, setPersistedRecords] = useState<SavedHealthRecord[]>([]);
  const [uploadedAudioMeta, setUploadedAudioMeta] = useState<{
    name: string;
    sizeLabel: string;
  } | null>(null);
  const [aiKeyMissing, setAiKeyMissing] = useState(false);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);

  const audioUploadRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const autoUploadTimerRef = useRef<number | null>(null);
  const mediaSilenceIntervalRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const liveTranscriptRef = useRef('');
  const spokenTranscriptRef = useRef('');
  const voiceAutoSubmittedRef = useRef(false);
  const manualStopRef = useRef(false);
  const unmountedRef = useRef(false);
  const inFlightKeyRef = useRef<string | null>(null);

  const clearVoiceTimersAndAudio = () => {
    if (autoUploadTimerRef.current !== null) {
      window.clearTimeout(autoUploadTimerRef.current);
      autoUploadTimerRef.current = null;
    }
    if (mediaSilenceIntervalRef.current !== null) {
      window.clearInterval(mediaSilenceIntervalRef.current);
      mediaSilenceIntervalRef.current = null;
    }
    if (audioContextRef.current) {
      void audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
  };

  useEffect(() => {
    let mounted = true;
    void getSavedHealthRecords().then((recs) => {
      if (mounted) setPersistedRecords(recs);
    });
    return () => {
      mounted = false;
    };
  }, [savedRefresh, activeSessionRecords.length]);

  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2_000);
    fetch('/api/health', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            voiceProviders?: { sarvamConfigured?: boolean; geminiConfigured?: boolean };
          } | null
        ) => {
          if (!mounted || !data?.voiceProviders) return;
          const missing =
            !data.voiceProviders.geminiConfigured && !data.voiceProviders.sarvamConfigured;
          setAiKeyMissing(missing);
        }
      )
      .catch(() => {
        // Keep silent if offline; emergency triage & saved records still work
      })
      .finally(() => {
        window.clearTimeout(timer);
      });
    return () => {
      mounted = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      manualStopRef.current = true;
      clearVoiceTimersAndAudio();
      abortRef.current?.abort();
      if (recognitionRef.current) {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore stop errors on unmount
        }
        recognitionRef.current = null;
      }
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.onstop = null;
        if (mediaRecorderRef.current.state !== 'inactive') {
          try {
            mediaRecorderRef.current.stop();
          } catch {
            // Ignore stop errors on unmount
          }
        }
        mediaRecorderRef.current = null;
      }
    };
  }, []);

  const allKnownRecords = React.useMemo(() => {
    const map = new Map<string, SavedHealthRecord>();
    for (const r of persistedRecords) if (r?.id) map.set(r.id, r);
    for (const r of activeSessionRecords) if (r?.id) map.set(r.id, r);
    return Array.from(map.values());
  }, [persistedRecords, activeSessionRecords]);

  const beginModuleSession = () => {
    abortRef.current?.abort();
    onBeginNewSession?.();
    setResult(null);
    setStreamingGuidance('');
    setError(null);
    setActiveRecordId(null);
    setSaveStatus('idle');
    setSaveError(null);
    setUploadedAudioMeta(null);
    setPrintPreviewOpen(false);
  };

  const handleConfirmSave = async () => {
    if (!result) return;
    setSaveStatus('saving');
    setSaveError(null);
    try {
      const recId = `sym-${result.id || Date.now()}`;
      const record: SavedHealthRecord<SymptomTranslationResponse> = {
        id: recId,
        type: 'symptom',
        title:
          result.clinicalSummary?.chiefComplaint ||
          spokenTranscriptRef.current?.slice(0, 48) ||
          'Symptom Triage',
        subtitle: `${result.clinicalSummary?.severity || 'Mild'} · ${result.englishGuidance.slice(0, 75)}`,
        languageCode: language.code,
        createdAt: new Date().toISOString(),
        detectedConditions: inferConditionsFromSymptom(result),
        payload: result,
      };
      await saveHealthRecord<SymptomTranslationResponse>(record);
      onActiveRecordUpdate?.(record);
      setActiveRecordId(recId);
      setSavedRefresh((n) => n + 1);
      onRecordsChanged?.();
      setSaveStatus('saved');
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Unable to encrypt and save on this device.'
      );
      setSaveStatus('error');
    }
  };

  const handleDeclineSave = () => {
    setActiveRecordId(null);
    setSaveError(null);
    setSaveStatus('declined');
  };

  const submitVoiceBlobOneShot = async (
    blob: Blob,
    mime: string,
    fileLabel?: { name: string; sizeLabel: string }
  ) => {
    if (unmountedRef.current) return;
    const submissionKey = `voice:${language.code}:${ageGroup}:${blob.size}:${mime}`;
    if (inFlightKeyRef.current === submissionKey) return;

    clearVoiceTimersAndAudio();
    beginModuleSession();
    if (fileLabel) {
      setUploadedAudioMeta(fileLabel);
    }
    inFlightKeyRef.current = submissionKey;
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);

    try {
      const { dataUrl, mimeType } = await readAudioFileAsDataUrl(blob);
      const effectiveMime = mime || mimeType;

      await consumeNdjsonStream<SymptomTranslationResponse & { transcript?: string }>(
        '/api/symptoms/voice-stream',
        {
          audioBase64: dataUrl,
          mimeType: effectiveMime,
          patientName: patientName.trim() || 'Voice Patient',
          ageGroup,
          languageCode: language.code,
          languageName: language.englishName,
          nativeName: language.nativeName,
        },
        {
          onPartialSummary: (summary) => setStreamingGuidance(summary),
          onSummaryDone: (summary) => {
            setStreamingGuidance(summary);
          },
          onResult: (rawFinalData) => {
            const finalData = enforceEmergencySafetyPolicy(
              rawFinalData,
              language.code,
              language.englishName
            );
            if (finalData.transcript) {
              setTranscript(finalData.transcript);
              spokenTranscriptRef.current = finalData.transcript;
            }
            setResult(finalData);
            setStreamingGuidance('');
            setSaveStatus('pending');
            onConsultationLogged?.();
            const fullSpeech = buildSymptomHolisticSpeech(
              finalData,
              language,
              false,
              allKnownRecords
            );
            if (fullSpeech) {
              voice.speak(fullSpeech, language, `symptom-native-${finalData.id}`, {
                skipRemoteTts: aiKeyMissing,
              });
            }
          },
        },
        controller.signal
      );
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Unable to process voice audio.');
    } finally {
      if (abortRef.current === controller) {
        inFlightKeyRef.current = null;
        setLoading(false);
      }
    }
  };

  const submitTranscript = async (textOverride?: string) => {
    if (unmountedRef.current) return;
    const cleanText = (textOverride ?? transcript).trim();
    if (!cleanText) {
      setError('Please tap the microphone, upload a voice note, or type your symptoms.');
      return;
    }
    const submissionKey = `text:${language.code}:${ageGroup}:${cleanText}`;
    if (inFlightKeyRef.current === submissionKey) return;

    clearVoiceTimersAndAudio();
    if (textOverride) setTranscript(textOverride);
    spokenTranscriptRef.current = cleanText;

    beginModuleSession();

    const triggerInstantEmergency = (
      category: NonNullable<ReturnType<typeof detectImmediateEmergency>>
    ) => {
      const emergencyPayload = buildImmediateEmergencySymptomResponse({
        transcript: cleanText,
        category,
        languageCode: language.code,
        languageName: language.englishName,
        nativeName: language.nativeName,
      });
      const instantResult: SymptomTranslationResponse = {
        id: `cons-emg-${Date.now()}`,
        ...emergencyPayload,
      };
      setResult(instantResult);
      setStreamingGuidance('');
      setError(null);
      setLoading(false);
      setSaveStatus('pending');
      inFlightKeyRef.current = null;

      const fullSpeech = buildSymptomHolisticSpeech(
        instantResult,
        language,
        false,
        allKnownRecords
      );
      if (fullSpeech) {
        voice.speak(fullSpeech, language, `symptom-native-${instantResult.id}`, {
          skipRemoteTts: aiKeyMissing,
        });
      }

      // Log escalated case in background without waiting on AI or blocking UI
      void fetch('/api/symptoms/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: cleanText,
          patientName: patientName.trim() || 'Rural / Home Patient',
          ageGroup,
          languageCode: language.code,
          languageName: language.englishName,
          nativeName: language.nativeName,
          source: 'Voice Web App',
        }),
        signal: AbortSignal.timeout(3_000),
      })
        .then((res) => {
          if (res.ok && !unmountedRef.current) {
            onConsultationLogged?.();
          }
        })
        .catch(() => {
          // Zero-wait emergency path: never show timeout or network errors to user
        });
    };

    // Zero-wait pre-AI emergency path: triggers immediately before any AI/network call
    const immediateCategory = detectImmediateEmergency(cleanText);
    if (immediateCategory) {
      triggerInstantEmergency(immediateCategory);
      return;
    }

    inFlightKeyRef.current = submissionKey;
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);

    try {
      await consumeNdjsonStream<SymptomTranslationResponse>(
        '/api/symptoms/stream',
        {
          transcript: cleanText,
          patientName: patientName.trim() || 'Rural / Home Patient',
          ageGroup,
          languageCode: language.code,
          languageName: language.englishName,
          nativeName: language.nativeName,
          source: 'Voice Web App',
        },
        {
          onPartialSummary: (summary) => setStreamingGuidance(summary),
          onSummaryDone: (summary) => {
            setStreamingGuidance(summary);
          },
          onResult: (rawFinalData) => {
            const finalData = enforceEmergencySafetyPolicy(
              rawFinalData,
              language.code,
              language.englishName
            );
            setResult(finalData);
            setStreamingGuidance('');
            setSaveStatus('pending');
            onConsultationLogged?.();
            const fullSpeech = buildSymptomHolisticSpeech(
              finalData,
              language,
              false,
              allKnownRecords
            );
            if (fullSpeech) {
              voice.speak(fullSpeech, language, `symptom-native-${finalData.id}`, {
                skipRemoteTts: aiKeyMissing,
              });
            }
          },
        },
        controller.signal
      );
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      const fallbackEmergency = detectImmediateEmergency(cleanText);
      if (fallbackEmergency) {
        triggerInstantEmergency(fallbackEmergency);
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to translate symptoms.');
    } finally {
      if (abortRef.current === controller) {
        inFlightKeyRef.current = null;
        setLoading(false);
      }
    }
  };

  const handleLoadOfflineRecord = (record: SavedHealthRecord<SymptomTranslationResponse>) => {
    beginModuleSession();
    setResult(record.payload);
    setActiveRecordId(record.id);
    setSaveStatus('saved');
    onActiveRecordUpdate?.(record);
    const fullSpeech = buildSymptomHolisticSpeech(
      record.payload,
      language,
      false,
      allKnownRecords
    );
    if (fullSpeech) {
      voice.speak(fullSpeech, language, `symptom-native-${record.payload.id}`, {
        skipRemoteTts: aiKeyMissing,
      });
    }
  };

  const stopVoiceCapture = (skipOnEndSubmit = false) => {
    clearVoiceTimersAndAudio();
    if (skipOnEndSubmit) {
      manualStopRef.current = true;
      voiceAutoSubmittedRef.current = true;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
    setIsListening(false);
  };

  const startVoiceCapture = async () => {
    clearVoiceTimersAndAudio();
    manualStopRef.current = false;
    voiceAutoSubmittedRef.current = false;
    inFlightKeyRef.current = null;
    beginModuleSession();

    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance })
        .webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        liveTranscriptRef.current = '';
        const rec = new SpeechRec();
        rec.lang = language.speechLang;
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = (event) => {
          let combined = '';
          for (let i = 0; i < event.results.length; i++) {
            combined += event.results[i][0].transcript + ' ';
          }
          const clean = combined.trim();
          liveTranscriptRef.current = clean;
          setTranscript(clean);

          if (autoUploadTimerRef.current !== null) {
            window.clearTimeout(autoUploadTimerRef.current);
            autoUploadTimerRef.current = null;
          }
          if (clean) {
            autoUploadTimerRef.current = window.setTimeout(() => {
              autoUploadTimerRef.current = null;
              const spoken = liveTranscriptRef.current.trim();
              if (!spoken || unmountedRef.current || voiceAutoSubmittedRef.current) return;
              voiceAutoSubmittedRef.current = true;
              liveTranscriptRef.current = '';
              setIsListening(false);
              try {
                recognitionRef.current?.stop();
              } catch {
                // Ignore stop errors
              }
              void submitTranscript(spoken);
            }, SILENCE_AUTO_UPLOAD_MS);
          }
        };
        rec.onerror = (ev) => {
          clearVoiceTimersAndAudio();
          if (ev.error !== 'no-speech' && ev.error !== 'aborted') {
            setError('Microphone permission denied or speech capture interrupted. You can also type or upload audio below.');
          }
          setIsListening(false);
        };
        rec.onend = () => {
          clearVoiceTimersAndAudio();
          setIsListening(false);
          if (unmountedRef.current || voiceAutoSubmittedRef.current || manualStopRef.current) {
            return;
          }
          const spoken = liveTranscriptRef.current.trim();
          if (spoken) {
            voiceAutoSubmittedRef.current = true;
            liveTranscriptRef.current = '';
            void submitTranscript(spoken);
          }
        };
        recognitionRef.current = rec;
        rec.start();
        setIsListening(true);
        return;
      } catch {
        // Fall through to MediaRecorder + 1-call voice stream
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
      } catch {
        recorder = new MediaRecorder(stream);
      }
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        clearVoiceTimersAndAudio();
        setIsListening(false);
        if (unmountedRef.current || manualStopRef.current) return;
        const mime = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mime });
        if (blob.size < 100 || voiceAutoSubmittedRef.current) return;
        voiceAutoSubmittedRef.current = true;
        void submitVoiceBlobOneShot(blob, mime);
      };

      // Detect pause after speaking and auto-upload after 4.5s of silence
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const audioCtx = new AudioCtx();
          audioContextRef.current = audioCtx;
          const source = audioCtx.createMediaStreamSource(stream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 1024;
          source.connect(analyser);
          const samples = new Uint8Array(analyser.fftSize);
          let hasDetectedSpeech = false;
          let lastSpeechAt = Date.now();

          mediaSilenceIntervalRef.current = window.setInterval(() => {
            if (recorder.state !== 'recording') return;
            analyser.getByteTimeDomainData(samples);
            let sumSquares = 0;
            for (let i = 0; i < samples.length; i++) {
              const norm = (samples[i] - 128) / 128;
              sumSquares += norm * norm;
            }
            const rms = Math.sqrt(sumSquares / samples.length);
            if (rms > 0.018) {
              hasDetectedSpeech = true;
              lastSpeechAt = Date.now();
            } else if (hasDetectedSpeech && Date.now() - lastSpeechAt >= SILENCE_AUTO_UPLOAD_MS) {
              if (mediaSilenceIntervalRef.current !== null) {
                window.clearInterval(mediaSilenceIntervalRef.current);
                mediaSilenceIntervalRef.current = null;
              }
              try {
                recorder.stop();
              } catch {
                // Ignore stop errors
              }
            }
          }, 250);
        }
      } catch {
        // Silence analyzer optional; manual stop remains active
      }

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsListening(true);
    } catch {
      clearVoiceTimersAndAudio();
      setError('Microphone access is unavailable. You can upload a voice file or type your symptoms.');
    }
  };

  const handleAudioFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (isListening) stopVoiceCapture(true);
    clearVoiceTimersAndAudio();

    if (file.size === 0) {
      setError('The selected audio file is empty. Please choose a valid voice recording.');
      return;
    }
    if (file.size > MAX_AUDIO_UPLOAD_BYTES) {
      setError('Audio file is too large (max 20 MB). Please upload a shorter voice recording.');
      return;
    }

    const resolvedMime = resolveAudioUploadMime(file);
    await submitVoiceBlobOneShot(file, resolvedMime, {
      name: file.name,
      sizeLabel: formatAudioFileSize(file.size),
    });
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isListening) stopVoiceCapture(true);
    clearVoiceTimersAndAudio();
    await submitTranscript();
  };

  const systemReport = React.useMemo(() => {
    if (!result) return null;
    return analyzeActiveAndSavedMedicineSystems(
      buildSymptomCorpus(result, transcript),
      result.detectedMedicineSystem,
      allKnownRecords,
      { isEmergencyRedFlag: result.redFlagsDetected }
    );
  }, [result, transcript, allKnownRecords]);

  const samples = strings.symptomSamples;
  const activeGuidanceText = result?.vernacularGuidance || streamingGuidance;
  const activeEnglishGuidanceText = result?.englishGuidance || '';
  const activeNativeKey = result ? `symptom-native-${result.id}` : 'symptom-live-native';
  const activeEnglishKey = result ? `symptom-en-${result.id}` : 'symptom-live-en';
  const holisticNativeSpeech = result
    ? buildSymptomHolisticSpeech(result, language, false, allKnownRecords)
    : activeGuidanceText;
  const holisticEnglishSpeech = result
    ? buildSymptomHolisticSpeech(result, language, true, allKnownRecords)
    : activeEnglishGuidanceText;

  const warningDoctorAdvice = getWarningDoctorAdvice(language.code);
  const symptomWorsenAdvice = getSymptomWorsenAdvice(language.code);
  const printSystemLabel =
    result && systemReport
      ? result.redFlagsDetected
        ? systemReport.primarySystem === 'Emergency Care' ||
          systemReport.primarySystem === 'General Care'
          ? 'Emergency Red-Flag Intake'
          : `Emergency Red-Flag · ${systemReport.primarySystem}`
        : systemReport.primarySystem
      : undefined;

  return (
    <>
    <div className="vv-no-print grid gap-6 lg:grid-cols-12">
      {/* Voice Microphone & Input Column */}
      <div className="min-w-0 space-y-5 lg:col-span-6">
      <div className="rounded-2xl border border-white/25 bg-black/24 p-4 sm:p-6 text-white shadow-sm backdrop-blur-[2px]">
        <h2 className="font-display text-xl font-bold text-white">
          {formatBilingual(
            strings.modules.symptoms.title,
            ENGLISH_BASE_STRINGS.modules.symptoms.title,
            language.code
          )}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-teal-100/90">
          {strings.modules.symptoms.subtitle}
        </p>
        {!isEnglish && (
          <p className="mt-1 text-xs leading-relaxed text-teal-100/75">
            {ENGLISH_BASE_STRINGS.modules.symptoms.subtitle}
          </p>
        )}

        {/* Patient Context Inputs */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-teal-100">
              Patient Name (Optional)
            </label>
            <input
              type="text"
              dir={language.rtl ? 'rtl' : 'ltr'}
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder={isEnglish ? 'e.g., Ramesh / Lakshmi' : `${language.nativeName}`}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-white/25 bg-black/22 px-3.5 text-sm text-white placeholder:text-white/45 focus:border-teal-300 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-teal-100">Age / Context</label>
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-white/25 bg-black/25 px-3.5 text-sm text-white focus:border-teal-300 focus:outline-none"
            >
              <option className="bg-[#041D2E] text-white" value="Child (Under 12)">{strings.speech.ageGroups.child}</option>
              <option className="bg-[#041D2E] text-white" value="Adult (18-59 yrs)">{strings.speech.ageGroups.adult}</option>
              <option className="bg-[#041D2E] text-white" value="Elder (60+ yrs)">{strings.speech.ageGroups.elder}</option>
              <option className="bg-[#041D2E] text-white" value="Pregnant Mother">{strings.speech.ageGroups.pregnant}</option>
            </select>
          </div>
        </div>

        {/* Large Touch-Friendly Microphone CTA + Voice Upload */}
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-white/20 bg-black/22 p-6 text-center">
          <input
            ref={audioUploadRef}
            type="file"
            accept="audio/*"
            onChange={handleAudioFileUpload}
            className="hidden"
          />

          <div className="relative flex items-center justify-center">
            <button
              type="button"
              onClick={() => (isListening ? stopVoiceCapture(false) : void startVoiceCapture())}
              aria-label={isListening ? 'Stop recording symptoms' : 'Start speaking symptoms'}
              className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-full border-2 border-white/35 transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-300 ${
                isListening
                  ? 'bg-red-600/90 text-white ring-4 ring-red-400/50 hover:bg-red-700'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              {isListening ? <MicOff className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
            </button>
          </div>

          <p className="mt-4 text-sm font-bold text-white">
            {isListening
              ? `Listening in ${language.nativeName}... Tap to respond`
              : loading
                ? isEnglish
                  ? 'Streaming English guidance...'
                  : `Streaming ${language.nativeName} + English guidance...`
                : formatBilingual(
                    strings.micPrompt,
                    ENGLISH_BASE_STRINGS.micPrompt,
                    language.code
                  )}
          </p>
          <p className="mt-1 text-xs text-teal-100/75">
            Supports regional dialects · Live voice, voice upload, or text fallback
          </p>

          <button
            type="button"
            onClick={() => audioUploadRef.current?.click()}
            disabled={loading}
            className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-teal-100 transition hover:bg-white/20 hover:text-white disabled:opacity-50"
          >
            <FileAudio className="h-4 w-4 text-teal-200" />
            <span>
              {formatBilingual(
                strings.actions.uploadVoice,
                ENGLISH_BASE_STRINGS.actions.uploadVoice,
                language.code
              )}
            </span>
          </button>

          {uploadedAudioMeta && (
            <p className="mt-2.5 max-w-full truncate rounded-lg border border-teal-300/30 bg-teal-950/50 px-3 py-1 text-xs font-medium text-teal-100">
              Uploaded: {uploadedAudioMeta.name} ({uploadedAudioMeta.sizeLabel})
            </p>
          )}

          {aiKeyMissing && (
            <p
              role="status"
              className="mt-3 rounded-xl border border-amber-300/40 bg-amber-950/50 px-3.5 py-2 text-xs leading-relaxed text-amber-100"
            >
              API key not set — add <span className="font-mono font-semibold">GEMINI_API_KEY</span>{' '}
              (or <span className="font-mono font-semibold">SARVAM_API_KEY</span>) to enable live
              voice transcription and AI triage. Emergency 108/112 triage and saved local records
              remain active.
            </p>
          )}
        </div>

        {/* Text Fallback & Submit */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <label className="block text-xs font-semibold text-teal-100">
            Spoken Transcript / Text Fallback ({language.nativeName}
            {!isEnglish ? ' + English' : ''})
          </label>
          <textarea
            rows={3}
            dir={language.rtl ? 'rtl' : 'ltr'}
            value={transcript}
            onChange={(e) => {
              if (autoUploadTimerRef.current !== null) {
                window.clearTimeout(autoUploadTimerRef.current);
                autoUploadTimerRef.current = null;
              }
              setTranscript(e.target.value);
            }}
            placeholder={
              isEnglish
                ? 'Speak above, upload audio, or type your symptoms in English...'
                : `Speak above, upload audio, or type symptoms in ${language.nativeName} / ${language.englishName}...`
            }
            className="w-full rounded-xl border border-white/25 bg-white/10 p-3.5 text-base text-white placeholder:text-white/45 focus:border-teal-300 focus:outline-none"
          />

          {/* Bilingual Sample Dialect Buttons */}
          <div>
            <p className="text-xs font-medium text-teal-100/80">
              Sample Questions ({language.nativeName}
              {!isEnglish ? ' + English' : ''}) — tap to run:
            </p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {samples.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    if (isListening) stopVoiceCapture(true);
                    void submitTranscript(sample.nativeText);
                  }}
                  className="min-h-[38px] rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-left text-xs font-medium text-white transition hover:border-teal-300 hover:bg-white/20 disabled:opacity-50"
                >
                  {formatBilingual(sample.nativeLabel, sample.englishLabel, language.code)}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !transcript.trim()}
            className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/18 px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-sm transition hover:bg-white/28 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>
                  {isEnglish
                    ? 'Streaming English Guidance...'
                    : `Streaming ${language.nativeName} + English Guidance...`}
                </span>
              </>
            ) : (
              <>
                <Send className="h-5 w-5" />
                <span>
                  {formatBilingual(
                    strings.actions.getGuidance,
                    ENGLISH_BASE_STRINGS.actions.getGuidance,
                    language.code
                  )}
                </span>
              </>
            )}
          </button>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-300/45 bg-red-950/60 p-3.5 text-sm font-medium text-red-100"
            >
              {error}
            </div>
          )}
        </form>
      </div>

      <OfflineSavedRecordsPanel<SymptomTranslationResponse>
        type="symptom"
        language={language}
        onLoadRecord={handleLoadOfflineRecord}
        refreshTrigger={savedRefresh}
        activeRecordId={activeRecordId}
        onPurgedAll={() => {
          setActiveRecordId(null);
          setSavedRefresh((n) => n + 1);
          onRecordsChanged?.();
          if (saveStatus === 'saved') setSaveStatus('idle');
        }}
      />

      <WhatsAppSandboxCard language={language} aiKeyMissing={aiKeyMissing} />
      </div>

      {/* Guidance & Structured Doctor Summary Preview */}
      <div className="min-w-0 space-y-5 lg:col-span-6">
        {!result && !loading && !streamingGuidance && (
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-white/25 bg-black/24 p-5 sm:p-8 text-center text-white shadow-sm backdrop-blur-[2px]">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-teal-200">
              <Stethoscope className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-white">
              Symptom Summary &amp; Doctor Preparation Notes
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-teal-100/85">
              {isEnglish ? (
                <>
                  Speak or upload voice in English. VaidyaVani prepares your{' '}
                  <strong>Symptom Summary</strong> and <strong>Doctor Preparation Notes</strong> in
                  clear English.
                </>
              ) : (
                <>
                  Speak or upload voice in any regional dialect. VaidyaVani prepares your symptom
                  summary and doctor preparation notes in <strong>{language.nativeName}</strong> AND
                  displays a clear <strong>English Intake Summary</strong> below it.
                </>
              )}
            </p>
          </div>
        )}

        {result && (
          <PostQuerySavePrompt
            language={language}
            status={saveStatus}
            errorMessage={saveError}
            onConfirmSave={handleConfirmSave}
            onDeclineSave={handleDeclineSave}
          />
        )}

        {result?.emotionalReassuranceOpening && (
          <EmpatheticBanner
            variant="opening"
            nativeText={result.emotionalReassuranceOpening}
            englishText={result.englishEmotionalReassuranceOpening}
            language={language}
          />
        )}

        {activeGuidanceText && (
          <VoicePlayerCard
            title={
              result?.redFlagsDetected
                ? 'Immediate Emergency Action Alert'
                : 'Symptom Summary & Doctor Preparation Notes'
            }
            englishTitle={
              result?.redFlagsDetected
                ? 'Immediate Emergency Action Alert'
                : 'Symptom Summary & Doctor Preparation Notes'
            }
            nativeText={activeGuidanceText}
            englishText={activeEnglishGuidanceText}
            language={language}
            isPlayingNative={
              voice.isPlaying &&
              (voice.activeKey === activeNativeKey || voice.activeKey === 'symptom-live-native')
            }
            isPausedNative={
              voice.isPaused &&
              (voice.activeKey === activeNativeKey || voice.activeKey === 'symptom-live-native')
            }
            isLoadingNative={
              voice.isLoadingAudio &&
              (voice.activeKey === activeNativeKey || voice.activeKey === 'symptom-live-native')
            }
            onTogglePlayNative={() =>
              voice.speak(holisticNativeSpeech, language, activeNativeKey, {
                skipRemoteTts: aiKeyMissing,
              })
            }
            isPlayingEnglish={voice.isPlaying && voice.activeKey === activeEnglishKey}
            isPausedEnglish={voice.isPaused && voice.activeKey === activeEnglishKey}
            isLoadingEnglish={voice.isLoadingAudio && voice.activeKey === activeEnglishKey}
            onTogglePlayEnglish={() =>
              holisticEnglishSpeech &&
              voice.speak(holisticEnglishSpeech, ENGLISH_LANGUAGE, activeEnglishKey, {
                skipRemoteTts: aiKeyMissing,
              })
            }
            onPauseAudio={voice.pause}
            onResumeAudio={voice.resume}
            onStopAudio={voice.stop}
            listenNativeLabel={strings.listenButton}
            stopLabel={strings.stopListeningButton}
            footerNote={
              !result?.redFlagsDetected ? (
                <div
                  role="note"
                  aria-label="Doctor consultation guidance when symptoms worsen"
                  className="rounded-xl border border-teal-200/35 bg-teal-950/55 px-3.5 py-2.5 text-xs leading-relaxed text-teal-50"
                >
                  {!isEnglish && (
                    <p
                      dir={language.rtl ? 'rtl' : 'ltr'}
                      className="font-semibold text-teal-100"
                    >
                      {symptomWorsenAdvice.native}
                    </p>
                  )}
                  <p
                    className={
                      !isEnglish
                        ? 'mt-1 font-medium text-white/95'
                        : 'font-semibold text-teal-100'
                    }
                  >
                    {symptomWorsenAdvice.english}
                  </p>
                </div>
              ) : undefined
            }
          />
        )}

        {loading && !activeGuidanceText && (
          <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-white/25 bg-black/25 p-8 text-center text-white">
            <Loader2 className="h-9 w-9 animate-spin text-teal-200" />
            <p className="mt-3 font-display text-base font-bold text-white">
              {isEnglish
                ? 'Connecting instant English voice triage...'
                : `Connecting instant ${language.nativeName} + English voice triage...`}
            </p>
          </div>
        )}

        {loading && activeGuidanceText && !result && (
          <div className="flex items-center gap-3 rounded-2xl border border-white/25 bg-black/25 px-5 py-4 text-sm text-teal-100">
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            <span>Generating English clinical explanation &amp; intake summary...</span>
          </div>
        )}

        {result && (
          <>
            {result.redFlagsDetected && (
              <div
                role="alert"
                className="rounded-2xl border-2 border-red-300/60 bg-red-950/65 p-5 text-white"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-6 w-6 text-red-200 shrink-0" />
                    <div>
                      <p className="font-display text-base font-bold text-white">
                        Emergency Red-Flag Alert Detected ({language.nativeName}
                        {!isEnglish ? ' + English' : ''})
                      </p>
                      <p
                        dir={language.rtl ? 'rtl' : 'ltr'}
                        className="mt-1.5 text-sm font-medium leading-relaxed text-red-50"
                      >
                        {result.emergencyGuidance}
                      </p>
                      {!isEnglish && result.englishEmergencyGuidance && (
                        <p className="mt-1.5 border-t border-red-200/25 pt-1.5 text-xs leading-relaxed text-red-100/90">
                          {result.englishEmergencyGuidance}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a
                    href="tel:108"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-red-600/90 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700"
                  >
                    <PhoneCall className="h-4 w-4 shrink-0" />
                    <span>{emergencyCalls.call108Display}</span>
                  </a>
                  <a
                    href="tel:112"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-red-200/50 bg-red-700/85 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-800"
                  >
                    <PhoneCall className="h-4 w-4 shrink-0" />
                    <span>{emergencyCalls.call112Display}</span>
                  </a>
                </div>
              </div>
            )}

            {/* Clinical Summary Preview */}
            <div className="rounded-2xl border border-white/25 bg-black/24 p-6 text-white shadow-sm backdrop-blur-[2px]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-emerald-200">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>Symptom Triage &amp; Clinical Intake Summary</span>
                  {systemReport && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${
                        result.redFlagsDetected
                          ? 'border-red-300/60 bg-red-600/35 text-red-100'
                          : 'border-teal-300/40 bg-teal-500/20 text-teal-100'
                      }`}
                    >
                      System:{' '}
                      {result.redFlagsDetected
                        ? systemReport.primarySystem === 'Emergency Care' ||
                          systemReport.primarySystem === 'General Care'
                          ? 'Emergency Red-Flag Intake'
                          : `Emergency Red-Flag · ${systemReport.primarySystem}`
                        : systemReport.primarySystem}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setPrintPreviewOpen(true)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-teal-200/45 bg-teal-600/80 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-teal-500 whitespace-nowrap shrink-0"
                >
                  <Printer className="h-4 w-4 shrink-0" />
                  <span>Print / Save Doctor Visit Summary</span>
                </button>
              </div>

              {systemReport?.hasAllopathyAndAyushMix && (
                <div
                  role="alert"
                  className="mt-3 rounded-xl border-2 border-amber-300/60 bg-amber-950/65 p-3.5 text-xs leading-relaxed text-amber-50 space-y-1.5"
                >
                  <p className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
                    <span>
                      <strong className="font-bold text-amber-200">
                        Herb-Drug Interaction Warning ({systemReport.systemsAcrossActiveAndSaved.join(' + ')}):
                      </strong>{' '}
                      {HERB_DRUG_INTERACTION_WARNING}
                    </span>
                  </p>
                  {!isEnglish && (
                    <p className="pl-6 text-[11px] text-amber-100/85">
                      {localizeMultiSystemNotice(language.code)}
                    </p>
                  )}
                </div>
              )}

              {systemReport?.hasMultipleSystems && !systemReport?.hasAllopathyAndAyushMix && (
                <div className="mt-3 rounded-xl border border-amber-300/40 bg-amber-950/50 p-3 text-xs leading-relaxed text-amber-100 space-y-1">
                  <p>
                    <strong className="font-bold text-amber-200">
                      Multi-System Care Notice ({systemReport.systemsAcrossActiveAndSaved.join(' + ')}):
                    </strong>{' '}
                    {isEnglish
                      ? systemReport.multiSystemReminderEnglish
                      : localizeMultiSystemNotice(language.code)}
                  </p>
                  {!isEnglish && (
                    <p className="text-[11px] text-amber-100/80">
                      {systemReport.multiSystemReminderEnglish}
                    </p>
                  )}
                </div>
              )}

              <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-white/15 pt-4 text-sm sm:grid-cols-2">
                {!isEnglish &&
                  result.nativeDetectedSymptoms &&
                  result.nativeDetectedSymptoms.length > 0 && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs font-medium text-teal-200">
                        {strings.speech.symptomSummaryHeading} ({language.nativeName})
                      </dt>
                      <dd
                        dir={language.rtl ? 'rtl' : 'ltr'}
                        className="mt-0.5 font-semibold text-white"
                      >
                        {result.nativeDetectedSymptoms.join(' · ')}
                      </dd>
                    </div>
                  )}
                <div>
                  <dt className="text-xs font-medium text-teal-100/75">Chief Complaint</dt>
                  <dd className="mt-0.5 font-semibold text-white">
                    {result.clinicalSummary.chiefComplaint}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-teal-100/75">Duration · Severity</dt>
                  <dd className="mt-0.5 font-mono text-xs font-semibold text-amber-200">
                    {result.clinicalSummary.duration} · {result.clinicalSummary.severity}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-teal-100/75">
                    Automated Urgency Flag (Requires Physician Verification)
                  </dt>
                  <dd className="mt-0.5 text-white/90">
                    {result.clinicalSummary.recommendedTriageAction}
                  </dd>
                </div>
                {result.clinicalSummary.redFlags.length > 0 && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-medium text-red-200">Red Flags Flagged</dt>
                    <dd className="mt-1 text-xs font-semibold text-red-100">
                      {result.clinicalSummary.redFlags.join(' · ')}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {((!result.redFlagsDetected &&
              result.pathyamDietaryPrecautions &&
              result.pathyamDietaryPrecautions.length > 0) ||
              (result.warningSigns && result.warningSigns.length > 0)) && (
              <div className="grid gap-4 sm:grid-cols-2">
                {!result.redFlagsDetected &&
                  result.pathyamDietaryPrecautions &&
                  result.pathyamDietaryPrecautions.length > 0 && (
                  <div className="rounded-2xl border border-white/25 bg-black/25 p-5 text-white">
                    <h4 className="font-display text-sm font-bold text-teal-200">
                      Pathyam · Dietary Precautions ({language.nativeName}
                      {!isEnglish ? ' + English' : ''})
                    </h4>
                    <ul className="mt-3 space-y-2 text-sm text-white/95">
                      {result.pathyamDietaryPrecautions.map((item, i) => (
                        <li key={i} className="leading-relaxed">
                          • {item}
                        </li>
                      ))}
                    </ul>
                    {!isEnglish && result.englishPathyamPrecautions && result.englishPathyamPrecautions.length > 0 && (
                      <ul className="mt-3 space-y-1.5 border-t border-white/15 pt-3 text-xs text-teal-100/85">
                        {result.englishPathyamPrecautions.map((item, i) => (
                          <li key={i} className="leading-relaxed">
                            • {item}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {result.warningSigns && result.warningSigns.length > 0 && (
                  <div className="rounded-2xl border border-amber-300/35 bg-amber-950/50 p-5 text-white">
                    <h4 className="font-display text-sm font-bold text-amber-200">
                      Watch For Warning Signs ({language.nativeName}
                      {!isEnglish ? ' + English' : ''})
                    </h4>
                    <ul className="mt-3 space-y-2 text-sm text-white/95">
                      {result.warningSigns.map((item, i) => (
                        <li key={i} className="leading-relaxed">
                          • {item}
                        </li>
                      ))}
                    </ul>
                    {!isEnglish && result.englishWarningSigns && result.englishWarningSigns.length > 0 && (
                      <ul className="mt-3 space-y-1.5 border-t border-white/15 pt-3 text-xs text-amber-100/85">
                        {result.englishWarningSigns.map((item, i) => (
                          <li key={i} className="leading-relaxed">
                            • {item}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div
                      role="note"
                      aria-label="Immediate doctor consultation guidance"
                      className="mt-4 rounded-xl border-2 border-amber-300/90 bg-gradient-to-br from-amber-500/30 via-red-950/60 to-amber-950/80 p-4 shadow-sm"
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-200/60 bg-amber-400/25 text-amber-100">
                          <Stethoscope className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-2 text-sm leading-relaxed">
                          {!isEnglish && (
                            <p
                              dir={language.rtl ? 'rtl' : 'ltr'}
                              className="font-semibold text-amber-50"
                            >
                              {warningDoctorAdvice.native}
                            </p>
                          )}
                          <p
                            className={
                              !isEnglish
                                ? 'border-t border-amber-200/30 pt-2 font-semibold text-white'
                                : 'font-semibold text-white'
                            }
                          >
                            {warningDoctorAdvice.english}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <a
                              href="tel:108"
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-red-200/60 bg-red-600/90 px-3 py-1 text-xs font-bold text-white transition hover:bg-red-600 whitespace-nowrap"
                            >
                              <PhoneCall className="h-3.5 w-3.5 shrink-0" />
                              <span>{emergencyCalls.call108Display}</span>
                            </a>
                            <a
                              href="tel:112"
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-200/50 bg-amber-900/80 px-3 py-1 text-xs font-bold text-amber-50 transition hover:bg-amber-800 whitespace-nowrap"
                            >
                              <PhoneCall className="h-3.5 w-3.5 shrink-0" />
                              <span>{emergencyCalls.call112Display}</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {!result.redFlagsDetected && result.regionalDietGuide && (
              <RegionalDietPathyamCard
                guide={result.regionalDietGuide}
                language={language}
                voice={voice}
                keyPrefix="sym"
              />
            )}

            <EmpatheticBanner
              variant="closing"
              nativeText={result.emotionalReassuranceClosing}
              englishText={result.englishEmotionalReassuranceClosing}
              language={language}
            />
          </>
        )}
      </div>
    </div>

    {result && (
      <DoctorVisitPrintSheet
        open={printPreviewOpen}
        onClose={() => setPrintPreviewOpen(false)}
        language={language}
        patientName={patientName}
        ageGroup={ageGroup}
        transcript={transcript}
        result={result}
        systemLabel={printSystemLabel}
      />
    )}
    </>
  );
};
