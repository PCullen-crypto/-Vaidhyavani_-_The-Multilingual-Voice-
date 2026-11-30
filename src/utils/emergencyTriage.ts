import { getLocalizedStrings, SCHEDULED_INDIAN_LANGUAGES } from '../data/languages.ts';
import type { SymptomTranslationResponse } from '../types/healthcare.ts';

export type EmergencyCategory =
  | 'cardiac'
  | 'respiratory'
  | 'neurological'
  | 'bleeding'
  | 'poisoning'
  | 'obstetric'
  | 'general_emergency';

interface EmergencyPattern {
  category: EmergencyCategory;
  regex: RegExp;
}

const EMERGENCY_PATTERNS: EmergencyPattern[] = [
  {
    category: 'cardiac',
    regex:
      /\b(chest\s*pain|severe\s*chest\s*pain|tight\s*chest\s*pain|chest\s*tightness|chest\s*pressure|chest\s*heaviness|crushing\s*chest|pain\s+in\s+(?:my\s+|the\s+)?chest|heart\s*attack|cardiac\s*arrest|(?:pain|ache|tightness|numbness)\s+(?:radiating|spreading)\s+to\s+(?:my\s+|the\s+)?(?:left\s*)?(?:arm|shoulder|jaw|back)|radiating\s+to\s+(?:my\s+|the\s+)?left\s*arm|left\s*arm\s*pain|left\s*shoulder\s*pain|chati\s*noppi|gunde\s*noppi|gundepotu|seene\s*mein\s*dard)\b|\b(?:sweat|sweating|cold\s*sweat|clammy).{0,60}(?:chest|left\s*arm|shoulder|arm|pain|breath|heart|dizzy|faint)\b|\b(?:chest|left\s*arm|shoulder|arm|pain|breath|dizzy|heart).{0,60}(?:sweat|sweating|cold\s*sweat|clammy)\b|ఛాతీ\S*\s+(?:\S+\s+){0,4}(?:నొప్పి|బిగుతు|భారం)|గుండె\S*\s*(?:నొప్పి|పోటు)|ఎడమ\s*(?:చేయి|చేతి|భుజం)\S*\s+(?:\S+\s+){0,3}నొప్పి|చెమటలు.{0,60}(?:ఛాతీ|నొప్పి|ఊపిరి|శ్వాస|కళ్ళు)|(?:ఛాతీ|నొప్పి|ఊపిరి|శ్వాస).{0,60}చెమటలు|सीने\s*में\s+(?:\S+\s+){0,4}दर्द|छाती\s*में\s+(?:\S+\s+){0,4}दर्द|दिल\s*का\s*दौरा|बाएं\s*(?:हाथ|कंधे)\s*में\s*दर्द|நெஞ்சு?\S*\s+(?:\S+\s+){0,4}வலி|மாரடைப்பு|இடது\s*(?:கை|தோள்).{0,30}வலி|ಎದೆ\S*\s+(?:\S+\s+){0,4}ನೋವು|ಹೃದಯಾಘಾತ|ನೆഞ്ച്?\S*\s+(?:\S+\s+){0,4}വേദന|ഹൃദയാഘാതം|বুকে\S*\s+(?:\S+\s+){0,4}ব্যথা|হার্ট\s*অ্যাটাক|छातीत\S*\s+(?:\S+\s+){0,4}दुख|हृदयविकाराचा|છાતી\S*\s+(?:\S+\s+){0,4}દુખાવો|હાર્ટ\s*એટેક|ਛਾਤੀ\S*\s+(?:\S+\s+){0,4}ਦਰਦ|ਦਿਲ\s*ਦਾ\s*ਦੌਰਾ|ଛାତି\S*\s+(?:\S+\s+){0,4}ଯନ୍ତ୍ରଣା|ଛାତି\s*ଦରଜ|سینے\s*میں\s+(?:\S+\s+){0,4}درد|دل\s*کا\s*دورہ/i,
  },
  {
    category: 'respiratory',
    regex:
      /\b(can'?t\s*breathe|cannot\s*breathe|unable\s*to\s*breathe|shortness\s*of\s*breath|short\s*of\s*breath|breathlessness|breathless|breathing\s*difficulty|difficulty\s*breathing|trouble\s*breathing|hard\s*to\s*breathe|struggling\s*to\s*breathe|labored\s*breathing|choking|suffocating|gasping|turning\s*blue|oopiri\s*adatam\s*ledu|swasa\s*adatam\s*ledu|saans\s*nahi)\b|శ్వాస\s*(?:ఆడ|తీసుకోవడంలో\s*ఇబ్బంది|కష్టం)|ఊపిరి\s*(?:ఆడ|పీల్చుకో|తీసుకోవడం\s*కష్టం)|సాన్స్\s*నహీ|सांस\s*(?:लेने\s*में\s*(?:तकलीफ|दिक्कत|कठिनाई|परेशानी)|फूल|नहीं\s*आ)|दम\s*घुट|மூச்சு\S*\s*(?:திணறல்|விட\s*முடிய|சிரமம்)|ಉಸಿರಾಟದ\s*ತೊಂದರೆ|ಉಸಿರಾಡಲು\s*ಕಷ್ಟ|ಉಸಿರುಗಟ್ಟ|ശ്വാസം\s*മുട്ട|ശ്വസിക്കാൻ\s*കഴിയുന്നില്ല|শ্বাসকষ্ট|শ্বাস\s*নিতে\s*পারছ|श्वास\s*घेण्यास\s*त्रास|दम\s*लाग|શ્વાસ\s*લેવામાં\s*તકલીફ|ਸਾਹ\s*ਲੈਣ\s*ਵਿੱਚ\s*ਤਕਲੀਫ਼|ନିଃଶ୍ୱାସ\s*ନେବାରେ\s*କଷ୍ଟ|سانس\s*(?:لینے\s*میں\s*تکلیف|پھول)/i,
  },
  {
    category: 'neurological',
    regex:
      /\b(stroke|face\s*droop|slurred\s*speech|paralysis|one[\s-]sided\s*weakness|unconscious|unresponsive|fainted|collapsed|seizure|seizures|convulsion|convulsions|fits|pakshavatam|spruha\s*thappi|behosh)\b|పక్షవాతం|స్పృహ\s*తప్ప|అపస్మారక|మూర్ఛ|ఫిట్స్|बेहोश|लकवा|दौरा\s*पड़|మిర్గీ|பக்கவாதம்|மயக்கம்|வலிப்பு|ಪ್ರಜ್ಞೆ\s*ತಪ್ಪ|ಲಕ್ವಾ|ബോധക്കേട്|പക്ഷാঘাতം|অজ্ঞান|খিঁচুনি|बेशुद्ध|पक्षाघात/i,
  },
  {
    category: 'bleeding',
    regex:
      /\b(heavy\s*bleeding|severe\s*bleeding|uncontrolled\s*bleeding|vomiting\s*blood|coughing\s*blood|blood\s*in\s*vomit|head\s*injury|major\s*accident|severe\s*burn|severe\s*burns|rakta\s*sravam|raktham\s*vanthulu)\b|రక్తస్రావం|రక్తం\s*వాంత|రక్తం\s*కారుతోంది|తీవ్ర\s*గాయం|खून\s*बह|खून\s*की\s*उल्टी|कफ\s*में\s*खून|அதிக\s*ரத்தப்போக்கு|ரத்த\s*வாந்தி|ತೀವ್ರ\s*ರಕ್ತಸ್ರಾವ|ರಕ್ತ\s*ವಾಂತಿ|രക്തസ്രാവം|രക്തം\s*ഛർദ്ദി|রক্তপাত|রক্তবমি|रक्तस्राव|रक्ताची\s*उलटी/i,
  },
  {
    category: 'poisoning',
    regex:
      /\b(snake\s*bite|snakebite|scorpion\s*sting|poison|poisoned|poisoning|pesticide|swallowed\s*bleach|overdose|suicidal|self[\s-]harm|paamu\s*kaatu|visham)\b|పాము\s*కాటు|తేలు\s*కుట్టి|విషం|పురుగుల\s*మందు|ఆత్మహత్య|सांप\s*ने\s*काट|ज़हर|कीटनाशक|पांबु|பாம்பு\s*கடி|விஷம்|ಹಾವು\s*ಕಡಿತ|ವಿಷ|പാമ്പ്\s*കടി|വിഷം|সাপে\s*কাটা|বিষ|साप\s*चावला|विष/i,
  },
  {
    category: 'obstetric',
    regex:
      /\b(pregnancy\s*bleeding|pregnant\s*.*bleeding|baby\s*stopped\s*moving|no\s*fetal\s*movement|eclampsia|severe\s*pregnancy\s*pain)\b|గర్భస్రావం|గర్భవతి.*రక్తస్రావం|गर्भावस्था.*खून|बच्चे\s*की\s*हलचल\s*बंद/i,
  },
];

export function detectImmediateEmergency(text: string | undefined | null): EmergencyCategory | null {
  const clean = (text ?? '').trim();
  if (!clean) return null;
  for (const entry of EMERGENCY_PATTERNS) {
    if (entry.regex.test(clean)) {
      return entry.category;
    }
  }
  return null;
}

interface LocalizedEmergencyCopy {
  opening: string;
  guidance: string;
  emergencyAction: string;
  closing: string;
  symptomLabel: string;
}

const EMERGENCY_COPY_BY_LANG: Record<string, LocalizedEmergencyCopy> = {
  en: {
    opening:
      'Please stay calm and take a slow breath—you are not alone, and immediate medical care is available.',
    guidance:
      'These symptoms require urgent in-person emergency care. Please go to the nearest hospital emergency department right away or call 108 or 112 for an ambulance immediately. Stay seated or lying safely, do not eat or drink anything, and have someone with you if possible.',
    emergencyAction:
      'Go to the nearest hospital immediately or call 108 or 112 for an ambulance right now. Do not wait or drive yourself.',
    closing:
      'Focus solely on reaching the hospital safely right now—emergency doctors and paramedics are ready to help you.',
    symptomLabel: 'Urgent emergency symptoms requiring immediate hospital care',
  },
  te: {
    opening:
      'దయచేసి కంగారుపడకండి, ప్రశాంతంగా ఉండండి—మీకు సహాయం అందుబాటులో ఉంది.',
    guidance:
      'ఈ లక్షణాలకు తక్షణ అత్యవసర వైద్య చికిత్స అవసరం. దయచేసి వెంటనే సమీపంలోని ఆసుపత్రికి వెళ్లండి లేదా అత్యవసర అంబులెన్స్ కోసం 108 లేదా 112 కు ఇప్పుడే కాల్ చేయండి. ఆహారం లేదా నీరు తీసుకోకండి, సురక్షితంగా కూర్చుని లేదా పడుకుని ఆసుపత్రికి చేరుకోండి.',
    emergencyAction:
      'వెంటనే సమీపంలోని ఆసుపత్రికి వెళ్లండి లేదా 108 లేదా 112 అంబులెన్స్‌కు తక్షణమే కాల్ చేయండి. ఏమాత్రం ఆలస్యం చేయకండి.',
    closing:
      'దయచేసి ఇప్పుడే ఆసుపత్రికి చేరుకోవడంపై మాత్రమే దృష్టి పెట్టండి—వైద్య బృందం మీకు తక్షణ సహాయం అందిస్తుంది.',
    symptomLabel: 'తక్షణ ఆసుపత్రి చికిత్స అవసరమైన అత్యవసర లక్షణాలు',
  },
  hi: {
    opening:
      'कृपया घबराएं नहीं, शांत रहें—तुरंत चिकित्सा सहायता उपलब्ध है।',
    guidance:
      'इन लक्षणों के लिए तुरंत आपातकालीन चिकित्सा देखभाल आवश्यक है। कृपया बिना देर किए तुरंत नजदीकी अस्पताल जाएं या एम्बुलेंस के लिए 108 या 112 पर कॉल करें। अभी कुछ भी खाएं या पिएं नहीं और किसी की मदद से सुरक्षित रूप से अस्पताल पहुंचें।',
    emergencyAction:
      'तुरंत नजदीकी अस्पताल जाएं या एम्बुलेंस के लिए अभी 108 या 112 पर कॉल करें। बिल्कुल देर न करें।',
    closing:
      'अभी केवल सुरक्षित रूप से अस्पताल पहुंचने पर ध्यान दें—अस्पताल की आपातकालीन टीम आपकी मदद के लिए तैयार है।',
    symptomLabel: 'तत्काल अस्पताल देखभाल आवश्यक आपातकालीन लक्षण',
  },
  ta: {
    opening:
      'தயவுசெய்து பதற்றமடையாமல் அமைதியாக இருங்கள்—உடனடி மருத்துவ உதவி கிடைக்கும்.',
    guidance:
      'இந்த அறிகுறிகளுக்கு உடனடி அவசர மருத்துவ சிகிச்சை தேவை. தயவுசெய்து உடனே அருகிலுள்ள மருத்துவமனைக்குச் செல்லுங்கள் அல்லது ஆம்புலன்ஸுக்கு 108 அல்லது 112 அழைக்கவும். உணவு அல்லது தண்ணீர் எதுவும் எடுக்காமல் பாதுகாப்பாக மருத்துவமனைக்குச் செல்லுங்கள்.',
    emergencyAction:
      'உடனடியாக அருகிலுள்ள மருத்துவமனைக்குச் செல்லுங்கள் அல்லது 108 அல்லது 112 ஆம்புலன்ஸை அழைக்கவும்.',
    closing:
      'தற்போது பாதுகாப்பாக மருத்துவமனையை அடைவதில் மட்டும் கவனம் செலுத்துங்கள்.',
    symptomLabel: 'உடனடி மருத்துவமனை சிகிச்சை தேவைப்படும் அவசர அறிகுறிகள்',
  },
  kn: {
    opening:
      'ದಯವಿಟ್ಟು ಗಾಬರಿಯಾಗಬೇಡಿ, ಶಾಂತವಾಗಿರಿ—ತಕ್ಷಣದ ವೈದ್ಯಕೀಯ ನೆರವು ಲಭ್ಯವಿದೆ.',
    guidance:
      'ಈ ಲಕ್ಷಣಗಳಿಗೆ ತಕ್ಷಣದ ತುರ್ತು ಆಸ್ಪತ್ರೆ ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿದೆ. ದಯವಿಟ್ಟು ತಕ್ಷಣ ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗೆ ಹೋಗಿ ಅಥವಾ ಆಂಬ್ಯುಲೆನ್ಸ್‌ಗಾಗಿ 108 ಅಥವಾ 112 ಗೆ ಕರೆ ಮಾಡಿ. ಆಹಾರ ಅಥವಾ ನೀರು ಸೇವಿಸದೆ ಸುರಕ್ಷಿತವಾಗಿ ಆಸ್ಪತ್ರೆಗೆ ತೆರಳಿ.',
    emergencyAction:
      'ತಕ್ಷಣ ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗೆ ತೆರಳಿ ಅಥವಾ 108 ಅಥವಾ 112 ಆಂಬ್ಯುಲೆನ್ಸ್‌ಗೆ ಕರೆ ಮಾಡಿ.',
    closing:
      'ದಯವಿಟ್ಟು ತಕ್ಷಣ ಆಸ್ಪತ್ರೆಗೆ ತಲುಪುವುದರತ್ತ ಮಾತ್ರ ಗಮನಹರಿಸಿ.',
    symptomLabel: 'ತಕ್ಷಣದ ಆಸ್ಪತ್ರೆ ಆರೈಕೆ ಅಗತ್ಯವಿರುವ ತುರ್ತು ಲಕ್ಷಣಗಳು',
  },
  ml: {
    opening:
      'ദയവായി പരിഭ്രാന്തരാകാതെ ശാന്തമായിരിക്കൂ—അടിയന്തര വൈദ്യസഹായം ലഭ്യമാണ്.',
    guidance:
      'ഈ ലക്ഷണങ്ങൾക്ക് ഉടനടി അടിയന്തര ആശുപത്രി ചികിത്സ ആവശ്യമാണ്. ദയവായി ഉടൻ അടുത്തുള്ള ആശുപത്രിയിലേക്ക് പോകുക അല്ലെങ്കിൽ ആംബുലൻസിനായി 108 അല്ലെങ്കിൽ 112 എന്ന നമ്പറിൽ വിളിക്കുക. ഭക്ഷണമോ വെള്ളമോ കഴിക്കാതെ സുരക്ഷിതമായി ആശുപത്രിയിലെത്തുക.',
    emergencyAction:
      'ഉടനടി അടുത്തുള്ള ആശുപത്രിയിൽ പോകുക അല്ലെങ്കിൽ 108 അല്ലെങ്കിൽ 112 ആംബുലൻസ് വിളിക്കുക.',
    closing:
      'ഇപ്പോൾ സുരക്ഷിതമായി ആശുപത്രിയിലെത്തുന്നതിൽ മാത്രം ശ്രദ്ധിക്കുക.',
    symptomLabel: 'അടിയന്തര ആശുപത്രി ചികിത്സ ആവശ്യമായ ലക്ഷണങ്ങൾ',
  },
  bn: {
    opening:
      'অনুগ্রহ করে আতঙ্কিত হবেন না, শান্ত থাকুন—জরুরি চিকিৎসা সহায়তা পাওয়া যাচ্ছে।',
    guidance:
      'এই উপসর্গগুলোর জন্য অবিলম্বে জরুরি হাসপাতালের চিকিৎসা প্রয়োজন। অনুগ্রহ করে দেরি না করে নিকটস্থ হাসপাতালে যান অথবা অ্যাম্বুলেন্সের জন্য এখনই ১০৮ অথবা ১১২ নম্বরে কল করুন। এখন কিছু খাবেন বা পান করবেন না।',
    emergencyAction:
      'অবিলম্বে নিকটস্থ হাসপাতালে যান অথবা জরুরি অ্যাম্বুলেন্সের জন্য ১০৮ অথবা ১১২ নম্বরে কল করুন।',
    closing:
      'এখন শুধুমাত্র নিরাপদে হাসপাতালে পৌঁছানোর দিকে মনোযোগ দিন।',
    symptomLabel: 'জরুরি হাসপাতালের চিকিৎসা প্রয়োজন এমন উপসর্গ',
  },
  mr: {
    opening:
      'कृपया घाबरू नका, शांत राहा—त्वरित वैद्यकीय मदत उपलब्ध आहे.',
    guidance:
      'या लक्षणांसाठी तात्काळ रुग्णालयातील आपत्कालीन उपचार आवश्यक आहेत. कृपया विलंब न करता जवळच्या रुग्णालयात जा किंवा रुग्णवाहिकेसाठी आत्ताच १०८ किंवा ११२ वर कॉल करा. सध्या काहीही खाऊ किंवा पिऊ नका.',
    emergencyAction:
      'तात्काळ जवळच्या रुग्णालयात जा किंवा रुग्णवाहिकेसाठी १०८ किंवा ११२ वर कॉल करा.',
    closing:
      'सध्या फक्त सुरक्षितपणे रुग्णालयात पोहोचण्यावर लक्ष द्या.',
    symptomLabel: 'तात्काळ रुग्णालय उपचारांची गरज असलेली आपत्कालीन लक्षणे',
  },
  gu: {
    opening:
      'કૃપા કરીને ગભરાશો નહીં, શાંત રહો—તાત્કાલિક તબીબી મદદ ઉપલબ્ધ છે.',
    guidance:
      'આ લક્ષણો માટે તાત્કાલિક હોસ્પિટલની સારવાર જરૂરી છે. કૃપા કરીને તરત જ નજીકની હોસ્પિટલમાં જાઓ અથવા એમ્બ્યુલન્સ માટે 108 અથવા 112 પર કૉલ કરો. હમણાં કંઈ ખાવું કે પીવું નહીં.',
    emergencyAction:
      'તરત જ નજીકની હોસ્પિટલમાં જાઓ અથવા એમ્બ્યુલન્સ માટે 108 અથવા 112 પર કૉલ કરો.',
    closing:
      'હાલ ફક્ત સુરક્ષિત રીતે હોસ્પિટલ પહોંચવા પર ધ્યાન આપો.',
    symptomLabel: 'તાત્કાલિક હોસ્પિટલ સારવાર જરૂરી હોય તેવા લક્ષણો',
  },
  pa: {
    opening:
      'ਕਿਰਪਾ ਕਰਕੇ ਘਬਰਾਓ ਨਾ, ਸ਼ਾਂਤ ਰਹੋ—ਤੁਰੰਤ ਡਾਕਟਰੀ ਮਦਦ ਉਪਲਬਧ ਹੈ।',
    guidance:
      'ਇਨ੍ਹਾਂ ਲੱਛਣਾਂ ਲਈ ਤੁਰੰਤ ਹਸਪਤਾਲ ਵਿੱਚ ਐਮਰਜੈਂਸੀ ਇਲਾਜ ਦੀ ਲੋੜ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਬਿਨਾਂ ਦੇਰੀ ਕੀਤੇ ਨਜ਼ਦੀਕੀ ਹਸਪਤਾਲ ਜਾਓ ਜਾਂ ਐਂਬੂਲੈਂਸ ਲਈ 108 ਜਾਂ 112 \'ਤੇ ਕਾਲ ਕਰੋ। ਹੁਣ ਕੁਝ ਵੀ ਨਾ ਖਾਓ ਜਾਂ ਪੀਓ।',
    emergencyAction:
      'ਤੁਰੰਤ ਨਜ਼ਦੀਕੀ ਹਸਪਤਾਲ ਜਾਓ ਜਾਂ ਐਂਬੂਲੈਂਸ ਲਈ 108 ਜਾਂ 112 \'ਤੇ ਕਾਲ ਕਰੋ।',
    closing:
      'ਹੁਣ ਸਿਰਫ਼ ਸੁਰੱਖਿਅਤ ਢੰਗ ਨਾਲ ਹਸਪਤਾਲ ਪਹੁੰਚਣ \'ਤੇ ਧਿਆਨ ਦਿਓ।',
    symptomLabel: 'ਤੁਰੰਤ ਹਸਪਤਾਲ ਇਲਾਜ ਵਾਲੇ ਐਮਰਜੈਂਸੀ ਲੱਛਣ',
  },
  or: {
    opening:
      'ଦୟାକରି ଭୟଭୀତ ହୁଅନ୍ତୁ ନାହିଁ, ଶାନ୍ତ ରୁହନ୍ତୁ—ତୁରନ୍ତ ଚିକିତ୍ସା ସହାୟତା ଉପଲବ୍ଧ ଅଛି।',
    guidance:
      'ଏହି ଲକ୍ଷଣଗୁଡ଼ିକ ପାଇଁ ତୁରନ୍ତ ଡାକ୍ତରଖାନାର ଜରୁରୀକାଳୀନ ଚିକିତ୍ସା ଆବଶ୍ୟକ। ଦୟାକରି ବିଳମ୍ବ ନକରି ନିକଟସ୍ଥ ଡାକ୍ତରଖାନାକୁ ଯାଆନ୍ତୁ କିମ୍ବା ଆମ୍ବୁଲାନ୍ସ ପାଇଁ 108 କିମ୍ବା 112 କୁ କଲ୍ କରନ୍ତୁ। ବର୍ତ୍ତମାନ କିଛି ଖାଆନ୍ତୁ କିମ୍ବା ପିଅନ୍ତୁ ନାହିଁ।',
    emergencyAction:
      'ତୁରନ୍ତ ନିକଟସ୍ଥ ଡାକ୍ତରଖାନାକୁ ଯାଆନ୍ତୁ କିମ୍ବା 108 କିମ୍ବା 112 ଆମ୍ବୁଲାନ୍ସକୁ କଲ୍ କରନ୍ତୁ।',
    closing:
      'ବର୍ତ୍ତମାନ କେବଳ ସୁରକ୍ଷିତ ଭାବେ ଡାକ୍ତରଖାନାରେ ପହଞ୍ଚିବା ଉପରେ ଧ୍ୟାନ ଦିଅନ୍ତୁ।',
    symptomLabel: 'ତୁରନ୍ତ ଡାକ୍ତରଖାନା ଚିକିତ୍ସା ଆବଶ୍ୟକ କରୁଥିବା ଜରୁରୀ ଲକ୍ଷଣ',
  },
  ur: {
    opening:
      'براہ کرم گھبرائیں نہیں، پُرسکون رہیں—فوری طبی مدد دستیاب ہے۔',
    guidance:
      'ان علامات کے لیے فوری ہنگامی اسپتال کا علاج ضروری ہے۔ براہ کرم فوراً قریبی اسپتال جائیں یا ایمبولینس کے لیے ابھی 108 یا 112 پر کال کریں۔ ابھی کچھ کھائیں یا پئیں نہیں۔',
    emergencyAction:
      'فوراً قریبی اسپتال جائیں یا ایمبولینس کے لیے 108 یا 112 پر کال کریں۔',
    closing:
      'اس وقت صرف محفوظ طریقے سے اسپتال پہنچنے پر توجہ دیں۔',
    symptomLabel: 'فوری اسپتال علاج کی متقاضی ہنگامی علامات',
  },
};

const CATEGORY_COMPLAINT_EN: Record<EmergencyCategory, string> = {
  cardiac: 'Acute Chest Pain / Possible Cardiac Emergency',
  respiratory: 'Severe Breathing Difficulty / Respiratory Emergency',
  neurological: 'Acute Neurological / Stroke / Seizure / Unconsciousness',
  bleeding: 'Severe Bleeding / Trauma Emergency',
  poisoning: 'Poisoning / Envenomation / Toxic Exposure Emergency',
  obstetric: 'Urgent Obstetric / Pregnancy Emergency',
  general_emergency: 'Critical Medical Emergency Requiring Immediate Hospitalization',
};

function resolveLangCode(languageCode?: string, languageName?: string): string {
  const rawCode = languageCode?.trim().toLowerCase();
  if (rawCode) return rawCode;
  const rawName = languageName?.trim().toLowerCase();
  if (rawName) {
    const found = SCHEDULED_INDIAN_LANGUAGES.find(
      (l) => l.englishName.toLowerCase() === rawName || l.nativeName.toLowerCase() === rawName
    );
    if (found) return found.code;
  }
  return 'te';
}

function resolveEmergencyCopy(languageCode?: string, languageName?: string): LocalizedEmergencyCopy {
  const code = resolveLangCode(languageCode, languageName);
  if (EMERGENCY_COPY_BY_LANG[code]) return EMERGENCY_COPY_BY_LANG[code];
  const localized = getLocalizedStrings(code);
  return {
    opening: localized.disclaimerText || EMERGENCY_COPY_BY_LANG.en.opening,
    guidance: localized.emergencyAction || EMERGENCY_COPY_BY_LANG.en.guidance,
    emergencyAction: localized.emergencyAction || EMERGENCY_COPY_BY_LANG.en.emergencyAction,
    closing: localized.emergencyAction || EMERGENCY_COPY_BY_LANG.en.closing,
    symptomLabel: localized.speech?.symptomSummaryHeading || EMERGENCY_COPY_BY_LANG.en.symptomLabel,
  };
}

export function buildImmediateEmergencySymptomResponse(params: {
  transcript: string;
  category: EmergencyCategory;
  languageCode?: string;
  languageName?: string;
  nativeName?: string;
}): Omit<SymptomTranslationResponse, 'id'> & { transcript: string } {
  const enCopy = EMERGENCY_COPY_BY_LANG.en;
  const code = resolveLangCode(params.languageCode, params.languageName);
  const isEnglish = code === 'en' || params.languageName?.toLowerCase() === 'english';
  const nativeCopy = isEnglish ? enCopy : resolveEmergencyCopy(code, params.languageName);
  const complaint = CATEGORY_COMPLAINT_EN[params.category] || CATEGORY_COMPLAINT_EN.general_emergency;

  return {
    transcript: params.transcript.trim(),
    vernacularGuidance: nativeCopy.guidance,
    englishGuidance: enCopy.guidance,
    detectedMedicineSystem: 'Emergency Care',
    emotionalReassuranceOpening: nativeCopy.opening,
    englishEmotionalReassuranceOpening: enCopy.opening,
    emotionalReassuranceClosing: nativeCopy.closing,
    englishEmotionalReassuranceClosing: enCopy.closing,
    pathyamDietaryPrecautions: [],
    englishPathyamPrecautions: [],
    warningSigns: [],
    englishWarningSigns: [],
    detectedSymptoms: [complaint],
    nativeDetectedSymptoms: [nativeCopy.symptomLabel],
    redFlagsDetected: true,
    emergencyGuidance: nativeCopy.emergencyAction,
    englishEmergencyGuidance: enCopy.emergencyAction,
    regionalDietGuide: undefined,
    clinicalSummary: {
      chiefComplaint: complaint,
      duration: 'Acute / Immediate',
      severity: 'Critical',
      redFlags: [complaint, params.transcript.trim().slice(0, 120)],
      possibleDifferentials: [complaint],
      recommendedTriageAction:
        'Immediate hospitalization via 108 or 112 emergency ambulance or nearest ER; no home or dietary delay.',
    },
  };
}

/**
 * Ensures any emergency response (whether pre-LLM or returned by AI) never includes
 * regional diet recommendations or dietary advice and always carries calm hospitalization guidance.
 */
export function enforceEmergencySafetyPolicy<
  T extends Omit<SymptomTranslationResponse, 'id'> & { transcript?: string }
>(response: T, languageCode?: string, languageName?: string): T {
  if (!response.redFlagsDetected) {
    return response;
  }
  const enCopy = EMERGENCY_COPY_BY_LANG.en;
  const code = resolveLangCode(languageCode, languageName);
  const isEnglish = code === 'en';
  const nativeCopy = isEnglish ? enCopy : resolveEmergencyCopy(code, languageName);
  const normalizedSystem =
    !response.detectedMedicineSystem || response.detectedMedicineSystem === 'General Care'
      ? 'Emergency Care'
      : response.detectedMedicineSystem;

  return {
    ...response,
    detectedMedicineSystem: normalizedSystem,
    pathyamDietaryPrecautions: [],
    englishPathyamPrecautions: [],
    regionalDietGuide: undefined,
    emotionalReassuranceOpening:
      response.emotionalReassuranceOpening?.trim() || nativeCopy.opening,
    englishEmotionalReassuranceOpening:
      response.englishEmotionalReassuranceOpening?.trim() || enCopy.opening,
    emergencyGuidance: response.emergencyGuidance?.trim() || nativeCopy.emergencyAction,
    englishEmergencyGuidance:
      response.englishEmergencyGuidance?.trim() || enCopy.emergencyAction,
    emotionalReassuranceClosing:
      response.emotionalReassuranceClosing?.trim() || nativeCopy.closing,
    englishEmotionalReassuranceClosing:
      response.englishEmotionalReassuranceClosing?.trim() || enCopy.closing,
  };
}
