import type { IndianLanguage } from '../types/healthcare.ts';
import {
  ENGLISH_BASE_SPEECH,
  LANGUAGE_EXTENSIONS,
  type LocalizedSpeechStrings,
} from './languageExtensions.ts';
import {
  ENGLISH_SAVE_PROMPT_STRINGS,
  getSavePromptStrings,
  type LocalizedSavePromptStrings,
} from './savePromptTranslations.ts';

export type { LocalizedSavePromptStrings, LocalizedSpeechStrings };

export const SCHEDULED_INDIAN_LANGUAGES: IndianLanguage[] = [
  { code: 'te', englishName: 'Telugu', nativeName: 'తెలుగు', speechLang: 'te-IN', region: 'Andhra Pradesh & Telangana' },
  { code: 'hi', englishName: 'Hindi', nativeName: 'हिन्दी', speechLang: 'hi-IN', region: 'North & Central India' },
  { code: 'ta', englishName: 'Tamil', nativeName: 'தமிழ்', speechLang: 'ta-IN', region: 'Tamil Nadu & Puducherry' },
  { code: 'kn', englishName: 'Kannada', nativeName: 'ಕನ್ನಡ', speechLang: 'kn-IN', region: 'Karnataka' },
  { code: 'ml', englishName: 'Malayalam', nativeName: 'മലയാളം', speechLang: 'ml-IN', region: 'Kerala & Lakshadweep' },
  { code: 'mr', englishName: 'Marathi', nativeName: 'मराठी', speechLang: 'mr-IN', region: 'Maharashtra' },
  { code: 'gu', englishName: 'Gujarati', nativeName: 'ગુજરાતી', speechLang: 'gu-IN', region: 'Gujarat' },
  { code: 'bn', englishName: 'Bengali', nativeName: 'বাংলা', speechLang: 'bn-IN', region: 'West Bengal & Tripura' },
  { code: 'pa', englishName: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', speechLang: 'pa-IN', region: 'Punjab' },
  { code: 'or', englishName: 'Odia', nativeName: 'ଓଡ଼ିଆ', speechLang: 'or-IN', region: 'Odisha' },
  { code: 'as', englishName: 'Assamese', nativeName: 'অসমীয়া', speechLang: 'as-IN', region: 'Assam' },
  { code: 'ur', englishName: 'Urdu', nativeName: 'اردو', speechLang: 'ur-IN', region: 'Pan-India', rtl: true },
  { code: 'mai', englishName: 'Maithili', nativeName: 'मैथिली', speechLang: 'hi-IN', region: 'Bihar & Jharkhand' },
  { code: 'kok', englishName: 'Konkani', nativeName: 'कोंकणी', speechLang: 'kok-IN', region: 'Goa & Konkan Coast' },
  { code: 'mni', englishName: 'Manipuri (Meitei)', nativeName: 'মৈতৈলোন্', speechLang: 'bn-IN', region: 'Manipur' },
  { code: 'brx', englishName: 'Bodo', nativeName: 'बड़ो', speechLang: 'hi-IN', region: 'Assam (Bodoland)' },
  { code: 'doi', englishName: 'Dogri', nativeName: 'डोगरी', speechLang: 'hi-IN', region: 'Jammu & Kashmir' },
  { code: 'ks', englishName: 'Kashmiri', nativeName: 'कॉशुर', speechLang: 'ur-IN', region: 'Jammu & Kashmir' },
  { code: 'ne', englishName: 'Nepali', nativeName: 'नेपाली', speechLang: 'ne-NP', region: 'Sikkim & North Bengal' },
  { code: 'sa', englishName: 'Sanskrit', nativeName: 'संस्कृतम्', speechLang: 'hi-IN', region: 'Classical Pan-India' },
  { code: 'sat', englishName: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', speechLang: 'hi-IN', region: 'Jharkhand, Odisha & Bengal' },
  { code: 'sd', englishName: 'Sindhi', nativeName: 'सिन्धी', speechLang: 'hi-IN', region: 'Western India' },
  { code: 'en', englishName: 'English', nativeName: 'English', speechLang: 'en-IN', region: 'Pan-India Clinical' },
];

export const DEFAULT_LANGUAGE_CODE = 'te';

export const ENGLISH_LANGUAGE: IndianLanguage =
  SCHEDULED_INDIAN_LANGUAGES.find((l) => l.code === 'en') ?? {
    code: 'en',
    englishName: 'English',
    nativeName: 'English',
    speechLang: 'en-IN',
    region: 'Pan-India Clinical',
  };

export interface LocalizedUiStrings {
  brandSubtitle: string;
  heroTitle: string;
  patientModeLabel: string;
  doctorModeLabel: string;
  disclaimerTitle: string;
  disclaimerText: string;
  emergencyAction: string;
  modules: {
    prescription: { title: string; shortLabel: string; subtitle: string };
    symptoms: { title: string; shortLabel: string; subtitle: string };
    lab: { title: string; shortLabel: string; subtitle: string };
    maternal: { title: string; shortLabel: string; subtitle: string };
    yoga: { title: string; shortLabel: string; subtitle: string };
  };
  listenButton: string;
  stopListeningButton: string;
  micPrompt: string;
  offlineReadyLabel: string;
  savedLocallyLabel: string;
  recoveryCheckInTitle: string;
  recoveryBetterLabel: string;
  recoverySameLabel: string;
  recoveryWorseLabel: string;
  regionalDietTitle: string;
  detectedConditionLabel: string;
  keyLabFindingsLabel: string;
  actions: {
    takePhoto: string;
    uploadFile: string;
    trySampleRx: string;
    trySampleLab: string;
    readAndSpeak: string;
    explainSimply: string;
    getGuidance: string;
    askAndListen: string;
    uploadVoice: string;
    connectWhatsapp: string;
    whatsappTitle: string;
    simulate: string;
    generateYogaPlan: string;
    autoDetectFromRecords: string;
  };
  symptomSamples: {
    nativeLabel: string;
    englishLabel: string;
    nativeText: string;
    englishText: string;
  }[];
  speech: LocalizedSpeechStrings;
  savePrompt: LocalizedSavePromptStrings;
}

export const ENGLISH_BASE_STRINGS: LocalizedUiStrings = {
  brandSubtitle: 'The Healing Voice · Pan-India Care',
  heroTitle: 'The Healing Voice for Every Indian Family',
  patientModeLabel: 'Patient Voice Mode',
  doctorModeLabel: 'Doctor Clinical Dashboard',
  disclaimerTitle: 'Medical Safety Notice',
  disclaimerText:
    'VaidyaVani provides supportive health explanations for patient comprehension and is not a substitute for qualified clinical diagnosis. For medical emergencies, dial 108 or 112 immediately.',
  emergencyAction: 'Dial 108 or 112 for Emergency',
  modules: {
    prescription: {
      title: 'Prescription Voice Reader',
      shortLabel: 'Prescriptions',
      subtitle: 'Upload a handwritten prescription to hear medicine timings and dietary precautions (Pathyam)',
    },
    symptoms: {
      title: 'Dialect Symptom Translator',
      shortLabel: 'Symptoms',
      subtitle: 'Speak in your regional dialect for symptom summary, doctor preparation notes, and automated intake logging',
    },
    lab: {
      title: 'Lab Report Voice Explainer',
      shortLabel: 'Lab Reports',
      subtitle: 'Upload a diagnostic or blood report to hear calm, jargon-free explanations of abnormal markers',
    },
    maternal: {
      title: 'Maternal Care Voice Assistant',
      shortLabel: 'Maternal Care',
      subtitle: 'Dedicated voice Q&A, trimester nutrition, and immunization milestones for expectant mothers & ASHA workers',
    },
    yoga: {
      title: 'Yoga & Exercise Guide',
      shortLabel: 'Yoga & Exercise',
      subtitle: 'Safe, age-appropriate Pranayama, gentle Yoga asanas, daily walking, and contraindications tailored to your health condition',
    },
  },
  listenButton: 'Listen',
  stopListeningButton: 'Stop',
  micPrompt: 'Tap microphone to speak',
  offlineReadyLabel: 'Offline Ready · Saved Locally',
  savedLocallyLabel: 'Saved Locally',
  recoveryCheckInTitle: 'Daily Recovery Check-In',
  recoveryBetterLabel: 'Feeling Better',
  recoverySameLabel: 'About the Same',
  recoveryWorseLabel: 'Feeling Worse',
  regionalDietTitle: 'Regional Indian Diet & Pathyam Guide',
  detectedConditionLabel: 'Common Clinical Uses of Prescribed Medicines (Verify with Your Doctor)',
  keyLabFindingsLabel: 'Key Lab Findings',
  actions: {
    takePhoto: 'Take Photo',
    uploadFile: 'Upload Image / PDF',
    trySampleRx: 'Try Sample Handwritten Clinic Prescription',
    trySampleLab: 'Try Sample Blood Test & HbA1c Report',
    readAndSpeak: 'Read & Speak',
    explainSimply: 'Explain Simply',
    getGuidance: 'Get Guidance & Log to Doctor',
    askAndListen: 'Ask & Listen',
    uploadVoice: 'Upload Voice Clip',
    connectWhatsapp: 'Connect',
    whatsappTitle: 'Connect WhatsApp Bot',
    simulate: 'Simulate',
    generateYogaPlan: 'Create Yoga & Exercise Plan',
    autoDetectFromRecords: 'Auto-Detect from Saved Prescription / Lab Report',
  },
  symptomSamples: [
    {
      nativeLabel: 'Fever & Body Ache',
      englishLabel: 'Fever & Body Ache',
      nativeText: 'I have had fever, body ache, and dry cough for 3 days.',
      englishText: 'I have had fever, body ache, and dry cough for 3 days.',
    },
    {
      nativeLabel: 'Stomach Ache',
      englishLabel: 'Stomach Ache',
      nativeText: 'Burning sensation in upper stomach after meals since yesterday.',
      englishText: 'Burning sensation in upper stomach after meals since yesterday.',
    },
    {
      nativeLabel: 'Chest Pain — Red Flag',
      englishLabel: 'Chest Pain — Red Flag',
      nativeText: 'Sudden tight chest pain spreading to left shoulder with sweating.',
      englishText: 'Sudden tight chest pain spreading to left shoulder with sweating.',
    },
  ],
  speech: ENGLISH_BASE_SPEECH,
  savePrompt: ENGLISH_SAVE_PROMPT_STRINGS,
};

function makeStrings(partial: Omit<Partial<LocalizedUiStrings>, 'modules' | 'actions'> & {
  brandSubtitle: string;
  heroTitle: string;
  patientModeLabel: string;
  doctorModeLabel: string;
  disclaimerTitle: string;
  disclaimerText: string;
  emergencyAction: string;
  modules: Omit<LocalizedUiStrings['modules'], 'yoga'> & {
    yoga?: { title: string; shortLabel: string; subtitle: string };
  };
  listenButton: string;
  stopListeningButton: string;
  micPrompt: string;
  actions?: Partial<LocalizedUiStrings['actions']>;
  symptomSamples?: LocalizedUiStrings['symptomSamples'];
}): LocalizedUiStrings {
  return {
    ...ENGLISH_BASE_STRINGS,
    ...partial,
    modules: {
      ...partial.modules,
      yoga: partial.modules.yoga ?? ENGLISH_BASE_STRINGS.modules.yoga,
    },
    actions: {
      ...ENGLISH_BASE_STRINGS.actions,
      ...(partial.actions ?? {}),
    },
    symptomSamples: partial.symptomSamples ?? ENGLISH_BASE_STRINGS.symptomSamples,
  };
}

const LOCALIZED_STRINGS: Record<string, LocalizedUiStrings> = {
  te: makeStrings({
    brandSubtitle: 'వైద్యవాణి · ఆత్మీయ ఆరోగ్య స్వరం',
    heroTitle: 'ప్రతి భారతీయ కుటుంబానికి ఆత్మీయ ఆరోగ్య స్వరం',
    patientModeLabel: 'రోగి వాయిస్ మోడ్',
    doctorModeLabel: 'డాక్టర్ డ్యాష్‌బోర్డ్',
    disclaimerTitle: 'ముఖ్యమైన వైద్య గమనిక',
    disclaimerText:
      'వైద్యవాణి మీ అవగాహన కోసం ప్రాథమిక ఆరోగ్య సమాచారం మాత్రమే అందిస్తుంది. ఇది డాక్టర్ పరీక్షకు ప్రత్యామ్నాయం కాదు. అత్యవసర పరిస్థితుల్లో వెంటనే 108 లేదా 112 కు కాల్ చేయండి.',
    emergencyAction: 'అత్యవసరమైతే 108 లేదా 112 కు కాల్ చేయండి',
    modules: {
      prescription: {
        title: 'మందుల చీటీ వాయిస్ రీడర్',
        shortLabel: 'మందుల చీటీ',
        subtitle: 'డాక్టర్ రాసిన చీటీ ఫోటో తీస్తే మందుల సమయం మరియు పథ్యం మీ భాషలో వినిపిస్తుంది',
      },
      symptoms: {
        title: 'మాండలిక లక్షణాల అనువాదం',
        shortLabel: 'లక్షణాలు',
        subtitle: 'మీ బాధను మీ ఊరి భాషలో చెప్పండి — వెంటనే ప్రాథమిక సలహా పొందండి',
      },
      lab: {
        title: 'ల్యాబ్ రిపోర్ట్ వాయిస్ వివరణ',
        shortLabel: 'ల్యాబ్ రిపోర్ట్',
        subtitle: 'రక్త పరీక్ష రిపోర్టును సులభమైన మాటల్లో భయం లేకుండా వినండి',
      },
      maternal: {
        title: 'మాతృ & ఆశా సంరక్షణ సహాయకం',
        shortLabel: 'మాతృ సంరక్షణ',
        subtitle: 'గర్భిణీలు మరియు ఆశా కార్యకర్తల కోసం నెలవారీ టీకాలు, ఆహార సలహాలు',
      },
      yoga: {
        title: 'యోగా & వ్యాయామం',
        shortLabel: 'యోగా & వ్యాయామం',
        subtitle: 'మీ ఆరోగ్య పరిస్థితికి తగిన ప్రాణాయామం, సులభమైన యోగాసనాలు, నడక మరియు జాగ్రత్తలు',
      },
    },
    listenButton: 'వినండి',
    stopListeningButton: 'ఆపండి',
    micPrompt: 'మాట్లాడటానికి మైక్ నొక్కండి',
    offlineReadyLabel: 'ఆఫ్‌లైన్ సిద్ధం · ఫోన్‌లో సేవ్ అయింది',
    savedLocallyLabel: 'ఫోన్‌లో సేవ్ అయింది',
    recoveryCheckInTitle: 'రోజువారీ ఆరోగ్య పర్యవేక్షణ',
    recoveryBetterLabel: 'మెరుగ్గా ఉంది',
    recoverySameLabel: 'అలాగే ఉంది',
    recoveryWorseLabel: 'తగ్గలేదు / ఎక్కువైంది',
    regionalDietTitle: 'ప్రాంతీయ ఆహారం & పథ్యం గైడ్',
    detectedConditionLabel: 'గుర్తించిన ఆరోగ్య సమస్య',
    keyLabFindingsLabel: 'ముఖ్య పరీక్ష ఫలితాలు',
    actions: {
      takePhoto: 'ఫోటో తీయండి',
      uploadFile: 'ఫోటో / PDF అప్‌లోడ్',
      trySampleRx: 'నమూనా మందుల చీటీ ప్రయత్నించండి',
      trySampleLab: 'నమూనా బ్లడ్ & HbA1c రిపోర్ట్ ప్రయత్నించండి',
      readAndSpeak: 'చదివి వినిపించండి',
      explainSimply: 'సులభంగా వివరించండి',
      getGuidance: 'సలహా పొందండి & డాక్టర్‌కు పంపండి',
      askAndListen: 'అడిగి వినండి',
      uploadVoice: 'వాయిస్ క్లిప్ అప్‌లోడ్',
      connectWhatsapp: 'కనెక్ట్ చేయండి',
      whatsappTitle: 'వాట్సాప్ బాట్ కనెక్ట్ చేయండి',
      simulate: 'పరీక్షించండి',
      generateYogaPlan: 'యోగా & వ్యాయామ ప్రణాళిక రూపొందించండి',
      autoDetectFromRecords: 'సేవ్ చేసిన చీటీ / రిపోర్ట్ నుండి స్వయంగా గుర్తించండి',
    },
    symptomSamples: [
      {
        nativeLabel: 'జ్వరం & ఒళ్ళు నొప్పులు',
        englishLabel: 'Fever & Body Ache',
        nativeText: 'మూడు రోజుల నుండి చలి జ్వరం, ఒళ్ళు నొప్పులు, గొంతులో మంటగా ఉంది.',
        englishText: 'Chills, fever, body ache, and sore throat for 3 days.',
      },
      {
        nativeLabel: 'కడుపు నొప్పి',
        englishLabel: 'Stomach Ache',
        nativeText: 'రాత్రి నుండి కడుపులో నొప్పిగా ఉండి రెండు సార్లు వాంతులు అయ్యాయి.',
        englishText: 'Stomach pain since last night with two episodes of vomiting.',
      },
      {
        nativeLabel: 'ఛాతీ నొప్పి — అత్యవసరం',
        englishLabel: 'Chest Pain — Red Flag',
        nativeText: 'ఇప్పుడే ఛాతీలో గట్టిగా నొప్పి మొదలై ఊపిరి ఆడటం కష్టంగా ఉంది, చెమటలు పడుతున్నాయి.',
        englishText: 'Sudden severe chest tightness with breathlessness and sweating.',
      },
    ],
  }),
  hi: makeStrings({
    brandSubtitle: 'वैद्यवाणी · स्वास्थ्य की मधुर आवाज़',
    heroTitle: 'हर भारतीय परिवार के लिए आरोग्य की आवाज़',
    patientModeLabel: 'मरीज़ वॉइस मोड',
    doctorModeLabel: 'डॉक्टर डैशबोर्ड',
    disclaimerTitle: 'चिकित्सा अस्वीकरण',
    disclaimerText:
      'वैद्यवाणी केवल आपकी सुविधा और समझ के लिए प्रारंभिक स्वास्थ्य मार्गदर्शन देती है। यह डॉक्टर की सलाह का विकल्प नहीं है। आपातकाल में तुरंत 108 पर कॉल करें।',
    emergencyAction: 'आपातकाल में 108 पर कॉल करें',
    modules: {
      prescription: {
        title: 'प्रिस्क्रिप्शन वॉइस रीडर',
        shortLabel: 'दवाई पर्चा',
        subtitle: 'डॉक्टर के पर्चे की फोटो डालें — दवा का समय और परहेज अपनी भाषा में सुनें',
      },
      symptoms: {
        title: 'बोली लक्षण अनुवादक',
        shortLabel: 'लक्षण बोलें',
        subtitle: 'अपनी स्थानीय बोली में परेशानी बोलें और तुरंत प्राथमिक देखभाल सुनें',
      },
      lab: {
        title: 'लैब रिपोर्ट वॉइस व्याख्या',
        shortLabel: 'लैब रिपोर्ट',
        subtitle: 'खून या जांच रिपोर्ट की फोटो अपलोड करें और सरल भाषा में समझें',
      },
      maternal: {
        title: 'मातृ एवं आशा देखभाल सहायक',
        shortLabel: 'मातृ देखभाल',
        subtitle: 'गर्भवती माताओं और आशा कार्यकर्ताओं के लिए तिमाही और टीकाकरण मार्गदर्शन',
      },
      yoga: {
        title: 'योग एवं व्यायाम गाइड',
        shortLabel: 'योग एवं व्यायाम',
        subtitle: 'आपकी स्थिति के अनुसार सुरक्षित प्राणायाम, सरल योगासन, पैदल चलना और सावधानियां',
      },
    },
    listenButton: 'सुनें',
    stopListeningButton: 'रोकें',
    micPrompt: 'बोलने के लिए माइक दबाएं',
    offlineReadyLabel: 'ऑफ़लाइन तैयार · फ़ोन में सुरक्षित',
    savedLocallyLabel: 'फ़ोन में सहेजा गया',
    recoveryCheckInTitle: 'दैनिक स्वास्थ्य सुधार जांच',
    recoveryBetterLabel: 'बेहतर लग रहा है',
    recoverySameLabel: 'पहले जैसा है',
    recoveryWorseLabel: 'तबीयत ठीक नहीं है',
    regionalDietTitle: 'भारतीय क्षेत्रीय आहार एवं पथ्य गाइड',
    detectedConditionLabel: 'पहचानी गई स्वास्थ्य स्थिति',
    keyLabFindingsLabel: 'मुख्य जांच परिणाम',
    actions: {
      takePhoto: 'फोटो खींचें',
      uploadFile: 'फोटो / PDF अपलोड करें',
      trySampleRx: 'सैंपल प्रिस्क्रिप्शन आज़माएं',
      trySampleLab: 'सैंपल ब्लड व HbA1c रिपोर्ट आज़माएं',
      readAndSpeak: 'पढ़ें और सुनाएं',
      explainSimply: 'सरल भाषा में समझाएं',
      getGuidance: 'सलाह पाएं और डॉक्टर को भेजें',
      askAndListen: 'पूछें और सुनें',
      uploadVoice: 'वॉइस क्लिप अपलोड करें',
      connectWhatsapp: 'जोड़ें',
      whatsappTitle: 'व्हाट्सएप बॉट जोड़ें',
      simulate: 'टेस्ट करें',
      generateYogaPlan: 'योग व व्यायाम योजना बनाएं',
      autoDetectFromRecords: 'सहेजे गए पर्चे / रिपोर्ट से पहचानें',
    },
    symptomSamples: [
      {
        nativeLabel: 'बुखार और खांसी',
        englishLabel: 'Fever & Cough',
        nativeText: 'तीन दिन से तेज़ बुखार, खांसी और बदन में दर्द है।',
        englishText: 'High fever, cough, and body ache for three days.',
      },
      {
        nativeLabel: 'चक्कर और कमज़ोरी',
        englishLabel: 'Dizziness & Nausea',
        nativeText: 'सुबह से चक्कर आ रहे हैं और जी मिचला रहा है।',
        englishText: 'Experiencing dizziness and nausea since morning.',
      },
      {
        nativeLabel: 'सीने में दर्द — आपातकाल',
        englishLabel: 'Chest Pain — Red Flag',
        nativeText: 'सीने में अचानक तेज़ दर्द हो रहा है और सांस फूल रही है।',
        englishText: 'Sudden severe chest pain with shortness of breath.',
      },
    ],
  }),
  ta: makeStrings({
    brandSubtitle: 'வைத்யவாணி · குணப்படுத்தும் குரல்',
    heroTitle: 'ஒவ்வொரு இந்திய குடும்பத்திற்கும் ஆரோக்கிய குரல்',
    patientModeLabel: 'நோயாளி குரல் முறை',
    doctorModeLabel: 'மருத்துவர் பலகை',
    disclaimerTitle: 'மருத்துவ அறிவிப்பு',
    disclaimerText:
      'வைத்யவாணி உங்கள் புரிதலுக்காக ஆரம்ப சுகாதார வழிகாட்டுதலை மட்டுமே வழங்குகிறது. இது மருத்துவரின் ஆலோசனைக்கு மாற்றல்ல. அவசரத்திற்கு உடனே 108 ஐ அழைக்கவும்.',
    emergencyAction: 'அவசரத்திற்கு 108 அழைக்கவும்',
    modules: {
      prescription: {
        title: 'மருந்து சீட்டு குரல் வாசிப்பான்',
        shortLabel: 'மருந்து சீட்டு',
        subtitle: 'மருத்துவர் சீட்டைப் புகைப்படம் எடுத்தால் மருந்து நேரம் மற்றும் பத்தியம் உங்கள் மொழியில் கேட்கும்',
      },
      symptoms: {
        title: 'வட்டார அறிகுறி மொழிபெயர்ப்பாளர்',
        shortLabel: 'அறிகுறிகள்',
        subtitle: 'உங்கள் வட்டாரத் தமிழில் அறிகுறிகளைப் பேசுங்கள் — உடனடி முதலுதவி கேளுங்கள்',
      },
      lab: {
        title: 'ஆய்வக அறிக்கை குரல் விளக்கம்',
        shortLabel: 'ஆய்வக அறிக்கை',
        subtitle: 'இரத்தப் பரிசோதனை அறிக்கையை எளிய தமிழில் அச்சமின்றி கேளுங்கள்',
      },
      maternal: {
        title: 'தாய்மை மற்றும் ஆஷா பராமரிப்பு உதவியாளர்',
        shortLabel: 'தாய்மை நலன்',
        subtitle: 'கர்ப்பிணித் தாய்மார்கள் மற்றும் ஆஷா பணியாளர்களுக்கான தடுப்பூசி, உணவு வழிகாட்டி',
      },
      yoga: {
        title: 'யோகா & உடற்பயிற்சி வழிகாட்டி',
        shortLabel: 'யோகா & பயிற்சி',
        subtitle: 'உங்கள் உடல்நிலைக்கு ஏற்ற பிராணாயாமம், எளிய யோகாசனங்கள், நடைபயிற்சி & எச்சரிக்கைகள்',
      },
    },
    listenButton: 'கேளுங்கள்',
    stopListeningButton: 'நிறுத்து',
    micPrompt: 'பேச மைக்கைத் தட்டவும்',
    offlineReadyLabel: 'ஆஃப்லைன் தயார் · சாதனத்தில் சேமிக்கப்பட்டது',
    savedLocallyLabel: 'உள்ளூரில் சேமிக்கப்பட்டது',
    recoveryCheckInTitle: 'தினசரி நலன் சரிபார்ப்பு',
    recoveryBetterLabel: 'நன்றாக உள்ளது',
    recoverySameLabel: 'அதே போல் உள்ளது',
    recoveryWorseLabel: 'குறையவில்லை / மோசம்',
    regionalDietTitle: 'தமிழ் பாரம்பரிய உணவு & பத்திய வழிகாட்டி',
    detectedConditionLabel: 'கண்டறியப்பட்ட உடல்நிலை',
    keyLabFindingsLabel: 'முக்கிய ஆய்வக முடிவுகள்',
    actions: {
      takePhoto: 'புகைப்படம் எடு',
      uploadFile: 'படம் / PDF பதிவேற்று',
      trySampleRx: 'மாதிரி மருந்து சீட்டை முயற்சிக்கவும்',
      trySampleLab: 'மாதிரி இரத்த பரிசோதனை அறிக்கை',
      readAndSpeak: 'படித்துப் பேசு',
      explainSimply: 'எளிமையாக விளக்கு',
      getGuidance: 'ஆலோசனை பெற்று மருத்துவருக்கு அனுப்பு',
      askAndListen: 'கேட்டு அறியவும்',
      uploadVoice: 'குரல் பதிவைப் பதிவேற்று',
      connectWhatsapp: 'இணை',
      whatsappTitle: 'வாட்ஸ்அப் பாட் இணைப்பு',
      simulate: 'சோதித்துப் பார்',
    },
    symptomSamples: [
      {
        nativeLabel: 'காய்ச்சல் & உடல் வலி',
        englishLabel: 'Fever & Body Ache',
        nativeText: 'மூன்று நாட்களாக காய்ச்சல், உடல் வலி மற்றும் இருமல் உள்ளது.',
        englishText: 'Fever, body ache, and cough for three days.',
      },
      {
        nativeLabel: 'வயிற்று வலி',
        englishLabel: 'Stomach Ache',
        nativeText: 'நேற்று இரவிலிருந்து மேல் வயிற்றில் எரிச்சலும் குமட்டலும் உள்ளது.',
        englishText: 'Burning upper stomach pain and nausea since last night.',
      },
      {
        nativeLabel: 'நெஞ்சு வலி — அவசரம்',
        englishLabel: 'Chest Pain — Red Flag',
        nativeText: 'திடீரென நெஞ்சில் கடுமையான வலியும் மூச்சுத் திணறலும் ஏற்படுகிறது.',
        englishText: 'Sudden severe chest pain with difficulty breathing.',
      },
    ],
  }),
  kn: makeStrings({
    brandSubtitle: 'ವೈದ್ಯವಾಣಿ · ಆರೋಗ್ಯದ ಆತ್ಮೀಯ ಧ್ವನಿ',
    heroTitle: 'ಪ್ರತಿ ಭಾರತೀಯ ಕುಟುಂಬಕ್ಕೂ ಆರೋಗ್ಯದ ಧ್ವನಿ',
    patientModeLabel: 'ರೋಗಿ ಧ್ವನಿ ಮೋಡ್',
    doctorModeLabel: 'ವೈದ್ಯರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    disclaimerTitle: 'ವೈದ್ಯಕೀಯ ಸೂಚನೆ',
    disclaimerText:
      'ವೈದ್ಯವಾಣಿ ಕೇವಲ ಮಾಹಿತಿ ಮತ್ತು ತಿಳುವಳಿಕೆಗಾಗಿ ಪ್ರಾಥಮಿಕ ಆರೋಗ್ಯ ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತದೆ. ತುರ್ತು ಸಂದರ್ಭದಲ್ಲಿ ತಕ್ಷಣ 108 ಕ್ಕೆ ಕರೆ ಮಾಡಿ.',
    emergencyAction: 'ತುರ್ತು ಸಂದರ್ಭದಲ್ಲಿ 108 ಕರೆ ಮಾಡಿ',
    modules: {
      prescription: {
        title: 'ಔಷಧಿ ಚೀಟಿ ಧ್ವನಿ ಓದುಗ',
        shortLabel: 'ಔಷಧಿ ಚೀಟಿ',
        subtitle: 'ವೈದ್ಯರ ಚೀಟಿಯ ಫೋಟೋ ಹಾಕಿ, ಔಷಧಿ ಸಮಯ ಮತ್ತು ಪಥ್ಯವನ್ನು ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ',
      },
      symptoms: {
        title: 'ಪ್ರಾದೇಶಿಕ ಲಕ್ಷಣ ಅನುವಾದಕ',
        shortLabel: 'ಲಕ್ಷಣಗಳು',
        subtitle: 'ನಿಮ್ಮ ಆಡುಭಾಷೆಯಲ್ಲಿ ತೊಂದರೆಯನ್ನು ಹೇಳಿ — ತಕ್ಷಣ ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ ಸಲಹೆ ಪಡೆಯಿರಿ',
      },
      lab: {
        title: 'ಲ್ಯಾಬ್ ವರದಿ ಧ್ವನಿ ವಿವರಣೆ',
        shortLabel: 'ಲ್ಯಾಬ್ ವರದಿ',
        subtitle: 'ರಕ್ತ ಪರೀಕ್ಷಾ ವರದಿಯನ್ನು ಸರಳ ಕನ್ನಡದಲ್ಲಿ ಭಯವಿಲ್ಲದೆ ಕೇಳಿ ತಿಳಿಯಿರಿ',
      },
      maternal: {
        title: 'ಮಾತೃ ಮತ್ತು ಆಶಾ ಆರೈಕೆ ಸಹಾಯಕ',
        shortLabel: 'ಮಾತೃ ಆರೈಕೆ',
        subtitle: 'ಗರ್ಭಿಣಿಯರು ಮತ್ತು ಆಶಾ ಕಾರ್ಯಕರ್ತೆಯರಿಗೆ ತ್ರೈಮಾಸಿಕ ಮತ್ತು ಲಸಿಕೆ ಮಾರ್ಗದರ್ಶನ',
      },
      yoga: {
        title: 'ಯೋಗ ಮತ್ತು ವ್ಯಾಯಾಮ ಮಾರ್ಗದರ್ಶಿ',
        shortLabel: 'ಯೋಗ & ವ್ಯಾಯಾಮ',
        subtitle: 'ನಿಮ್ಮ ಆರೋಗ್ಯ ಸ್ಥಿತಿಗೆ ತಕ್ಕ ಪ್ರಾಣಾಯಾಮ, ಸುಲಭ ಯೋಗಾಸನಗಳು, ನಡಿಗೆ ಮತ್ತು ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು',
      },
    },
    listenButton: 'ಕೇಳಿ',
    stopListeningButton: 'ನಿಲ್ಲಿಸಿ',
    micPrompt: 'ಮಾತನಾಡಲು ಮೈಕ್ ಒತ್ತಿರಿ',
    offlineReadyLabel: 'ಆಫ್‌ಲೈನ್ ಸಿದ್ಧ · ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ',
    savedLocallyLabel: 'ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ',
    recoveryCheckInTitle: 'ದೈನಂದಿನ ಆರೋಗ್ಯ ತಪಾಸಣೆ',
    recoveryBetterLabel: 'ಉತ್ತಮವಾಗಿದೆ',
    recoverySameLabel: 'ಹಾಗೆಯೇ ಇದೆ',
    recoveryWorseLabel: 'ಕಡಿಮೆಯಾಗಿಲ್ಲ / ಹೆಚ್ಚಾಗಿದೆ',
    regionalDietTitle: 'ಪ್ರಾದೇಶಿಕ ಆಹಾರ ಮತ್ತು ಪಥ್ಯ ಮಾರ್ಗದರ್ಶಿ',
    detectedConditionLabel: 'ಗುರುತಿಸಿದ ಆರೋಗ್ಯ ಸಮಸ್ಯೆ',
    keyLabFindingsLabel: 'ಪ್ರಮುಖ ಲ್ಯಾಬ್ ಫಲಿತಾಂಶಗಳು',
    actions: {
      takePhoto: 'ಫೋಟೋ ತೆಗೆಯಿರಿ',
      uploadFile: 'ಚಿತ್ರ / PDF ಅಪ್‌ಲೋಡ್',
      trySampleRx: 'ಮಾದರಿ ಚೀಟಿ ಪ್ರಯತ್ನಿಸಿ',
      trySampleLab: 'ಮಾದರಿ ರಕ್ತ ಪರೀಕ್ಷಾ ವರದಿ',
      readAndSpeak: 'ಓದಿ ಮತ್ತು ಹೇಳಿ',
      explainSimply: 'ಸರಳವಾಗಿ ವಿವರಿಸಿ',
      getGuidance: 'ಸಲಹೆ ಪಡೆಯಿರಿ ಮತ್ತು ವೈದ್ಯರಿಗೆ ಕಳುಹಿಸಿ',
      askAndListen: 'ಕೇಳಿ ತಿಳಿಯಿರಿ',
      uploadVoice: 'ಧ್ವನಿ ಕ್ಲಿಪ್ ಅಪ್‌ಲೋಡ್',
      connectWhatsapp: 'ಸಂಪರ್ಕಿಸಿ',
      whatsappTitle: 'ವಾಟ್ಸಾಪ್ ಬಾಟ್ ಸಂಪರ್ಕಿಸಿ',
      simulate: 'ಪರೀಕ್ಷಿಸಿ',
    },
    symptomSamples: [
      {
        nativeLabel: 'ಜ್ವರ ಮತ್ತು ಮೈಕೈ ನೋವು',
        englishLabel: 'Fever & Body Ache',
        nativeText: 'ಮೂರು ದಿನಗಳಿಂದ ಜ್ವರ, ಮೈಕೈ ನೋವು ಮತ್ತು ಗಂಟಲು ನೋವು ಇದೆ.',
        englishText: 'Fever, body ache, and sore throat for 3 days.',
      },
      {
        nativeLabel: 'ಹೊಟ್ಟೆ ನೋವು',
        englishLabel: 'Stomach Pain',
        nativeText: 'ನಿನ್ನೆಯಿಂದ ಊಟದ ನಂತರ ಹೊಟ್ಟೆ ಉರಿ ಮತ್ತು ವಾಂತಿ ಅನುಭವವಾಗುತ್ತಿದೆ.',
        englishText: 'Stomach burning after meals with nausea since yesterday.',
      },
      {
        nativeLabel: 'ಎದೆ ನೋವು — ತುರ್ತು',
        englishLabel: 'Chest Pain — Red Flag',
        nativeText: 'ಎದೆಯಲ್ಲಿ ಹಠಾತ್ ತೀವ್ರ ನೋವು ಮತ್ತು ಉಸಿರಾಟದ ತೊಂದರೆ ಕಾಣಿಸಿಕೊಂಡಿದೆ.',
        englishText: 'Sudden severe chest pain with shortness of breath.',
      },
    ],
  }),
  ml: makeStrings({
    brandSubtitle: 'വൈദ്യവാണി · സാന്ത്വനത്തിന്റെ സ്വരം',
    heroTitle: 'ഓരോ ഇന്ത്യൻ കുടുംബത്തിനും സാന്ത്വനത്തിന്റെ ശബ്ദം',
    patientModeLabel: 'രോഗി വോയ്‌സ് മോഡ്',
    doctorModeLabel: 'ഡോക്ടർ ഡാഷ്‌ബോർഡ്',
    disclaimerTitle: 'ആരോഗ്യ മുന്നറിയിപ്പ്',
    disclaimerText:
      'വൈദ്യവാണി പ്രാഥമിക ആരോഗ്യ വിവരങ്ങൾ മാത്രമാണ് നൽകുന്നത്. ഇത് ഡോക്ടറുടെ പരിശോധനയ്ക്ക് പകരമല്ല. അടിയന്തര സാഹചര്യത്തിൽ 108 വിളിക്കുക.',
    emergencyAction: 'അടിയന്തര സഹായത്തിന് 108 വിളിക്കുക',
    modules: {
      prescription: {
        title: 'കുറിപ്പടി വോയ്‌സ് റീഡർ',
        shortLabel: 'കുറിപ്പടി',
        subtitle: 'ഡോക്ടറുടെ കുറിപ്പടിയുടെ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്ത് മരുന്നിന്റെ സമയം കേൾക്കൂ',
      },
      symptoms: {
        title: 'രോഗലക്ഷണ ശബ്ദ സഹായി',
        shortLabel: 'ലക്ഷണങ്ങൾ',
        subtitle: 'നിങ്ങളുടെ നാട്ടുഭാഷയിൽ അസുഖം പറയൂ — ഉടൻ പ്രാഥമിക നിർദ്ദേശം കേൾക്കൂ',
      },
      lab: {
        title: 'ലാബ് റിപ്പോർട്ട് വിശദീകരണം',
        shortLabel: 'ലാബ് റിപ്പോർട്ട്',
        subtitle: 'രക്തപരിശോധനാ ഫലങ്ങൾ ലളിതമായ മലയാളത്തിൽ കേട്ട് മനസ്സിലാക്കൂ',
      },
      maternal: {
        title: 'മാതൃ - ആശാ പരിചരണ സഹായി',
        shortLabel: 'മാതൃ പരിചരണം',
        subtitle: 'ഗർഭിണികൾക്കും ആശാ പ്രവർത്തകർക്കും പ്രതിരോധ കുത്തിവയ്പ്പ്, പോഷകാഹാര വിവരങ്ങൾ',
      },
      yoga: {
        title: 'യോഗ & വ്യായാമ സഹായി',
        shortLabel: 'യോഗ & വ്യായാമം',
        subtitle: 'നിങ്ങളുടെ ആരോഗ്യസ്ഥിതിക്ക് അനുയോജ്യമായ പ്രാണായാമം, ലളിതമായ യോഗാസനങ്ങൾ, നടത്തം',
      },
    },
    listenButton: 'കേൾക്കുക',
    stopListeningButton: 'നിർത്തുക',
    micPrompt: 'സംസാരിക്കാൻ മൈക്ക് അമർത്തുക',
    offlineReadyLabel: 'ഓഫ്‌ലൈൻ തയ്യാർ · ഫോണിൽ സൂക്ഷിച്ചു',
    savedLocallyLabel: 'ഫോണിൽ സേവ് ചെയ്തു',
    recoveryCheckInTitle: 'ദൈനംദിന ആരോഗ്യ പരിശോധന',
    recoveryBetterLabel: 'മെച്ചമുണ്ട്',
    recoverySameLabel: 'മാറ്റമില്ല',
    recoveryWorseLabel: 'കൂടുതൽ പ്രയാസം',
    regionalDietTitle: 'പ്രാദേശിക ഭക്ഷണവും പഥ്യവും',
    detectedConditionLabel: 'തിരിച്ചറിഞ്ഞ ആരോഗ്യ പ്രശ്നം',
    keyLabFindingsLabel: 'പ്രധാന ലാബ് ഫലങ്ങൾ',
    actions: {
      takePhoto: 'ഫോട്ടോ എടുക്കുക',
      uploadFile: 'ചിത്രം / PDF അപ്‌ലോഡ്',
      trySampleRx: 'മാതൃകാ കുറിപ്പടി പരീക്ഷിക്കുക',
      trySampleLab: 'മാതൃകാ ബ്ലഡ് റിപ്പോർട്ട്',
      readAndSpeak: 'വായിച്ച് കേൾപ്പിക്കുക',
      explainSimply: 'ലളിതമായി വിശദീകരിക്കുക',
      getGuidance: 'നിർദ്ദേശം നേടുക & ഡോക്ടർക്ക് അയക്കുക',
      askAndListen: 'ചോദിച്ചു കേൾക്കുക',
      uploadVoice: 'വോയ്‌സ് ക്ലിപ്പ് അപ്‌ലോഡ്',
      connectWhatsapp: 'ബന്ധിപ്പിക്കുക',
      whatsappTitle: 'വാട്ട്‌സ്ആപ്പ് ബോട്ട് ബന്ധിപ്പിക്കുക',
      simulate: 'പരിശോധിക്കുക',
    },
  }),
  bn: makeStrings({
    brandSubtitle: 'বৈদ্যবাণী · আরোগ্যের কণ্ঠস্বর',
    heroTitle: 'প্রতিটি ভারতীয় পরিবারের জন্য সুস্থতার কণ্ঠস্বর',
    patientModeLabel: 'রোগী ভয়েস মোড',
    doctorModeLabel: 'ডাক্তার ড্যাশবোর্ড',
    disclaimerTitle: 'চিকিৎসা সংক্রান্ত সতর্কতা',
    disclaimerText:
      'বৈদ্যবাণী শুধুমাত্র প্রাথমিক স্বাস্থ্য সচেতনতার জন্য। এটি চিকিৎসকের পরামর্শের বিকল্প নয়। জরুরি অবস্থায় অবিলম্বে ১০৮ নম্বরে কল করুন।',
    emergencyAction: 'জরুরি অবস্থায় ১০৮ কল করুন',
    modules: {
      prescription: {
        title: 'প্রেসক্রিপশন ভয়েস রিডার',
        shortLabel: 'প্রেসক্রিপশন',
        subtitle: 'ডাক্তারের প্রেসক্রিপশনের ছবি দিন — ওষুধের নিয়ম ও পথ্য বাংলায় শুনুন',
      },
      symptoms: {
        title: 'আঞ্চলিক উপসর্গ অনুবাদক',
        shortLabel: 'উপসর্গ বলুন',
        subtitle: 'আপনার নিজের ভাষায় সমস্যার কথা বলুন এবং তাৎক্ষণিক প্রাথমিক পরামর্শ শুনুন',
      },
      lab: {
        title: 'ল্যাব রিপোর্ট ভয়েস ব্যাখ্যা',
        shortLabel: 'ল্যাব রিপোর্ট',
        subtitle: 'রক্ত পরীক্ষার রিপোর্ট সহজ ও আশ্বস্তকারী ভাষায় শুনে বুঝে নিন',
      },
      maternal: {
        title: 'মাতৃ ও আশা স্বাস্থ্য সহায়িকা',
        shortLabel: 'মাতৃ যত্ন',
        subtitle: 'গর্ভবতী মা ও আশা কর্মীদের জন্য ত্রৈমাসিক ও টিকাকরণের সহজ নির্দেশিকা',
      },
      yoga: {
        title: 'যোগা ও ব্যায়াম নির্দেশিকা',
        shortLabel: 'যোগা ও ব্যায়াম',
        subtitle: 'আপনার রোগ অনুযায়ী নিরাপদ প্রাণায়াম, সহজ যোগাসন, হাঁটার নিয়ম ও সতর্কতা',
      },
    },
    listenButton: 'শুনুন',
    stopListeningButton: 'থামুন',
    micPrompt: 'কথা বলতে মাইক চাপুন',
    offlineReadyLabel: 'অফলাইন প্রস্তুত · ফোনে সংরক্ষিত',
    savedLocallyLabel: 'ফোনে সংরক্ষিত',
    recoveryCheckInTitle: 'দৈনিক সুস্থতা যাচাই',
    recoveryBetterLabel: 'ভালো বোধ করছি',
    recoverySameLabel: 'একই রকম আছে',
    recoveryWorseLabel: 'খারাপ লাগছে',
    regionalDietTitle: 'আঞ্চলিক ভারতীয় পথ্য ও খাদ্য তালিকা',
    detectedConditionLabel: 'শনাক্তকৃত স্বাস্থ্য সমস্যা',
    keyLabFindingsLabel: 'প্রধান ল্যাব ফলাফল',
    actions: {
      takePhoto: 'ছবি তুলুন',
      uploadFile: 'ছবি / PDF আপলোড',
      trySampleRx: 'নমুনা প্রেসক্রিপশন দেখুন',
      trySampleLab: 'নমুনা ব্লাড রিপোর্ট দেখুন',
      readAndSpeak: 'পড়ুন ও শুনুন',
      explainSimply: 'সহজে বুঝিয়ে বলুন',
      getGuidance: 'পরামর্শ নিন ও ডাক্তারকে পাঠান',
      askAndListen: 'জিজ্ঞাসা করুন ও শুনুন',
      uploadVoice: 'ভয়েস ক্লিপ আপলোড',
      connectWhatsapp: 'যুক্ত করুন',
      whatsappTitle: 'হোয়াটসঅ্যাপ বট যুক্ত করুন',
      simulate: 'পরীক্ষা করুন',
    },
  }),
  mr: makeStrings({
    brandSubtitle: 'वैद्यवाणी · आरोग्याचा विश्वासू आवाज',
    heroTitle: 'प्रत्येक भारतीय कुटुंबासाठी आरोग्याचा आवाज',
    patientModeLabel: 'रुग्ण व्हॉइस मोड',
    doctorModeLabel: 'डॉक्टर डॅशबोर्ड',
    disclaimerTitle: 'महत्त्वाची वैद्यकीय सूचना',
    disclaimerText:
      'वैद्यवाणी फक्त प्राथमिक आरोग्य मार्गदर्शनासाठी आहे. हा डॉक्टरांच्या तपासणीचा पर्याय नाही. आणीबाणीत तात्काळ १०८ वर कॉल करा।',
    emergencyAction: 'आणीबाणीत १०८ वर कॉल करा',
    modules: {
      prescription: {
        title: 'प्रिस्क्रिप्शन व्हॉइस रीडर',
        shortLabel: 'औषध चिठ्ठी',
        subtitle: 'डॉक्टरांच्या चिठ्ठीचा फोटो काढा आणि औषधांच्या वेळा व पथ्य मराठीत ऐका',
      },
      symptoms: {
        title: 'बोली लक्षण अनुवादक',
        shortLabel: 'लक्षणे सांगा',
        subtitle: 'तुमच्या बोलीभाषेत त्रास सांगा आणि लगेच प्राथमिक प्रथमोपचार ऐका',
      },
      lab: {
        title: 'लॅब रिपोर्ट व्हॉइस स्पष्टीकरण',
        shortLabel: 'लॅब रिपोर्ट',
        subtitle: 'रक्त तपासणीचा रिपोर्ट सोप्या, धीर देणाऱ्या मराठीत समजून घ्या',
      },
      maternal: {
        title: 'मातृ व आशा आरोग्य सहाय्यक',
        shortLabel: 'मातृ काळजी',
        subtitle: 'गर्भवती माता व आशा सेविकांसाठी तिमाही तपासणी आणि लसीकरण मार्गदर्शन',
      },
      yoga: {
        title: 'योग आणि व्यायाम मार्गदर्शक',
        shortLabel: 'योग व व्यायाम',
        subtitle: 'तुमच्या आजाराप्रमाणे सुरक्षित प्राणायाम, सोपी योगासने, चालण्याचा सराव व काळजी',
      },
    },
    listenButton: 'ऐका',
    stopListeningButton: 'थांबवा',
    micPrompt: 'बोलण्यासाठी माइक दाबा',
    offlineReadyLabel: 'ऑफलाइन तयार · फोनमध्ये सेव्ह',
    savedLocallyLabel: 'फोनमध्ये सेव्ह केले',
    recoveryCheckInTitle: 'दैनिक प्रकृती तपासणी',
    recoveryBetterLabel: 'बरे वाटत आहे',
    recoverySameLabel: 'तसेच आहे',
    recoveryWorseLabel: 'त्रास वाढला आहे',
    regionalDietTitle: 'प्रादेशिक आहार आणि पथ्य मार्गदर्शक',
    detectedConditionLabel: 'ओळखलेली आरोग्य समस्या',
    keyLabFindingsLabel: 'मुख्य चाचणी निष्कर्ष',
    actions: {
      takePhoto: 'फोटो काढा',
      uploadFile: 'फोटो / PDF अपलोड करा',
      trySampleRx: 'नमुना प्रिस्क्रिप्शन तपासा',
      trySampleLab: 'नमुना ब्लड रिपोर्ट तपासा',
      readAndSpeak: 'वाचा आणि ऐकवा',
      explainSimply: 'सोप्या भाषेत समजावून सांगा',
      getGuidance: 'सल्ला घ्या व डॉक्टरकडे पाठवा',
      askAndListen: 'विचारा आणि ऐका',
      uploadVoice: 'व्हॉइस क्लिप अपलोड करा',
      connectWhatsapp: 'जोडा',
      whatsappTitle: 'व्हॉट्सअॅप बॉट जोडा',
      simulate: 'चाचणी घ्या',
    },
  }),
  gu: makeStrings({
    brandSubtitle: 'વૈદ્યવાણી · આરોગ્યનો પ્રેમાળ અવાજ',
    heroTitle: 'દરેક ભારતીય પરિવાર માટે આરોગ્યનો અવાજ',
    patientModeLabel: 'દર્દી વૉઇસ મોડ',
    doctorModeLabel: 'ડૉક્ટર ડેશબોર્ડ',
    disclaimerTitle: 'મહત્વપૂર્ણ તબીબી સૂચના',
    disclaimerText:
      'વૈદ્યવાણી માત્ર પ્રાથમિક આરોગ્ય સમજણ માટે છે. તે ડૉક્ટરની સલાહનો વિકલ્પ નથી. કટોકટીમાં તરત જ 108 પર કૉલ કરો.',
    emergencyAction: 'કટોકટીમાં 108 પર કૉલ કરો',
    modules: {
      prescription: {
        title: 'પ્રિસ્ક્રિપ્શન વૉઇસ રીડર',
        shortLabel: 'દવા ચિઠ્ઠી',
        subtitle: 'ડૉક્ટરની ચિઠ્ઠીનો ફોટો અપલોડ કરો — દવાનો સમય અને પરેજી ગુજરાતીમાં સાંભળો',
      },
      symptoms: {
        title: 'બોલી લક્ષણ અનુવાદક',
        shortLabel: 'લક્ષણો બોલો',
        subtitle: 'તમારી બોલીમાં તકલીફ જણાવો અને તરત પ્રાથમિક સારવાર સાંભળો',
      },
      lab: {
        title: 'લેબ રિપોર્ટ વૉઇસ સમજૂતી',
        shortLabel: 'લેબ રિપોર્ટ',
        subtitle: 'બ્લડ ટેસ્ટ રિપોર્ટ સરળ ગુજરાતીમાં ગભરાટ વગર સમજો',
      },
      maternal: {
        title: 'માતૃ અને આશા સંભાળ સહાયક',
        shortLabel: 'માતૃ સંભાળ',
        subtitle: 'સગર્ભા માતાઓ અને આશા બહેનો માટે આહાર અને રસીકરણ માર્ગદર્શન',
      },
      yoga: {
        title: 'યોગ અને વ્યાયામ માર્ગદર્શક',
        shortLabel: 'યોગ અને વ્યાયામ',
        subtitle: 'તમારી તબિયત મુજબ પ્રાણાયામ, હળવા યોગાસનો, ચાલવાની કસરત અને સાવચેતી',
      },
    },
    listenButton: 'સાંભળો',
    stopListeningButton: 'રોકો',
    micPrompt: 'બોલવા માટે માઇક દબાવો',
    offlineReadyLabel: 'ઓફલાઇન તૈયાર · ફોનમાં સેવ',
    recoveryCheckInTitle: 'દૈનિક તબિયત તપાસ',
    recoveryBetterLabel: 'સારું લાગે છે',
    recoverySameLabel: 'એવું જ છે',
    recoveryWorseLabel: 'તકલીફ વધી છે',
    regionalDietTitle: 'ભારતીય આહાર અને પરેજી માર્ગદર્શિકા',
    detectedConditionLabel: 'ઓળખાયેલ આરોગ્ય સમસ્યા',
    keyLabFindingsLabel: 'મુખ્ય લેબ પરિણામો',
  }),
  pa: makeStrings({
    brandSubtitle: 'ਵੈਦਯਵਾਣੀ · ਸਿਹਤ ਦੀ ਮਿੱਠੀ ਆਵਾਜ਼',
    heroTitle: 'ਹਰ ਭਾਰਤੀ ਪਰਿਵਾਰ ਲਈ ਸਿਹਤ ਦੀ ਆਵਾਜ਼',
    patientModeLabel: 'ਮਰੀਜ਼ ਵੌਇਸ ਮੋਡ',
    doctorModeLabel: 'ਡਾਕਟਰ ਡੈਸ਼ਬੋਰਡ',
    disclaimerTitle: 'ਡਾਕਟਰੀ ਸੁਰੱਖਿਆ ਸੂਚਨਾ',
    disclaimerText:
      'ਵੈਦਯਵਾਣੀ ਸਿਰਫ਼ ਮੁੱਢਲੀ ਸਿਹਤ ਜਾਣਕਾਰੀ ਲਈ ਹੈ। ਇਹ ਡਾਕਟਰੀ ਜਾਂਚ ਦਾ ਬਦਲ ਨਹੀਂ ਹੈ। ਐਮਰਜੈਂਸੀ ਵਿੱਚ ਤੁਰੰਤ 108 ਤੇ ਕਾਲ ਕਰੋ।',
    emergencyAction: 'ਐਮਰਜੈਂਸੀ ਵਿੱਚ 108 ਤੇ ਕਾਲ ਕਰੋ',
    modules: {
      prescription: {
        title: 'ਪਰਚੀ ਵੌਇਸ ਰੀਡਰ',
        shortLabel: 'ਦਵਾਈ ਪਰਚੀ',
        subtitle: 'ਡਾਕਟਰ ਦੀ ਪਰਚੀ ਦੀ ਫੋਟੋ ਪਾਓ — ਦਵਾਈ ਦਾ ਸਮਾਂ ਤੇ ਪਰਹੇਜ਼ ਪੰਜਾਬੀ ਵਿੱਚ ਸੁਣੋ',
      },
      symptoms: {
        title: 'ਬੋਲੀ ਲੱਛਣ ਅਨੁਵਾਦਕ',
        shortLabel: 'ਲੱਛਣ ਬੋਲੋ',
        subtitle: 'ਆਪਣੀ ਬੋਲੀ ਵਿੱਚ ਤਕਲੀਫ਼ ਦੱਸੋ ਤੇ ਤੁਰੰਤ ਮੁੱਢਲੀ ਸਲਾਹ ਸੁਣੋ',
      },
      lab: {
        title: 'ਲੈਬ ਰਿਪੋਰਟ ਵੌਇਸ ਵਿਆਖਿਆ',
        shortLabel: 'ਲੈਬ ਰਿਪੋਰਟ',
        subtitle: 'ਖੂਨ ਜਾਂਚ ਰਿਪੋਰਟ ਸੌਖੀ ਪੰਜਾਬੀ ਵਿੱਚ ਬਿਨਾਂ ਡਰ ਸਮਝੋ',
      },
      maternal: {
        title: 'ਮਾਤ੍ਰੀ ਅਤੇ ਆਸ਼ਾ ਦੇਖਭਾਲ ਸਹਾਇਕ',
        shortLabel: 'ਮਾਤ੍ਰੀ ਦੇਖਭਾਲ',
        subtitle: 'ਗਰਭਵਤੀ ਮਾਵਾਂ ਅਤੇ ਆਸ਼ਾ ਵਰਕਰਾਂ ਲਈ ਖੁਰਾਕ ਤੇ ਟੀਕਾਕਰਨ ਸਲਾਹ',
      },
      yoga: {
        title: 'ਯੋਗਾ ਅਤੇ ਕਸਰਤ ਗਾਈਡ',
        shortLabel: 'ਯੋਗਾ & ਕਸਰਤ',
        subtitle: 'ਤੁਹਾਡੀ ਸਿਹਤ ਮੁਤਾਬਕ ਪ੍ਰਾਣਾਯਾਮ, ਆਸਾਨ ਯੋਗਾਸਨ, ਸੈਰ ਅਤੇ ਸਾਵਧਾਨੀਆਂ',
      },
    },
    listenButton: 'ਸੁਣੋ',
    stopListeningButton: 'ਰੋਕੋ',
    micPrompt: 'ਬੋਲਣ ਲਈ ਮਾਈਕ ਦਬਾਓ',
    offlineReadyLabel: 'ਔਫਲਾਈਨ ਤਿਆਰ · ਫ਼ੋਨ ਵਿੱਚ ਸੁਰੱਖਿਅਤ',
    recoveryCheckInTitle: 'ਰੋਜ਼ਾਨਾ ਸਿਹਤ ਜਾਂਚ',
    recoveryBetterLabel: 'ਬਿਹਤਰ ਹੈ',
    recoverySameLabel: 'ਪਹਿਲਾਂ ਵਰਗਾ ਹੈ',
    recoveryWorseLabel: 'ਤਬੀਅਤ ਖ਼ਰਾਬ ਹੈ',
    regionalDietTitle: 'ਭਾਰਤੀ ਖੁਰਾਕ ਅਤੇ ਪਰਹੇਜ਼ ਗਾਈਡ',
    detectedConditionLabel: 'ਪਛਾਣੀ ਗਈ ਸਿਹਤ ਸਮੱਸਿਆ',
    keyLabFindingsLabel: 'ਮੁੱਖ ਲੈਬ ਨਤੀਜੇ',
  }),
  or: makeStrings({
    brandSubtitle: 'ବୈଦ୍ୟବାଣୀ · ଆରୋଗ୍ୟର ସ୍ୱର',
    heroTitle: 'ପ୍ରତ୍ୟେକ ଭାରତୀୟ ପରିବାର ପାଇଁ ସ୍ୱାସ୍ଥ୍ୟର ସ୍ୱର',
    patientModeLabel: 'ରୋଗୀ ଭଏସ୍ ମୋଡ୍',
    doctorModeLabel: 'ଡାକ୍ତର ଡ୍ୟାସବୋର୍ଡ',
    disclaimerTitle: 'ଚିକିତ୍ସା ସୁରକ୍ଷା ସୂଚନା',
    disclaimerText:
      'ବୈଦ୍ୟବାଣୀ କେବଳ ପ୍ରାଥମିକ ସ୍ୱାସ୍ଥ୍ୟ ସଚେତନତା ପାଇଁ। ଏହା ଡାକ୍ତରଙ୍କ ପରାମର୍ଶର ବିକଳ୍ପ ନୁହେଁ। ଜରୁରୀ ପରିସ୍ଥିତିରେ ତୁରନ୍ତ ୧୦୮ କୁ କଲ୍ କରନ୍ତୁ।',
    emergencyAction: 'ଜରୁରୀକାଳୀନ ପାଇଁ ୧୦୮ କଲ୍ କରନ୍ତୁ',
    modules: {
      prescription: {
        title: 'ପ୍ରେସକ୍ରିପସନ୍ ଭଏସ୍ ରିଡର୍',
        shortLabel: 'ଔଷଧ ଚିଠା',
        subtitle: 'ଡାକ୍ତରଙ୍କ ଚିଠାର ଫଟୋ ଦିଅନ୍ତୁ — ଔଷଧ ସମୟ ଓ ପଥ୍ୟ ଓଡ଼ିଆରେ ଶୁଣନ୍ତୁ',
      },
      symptoms: {
        title: 'ଆଞ୍ଚଳିକ ଲକ୍ଷଣ ଅନୁବାଦକ',
        shortLabel: 'ଲକ୍ଷଣ କୁହନ୍ତୁ',
        subtitle: 'ଆପଣଙ୍କ ନିଜ ଭାଷାରେ ଅସୁବିଧା କୁହନ୍ତୁ ଏବଂ ତୁରନ୍ତ ପ୍ରାଥମିକ ପରାମର୍ଶ ଶୁଣନ୍ତୁ',
      },
      lab: {
        title: 'ଲ୍ୟାବ୍ ରିପୋର୍ଟ ଭଏସ୍ ବ୍ୟାଖ୍ୟା',
        shortLabel: 'ଲ୍ୟାବ୍ ରିପୋର୍ଟ',
        subtitle: 'ରକ୍ତ ପରୀକ୍ଷା ରିପୋର୍ଟ ସରଳ ଓଡ଼ିଆରେ ବିନା ଭୟରେ ଶୁଣି ବୁଝନ୍ତୁ',
      },
      maternal: {
        title: 'ମାତୃ ଓ ଆଶା ଯତ୍ନ ସହାୟକ',
        shortLabel: 'ମାତୃ ଯତ୍ନ',
        subtitle: 'ଗର୍ଭବତୀ ମାଆ ଓ ଆଶା କର୍ମୀଙ୍କ ପାଇଁ ପୁଷ୍ଟି ଓ ଟୀକାକରଣ ମାର୍ଗଦର୍ଶନ',
      },
      yoga: {
        title: 'ଯୋଗ ଓ ବ୍ୟାୟାମ ଗାଇଡ୍',
        shortLabel: 'ଯୋଗ ଓ ବ୍ୟାୟାମ',
        subtitle: 'ଆପଣଙ୍କ ସ୍ୱାସ୍ଥ୍ୟ ଅନୁଯାୟୀ ପ୍ରାଣାୟାମ, ସରଳ ଯୋଗାସନ, ଚାଲିବା ଓ ସତର୍କତା',
      },
    },
    listenButton: 'ଶୁଣନ୍ତୁ',
    stopListeningButton: 'ବନ୍ଦ କରନ୍ତୁ',
    micPrompt: 'କହିବା ପାଇଁ ମାଇକ୍ ଦବାନ୍ତୁ',
    offlineReadyLabel: 'ଅଫଲାଇନ୍ ପ୍ରସ୍ତୁତ · ଫୋନରେ ସେଭ୍',
    recoveryCheckInTitle: 'ଦୈନିକ ସ୍ୱାସ୍ଥ୍ୟ ଯାଞ୍ଚ',
    recoveryBetterLabel: 'ଭଲ ଲାଗୁଛି',
    recoverySameLabel: 'ସେହିପରି ଅଛି',
    recoveryWorseLabel: 'ଅସୁବିଧା ବଢ଼ିଛି',
    regionalDietTitle: 'ଆଞ୍ଚଳିକ ଖାଦ୍ୟ ଓ ପଥ୍ୟ ଗାଇଡ୍',
    detectedConditionLabel: 'ଚିହ୍ନଟ ସ୍ୱାସ୍ଥ୍ୟ ସମସ୍ୟା',
    keyLabFindingsLabel: 'ମୁଖ୍ୟ ଲ୍ୟାବ୍ ଫଳାଫଳ',
  }),
  as: makeStrings({
    brandSubtitle: 'বৈদ্যবাণী · আৰোগ্যৰ কণ্ঠস্বৰ',
    heroTitle: 'প্ৰতিটো ভাৰতীয় পৰিয়ালৰ বাবে স্বাস্থ্যৰ কণ্ঠস্বৰ',
    patientModeLabel: 'ৰোগী ভইচ ম’ড',
    doctorModeLabel: 'ডাক্তৰ ডেশ্বব’ৰ্ড',
    disclaimerTitle: 'চিকিৎসা সুৰক্ষা জাননী',
    disclaimerText:
      'বৈদ্যবাণী কেৱল প্ৰাথমিক স্বাস্থ্য বুজাবুজিৰ বাবে। ই চিকিৎসকৰ পৰামৰ্শৰ বিকল্প নহয়। জৰুৰী অৱস্থাত তৎক্ষণাত ১০৮ ত কল কৰক।',
    emergencyAction: 'জৰুৰীকালীন ১০৮ ত কল কৰক',
    modules: {
      prescription: {
        title: 'প্ৰেছক্ৰিপচন ভইচ ৰিডাৰ',
        shortLabel: 'ঔষধৰ চিঠি',
        subtitle: 'ডাক্তৰৰ চিঠিৰ ফটো আপলোড কৰক — ঔষধৰ সময় আৰু পথ্য অসমীয়াত শুনক',
      },
      symptoms: {
        title: 'উপসৰ্গ অনুবাদক',
        shortLabel: 'লক্ষণ কওক',
        subtitle: 'আপোনাৰ নিজৰ ভাষাত সমস্যা কওক আৰু তাৎক্ষণিক পৰামৰ্শ শুনক',
      },
      lab: {
        title: 'লেব ৰিপৰ্ট ভইচ ব্যাখ্যা',
        shortLabel: 'লেব ৰিপৰ্ট',
        subtitle: 'তেজ পৰীক্ষাৰ ৰিপৰ্ট সহজ অসমীয়াত শুনক',
      },
      maternal: {
        title: 'মাতৃ আৰু আশা যত্ন সহায়ক',
        shortLabel: 'মাতৃ যত্ন',
        subtitle: 'গৰ্ভৱতী মাতৃ আৰু আশা কৰ্মীসকলৰ বাবে পুষ্টি আৰু টিকাকৰণৰ নিৰ্দেশনা',
      },
      yoga: {
        title: 'যোগ আৰু ব্যায়াম নিৰ্দেশনা',
        shortLabel: 'যোগ ও ব্যায়াম',
        subtitle: 'আপোনাৰ স্বাস্থ্য অনুসৰি প্ৰাণায়াম, সহজ যোগাসন, খোজ কঢ়া আৰু সাৱধানতা',
      },
    },
    listenButton: 'শুনক',
    stopListeningButton: 'ৰখাওক',
    micPrompt: 'ক’বলৈ মাইক টিপক',
    offlineReadyLabel: 'অফলাইন প্ৰস্তুত · ফোনত চেভ হৈছে',
    recoveryCheckInTitle: 'দৈনিক স্বাস্থ্য পৰীক্ষা',
    recoveryBetterLabel: 'ভাল লাগিছে',
    recoverySameLabel: 'একেদৰে আছে',
    recoveryWorseLabel: 'বেয়া লাগিছে',
    regionalDietTitle: 'আঞ্চলিক খাদ্য আৰু পথ্য নিৰ্দেশনা',
  }),
  ur: makeStrings({
    brandSubtitle: 'ویدیا وانی · شفا کی آواز',
    heroTitle: 'ہر بھارتی خاندان کے لیے صحت کی آواز',
    patientModeLabel: 'مریض وائس موڈ',
    doctorModeLabel: 'ڈاکٹر ڈیش بورڈ',
    disclaimerTitle: 'طبی حفاظتی نوٹس',
    disclaimerText:
      'ویدیا وانی صرف بنیادی صحت کی رہنمائی فراہم کرتی ہے۔ یہ ڈاکٹر کے معائنے کا متبادل نہیں ہے۔ ہنگامی صورتحال میں فوری طور پر 108 پر کال کریں۔',
    emergencyAction: 'ہنگامی حالت میں 108 پر کال کریں',
    modules: {
      prescription: {
        title: 'نسخہ وائس ریڈر',
        shortLabel: 'دوا کا نسخہ',
        subtitle: 'ڈاکٹر کے نسخے کی تصویر اپ لوڈ کریں — دوا کا وقت اور پرہیز اردو میں سنیں',
      },
      symptoms: {
        title: 'علاقائی علامات مترجم',
        shortLabel: 'علامات بولیں',
        subtitle: 'اپنی زبان میں تکلیف بیان کریں اور فوری ابتدائی طبی مشورہ سنیں',
      },
      lab: {
        title: 'لیب رپورٹ وائس وضاحت',
        shortLabel: 'لیب رپورٹ',
        subtitle: 'خون کے ٹیسٹ کی رپورٹ سادہ اور تسلی بخش اردو میں سمجھیں',
      },
      maternal: {
        title: 'زچگی اور آشا نگہداشت معاون',
        shortLabel: 'ماں کی صحت',
        subtitle: 'حاملہ خواتین اور آشا کارکنوں کے لیے خوراک اور ٹیکہ کاری کی رہنمائی',
      },
      yoga: {
        title: 'یوگا اور ورزش گائیڈ',
        shortLabel: 'یوگا اور ورزش',
        subtitle: 'آپ کی صحت کے مطابق پرانایام، آسان یوگا، روزانہ چہل قدمی اور احتیاطی تدابیر',
      },
    },
    listenButton: 'سنیں',
    stopListeningButton: 'روکیں',
    micPrompt: 'بولنے کے لیے مائیک دبائیں',
    offlineReadyLabel: 'آف لائن تیار · فون میں محفوظ',
    recoveryCheckInTitle: 'روزانہ صحت کی جانچ',
    recoveryBetterLabel: 'بہتر محسوس ہو رہا ہے',
    recoverySameLabel: 'پہلے جیسا ہے',
    recoveryWorseLabel: 'طبیعت خراب ہے',
    regionalDietTitle: 'علاقائی غذا اور پرہیز گائیڈ',
    detectedConditionLabel: 'شناخت شدہ طبی مسئلہ',
    keyLabFindingsLabel: 'اہم لیب نتائج',
  }),
  mai: makeStrings({
    brandSubtitle: 'वैद्यवाणी · स्वास्थ्यक मधुर स्वर',
    heroTitle: 'प्रत्येक भारतीय परिवारक लेल स्वास्थ्यक स्वर',
    patientModeLabel: 'रोगी वॉइस मोड',
    doctorModeLabel: 'डॉक्टर डैशबोर्ड',
    disclaimerTitle: 'चिकित्सा सुरक्षा सूचना',
    disclaimerText:
      'वैद्यवाणी केवल प्राथमिक स्वास्थ्य जानकारी लेल अछि। ई डॉक्टरक सलाहक विकल्प नहि अछि। आपात स्थिति मे तुरंत 108 पर कॉल करू।',
    emergencyAction: 'आपातकाल मे 108 पर कॉल करू',
    modules: {
      prescription: {
        title: 'प्रिस्क्रिप्शन वॉइस रीडर',
        shortLabel: 'दवाइ पर्चा',
        subtitle: 'डॉक्टरक पुर्जाक फोटो अपलोड करू — दवाइक समय आ पथ्य मैथिली मे सुनू',
      },
      symptoms: {
        title: 'बोली लक्षण अनुवादक',
        shortLabel: 'लक्षण कहू',
        subtitle: 'अपन बोली मे तकलीफ कहू आ तुरंत प्राथमिक सलाह सुनू',
      },
      lab: {
        title: 'लैब रिपोर्ट वॉइस व्याख्या',
        shortLabel: 'लैब रिपोर्ट',
        subtitle: 'खून जाँच रिपोर्ट सरल मैथिली मे निश्चिंत भऽ के सुनू',
      },
      maternal: {
        title: 'मातृ आ आशा देखभाल सहायक',
        shortLabel: 'मातृ देखभाल',
        subtitle: 'गर्भवती माता आ आशा कर्मी लेल पोषण आ टीकाकरण मार्गदर्शन',
      },
      yoga: {
        title: 'योग आ व्यायाम गाइड',
        shortLabel: 'योग व व्यायाम',
        subtitle: 'रोगक अनुसार सुरक्षित प्राणायाम, सरल योगासन, पैदल चलब आ सावधानी',
      },
    },
    listenButton: 'सुनू',
    stopListeningButton: 'रोकू',
    micPrompt: 'बोलबाक लेल माइक दबाउ',
    offlineReadyLabel: 'ऑफ़लाइन तैयार · फ़ोन मे सुरक्षित',
    recoveryCheckInTitle: 'दैनिक स्वास्थ्य जाँच',
    recoveryBetterLabel: 'नीक बुझा रहल अछि',
    recoverySameLabel: 'ओहिना अछि',
    recoveryWorseLabel: 'तकलीफ़ बढ़ल अछि',
    regionalDietTitle: 'मैथिली क्षेत्रीय आहार आ पथ्य गाइड',
  }),
  kok: makeStrings({
    brandSubtitle: 'वैद्यवाणी · आरोग्याचो आवाज',
    heroTitle: 'दर एका भारतीय कुटुंबा खातीर आरोग्याचो आवाज',
    patientModeLabel: 'दुयेंती व्हॉइस मोड',
    doctorModeLabel: 'दोतोर डॅशबोर्ड',
    disclaimerTitle: 'वैद्यकीय सुरक्षा सुचोवणी',
    disclaimerText:
      'वैद्यवाणी फकत मुळावी आरोग्य माहिती दिता. ही दोतोराच्या तपासणेची बदली न्हय. तातडीच्या वेळार 108 वर कॉल करात.',
    emergencyAction: 'तातडीच्या वेळार 108 वर कॉल करात',
    modules: {
      prescription: {
        title: 'प्रिस्क्रिप्शन व्हॉइस रीडर',
        shortLabel: 'वखदां चिठ्ठी',
        subtitle: 'दोतोराच्या चिठ्ठेचो फोटो काडा आनी वखदांचो वेळ कोंकणींत आयकात',
      },
      symptoms: {
        title: 'लक्षणां व्हॉइस अनुवादक',
        shortLabel: 'लक्षणां सांगात',
        subtitle: 'तुमच्या भाशेंत त्रास सांगात आनी रोखडीच प्रथमोपचार सल्लो आयकात',
      },
      lab: {
        title: 'लॅब रिपोर्ट व्हॉइस स्पष्टीकरण',
        shortLabel: 'लॅब रिपोर्ट',
        subtitle: 'रगत तपासणीचो रिपोर्ट सोंप्या कोंकणींत आयकून समजून घेयात',
      },
      maternal: {
        title: 'मातृ आनी आशा काळजी सहाय्यक',
        shortLabel: 'मातृ काळजी',
        subtitle: 'गुरवार बायलां आनी आशा कार्यकर्त्यां खातीर पोषण आनी लसीकरण मार्गदर्शन',
      },
      yoga: {
        title: 'योग आनी व्यायाम मार्गदर्शक',
        shortLabel: 'योग आनी व्यायाम',
        subtitle: 'तुमच्या भलायके प्रमाणे प्राणायाम, सोपीं योगासनां, चलपाची कसरत आनी जतनाय',
      },
    },
    listenButton: 'आयकात',
    stopListeningButton: 'थांबयात',
    micPrompt: 'उलोवपाक माइक दाबात',
    offlineReadyLabel: 'ऑफलाइन तयार · फोनार सेव्ह',
    recoveryCheckInTitle: 'दैनिक भलायकी तपासणी',
    recoveryBetterLabel: 'बरें दिसता',
    recoverySameLabel: 'तशेंच आसा',
    recoveryWorseLabel: 'त्रास वाडला',
    regionalDietTitle: 'प्रादेशिक आहार आनी पथ्य मार्गदर्शक',
  }),
  mni: makeStrings({
    brandSubtitle: 'বৈদ্যবানী · হকশেলগী খোঞ্জেল',
    heroTitle: 'ভারতকী ইমুং খুদিংমক্কী হকশেলগী খোঞ্জেল',
    patientModeLabel: 'অনা-অয়েক ভয়েস মোদ',
    doctorModeLabel: 'দোক্তর দেশবোর্দ',
    disclaimerTitle: 'মেদিকেল সেফতি নোতিস',
    disclaimerText:
      'বৈদ্যবানী অসি প্রাথমিক হকশেলগী লমজিং পীনবগী খক্তনি। মসি দোক্তরগী পরামর্শকী মহুৎ শিনবা নত্তে। খুদোংথিবদা ১০৮ দা খুদক্তা কোল তৌবীয়ু।',
    emergencyAction: 'খুদোংথিবদা ১০৮ দা কোল তৌবীয়ু',
    modules: {
      prescription: {
        title: 'প্রেসক্রিপশন ভয়েস রিদর',
        shortLabel: 'হিদাক-লাংথক',
        subtitle: 'দোক্তরগী চেগী ফোতো থাগৎলগা হিদাক চানবগী মতম অমসুং পথ্য তাবীয়ু',
      },
      symptoms: {
        title: 'সিম্পতম ভয়েস ত্রান্সলেতর',
        shortLabel: 'খুদম-চাংদম',
        subtitle: 'অদোমগী মশাগী লোলদা অৱাবা হায়বীয়ু অমসুং খুদক্তা অহানবা মতেং তাবীয়ু',
      },
      lab: {
        title: 'লেব রিপোর্ত ভয়েস শন্দোকপা',
        shortLabel: 'লেব রিপোর্ত',
        subtitle: 'ঈগী তেস্ত রিপোর্ত অদু অরাইবা মৈতৈলোন্দা তাদুনা খঙবীয়ু',
      },
      maternal: {
        title: 'মমা অমসুং আশা কেয়র এসিস্তেন্ত',
        shortLabel: 'মমাগী হকশেল',
        subtitle: 'মীরোল্লিবী মমা অমসুং আশা ৱর্করশিংগীদমক চিঞ্জাক অমসুং ভেক্সিন লমজিং',
      },
      yoga: {
        title: 'য়োগা অমসুং এক্সর্সাইজ গাইদ',
        shortLabel: 'য়োগা & এক্সর্সাইজ',
        subtitle: 'অদোমগী অনাবগী মতুং ইন্না প্রানায়াম, অরাইবা য়োগাসন অমসুং খোঙনা চৎপগী চৎনবী',
      },
    },
    listenButton: 'তাবীয়ু',
    stopListeningButton: 'লেপ্পু',
    micPrompt: 'ঙাংনবগীদমক মাইক নম্বীয়ু',
    offlineReadyLabel: 'ওফলাইন শেম শারে · ফোন্দা সেভ তৌরে',
    recoveryCheckInTitle: 'নুমিৎ খুদিংগী হকশেল য়েংশিনবা',
    recoveryBetterLabel: 'হেন্না ফগৎলে',
    recoverySameLabel: 'অদুম ওইরি',
    recoveryWorseLabel: 'হেন্না ৱারে',
    regionalDietTitle: 'মফমসিগী চিঞ্জাক অমসুং পথ্য গাইদ',
  }),
  brx: makeStrings({
    brandSubtitle: 'बैद्यबाणी · सावस्रिनि खोनासंग्रा',
    heroTitle: 'बय भारतारि नखरनि थाखाय सावस्रिनि गारां',
    patientModeLabel: 'बेरामि भइस मड',
    doctorModeLabel: 'डाक्टर देसबर्ड',
    disclaimerTitle: 'फाहामथाइ सांग्रांथि फोरमायनाय',
    disclaimerText:
      'बैद्यबाणीआ गुदि सावस्रि फोरमायनायखौ ल होयो। बेयो डाक्टरनि आनजादनि सोलाइ नङा। गोनांथार समाव 108 आव कल खालाम।',
    emergencyAction: 'गोनांथार समाव 108 आव कल खालाम',
    modules: {
      prescription: {
        title: 'मुलि बिलाइ भइस रिडार',
        shortLabel: 'मुलि बिलाइ',
        subtitle: 'डाक्टरनि लिरनाय बिलाइनि फट आपलड खालामना मुलि जानाय सम खोनासं',
      },
      symptoms: {
        title: 'रावनिनि बाथ्रा भइस सोलाइग्रा',
        shortLabel: 'लक्षण बुं',
        subtitle: 'नोंथांनि रावजों दांखोमायनायखौ बुं आरो थाबैनो सावस्रि बोसोन खोनासं',
      },
      lab: {
        title: 'लेब रिपर्ट भइस बेखेवनाय',
        shortLabel: 'लेब रिपर्ट',
        subtitle: 'थै आनजाद रिपर्टखौ गोरलै बड़ो रावजों गिनाय गैयालासै खोनासं',
      },
      maternal: {
        title: 'बिमा आरो आशा जोथोन मददगिरि',
        shortLabel: 'बिमा जोथोन',
        subtitle: 'गोरबोआव थानाय बिमा आरो आशा मावगिरिफोरनि थाखाय आदार आरो टिका बोसोन',
      },
      yoga: {
        title: 'योग आरो देहा सुजुनाय बिजाब',
        shortLabel: 'योग & व्यायाम',
        subtitle: 'नोंथांनि देहा बादियै प्रानयाम, गोरलै योगासन आरो थाबायनायनि बोसोन',
      },
    },
    listenButton: 'खोनासं',
    stopListeningButton: 'थाद’',
    micPrompt: 'बुंनो थाखाय माइक थु',
    offlineReadyLabel: 'अफलाइन थियारि · फनआव दोनथुमनाय',
    recoveryCheckInTitle: 'सानफ्रोमबो सावस्रि नायफिननाय',
    recoveryBetterLabel: 'मोजां मोनदों',
    recoverySameLabel: 'एखे रोखोम दं',
    recoveryWorseLabel: 'गाज्रि जादों',
    regionalDietTitle: 'ओनसोलनि आदार आरो पथ्य बोसोन',
  }),
  doi: makeStrings({
    brandSubtitle: 'वैद्यवाणी · सेह्‌त दी प्यारी अवाज़',
    heroTitle: 'हर भारतीय परिवार लेई सेह्‌त दी अवाज़',
    patientModeLabel: 'मरीज वॉयस मोड',
    doctorModeLabel: 'डॉक्टर डैशबोर्ड',
    disclaimerTitle: 'मेडिकल सुरक्षा सूचना',
    disclaimerText:
      'वैद्यवाणी सिर्फ मुढ़ली सेह्‌त जानकारी लेई ऐ। एह् डॉक्टर दी सलाह दा बदल नेईं ऐ। इमरजेंसी च फौरन 108 पर कॉल करो।',
    emergencyAction: 'इमरजेंसी च 108 पर कॉल करो',
    modules: {
      prescription: {
        title: 'दवाई पर्ची वॉयस रीडर',
        shortLabel: 'दवाई पर्ची',
        subtitle: 'डॉक्टर दी पर्ची दी फोटो पाओ — दवाई दा वक्त ते परहेज डोगरी च सुनो',
      },
      symptoms: {
        title: 'बोली लक्षण अनुवादक',
        shortLabel: 'लक्षण दस्सो',
        subtitle: 'अपनी बोली च तकलीफ दस्सो ते फौरन मुढ़ली सलाह सुनो',
      },
      lab: {
        title: 'लैब रिपोर्ट वॉयस व्याख्या',
        shortLabel: 'लैब रिपोर्ट',
        subtitle: 'खून जांच रिपोर्ट सैंह्‌ल डोगरी च बिना घबराए समझो',
      },
      maternal: {
        title: 'मातृ ते आशा देखभाल सहायक',
        shortLabel: 'मातृ देखभाल',
        subtitle: 'गर्भवती मावां ते आशा वर्करें लेई खुराक ते टीके दा मार्गदर्शन',
      },
      yoga: {
        title: 'योग ते कसरत गाइड',
        shortLabel: 'योग ते कसरत',
        subtitle: 'तुंदी सेहत मुजब प्राणायाम, सैंह्‌ल योगासन, सैर ते सावधानियां',
      },
    },
    listenButton: 'सुनो',
    stopListeningButton: 'रोको',
    micPrompt: 'बोलने लेई माइक दबाओ',
    offlineReadyLabel: 'ऑफलाइन तैयार · फोन च सुरक्षित',
    recoveryCheckInTitle: 'रोज़ाना सेहत जांच',
    recoveryBetterLabel: 'बेहतर ऐ',
    recoverySameLabel: 'ओह्‌दे जिहा ऐ',
    recoveryWorseLabel: 'तबीयत ठीक नेईं',
    regionalDietTitle: 'भारतीय खुराक ते परहेज गाइड',
  }),
  ks: makeStrings({
    brandSubtitle: 'वैद्यवाणी · तंदुरुस्ती हंज़ आवाज़',
    heroTitle: 'हर हिंदुस्तानी खानदान ख़ातिर सेहत हंज़ आवाज़',
    patientModeLabel: 'मरीज़ वॉयस मोड',
    doctorModeLabel: 'डॉक्टर डैशबोर्ड',
    disclaimerTitle: 'तिब्बी हिफाज़ती इत्तिला',
    disclaimerText:
      'वैद्यवाणी सिर्फ़ बुनियादी सेहत मालूमात ख़ातिर छु। यह डॉक्टर सँदि मुआयने बदलि नय। इमरजेंसी मंज़ फ़ौरन 108 पेठ कॉल करिव।',
    emergencyAction: 'इमरजेंसी मंज़ 108 कॉल करिव',
    modules: {
      prescription: {
        title: 'दवा पर्चा वॉयस रीडर',
        shortLabel: 'दवा पर्चा',
        subtitle: 'डॉक्टर सँद पर्चुक फोटो अपलोड करिव त दवा वक़्त कशुर ज़बान मंज़ बोज़िव',
      },
      symptoms: {
        title: 'अलामत वॉयस तर्जुमान',
        shortLabel: 'अलामत वनिव',
        subtitle: 'पनि ज़बान मंज़ तकलीफ़ वोनिव त फ़ौरन बुनियादी मशवरा बोज़िव',
      },
      lab: {
        title: 'लैब रिपोर्ट वॉयस वज़ाहत',
        shortLabel: 'लैब रिपोर्ट',
        subtitle: 'खून टेस्ट रिपोर्ट आसान कशुर ज़बान मंज़ बोज़िव',
      },
      maternal: {
        title: 'मादर त आशा देखभाल मददगार',
        shortLabel: 'मादर देखभाल',
        subtitle: 'हामला माजन त आशा कारकुनन ख़ातिर ग़िज़ा त टीका मालूमात',
      },
      yoga: {
        title: 'योगा त वर्ज़िश गाइड',
        shortLabel: 'योगा त वर्ज़िश',
        subtitle: 'तुहँदि सेहत मुताक़िब प्राणायाम, आसान योगासन त पैदल चलनेक हिदायत',
      },
    },
    listenButton: 'बोज़िव',
    stopListeningButton: 'रोकिव',
    micPrompt: 'वनने ख़ातिर माइक दबाविव',
    offlineReadyLabel: 'ऑफ़लाइन तैयार · फ़ोन मंज़ महफ़ूज़',
    recoveryCheckInTitle: 'रोज़ाना सेहत जांच',
    recoveryBetterLabel: 'बेहतर छु',
    recoverySameLabel: 'तिथैय छु',
    recoveryWorseLabel: 'तबीयत ख़राब छे',
    regionalDietTitle: 'इलाक़ाई ग़िज़ा त परहेज़ गाइड',
  }),
  ne: makeStrings({
    brandSubtitle: 'वैद्यवाणी · स्वास्थ्यको आत्मीय स्वर',
    heroTitle: 'प्रत्येक भारतीय परिवारका लागि स्वास्थ्यको स्वर',
    patientModeLabel: 'बिरामी भ्वाइस मोड',
    doctorModeLabel: 'डाक्टर ड्यासबोर्ड',
    disclaimerTitle: 'चिकित्सा सुरक्षा सूचना',
    disclaimerText:
      'वैद्यवाणी केवल प्राथमिक स्वास्थ्य जानकारीको लागि हो। यो डाक्टरको परीक्षणको विकल्प होइन। आपतकालीन अवस्थामा तुरुन्त १०८ मा कल गर्नुहोस्।',
    emergencyAction: 'आपतकालमा १०८ मा कल गर्नुहोस्',
    modules: {
      prescription: {
        title: 'प्रेस्क्रिप्सन भ्वाइस रिडर',
        shortLabel: 'औषधि पुर्जा',
        subtitle: 'डाक्टरको पुर्जाको फोटो राख्नुहोस् — औषधि खाने समय र पथ्य नेपालीमा सुन्नुहोस्',
      },
      symptoms: {
        title: 'बोली लक्षण अनुवादक',
        shortLabel: 'लक्षण भन्नुहोस्',
        subtitle: 'आफ्नै भाषामा समस्या बताउनुहोस् र तुरुन्त प्राथमिक सल्लाह सुन्नुहोस्',
      },
      lab: {
        title: 'ल्याब रिपोर्ट भ्वाइस व्याख्या',
        shortLabel: 'ल्याब रिपोर्ट',
        subtitle: 'रगत जाँच रिपोर्ट सरल नेपाली भाषामा नडराई सुन्नुहोस्',
      },
      maternal: {
        title: 'मातृ तथा आशा हेरचाह सहायक',
        shortLabel: 'मातृ हेरचाह',
        subtitle: 'गर्भवती आमा र आशा कार्यकर्ताका लागि पोषण र खोप मार्गदर्शन',
      },
      yoga: {
        title: 'योग र व्यायाम गाइड',
        shortLabel: 'योग र व्यायाम',
        subtitle: 'तपाईंको स्वास्थ्य अवस्था अनुसार प्राणायाम, सरल योगासन, हिँडडुल र सावधानीहरू',
      },
    },
    listenButton: 'सुन्नुहोस्',
    stopListeningButton: 'रोक्नुहोस्',
    micPrompt: 'बोल्नको लागि माइक थिच्नुहोस्',
    offlineReadyLabel: 'अफलाइन तयार · फोनमा सुरक्षित',
    recoveryCheckInTitle: 'दैनिक स्वास्थ्य जाँच',
    recoveryBetterLabel: 'राम्रो भएको छ',
    recoverySameLabel: 'उस्तै छ',
    recoveryWorseLabel: 'असहज बढेको छ',
    regionalDietTitle: 'क्षेत्रीय आहार र पथ्य गाइड',
  }),
  sa: makeStrings({
    brandSubtitle: 'वैद्यवाणी · आरोग्यस्य करुणामयी वाणी',
    heroTitle: 'प्रत्येकं भारतीयपरिवारं प्रति आरोग्यस्य वाणी',
    patientModeLabel: 'रोगि-ध्वनि-विधिः',
    doctorModeLabel: 'वैद्य-निरीक्षण-पटलम्',
    disclaimerTitle: 'चिकित्सा-सुरक्षा-सूचना',
    disclaimerText:
      'वैद्यवाणी केवलं प्राथमिक-स्वास्थ्य-अवबोधाय वर्तते। एषा वैद्यपरीक्षायाः विकल्पः नास्ति। आपत्काले झटिति १०८ क्रमाङ्के दूरवाणीं कुर्वन्तु।',
    emergencyAction: 'आपत्काले १०८ क्रमाङ्के आह्वयन्तु',
    modules: {
      prescription: {
        title: 'औषधपत्र-ध्वनि-वाचकः',
        shortLabel: 'औषधपत्रम्',
        subtitle: 'वैद्यपत्रस्य चित्रं प्रेषयन्तु — औषधसमयं पथ्यं च संस्कृतेन शृण्वन्तु',
      },
      symptoms: {
        title: 'लक्षण-ध्वनि-अनुवादकः',
        shortLabel: 'लक्षणानि',
        subtitle: 'स्वभाषया पीडां वदन्तु झटिति च प्राथमिकोपचारं शृण्वन्तु',
      },
      lab: {
        title: 'परीक्षण-प्रतिवेदन-व्याख्याता',
        shortLabel: 'परीक्षणपत्रम्',
        subtitle: 'रक्तपरीक्षा-प्रतिवेदनं सरलसंस्कृतेन निश्चिन्ततया शृण्वन्तु',
      },
      maternal: {
        title: 'मातृ-आशा-संरक्षण-सहायकः',
        shortLabel: 'मातृसंरक्षणम्',
        subtitle: 'गर्भिणीभ्यः आशा-सेविकाभ्यश्च पोषण-टीका-मार्गदर्शनम्',
      },
      yoga: {
        title: 'योग-व्यायाम-मार्गदर्शिका',
        shortLabel: 'योग-व्यायामः',
        subtitle: 'आरोग्यानुसारं प्राणायामः, सरल-योगासनानि, चङ्क्रमणं सावधानताश्च',
      },
    },
    listenButton: 'शृण्वन्तु',
    stopListeningButton: 'विरामः',
    micPrompt: 'वक्तुं ध्वनिग्राहकं नुदन्तु',
    offlineReadyLabel: 'अन्तर्जालरहितं सज्जम् · स्थानीय-सञ्चितम्',
    recoveryCheckInTitle: 'दैनिक-आरोग्य-परीक्षणम्',
    recoveryBetterLabel: 'सुस्थतरः अस्ति',
    recoverySameLabel: 'समानम् अस्ति',
    recoveryWorseLabel: 'अस्वस्थता वर्धिता',
    regionalDietTitle: 'भारतीय-आहार-पथ्य-मार्गदर्शिका',
  }),
  sat: makeStrings({
    brandSubtitle: 'ᱵᱚᱭᱫᱚᱵᱟᱹᱱᱤ · ᱦᱚᱲᱢᱚ ᱥᱟᱶᱟᱨ ᱟᱲᱟᱝ',
    heroTitle: 'ᱥᱟᱱᱟᱢ ᱵᱷᱟᱨᱚᱛᱤᱭᱟᱹ ᱜᱷᱟᱨᱚᱸᱡᱽ ᱞᱟᱹᱜᱤᱫ ᱥᱟᱶᱟᱨ ᱟᱲᱟᱝ',
    patientModeLabel: 'ᱨᱩᱜᱤ ᱟᱲᱟᱝ ᱢᱚᱰ',
    doctorModeLabel: 'ᱰᱟᱠᱛᱚᱨ ᱰᱮᱥᱵᱚᱨᱰ',
    disclaimerTitle: 'ᱨᱟᱱ-ᱢᱩᱨᱜᱟᱹᱱ ᱥᱟᱹᱵᱩᱫᱽ ᱱᱚᱴᱤᱥ',
    disclaimerText:
      'ᱵᱚᱭᱫᱚᱵᱟᱹᱱᱤ ᱫᱚ ᱮᱛᱚᱦᱚᱵ ᱥᱟᱶᱟᱨ ᱵᱩᱡᱷᱟᱹᱣ ᱞᱟᱹᱜᱤᱫ ᱠᱟᱱᱟ᱾ ᱱᱚᱣᱟ ᱫᱚ ᱰᱟᱠᱛᱚᱨᱟᱜ ᱥᱟᱞᱟᱦ ᱵᱚᱫᱚᱞ ᱫᱚ ᱵᱟᱝ ᱠᱟᱱᱟ᱾ ᱟᱯᱚᱫᱽ ᱨᱮ ᱑᱐᱘ ᱨᱮ ᱠᱚᱞ ᱢᱮ᱾',
    emergencyAction: 'ᱟᱯᱚᱫᱽ ᱨᱮ ᱑᱐᱘ ᱨᱮ ᱠᱚᱞ ᱢᱮ',
    modules: {
      prescription: {
        title: 'ᱨᱟᱱ ᱠᱟᱜᱚᱡᱽ ᱟᱲᱟᱝ ᱯᱟᱲᱦᱟᱣᱤᱡ',
        shortLabel: 'ᱨᱟᱱ ᱠᱟᱜᱚᱡᱽ',
        subtitle: 'ᱰᱟᱠᱛᱚᱨᱟᱜ ᱠᱟᱜᱚᱡᱽ ᱯᱷᱚᱴᱚ ᱟᱯᱞᱚᱰ ᱢᱮ — ᱨᱟᱱ ᱚᱠᱛᱚ ᱟᱨ ᱡᱚᱢᱟᱜ ᱱᱤᱭᱟᱹᱢ ᱥᱟᱱᱛᱟᱲᱤ ᱛᱮ ᱟᱸᱡᱚᱢ ᱢᱮ',
      },
      symptoms: {
        title: 'ᱨᱩᱣᱟᱹ ᱪᱤᱱᱦᱟᱹ ᱟᱲᱟᱝ ᱛᱚᱨᱡᱚᱢᱟ',
        shortLabel: 'ᱨᱩᱣᱟᱹ ᱪᱤᱱᱦᱟᱹ',
        subtitle: 'ᱟᱯᱱᱟᱨ ᱯᱟᱹᱨᱥᱤ ᱛᱮ ᱠᱚᱥᱴᱚ ᱞᱟᱹᱭ ᱢᱮ ᱟᱨ ᱞᱚᱜᱚᱱ ᱮᱛᱚᱦᱚᱵ ᱥᱟᱞᱟᱦ ᱟᱸᱡᱚᱢ ᱢᱮ',
      },
      lab: {
        title: 'ᱞᱮᱵᱽ ᱨᱤᱯᱚᱨᱴ ᱟᱲᱟᱝ ᱵᱩᱡᱷᱟᱹᱣ',
        shortLabel: 'ᱞᱮᱵᱽ ᱨᱤᱯᱚᱨᱴ',
        subtitle: 'ᱢᱟᱭᱟᱢ ᱵᱤᱰᱟᱹᱣ ᱨᱤᱯᱚᱨᱴ ᱟᱞᱜᱟ ᱥᱟᱱᱛᱟᱲᱤ ᱛᱮ ᱵᱟᱝ ᱵᱚᱛᱚᱨ ᱠᱟᱛᱮ ᱟᱸᱡᱚᱢ ᱢᱮ',
      },
      maternal: {
        title: 'ᱟᱭᱳ ᱟᱨ ᱟᱥᱟ ᱡᱚᱛᱚᱱ ᱜᱚᱲᱚ',
        shortLabel: 'ᱟᱭᱳ ᱡᱚᱛᱚᱱ',
        subtitle: 'ᱦᱟᱢᱟᱞ ᱦᱚᱲᱢᱚ ᱟᱭᱳ ᱟᱨ ᱟᱥᱟ ᱠᱟᱹᱢᱤᱭᱟᱹ ᱠᱚ ᱞᱟᱹᱜᱤᱫ ᱡᱚᱢᱟᱜ ᱟᱨ ᱴᱤᱠᱟᱹ ᱥᱟᱞᱟᱦ',
      },
      yoga: {
        title: 'ᱭᱳᱜᱟ ᱟᱨ ᱵᱮᱭᱟᱢ ᱫᱤᱥᱟᱹ',
        shortLabel: 'ᱭᱳᱜᱟ ᱟᱨ ᱵᱮᱭᱟᱢ',
        subtitle: 'ᱟᱢᱟᱜ ᱦᱚᱲᱢᱚ ᱥᱟᱶᱟᱨ ᱞᱮᱠᱟᱛᱮ ᱯᱨᱟᱱᱟᱭᱟᱢ, ᱟᱞᱜᱟ ᱭᱳᱜᱟ ᱟᱨ ᱛᱟᱲᱟᱢ ᱥᱟᱞᱟᱦ',
      },
    },
    listenButton: 'ᱟᱸᱡᱚᱢ ᱢᱮ',
    stopListeningButton: 'ᱛᱤᱸᱜᱩᱭ ᱢᱮ',
    micPrompt: 'ᱨᱚᱲ ᱞᱟᱹᱜᱤᱫ ᱢᱟᱭᱤᱠ ᱚᱛᱟᱭ ᱢᱮ',
    offlineReadyLabel: 'ᱚᱯᱷᱞᱟᱭᱤᱱ ᱥᱟᱯᱲᱟᱣ · ᱯᱷᱚᱱ ᱨᱮ ᱥᱮᱵᱽ ᱟᱠᱟᱱᱟ',
    recoveryCheckInTitle: 'ᱫᱤᱱᱟᱹᱢ ᱦᱚᱲᱢᱚ ᱥᱟᱶᱟᱨ ᱛᱩᱱᱠᱷᱤ',
    recoveryBetterLabel: 'ᱱᱟᱯᱟᱭ ᱵᱩᱡᱷᱟᱹᱣᱜ ᱠᱟᱱᱟ',
    recoverySameLabel: 'ᱚᱱᱠᱟ ᱜᱮ ᱢᱮᱱᱟᱜᱼᱟ',
    recoveryWorseLabel: 'ᱵᱟᱹᱲᱤᱡ ᱵᱩᱡᱷᱟᱹᱣᱜ ᱠᱟᱱᱟ',
    regionalDietTitle: 'ᱴᱚᱴᱷᱟᱠᱤᱭᱟᱹ ᱡᱚᱢᱟᱜ ᱟᱨ ᱯᱚᱛᱷᱚ ᱫᱤᱥᱟᱹ',
  }),
  sd: makeStrings({
    brandSubtitle: 'वैद्यवाणी · सेहत जी मीठी आवाज़',
    heroTitle: 'हर भारतीय कुटंब लाइ सेहत जी आवाज़',
    patientModeLabel: 'मरीज़ वॉइस मोड',
    doctorModeLabel: 'डॉक्टर डैशबोर्ड',
    disclaimerTitle: 'तिब्बी सुरक्षा सूचना',
    disclaimerText:
      'वैद्यवाणी सिर्फ़ बुनियादी सेहत समझ लाइ आहे। इहो डॉक्टर जे मुआयने जो बदल नाहे। इमरजेंसी में फौरन 108 ते कॉल कयो।',
    emergencyAction: 'इमरजेंसी में 108 ते कॉल कयो',
    modules: {
      prescription: {
        title: 'दवा परची वॉइस रीडर',
        shortLabel: 'दवा परची',
        subtitle: 'डॉक्टर जी परची जो फोटो अपलोड कयो — दवा जो वक़्त ऐं परहेज़ सिन्धी में बुधो',
      },
      symptoms: {
        title: 'अलामत वॉइस अनुवादक',
        shortLabel: 'अलामत बुधाओ',
        subtitle: 'पंहिंजी बोली में तकलीफ़ बुधाओ ऐं फौरन बुनियादी सलाह बुधो',
      },
      lab: {
        title: 'लैब रिपोर्ट वॉइस वज़ाहत',
        shortLabel: 'लैब रिपोर्ट',
        subtitle: 'खून टेस्ट रिपोर्ट सुठो सिन्धी में बिना घबराहट समझो',
      },
      maternal: {
        title: 'मातृ ऐं आशा देखभाल मददगार',
        shortLabel: 'मातृ देखभाल',
        subtitle: 'गर्भवती माउं ऐं आशा वर्कर्स लाइ ख़ुराक ऐं टीका मार्गदर्शन',
      },
      yoga: {
        title: 'योगा ऐं वर्जिश गाइड',
        shortLabel: 'योगा ऐं वर्जिश',
        subtitle: 'तव्हांजी सेहत मुताबिक प्राणायाम, सवला योगासन ऐं हलण जो तरीको',
      },
    },
    listenButton: 'बुधो',
    stopListeningButton: 'रोको',
    micPrompt: 'गाल्हाइण लाइ माइक दबाओ',
    offlineReadyLabel: 'ऑफ़लाइन तैयार · फ़ोन में महफ़ूज़',
    recoveryCheckInTitle: 'रोज़ानो सेहत जांच',
    recoveryBetterLabel: 'बेहतर लगे थो',
    recoverySameLabel: 'सागी हाल आह',
    recoveryWorseLabel: 'तकलीफ़ वधी आहे',
    regionalDietTitle: 'मुकामी ख़ुराक ऐं परहेज़ गाइड',
  }),
  en: ENGLISH_BASE_STRINGS,
};

for (const [code, ext] of Object.entries(LANGUAGE_EXTENSIONS)) {
  const existing = LOCALIZED_STRINGS[code] ?? ENGLISH_BASE_STRINGS;
  LOCALIZED_STRINGS[code] = {
    ...existing,
    ...(ext.savedLocallyLabel ? { savedLocallyLabel: ext.savedLocallyLabel } : {}),
    ...(ext.detectedConditionLabel ? { detectedConditionLabel: ext.detectedConditionLabel } : {}),
    ...(ext.keyLabFindingsLabel ? { keyLabFindingsLabel: ext.keyLabFindingsLabel } : {}),
    actions: {
      ...existing.actions,
      ...(ext.actions ?? {}),
    },
    ...(ext.symptomSamples ? { symptomSamples: ext.symptomSamples } : {}),
    speech: ext.speech,
    savePrompt: getSavePromptStrings(code),
  };
}

export function getLocalizedStrings(languageCode: string): LocalizedUiStrings {
  return LOCALIZED_STRINGS[languageCode] ?? LOCALIZED_STRINGS.en;
}

export function getLanguageByCode(code: string): IndianLanguage {
  return (
    SCHEDULED_INDIAN_LANGUAGES.find((lang) => lang.code === code) ??
    SCHEDULED_INDIAN_LANGUAGES[0]
  );
}

/**
 * Formats bilingual labels consistently across UI headings, buttons, and prompts:
 * Selected Native Language first, followed by English in parentheses.
 */
export function formatBilingual(
  nativeText: string,
  englishText: string,
  languageCode: string
): string {
  if (languageCode === 'en' || !nativeText || nativeText.trim() === englishText.trim()) {
    return englishText;
  }
  return `${nativeText} (${englishText})`;
}
