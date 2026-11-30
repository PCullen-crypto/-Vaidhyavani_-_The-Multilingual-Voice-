import React, { useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCheck,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { formatBilingual, getLocalizedStrings } from '../data/languages';
import type { IndianLanguage, SymptomTranslationResponse } from '../types/healthcare';
import {
  buildImmediateEmergencySymptomResponse,
  detectImmediateEmergency,
} from '../utils/emergencyTriage';
import { consumeNdjsonStream } from '../utils/instantCache';
import { getSymptomWorsenAdvice, getWarningDoctorAdvice } from '../utils/warningGuidance';

interface WhatsAppChatbotSandboxProps {
  language: IndianLanguage;
  aiKeyMissing: boolean;
}

interface SandboxMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  englishFollowup?: string;
  doctorAlert?: { native: string; english: string };
  timestamp: string;
  isRedFlag?: boolean;
  modeTag: 'Simulated Preview' | 'Live AI Reply' | 'System Notice';
}

interface SandboxQuickPrompt {
  id: string;
  label: string;
  messageText: string;
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function buildSimulatedWhatsAppReply(
  userMessage: string,
  language: IndianLanguage
): Omit<SandboxMessage, 'id' | 'sender' | 'timestamp'> {
  const doctorAdvice = getWarningDoctorAdvice(language.code);
  const worsenAdvice = getSymptomWorsenAdvice(language.code);
  const strings = getLocalizedStrings(language.code);
  const lower = userMessage.toLowerCase();
  const isTelugu = language.code === 'te';
  const isEnglish = language.code === 'en';
  const emergencyCat = detectImmediateEmergency(userMessage);

  if (emergencyCat) {
    const emergencyResp = buildImmediateEmergencySymptomResponse({
      transcript: userMessage,
      category: emergencyCat,
      languageCode: language.code,
      languageName: language.englishName,
      nativeName: language.nativeName,
    });

    return {
      text: isEnglish ? emergencyResp.englishGuidance : emergencyResp.vernacularGuidance,
      englishFollowup: isEnglish ? undefined : emergencyResp.englishGuidance,
      doctorAlert: doctorAdvice,
      isRedFlag: true,
      modeTag: 'Simulated Preview',
    };
  }

  const isFever =
    /fever|body ache|chills|cold|cough|జ్వరం|ఒళ్ళు నొప్పులు|దగ్గు|ज्वर|बुखार|खांसी|காய்ச்சல்|ಜ್ವರ|പനി|জ্বর|ताप|તાવ|ਬੁਖਾਰ|ଜ୍ଵର|بخار/i.test(
      lower
    );
  const isStomach =
    /stomach|acidity|gas|vomit|nausea|burning|కడుపు|గ్యాస్|మంట|వాంతులు|पेट|एसिडिटी|जलन|வயிறு|ಹೊಟ್ಟೆ|വയർ|পেট|पोट|પેટ|ਪੇਟ|ପେଟ|پیٹ/i.test(
      lower
    );

  if (isFever) {
    const nativeSummary = isTelugu
      ? 'నమూనా వాట్సాప్ సారాంశం (జ్వరం & ఒళ్ళు నొప్పులు):\n• లక్షణం: తేలికపాటి నుండి మధ్యస్థ జ్వరం / శరీర నొప్పులు\n• సూచన: గోరువెచ్చని నీరు లేదా ORS తీసుకోండి, తేలికపాటి ఆహారం (గంజి / ఇడ్లీ) తీసుకుంటూ విశ్రాంతి తీసుకోండి.\n• గమనించవలసినవి: జ్వరం 102°F దాటినా, 3 రోజులకు పైగా ఉన్నా, లేదా శ్వాస కష్టమైతే ఆలస్యం చేయవద్దు.'
      : isEnglish
        ? 'Simulated WhatsApp Triage Summary (Fever & Body Ache):\n• Summary: Reported fever with fatigue/body discomfort.\n• Gentle Care: Stay hydrated with warm water or ORS, eat light soft meals, and rest.\n• Watch For Warning Signs: Persistent fever over 102°F, >3 days duration, severe headache, or breathing trouble.'
        : `${strings.speech.symptomSummaryHeading} (${language.nativeName}):\n• "${userMessage.slice(0, 90)}"\n• ${strings.regionalDietTitle}: ORS / ${worsenAdvice.native}\n• ${doctorAdvice.titleNative}`;

    const englishSummary =
      'Sample WhatsApp Summary (Fever & Body Ache): Hydrate with warm fluids/ORS, take light meals, and monitor temperature. Watch for >102°F fever lasting >3 days, confusion, or shortness of breath.';

    return {
      text: nativeSummary,
      englishFollowup: isEnglish ? undefined : englishSummary,
      doctorAlert: doctorAdvice,
      modeTag: 'Simulated Preview',
    };
  }

  if (isStomach) {
    const nativeSummary = isTelugu
      ? 'నమూనా వాట్సాప్ సారాంశం (కడుపు మంట / జీర్ణ అసౌకర్యం):\n• లక్షణం: భోజనం తర్వాత కడుపు మంట లేదా అజీర్తి\n• పథ్యం: కారపు, నూనె పదార్థాలు తగ్గించి మజ్జిగ, గంజి వంటి తేలికపాటి ఆహారం తీసుకోండి.\n• గమనించవలసినవి: తీవ్రమైన కడుపు నొప్పి, నిరంతర వాంతులు, లేదా రక్తం కనిపిస్తే వెంటనే ఆసుపత్రికి వెళ్లండి.'
      : isEnglish
        ? 'Simulated WhatsApp Triage Summary (Gastric / Acidity Discomfort):\n• Summary: Post-meal burning sensation or indigestion.\n• Pathyam Tip: Avoid spicy/oily food; take small bland meals and buttermilk.\n• Watch For Warning Signs: Severe sharp abdominal pain, repeated vomiting, chest discomfort, or black stools.'
        : `${strings.speech.symptomSummaryHeading} (${language.nativeName}):\n• "${userMessage.slice(0, 90)}"\n• ${strings.regionalDietTitle}: ${worsenAdvice.native}\n• ${doctorAdvice.titleNative}`;

    const englishSummary =
      'Sample WhatsApp Summary (Acidity / Stomach Discomfort): Eat light bland meals, avoid oily/spicy foods, and stay upright after eating. Watch for severe chest/abdominal pain or persistent vomiting.';

    return {
      text: nativeSummary,
      englishFollowup: isEnglish ? undefined : englishSummary,
      doctorAlert: doctorAdvice,
      modeTag: 'Simulated Preview',
    };
  }

  const generalNative = isTelugu
    ? `నమూనా వాట్సాప్ లక్షణాల సారాంశం:\n• మీరు పంపిన వివరాలు: "${userMessage.slice(0, 100)}"\n• డాక్టర్ సందర్శన కోసం సిద్ధం చేసిన నోట్: లక్షణాలు ఎప్పుడు ప్రారంభమయ్యాయో మరియు తీవ్రతను డాక్టర్‌కు చెప్పండి.\n• గమనించవలసినవి: లక్షణాలు పెరిగితే, తీవ్ర జ్వరం లేదా ఊపిరి ఆడకపోతే వెంటనే వైద్య సహాయం తీసుకోండి.`
    : isEnglish
      ? `Simulated WhatsApp Symptom Summary:\n• Reported note: "${userMessage.slice(0, 100)}"\n• Doctor prep: Note exact onset time, triggers, and severity for your clinician.\n• Watch For Warning Signs: Worsening pain, high persistent fever, fainting, or breathing difficulty.`
      : `${strings.speech.symptomSummaryHeading} (${language.nativeName}):\n• "${userMessage.slice(0, 100)}"\n• ${worsenAdvice.native}\n• ${doctorAdvice.titleNative}`;

  const generalEnglish = `Sample WhatsApp Summary: Recorded "${userMessage.slice(0, 80)}". Share onset duration and any current medicines with your doctor. Watch for worsening pain, high fever, dizziness, or breathing trouble.`;

  return {
    text: generalNative,
    englishFollowup: isEnglish ? undefined : generalEnglish,
    doctorAlert: doctorAdvice,
    modeTag: 'Simulated Preview',
  };
}

export const WhatsAppSandboxCard: React.FC<WhatsAppChatbotSandboxProps> = ({
  language,
  aiKeyMissing,
}) => {
  const isTelugu = language.code === 'te';
  const isEnglish = language.code === 'en';
  const strings = getLocalizedStrings(language.code);

  const initialBotMessage = React.useMemo<SandboxMessage>(() => {
    const greetingNative = isTelugu
      ? 'నమస్కారం! ఇది VaidyaVani వాట్సాప్ చాట్‌బాక్స్ (నమూనా ప్రివ్యూ). మీ లక్షణాలను తెలుగులో లేదా ఇంగ్లీష్‌లో టైప్ చేయండి లేదా క్రింది నమూనా సందేశాన్ని నొక్కండి.'
      : isEnglish
        ? 'Welcome to the VaidyaVani WhatsApp Chatbot Sandbox (Simulated Preview). Send a sample symptom message or type below to preview an automated English reply.'
        : `${strings.modules.symptoms.title} (${language.nativeName})\n${strings.modules.symptoms.subtitle}`;

    const greetingEnglish =
      'Welcome to the VaidyaVani WhatsApp Chatbot Sandbox (Simulated Preview). Tap a quick prompt or type a symptom below to preview a bilingual reply.';

    return {
      id: 'wa-welcome',
      sender: 'bot',
      text: greetingNative,
      englishFollowup: isEnglish ? undefined : greetingEnglish,
      timestamp: 'Sandbox Ready',
      modeTag: 'Simulated Preview',
    };
  }, [isTelugu, isEnglish, language.nativeName, strings.modules.symptoms.subtitle, strings.modules.symptoms.title]);

  const [messages, setMessages] = useState<SandboxMessage[]>([initialBotMessage]);
  const [draft, setDraft] = useState('');
  const [useLiveAi, setUseLiveAi] = useState(false);
  const [isSending, setIsSending] = useState(false);

  React.useEffect(() => {
    setMessages([initialBotMessage]);
    setDraft('');
  }, [initialBotMessage]);

  const quickPrompts = React.useMemo<SandboxQuickPrompt[]>(() => {
    const firstSample = strings.symptomSamples[0];
    const secondSample = strings.symptomSamples[1];
    return [
      {
        id: 'fever',
        label: isTelugu
          ? 'జ్వరం & ఒళ్ళు నొప్పులు (Fever)'
          : !isEnglish && firstSample
            ? formatBilingual(firstSample.nativeLabel, firstSample.englishLabel, language.code)
            : 'Fever & Body Ache (2 days)',
        messageText: isTelugu
          ? 'నాకు నిన్నటి నుండి జ్వరం మరియు ఒళ్ళు నొప్పులు ఉన్నాయి.'
          : !isEnglish && firstSample
            ? firstSample.nativeText
            : 'I have had mild fever and body ache since yesterday.',
      },
      {
        id: 'stomach',
        label: isTelugu
          ? 'కడుపు మంట & గ్యాస్ (Acidity)'
          : !isEnglish && secondSample
            ? formatBilingual(secondSample.nativeLabel, secondSample.englishLabel, language.code)
            : 'Stomach Burning & Acidity',
        messageText: isTelugu
          ? 'తిన్న తర్వాత కడుపులో మంటగా మరియు గ్యాస్‌గా ఉంది.'
          : !isEnglish && secondSample
            ? secondSample.nativeText
            : 'I have stomach burning and acidity after meals.',
      },
      {
        id: 'redflag',
        label: isTelugu
          ? 'ఛాతీ నొప్పి · Red Flag (Chest Pain)'
          : 'Chest Pain & Breathlessness (Red Flag)',
        messageText: isTelugu
          ? 'నాకు ఛాతీ నొప్పి మరియు ఊపిరి తీసుకోవడంలో ఇబ్బందిగా ఉంది.'
          : 'I have chest pain and difficulty breathing.',
      },
    ];
  }, [isTelugu, isEnglish, language.code, strings.symptomSamples]);

  const handleSendSandboxMessage = async (textToSend?: string) => {
    const clean = (textToSend ?? draft).trim();
    if (!clean || isSending) return;

    const userMsg: SandboxMessage = {
      id: `wa-u-${Date.now()}`,
      sender: 'user',
      text: clean,
      timestamp: nowTimeLabel(),
      modeTag: useLiveAi ? 'Live AI Reply' : 'Simulated Preview',
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setDraft('');

    // If Live AI mode is toggled ON and no API key is configured, show clear "API key not set" status + safe fallback
    if (useLiveAi && aiKeyMissing) {
      const simulated = buildSimulatedWhatsAppReply(clean, language);
      setMessages((prev) => [
        ...prev,
        {
          id: `wa-key-${Date.now()}`,
          sender: 'bot',
          text: 'API key not set — live WhatsApp AI reply requires GEMINI_API_KEY. Showing automated Simulated Preview reply below instead.',
          timestamp: nowTimeLabel(),
          modeTag: 'System Notice',
        },
        {
          id: `wa-b-${Date.now() + 1}`,
          sender: 'bot',
          ...simulated,
          timestamp: nowTimeLabel(),
        },
      ]);
      return;
    }

    if (useLiveAi && !detectImmediateEmergency(clean)) {
      setIsSending(true);
      try {
        let finalReply: SymptomTranslationResponse | null = null;
        await consumeNdjsonStream<SymptomTranslationResponse>(
          '/api/symptoms/stream',
          {
            transcript: clean,
            patientName: 'WhatsApp Sandbox User',
            ageGroup: 'Adult (18-59 yrs)',
            languageCode: language.code,
            languageName: language.englishName,
            nativeName: language.nativeName,
            source: 'WhatsApp Sandbox Preview',
          },
          {
            onResult: (data) => {
              finalReply = data;
            },
          },
          undefined,
          { timeoutMs: 6_000 }
        );

        if (finalReply) {
          const typedReply = finalReply as SymptomTranslationResponse;
          const doctorAdvice = getWarningDoctorAdvice(language.code);
          setMessages((prev) => [
            ...prev,
            {
              id: `wa-ai-${Date.now()}`,
              sender: 'bot',
              text: typedReply.vernacularGuidance,
              englishFollowup: !isEnglish ? typedReply.englishGuidance : undefined,
              doctorAlert: doctorAdvice,
              isRedFlag: typedReply.redFlagsDetected,
              timestamp: nowTimeLabel(),
              modeTag: 'Live AI Reply',
            },
          ]);
          return;
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        const isMissingKey = /key not set|api key/i.test(msg);
        const simulated = buildSimulatedWhatsAppReply(clean, language);
        setMessages((prev) => [
          ...prev,
          {
            id: `wa-err-${Date.now()}`,
            sender: 'bot',
            text: isMissingKey
              ? 'API key not set — live AI triage unavailable without a server key. Showing Simulated Preview reply below.'
              : 'Live preview unavailable — showing Simulated Preview reply below.',
            timestamp: nowTimeLabel(),
            modeTag: 'System Notice',
          },
          {
            id: `wa-sim-${Date.now() + 1}`,
            sender: 'bot',
            ...simulated,
            timestamp: nowTimeLabel(),
          },
        ]);
        return;
      } finally {
        setIsSending(false);
      }
    }

    const simulated = buildSimulatedWhatsAppReply(clean, language);
    setMessages((prev) => [
      ...prev,
      {
        id: `wa-b-${Date.now() + 1}`,
        sender: 'bot',
        ...simulated,
        timestamp: nowTimeLabel(),
      },
    ]);
  };

  return (
    <section
      aria-label="WhatsApp Chatbot Sandbox"
      className="vv-no-print rounded-2xl border border-emerald-300/30 bg-black/26 p-4 sm:p-5 text-white shadow-sm backdrop-blur-[2px]"
    >
      {/* Sandbox Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/15 pb-3.5">
        <div className="flex items-start gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-300/35 bg-emerald-500/20 text-emerald-200">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h3 className="font-display text-base font-bold text-white">
                WhatsApp Chatbot Sandbox
              </h3>
              <span className="text-[11px] font-semibold text-emerald-200">
                · Simulated Preview · No Live Messaging API
              </span>
            </div>
            <p className="mt-0.5 text-xs text-teal-100/80">
              {isEnglish
                ? 'Preview automated English symptom summary & warning-sign guidance replies offline'
                : formatBilingual(
                    isTelugu
                      ? 'వాట్సాప్ సందేశ నమూనా పరీక్ష (తెలుగు + English)'
                      : strings.modules.symptoms.title,
                    'Preview automated symptom summary & warning-sign guidance replies offline',
                    language.code
                  )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMessages([initialBotMessage])}
          aria-label="Reset WhatsApp sandbox chat"
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-teal-100 transition hover:bg-white/20 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Chat</span>
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-teal-100/85">
          Reply Mode:{' '}
          <strong className="text-white">
            {useLiveAi
              ? aiKeyMissing
                ? 'Live AI (API key not set)'
                : 'Live AI Preview'
              : 'Simulated Offline Sandbox'}
          </strong>
        </span>
        <button
          type="button"
          onClick={() => setUseLiveAi((v) => !v)}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 transition hover:bg-white/20 whitespace-nowrap shrink-0"
        >
          <Sparkles className="h-3 w-3 text-amber-200" />
          <span>
            {useLiveAi ? 'Switch to Simulated Offline' : 'Test Live AI Fallback'}
          </span>
        </button>
      </div>

      {useLiveAi && aiKeyMissing && (
        <p
          role="status"
          className="mt-2.5 rounded-lg border border-amber-300/40 bg-amber-950/55 px-3 py-1.5 text-[11px] text-amber-100"
        >
          API key not set — Sandbox automatically falls back to Simulated Preview replies without
          crashing.
        </p>
      )}

      {/* Simulated WhatsApp Chat Thread */}
      <div className="mt-3 max-h-80 space-y-2.5 overflow-y-auto rounded-xl border border-white/15 bg-[#041815]/85 p-3">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          const isNotice = msg.modeTag === 'System Notice';
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                  isUser
                    ? 'border border-emerald-400/35 bg-emerald-700/85 text-white'
                    : msg.isRedFlag
                      ? 'border border-red-300/55 bg-red-950/85 text-red-50'
                      : isNotice
                        ? 'border border-amber-300/45 bg-amber-950/75 text-amber-100'
                        : 'border border-white/15 bg-[#0A2B26] text-teal-50'
                }`}
              >
                <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide opacity-80">
                  {!isUser && <Bot className="h-3 w-3 shrink-0" />}
                  <span>
                    {isUser ? 'Patient (Sandbox)' : `VaidyaVani Bot · ${msg.modeTag}`}
                  </span>
                </div>

                <p dir={language.rtl ? 'rtl' : 'ltr'} className="whitespace-pre-line">
                  {msg.text}
                </p>

                {msg.englishFollowup && (
                  <p className="mt-1.5 border-t border-white/15 pt-1.5 text-[11px] text-teal-100/85">
                    {msg.englishFollowup}
                  </p>
                )}

                {msg.doctorAlert && (
                  <div className="mt-2 rounded-lg border border-amber-300/40 bg-amber-950/55 p-2 text-[11px] text-amber-100">
                    <p className="flex items-start gap-1.5 font-semibold">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                      <span dir={language.rtl ? 'rtl' : 'ltr'}>{msg.doctorAlert.native}</span>
                    </p>
                    {!isEnglish && (
                      <p className="mt-1 pl-5 text-[10px] text-amber-100/85">
                        {msg.doctorAlert.english}
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-1 flex items-center justify-end gap-1 text-[10px] opacity-70">
                  <span>{msg.timestamp}</span>
                  {isUser && <CheckCheck className="h-3 w-3 text-cyan-200" />}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Sample Prompts */}
      <div className="mt-3">
        <p className="text-[11px] font-medium text-teal-100/80">
          Quick Sandbox Symptom Prompts ({language.nativeName}
          {!isEnglish ? ' / English' : ''}):
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {quickPrompts.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={isSending}
              onClick={() => void handleSendSandboxMessage(item.messageText)}
              className="min-h-[36px] rounded-lg border border-emerald-300/30 bg-emerald-950/50 px-2.5 py-1 text-left text-[11px] font-semibold text-emerald-100 transition hover:border-emerald-300/60 hover:bg-emerald-900/65 disabled:opacity-50"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Sandbox Message Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSendSandboxMessage();
        }}
        className="mt-3 flex gap-2"
      >
        <input
          type="text"
          dir={language.rtl ? 'rtl' : 'ltr'}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            isTelugu
              ? 'తెలుగులో లేదా English లో నమూనా సందేశం టైప్ చేయండి...'
              : isEnglish
                ? 'Type sample WhatsApp message in English...'
                : `Type sample WhatsApp message in ${language.nativeName} or English...`
          }
          className="min-h-[44px] flex-1 min-w-0 rounded-xl border border-white/25 bg-white/10 px-3 text-xs sm:text-sm text-white placeholder:text-white/45 focus:border-emerald-300 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isSending || !draft.trim()}
          aria-label="Send simulated WhatsApp message"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Send className="h-4 w-4" />
          <span>{isSending ? 'Sending...' : 'Send'}</span>
        </button>
      </form>
    </section>
  );
};
