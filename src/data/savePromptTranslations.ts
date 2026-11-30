import type { SavedRecordType } from '../types/healthcare';

export interface LocalizedSavePromptStrings {
  title: string;
  description: string;
  confirmButton: string;
  declineButton: string;
  savingButton: string;
  savedStatus: string;
  declinedStatus: string;
  encryptedBadge: string;
  sessionClearedNotice: string;
  purgeAllButton: string;
  savedRecordsHeading: string;
  replayNotice: string;
  loadReplayButton: string;
  loadedButton: string;
  recordTitles: Record<SavedRecordType, string>;
}

export const ENGLISH_SAVE_PROMPT_STRINGS: LocalizedSavePromptStrings = {
  title: 'Save this inquiry securely on your device?',
  description:
    'Your details are protected with end-to-end encryption (AES-256) strictly on this device. Nothing is saved unless you confirm.',
  confirmButton: 'Confirm & Save Encrypted',
  declineButton: 'Do Not Save',
  savingButton: 'Encrypting...',
  savedStatus: 'Saved with end-to-end encryption strictly on your device.',
  declinedStatus: 'Not saved. This inquiry stays temporary for this session only.',
  encryptedBadge: 'End-to-End Encrypted · Device Only',
  sessionClearedNotice: 'Previous session cleared',
  purgeAllButton: 'Purge All Saved',
  savedRecordsHeading: 'Encrypted Records on This Device',
  replayNotice: 'Decrypted on-device only when you tap replay',
  loadReplayButton: 'Decrypt & Replay',
  loadedButton: 'Loaded',
  recordTitles: {
    symptom: 'Encrypted Symptom Logs',
  },
};

export const SAVE_PROMPT_TRANSLATIONS: Record<string, LocalizedSavePromptStrings> = {
  en: ENGLISH_SAVE_PROMPT_STRINGS,
  te: {
    title: 'ఈ ఆరోగ్య వివరాలను మీ ఫోన్‌లో సురక్షితంగా భద్రపరచాలా?',
    description:
      'మీ వివరాలు మీ ఫోన్‌లోనే ఎండ్-టు-ఎండ్ ఎన్క్రిప్షన్ (AES-256) తో భద్రపరచబడతాయి. మీరు అంగీకరించకపోతే ఏ సమాచారం సేవ్ చేయబడదు.',
    confirmButton: 'అంగీకరించు & ఎన్క్రిప్ట్ చేసి సేవ్ చేయి',
    declineButton: 'సేవ్ చేయవద్దు',
    savingButton: 'ఎన్క్రిప్ట్ చేస్తోంది...',
    savedStatus: 'మీ ఫోన్‌లో ఎండ్-టు-ఎండ్ ఎన్క్రిప్షన్‌తో సురక్షితంగా సేవ్ చేయబడింది.',
    declinedStatus: 'సేవ్ చేయబడలేదు. ఇది ఈ సెషన్ వరకు మాత్రమే తాత్కాలికంగా ఉంటుంది.',
    encryptedBadge: 'ఎండ్-టు-ఎండ్ ఎన్క్రిప్టెడ్ · మీ ఫోన్‌లో మాత్రమే',
    sessionClearedNotice: 'మునుపటి సెషన్ పూర్తిగా క్లియర్ చేయబడింది',
    purgeAllButton: 'అన్నీ తొలగించు',
    savedRecordsHeading: 'మీ ఫోన్‌లో ఎన్క్రిప్ట్ చేసిన వివరాలు',
    replayNotice: 'మీరు వినడానికి నొక్కినప్పుడే ఫోన్‌లో డిక్రిప్ట్ అవుతుంది',
    loadReplayButton: 'డిక్రిప్ట్ చేసి వినండి',
    loadedButton: 'లోడ్ అయింది',
    recordTitles: {
      symptom: 'ఎన్క్రిప్ట్ చేసిన లక్షణాల వివరాలు',
    },
  },
  hi: {
    title: 'क्या आप इस स्वास्थ्य जानकारी को अपने फ़ोन में सुरक्षित सहेजना चाहते हैं?',
    description:
      'आपका डेटा केवल आपके डिवाइस पर एंड-टू-एंड एन्क्रिप्शन (AES-256) से सुरक्षित रहता है। आपकी पुष्टि के बिना कुछ भी सहेजा नहीं जाता।',
    confirmButton: 'पुष्टि करें और एन्क्रिप्ट कर सहेजें',
    declineButton: 'सहेजें नहीं',
    savingButton: 'एन्क्रिप्ट हो रहा है...',
    savedStatus: 'केवल आपके डिवाइस पर एंड-टू-एंड एन्क्रिप्शन के साथ सहेजा गया।',
    declinedStatus: 'सहेजा नहीं गया। यह विवरण केवल इस सत्र तक अस्थायी रहेगा।',
    encryptedBadge: 'एंड-टू-एंड एन्क्रिप्टेड · केवल डिवाइस पर',
    sessionClearedNotice: 'पिछला सत्र पूरी तरह साफ़ कर दिया गया',
    purgeAllButton: 'सभी सहेजे रिकॉर्ड मिटाएं',
    savedRecordsHeading: 'इस डिवाइस पर एन्क्रिप्टेड रिकॉर्ड',
    replayNotice: 'केवल आपके चुनने पर डिवाइस में ही डिक्रिप्ट होता है',
    loadReplayButton: 'डिक्रिप्ट करें और सुनें',
    loadedButton: 'लोड किया गया',
    recordTitles: {
      symptom: 'एन्क्रिप्टेड लक्षण विवरण',
    },
  },
  ta: {
    title: 'இந்த உடல்நல விவரங்களை உங்கள் கைபேசியில் பாதுகாப்பாகச் சேமிக்கலாமா?',
    description:
      'உங்கள் தகவல்கள் உங்கள் சாதனத்தில் மட்டுமே எண்ட்-டு-எண்ட் குறியாக்கத்துடன் (AES-256) பாதுகாக்கப்படும். உங்கள் அனுமதியின்றி எதுவும் சேமிக்கப்படாது.',
    confirmButton: 'உறுதி செய்து குறியாக்கிச் சேமி',
    declineButton: 'சேமிக்க வேண்டாம்',
    savingButton: 'குறியாக்கம் செய்யப்படுகிறது...',
    savedStatus: 'உங்கள் சாதனத்தில் எண்ட்-டு-எண்ட் குறியாக்கத்துடன் சேமிக்கப்பட்டது.',
    declinedStatus: 'சேமிக்கப்படவில்லை. இது இந்த அமர்வுக்கு மட்டுமே தற்காலிகமானது.',
    encryptedBadge: 'எண்ட்-டு-எண்ட் குறியாக்கம் · சாதனத்தில் மட்டும்',
    sessionClearedNotice: 'முந்தைய அமர்வு முழுமையாக நீக்கப்பட்டது',
    purgeAllButton: 'சேமித்த அனைத்தையும் அழி',
    savedRecordsHeading: 'இந்தச் சாதனத்தில் குறியாக்கப்பட்ட பதிவுகள்',
    replayNotice: 'நீங்கள் இயக்கும்போது மட்டுமே சாதனத்தில் டிகிரிப்ட் செய்யப்படும்',
    loadReplayButton: 'திறந்து கேளுங்கள்',
    loadedButton: 'ஏற்றப்பட்டது',
    recordTitles: {
      symptom: 'குறியாக்கப்பட்ட அறிகுறி பதிவுகள்',
    },
  },
  kn: {
    title: 'ಈ ಆರೋಗ್ಯ ವಿವರಗಳನ್ನು ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಬೇಕೆ?',
    description:
      'ನಿಮ್ಮ ಮಾಹಿತಿಯು ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ ಎಂಡ್-ಟು-ಎಂಡ್ ಎನ್‌ಕ್ರಿಪ್ಶನ್ (AES-256) ನೊಂದಿಗೆ ಸುರಕ್ಷಿತವಾಗಿರುತ್ತದೆ. ನಿಮ್ಮ ಒಪ್ಪಿಗೆಯಿಲ್ಲದೆ ಏನನ್ನೂ ಉಳಿಸಲಾಗುವುದಿಲ್ಲ.',
    confirmButton: 'ದೃಢೀಕರಿಸಿ ಮತ್ತು ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡಿ ಉಳಿಸಿ',
    declineButton: 'ಉಳಿಸಬೇಡಿ',
    savingButton: 'ಎನ್‌ಕ್ರಿಪ್ಟ್ ಆಗುತ್ತಿದೆ...',
    savedStatus: 'ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ಎಂಡ್-ಟು-ಎಂಡ್ ಎನ್‌ಕ್ರಿಪ್ಶನ್‌ನೊಂದಿಗೆ ಉಳಿಸಲಾಗಿದೆ.',
    declinedStatus: 'ಉಳಿಸಲಾಗಿಲ್ಲ. ಇದು ಈ ಸೆಷನ್‌ಗೆ ಮಾತ್ರ ತಾತ್ಕಾಲಿಕವಾಗಿರುತ್ತದೆ.',
    encryptedBadge: 'ಎಂಡ್-ಟು-ಎಂಡ್ ಎನ್‌ಕ್ರಿಪ್ಟೆಡ್ · ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ',
    sessionClearedNotice: 'ಹಿಂದಿನ ಸೆಷನ್ ಅನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ತೆರವುಗೊಳಿಸಲಾಗಿದೆ',
    purgeAllButton: 'ಉಳಿಸಿದ ಎಲ್ಲವನ್ನೂ ಅಳಿಸಿ',
    savedRecordsHeading: 'ಈ ಸಾಧನದಲ್ಲಿನ ಎನ್‌ಕ್ರಿಪ್ಟೆಡ್ ದಾಖಲೆಗಳು',
    replayNotice: 'ನೀವು ಪ್ಲೇ ಒತ್ತಿದಾಗ ಮಾತ್ರ ಸಾಧನದಲ್ಲಿ ಡಿಕ್ರಿಪ್ಟ್ ಆಗುತ್ತದೆ',
    loadReplayButton: 'ಡಿಕ್ರಿಪ್ಟ್ ಮಾಡಿ ಕೇಳಿ',
    loadedButton: 'ಲೋಡ್ ಆಗಿದೆ',
    recordTitles: {
      symptom: 'ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡಿದ ಲಕ್ಷಣಗಳ ವಿವರ',
    },
  },
  ml: {
    title: 'ഈ ആരോഗ്യ വിവരങ്ങൾ നിങ്ങളുടെ ഫോണിൽ സുരക്ഷിതമായി സംരക്ഷിക്കണോ?',
    description:
      'നിങ്ങളുടെ വിവരങ്ങൾ ഈ ഉപകരണത്തിൽ മാത്രം എൻഡ്-ടു-എൻഡ് എൻക്രിപ്ഷൻ (AES-256) ഉപയോഗിച്ച് സംരക്ഷിക്കപ്പെടുന്നു. നിങ്ങളുടെ സമ്മതമില്ലാതെ ഒന്നും സംരക്ഷിക്കില്ല.',
    confirmButton: 'സ്ഥിരീകരിച്ച് എൻക്രിപ്റ്റ് ചെയ്തു സംരക്ഷിക്കുക',
    declineButton: 'സംരക്ഷിക്കേണ്ട',
    savingButton: 'എൻക്രിപ്റ്റ് ചെയ്യുന്നു...',
    savedStatus: 'നിങ്ങളുടെ ഉപകരണത്തിൽ എൻഡ്-ടു-എൻഡ് എൻക്രിപ്ഷനോടെ സംരക്ഷിച്ചു.',
    declinedStatus: 'സംരക്ഷിച്ചിട്ടില്ല. ഇത് ഈ സെഷനിൽ മാത്രമേ താൽക്കാലികമായി ഉണ്ടാകൂ.',
    encryptedBadge: 'എൻഡ്-ടു-എൻഡ് എൻക്രിപ്റ്റഡ് · ഉപകരണത്തിൽ മാത്രം',
    sessionClearedNotice: 'മുൻ സെഷൻ പൂർണ്ണമായി മായ്ച്ചു',
    purgeAllButton: 'എല്ലാ രേഖകളും മായ്ക്കുക',
    savedRecordsHeading: 'ഈ ഉപകരണത്തിലെ എൻക്രിപ്റ്റഡ് രേഖകൾ',
    replayNotice: 'നിങ്ങൾ തിരഞ്ഞെടുക്കുമ്പോൾ മാത്രം ഉപകരണത്തിൽ ഡീക്രിപ്റ്റ് ചെയ്യപ്പെടും',
    loadReplayButton: 'ഡീക്രിപ്റ്റ് ചെയ്ത് കേൾക്കുക',
    loadedButton: 'ലോഡ് ചെയ്തു',
    recordTitles: {
      symptom: 'എൻക്രിപ്റ്റ് ചെയ്ത രോഗലക്ഷണ വിവരങ്ങൾ',
    },
  },
  mr: {
    title: 'ही आरोग्य माहिती तुमच्या फोनवर सुरक्षितपणे जतन करायची का?',
    description:
      'तुमची माहिती केवळ तुमच्या उपकरणावर एंड-टू-एंड एन्क्रिप्शन (AES-256) द्वारे सुरक्षित ठेवली जाते. तुमच्या परवानगीशिवाय काहीही जतन केले जात नाही.',
    confirmButton: 'निश्चित करा आणि एन्क्रिप्ट करून जतन करा',
    declineButton: 'जतन करू नका',
    savingButton: 'एन्क्रिप्ट करत आहे...',
    savedStatus: 'केवळ तुमच्या डिव्हाइसवर एंड-टू-एंड एन्क्रिप्शनसह जतन केले.',
    declinedStatus: 'जतन केले नाही. ही माहिती केवळ या सत्रापुरती तात्पुरती राहील.',
    encryptedBadge: 'एंड-टू-एंड एन्क्रिप्टेड · फक्त डिव्हाइसवर',
    sessionClearedNotice: 'मागील सत्र पूर्णपणे पुसले गेले',
    purgeAllButton: 'सर्व जतन नोंदी पुसा',
    savedRecordsHeading: 'या डिव्हाइसवरील एन्क्रिप्टेड नोंदी',
    replayNotice: 'तुम्ही सुरू केल्यावरच डिव्हाइसवर डिक्रिप्ट केले जाते',
    loadReplayButton: 'डिक्रिप्ट करा आणि ऐका',
    loadedButton: 'लोड केले',
    recordTitles: {
      symptom: 'एन्क्रिप्टेड लक्षणांच्या नोंदी',
    },
  },
  gu: {
    title: 'શું આ આરોગ્ય વિગતો તમારા ફોનમાં સુરક્ષિત રીતે સાચવવી છે?',
    description:
      'તમારી માહિતી ફક્ત તમારા ઉપકરણ પર એન્ડ-ટુ-એન્ડ એન્ક્રિપ્શન (AES-256) સાથે સુરક્ષિત રહે છે. તમારી મંજૂરી વિના કંઈ પણ સાચવવામાં આવતું નથી.',
    confirmButton: 'પુષ્ટિ કરો અને એન્ક્રિપ્ટ કરી સાચવો',
    declineButton: 'સાચવશો નહીં',
    savingButton: 'એન્ક્રિપ્ટ થઈ રહ્યું છે...',
    savedStatus: 'ફક્ત તમારા ઉપકરણ પર એન્ડ-ટુ-એન્ડ એન્ક્રિપ્શન સાથે સાચવ્યું.',
    declinedStatus: 'સાચવ્યું નથી. આ વિગત ફક્ત આ સત્ર પૂરતી જ અસ્થાયી રહેશે.',
    encryptedBadge: 'એન્ડ-ટુ-એન્ડ એન્ક્રિપ્ટેડ · ફક્ત ઉપકરણ પર',
    sessionClearedNotice: 'પાછલું સત્ર સંપૂર્ણપણે સાફ કરવામાં આવ્યું',
    purgeAllButton: 'બધા સાચવેલા રેકોર્ડ ભૂંસો',
    savedRecordsHeading: 'આ ઉપકરણ પર એન્ક્રિપ્ટેડ રેકોર્ડ્સ',
    replayNotice: 'તમે સાંભળો ત્યારે જ ઉપકરણ પર ડિક્રિપ્ટ થાય છે',
    loadReplayButton: 'ડિક્રિપ્ટ કરી સાંભળો',
    loadedButton: 'લોડ થયું',
    recordTitles: {
      symptom: 'એન્ક્રિપ્ટેડ લક્ષણોની નોંધ',
    },
  },
  bn: {
    title: 'এই স্বাস্থ্য তথ্যগুলো আপনার ফোনে নিরাপদে সংরক্ষণ করতে চান?',
    description:
      'আপনার তথ্য শুধুমাত্র আপনার ডিভাইসে এন্ড-টু-এন্ড এনক্রিপশন (AES-256) দিয়ে সুরক্ষিত থাকে। আপনার সম্মতি ছাড়া কিছুই সংরক্ষণ করা হয় না।',
    confirmButton: 'নিশ্চিত করুন ও এনক্রিপ্ট করে রাখুন',
    declineButton: 'সংরক্ষণ করবেন না',
    savingButton: 'এনক্রিপ্ট হচ্ছে...',
    savedStatus: 'শুধুমাত্র আপনার ডিভাইসে এন্ড-টু-এন্ড এনক্রিপশন সহ সংরক্ষিত হয়েছে।',
    declinedStatus: 'সংরক্ষণ করা হয়নি। এটি কেবল এই সেশনের জন্য অস্থায়ীভাবে থাকবে।',
    encryptedBadge: 'এন্ড-টু-এন্ড এনক্রিপ্টেড · শুধু ডিভাইসে',
    sessionClearedNotice: 'আগের সেশন সম্পূর্ণভাবে মুছে ফেলা হয়েছে',
    purgeAllButton: 'সব সংরক্ষিত তথ্য মুছুন',
    savedRecordsHeading: 'এই ডিভাইসে এনক্রিপ্ট করা তথ্য',
    replayNotice: 'আপনি চালাতে বললে তবেই ডিভাইসে ডিক্রিপ্ট হয়',
    loadReplayButton: 'ডিক্রিপ্ট করে শুনুন',
    loadedButton: 'লোড হয়েছে',
    recordTitles: {
      symptom: 'এনক্রিপ্টেড উপসর্গের বিবরণ',
    },
  },
  pa: {
    title: 'ਕੀ ਤੁਸੀਂ ਇਸ ਸਿਹਤ ਜਾਣਕਾਰੀ ਨੂੰ ਆਪਣੇ ਫ਼ੋਨ ਵਿੱਚ ਸੁਰੱਖਿਅਤ ਸੰਭਾਲਣਾ ਚਾਹੁੰਦੇ ਹੋ?',
    description:
      'ਤੁਹਾਡਾ ਡਾਟਾ ਸਿਰਫ਼ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਤੇ ਐਂਡ-ਟੂ-ਐਂਡ ਐਨਕ੍ਰਿਪਸ਼ਨ (AES-256) ਨਾਲ ਸੁਰੱਖਿਅਤ ਰਹਿੰਦਾ ਹੈ। ਤੁਹਾਡੀ ਪੁਸ਼ਟੀ ਤੋਂ ਬਿਨਾਂ ਕੁਝ ਵੀ ਸੇਵ ਨਹੀਂ ਹੁੰਦਾ।',
    confirmButton: 'ਪੁਸ਼ਟੀ ਕਰੋ ਅਤੇ ਐਨਕ੍ਰਿਪਟ ਕਰਕੇ ਸੇਵ ਕਰੋ',
    declineButton: 'ਸੇਵ ਨਾ ਕਰੋ',
    savingButton: 'ਐਨਕ੍ਰਿਪਟ ਹੋ ਰਿਹਾ ਹੈ...',
    savedStatus: 'ਸਿਰਫ਼ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਤੇ ਐਂਡ-ਟੂ-ਐਂਡ ਐਨਕ੍ਰਿਪਸ਼ਨ ਨਾਲ ਸੁਰੱਖਿਅਤ ਸੇਵ ਹੋ ਗਿਆ।',
    declinedStatus: 'ਸੇਵ ਨਹੀਂ ਕੀਤਾ ਗਿਆ। ਇਹ ਜਾਣਕਾਰੀ ਸਿਰਫ਼ ਇਸ ਸੈਸ਼ਨ ਤੱਕ ਅਸਥਾਈ ਰਹੇਗੀ।',
    encryptedBadge: 'ਐਂਡ-ਟੂ-ਐਂਡ ਐਨਕ੍ਰਿਪਟਡ · ਸਿਰਫ਼ ਡਿਵਾਈਸ ਤੇ',
    sessionClearedNotice: 'ਪਿਛਲਾ ਸੈਸ਼ਨ ਪੂਰੀ ਤਰ੍ਹਾਂ ਸਾਫ਼ ਕਰ ਦਿੱਤਾ ਗਿਆ',
    purgeAllButton: 'ਸਾਰੇ ਸੇਵ ਕੀਤੇ ਰਿਕਾਰਡ ਮਿਟਾਓ',
    savedRecordsHeading: 'ਇਸ ਡਿਵਾਈਸ ਤੇ ਐਨਕ੍ਰਿਪਟਡ ਰਿਕਾਰਡ',
    replayNotice: 'ਸਿਰਫ਼ ਤੁਹਾਡੇ ਚਲਾਉਣ ਤੇ ਡਿਵਾਈਸ ਵਿੱਚ ਡਿਕ੍ਰਿਪਟ ਹੁੰਦਾ ਹੈ',
    loadReplayButton: 'ਡਿਕ੍ਰਿਪਟ ਕਰਕੇ ਸੁਣੋ',
    loadedButton: 'ਲੋਡ ਕੀਤਾ ਗਿਆ',
    recordTitles: {
      symptom: 'ਐਨਕ੍ਰਿਪਟਡ ਲੱਛਣ ਵੇਰਵੇ',
    },
  },
  or: {
    title: 'ଏହି ସ୍ୱାସ୍ଥ୍ୟ ତଥ୍ୟକୁ ଆପଣଙ୍କ ଫୋନରେ ସୁରକ୍ଷିତ ଭାବରେ ସାଇତି ରଖିବାକୁ ଚାହୁଁଛନ୍ତି କି?',
    description:
      'ଆପଣଙ୍କ ତଥ୍ୟ କେବଳ ଆପଣଙ୍କ ଫୋନରେ ଏଣ୍ଡ-ଟୁ-ଏଣ୍ଡ ଏନକ୍ରିପସନ୍ (AES-256) ସହିତ ସୁରକ୍ଷିତ ରହିବ। ଆପଣଙ୍କ ସମ୍ମତି ବିନା କିଛି ବି ସେଭ୍ ହେବ ନାହିଁ।',
    confirmButton: 'ନିଶ୍ଚିତ କରନ୍ତୁ ଏବଂ ଏନକ୍ରିପ୍ଟ କରି ସେଭ୍ କରନ୍ତୁ',
    declineButton: 'ସେଭ୍ କରନ୍ତୁ ନାହିଁ',
    savingButton: 'ଏନକ୍ରିପ୍ଟ ହେଉଛି...',
    savedStatus: 'କେବଳ ଆପଣଙ୍କ ଫୋନରେ ଏଣ୍ଡ-ଟୁ-ଏଣ୍ଡ ଏନକ୍ରିପସନ୍ ସହିତ ସେଭ୍ ହୋଇଗଲା।',
    declinedStatus: 'ସେଭ୍ ହୋଇନାହିଁ। ଏହା କେବଳ ଏହି ସେସନ୍ ପାଇଁ ଅସ୍ଥାୟୀ ଭାବରେ ରହିବ।',
    encryptedBadge: 'ଏଣ୍ଡ-ଟୁ-ଏଣ୍ଡ ଏନକ୍ରିପ୍ଟେଡ୍ · କେବଳ ଫୋନରେ',
    sessionClearedNotice: 'ପୂର୍ବ ସେସନ୍ ସମ୍ପୂର୍ଣ୍ଣ ସଫା କରାଗଲା',
    purgeAllButton: 'ସମସ୍ତ ସେଭ୍ ତଥ୍ୟ ଲିଭାନ୍ତୁ',
    savedRecordsHeading: 'ଏହି ଫୋନରେ ଥିବା ଏନକ୍ରିପ୍ଟେଡ୍ ତଥ୍ୟ',
    replayNotice: 'ଆପଣ ଶୁଣିବାକୁ ଚାହିଁଲେ ହିଁ ଫୋନରେ ଡିକ୍ରିପ୍ଟ ହେବ',
    loadReplayButton: 'ଡିକ୍ରିପ୍ଟ କରି ଶୁଣନ୍ତୁ',
    loadedButton: 'ଲୋଡ୍ ହୋଇଛି',
    recordTitles: {
      symptom: 'ଏନକ୍ରିପ୍ଟେଡ୍ ଲକ୍ଷଣ ତଥ୍ୟ',
    },
  },
  as: {
    title: 'এই স্বাস্থ্য তথ্যসমূহ আপোনাৰ ফোনত সুৰক্ষিতভাৱে সংৰক্ষণ কৰিব বিচাৰেনে?',
    description:
      'আপোনাৰ তথ্য কেৱল আপোনাৰ ডিভাইচত এণ্ড-টু-এণ্ড এনক্ৰিপচন (AES-256) ৰে সুৰক্ষিত থাকে। আপোনাৰ সন্মতি অবিহনে একো সংৰক্ষণ কৰা নহয়।',
    confirmButton: 'নিশ্চিত কৰক আৰু এনক্ৰিপ্ট কৰি ৰাখক',
    declineButton: 'সংৰক্ষণ নকৰিব',
    savingButton: 'এনক্ৰিপ্ট হৈ আছে...',
    savedStatus: 'কেৱল আপোনাৰ ডিভাইচত এণ্ড-টু-এণ্ড এনক্ৰিপচনেৰে সংৰক্ষণ কৰা হ’ল।',
    declinedStatus: 'সংৰক্ষণ কৰা নহ’ল। এই তথ্য কেৱল এই অধিবেশনৰ বাবেহে অস্থায়ীভাৱে থাকিব।',
    encryptedBadge: 'এণ্ড-টু-এণ্ড এনক্ৰিপ্টেড · কেৱল ডিভাইচত',
    sessionClearedNotice: 'আগৰ অধিবেশন সম্পূৰ্ণৰূপে মচা হ’ল',
    purgeAllButton: 'সকলো সংৰক্ষিত তথ্য মচক',
    savedRecordsHeading: 'এই ডিভাইচত থকা এনক্ৰিপ্টেড তথ্য',
    replayNotice: 'আপুনি শুনিবলৈ টিপিলেহে ডিভাইচত ডিক্ৰিপ্ট হয়',
    loadReplayButton: 'ডিক্ৰিপ্ট কৰি শুনক',
    loadedButton: 'লোড হ’ল',
    recordTitles: {
      symptom: 'এনক্ৰিপ্টেড লক্ষণৰ বিৱৰণ',
    },
  },
  ur: {
    title: 'کیا آپ اس صحت کی معلومات کو اپنے موبائل میں محفوظ کرنا چاہتے ہیں؟',
    description:
      'آپ کی تفصیلات صرف آپ کے آلے پر اینڈ ٹو اینڈ انکرپشن (AES-256) کے ساتھ محفوظ رکھی جاتی ہیں۔ آپ کی تصدیق کے بغیر کچھ بھی محفوظ نہیں ہوتا۔',
    confirmButton: 'تصدیق کریں اور انکرپٹ کر کے محفوظ کریں',
    declineButton: 'محفوظ نہ کریں',
    savingButton: 'انکرپٹ ہو رہا ہے...',
    savedStatus: 'صرف آپ کے موبائل پر اینڈ ٹو اینڈ انکرپشن کے ساتھ محفوظ کر دیا گیا۔',
    declinedStatus: 'محفوظ نہیں کیا گیا۔ یہ تفصیل صرف اس سیشن تک عارضی رہے گی۔',
    encryptedBadge: 'اینڈ ٹو اینڈ انکرپٹڈ · صرف موبائل پر',
    sessionClearedNotice: 'پچھلا سیشن مکمل طور پر صاف کر دیا گیا',
    purgeAllButton: 'تمام محفوظ ریکارڈ مٹائیں',
    savedRecordsHeading: 'اس آلے پر انکرپٹڈ ریکارڈز',
    replayNotice: 'صرف آپ کے چلانے پر آپ کے آلے میں ڈیکرپٹ ہوتا ہے',
    loadReplayButton: 'ڈیکرپٹ کریں اور سنیں',
    loadedButton: 'لوڈ ہو گیا',
    recordTitles: {
      symptom: 'انکرپٹڈ علامات کا ریکارڈ',
    },
  },
  mai: {
    title: 'की अहाँ ई स्वास्थ्य जानकारी केँ अपन मोबाइल मे सुरक्षित सहेजय चाहैत छी?',
    description:
      'अहाँक विवरण केवल अहाँक डिवाइस पर एंड-टू-एंड एन्क्रिप्शन (AES-256) सँ सुरक्षित रहैत अछि। अहाँक सहमति बिना किछु सहेजल नहि जाइत अछि।',
    confirmButton: 'पुष्टि करू आ एन्क्रिप्ट कए सहेजू',
    declineButton: 'नहि सहेजू',
    savingButton: 'एन्क्रिप्ट भऽ रहल अछि...',
    savedStatus: 'केवल अहाँक डिवाइस पर एंड-टू-एंड एन्क्रिप्शन सँग सहेजल गेल।',
    declinedStatus: 'सहेजल नहि गेल। ई जानकारी मात्र एहि सत्र धरि अस्थायी रहत।',
    encryptedBadge: 'एंड-टू-एंड एन्क्रिप्टेड · केवल डिवाइस पर',
    sessionClearedNotice: 'पिछला सत्र पूर्णतः साफ कएल गेल',
    purgeAllButton: 'सभ सहेजल रिकॉर्ड मिटाउ',
    savedRecordsHeading: 'एहि डिवाइस पर एन्क्रिप्टेड रिकॉर्ड',
    replayNotice: 'अहाँक सुनबाक समय मात्र डिवाइस मे डिक्रिप्ट होइत अछि',
    loadReplayButton: 'डिक्रिप्ट करू आ सुनू',
    loadedButton: 'लोड भेल',
    recordTitles: {
      symptom: 'एन्क्रिप्टेड लक्षण विवरण',
    },
  },
  kok: {
    title: 'ही भलायकेची म्हायती तुमच्या फोनाचेर सुरक्षित साठोवन दवरची काय?',
    description:
      'तुमचो डेटा फकत तुमच्या उपकरणाचेर एंड-टू-एंड एन्क्रिप्शन (AES-256) वापरून सुरक्षित दवरतात. तुमच्या मंजुरीबगर कांयच साठयनात.',
    confirmButton: 'खात्री करात आनी एन्क्रिप्ट करून साठयात',
    declineButton: 'साठोवं नाकात',
    savingButton: 'एन्क्रिप्ट जाता...',
    savedStatus: 'फकत तुमच्या फोनाचेर एंड-टू-एंड एन्क्रिप्शन सयत साठयलें.',
    declinedStatus: 'साठोवंक ना. ही म्हायती फकत ह्या सत्रापुरती तात्पुरती आसतली.',
    encryptedBadge: 'एंड-टू-एंड एन्क्रिप्टेड · फकत फोनाचेर',
    sessionClearedNotice: 'आदलें सत्र पुरायपणान निवळ केलें',
    purgeAllButton: 'सगळ्यो साठयल्ल्यो नोंदी पुसात',
    savedRecordsHeading: 'ह्या फोनावेल्यो एन्क्रिप्टेड नोंदी',
    replayNotice: 'तुमी आयकुपाक दाबल्यारच डिव्हायसाचेर डिक्रिप्ट जाता',
    loadReplayButton: 'डिक्रिप्ट करात आनी आयकात',
    loadedButton: 'लोड जालें',
    recordTitles: {
      symptom: 'एन्क्रिप्टेड लक्षणांच्यो नोंदी',
    },
  },
  mni: {
    title: 'হকশেলগী পাউশিং অসি অদোমগী মোবাইলদা তেক্ত কাইদনা থমজনবীরো?',
    description:
      'অদোমগী পাউদিভাইস অসিদা খক্তা এন্দ-তু-এন্দ এনক্রিপ্সন (AES-256) শিজিন্নদুনা শাফনা থমগনি। অদোমগী অয়াবা য়াওদনা করিগুম্বা অমত্তা সেভ তৌদে।',
    confirmButton: 'য়াবা পীয়ু অমসুং এনক্রিপ্ট তৌদুনা থম্বিয়ু',
    declineButton: 'সেভ তৌগনু',
    savingButton: 'এনক্রিপ্ট তৌরি...',
    savedStatus: 'অদোমগী দিভাইসতা এন্দ-তু-এন্দ এনক্রিপ্সনগা লোয়ননা সেভ তৌরে।',
    declinedStatus: 'সেভ তৌদে। মসি হৌজিক্কী সেসন অসিগীদমক খক্তা ওইগনি।',
    encryptedBadge: 'এন্দ-তু-এন্দ এনক্রিপ্টেড · দিভাইসতা খক্তা',
    sessionClearedNotice: 'মমাংগী সেসন পুম্নমক শেংদোকখ্রে',
    purgeAllButton: 'সেভ তৌবা পুম্নমক লৌথোকউ',
    savedRecordsHeading: 'দিভাইস অসিদা এনক্রিপ্ট তৌবা রেকোর্দশিং',
    replayNotice: 'অদোমনা তানবদা নম্বা মতমদা খক্তা দিভাইসতা দিক্রিপ্ট তৌগনি',
    loadReplayButton: 'দিক্রিপ্ট তৌদুনা তাবিয়ু',
    loadedButton: 'লোদ তৌরে',
    recordTitles: {
      symptom: 'এনক্রিপ্টেড লাইওং পাউ',
    },
  },
  brx: {
    title: 'बे देहा सावस्रि बाथ्राखौ नोंथांनि मबाइलआव रैखाथियै थिसननो ना?',
    description:
      'नोंथांनि बाथ्राया नोंथांनि डिभाइसआवल एन्द-टु-एन्द एनक्रिप्सन (AES-256) जों रैखाथियै थागोन। नोंथांनि गनायथि गैयाब्ला जेबो सेभ खालामनाय नङा।',
    confirmButton: 'गनाय हो आरो एनक्रिप्ट खालामना सेभ खालाम',
    declineButton: 'दा सेभ खालाम',
    savingButton: 'एनक्रिप्ट खालामगासिनो...',
    savedStatus: 'नोंथांनि डिभाइसआवल एन्द-টু-एन्द एनक्रिप्सनजों सेभ खालामबाय।',
    declinedStatus: 'सेभ खालामाखै। बेयो बे सेसननि थाखायल दसे थागोन।',
    encryptedBadge: 'एन्द-टु-एन्द एनक्रिप्टेड · डिभाइसआवल',
    sessionClearedNotice: 'सिगांनि सेसनखौ फुरायै खोमोरबाय',
    purgeAllButton: 'गासैबो सेभ खालामनायखौ खोमोर',
    savedRecordsHeading: 'बे डिभाइसआव एनक्रिप्टेड रेकर्डफोर',
    replayNotice: 'नोंथाङा खोनासंनो थुब्लासो डिभाइसआव डिक्रिप्ट जागोन',
    loadReplayButton: 'डिक्रिप्ट खालाम आरो खोनासं',
    loadedButton: 'लड जाबाय',
    recordTitles: {
      symptom: 'एनक्रिप्टेड लैखोन बाथ्राफोर',
    },
  },
  doi: {
    title: 'क्या तुस इस सेहत जानकारी गी अपने फोन च सुरक्षित सेव करना चांह्दे ओ?',
    description:
      'तुंदा डेटा सिर्फ तुंदे डिवाइस पर एंड-टू-एंड एन्क्रिप्शन (AES-256) कन्नै सुरक्षित रौंह्दा ऐ। तुंदी मंजूरी दे बिना किश बी सेव नेईं कीता जंदा।',
    confirmButton: 'पक्का करो ते एन्क्रिप्ट करी सेव करो',
    declineButton: 'सेव नेईं करो',
    savingButton: 'एन्क्रिप्ट होआ करदा ऐ...',
    savedStatus: 'सिर्फ तुंदे डिवाइस पर एंड-टू-एंड एन्क्रिप्शन कन्नै सेव होई गेआ।',
    declinedStatus: 'सेव नेईं होआ। एह जानकारी सिर्फ इस सत्र तगर अस्थायी रौह्ग।',
    encryptedBadge: 'एंड-टू-एंड एन्क्रिप्टेड · सिर्फ डिवाइस पर',
    sessionClearedNotice: 'पिछला सत्र पूरी चाल्ली साफ करी दित्ता गेआ',
    purgeAllButton: 'सारे सेव रिकॉर्ड मिटाओ',
    savedRecordsHeading: 'इस डिवाइस पर एन्क्रिप्टेड रिकॉर्ड',
    replayNotice: 'सिर्फ तुंदे सुनने पर डिवाइस च डिक्रिप्ट होंदा ऐ',
    loadReplayButton: 'डिक्रिप्ट करो ते सुनो',
    loadedButton: 'लोड होआ',
    recordTitles: {
      symptom: 'एन्क्रिप्टेड लक्षण विवरण',
    },
  },
  ks: {
    title: 'क्या तोह्य छुव इय सेहत जानकारी पननिस फोनस मंज़ महफ़ूज़ थवुन यत्सान?',
    description:
      'तोहुन्द डेटा छु सिर्फ तोहुन्दिस डिवाइसस मंज़ एंड-टू-एंड एन्क्रिप्शन (AES-256) सथ महफ़ूज़ रौज़ान। तोहुंदिस इजाज़त बगैर छु न कांह चीज़ सेव गसान।',
    confirmButton: 'तसदीक़ करिव त एन्क्रिप्ट करी सेव करिव',
    declineButton: 'सेव मा करिव',
    savingButton: 'एन्क्रिप्ट गसान छु...',
    savedStatus: 'सिर्फ तोहुन्दिस डिवाइसस मंज़ एंड-टू-एंड एन्क्रिप्शन सथ सेव गोव।',
    declinedStatus: 'सेव गोव न। इय जानकारी रौज़ि सिर्फ यथ वक़्तस ताम आर्जी।',
    encryptedBadge: 'एंड-टू-एंड एन्क्रिप्टेड · सिर्फ डिवाइसस मंज़',
    sessionClearedNotice: 'पिछलुम सेशन गोव मुकम्मल साफ',
    purgeAllButton: 'सारे सेव रिकॉर्ड मिटाव',
    savedRecordsHeading: 'यथ डिवाइसस मंज़ एन्क्रिप्टेड रिकॉर्ड',
    replayNotice: 'सिर्फ तोहुन्दिस बोज़नस प्यठ गसि डिवाइसस मंज़ डिक्रिप्ट',
    loadReplayButton: 'डिक्रिप्ट करिव त बोज़िव',
    loadedButton: 'लोड गोव',
    recordTitles: {
      symptom: 'एन्क्रिप्टेड अलामत तफसील',
    },
  },
  ne: {
    title: 'के तपाईं यो स्वास्थ्य विवरण आफ्नो मोबाइलमा सुरक्षित रूपमा बचत गर्न चाहनुहुन्छ?',
    description:
      'तपाईंको विवरण केवल तपाईंको उपकरणमा एन्ड-टु-एन्ड एन्क्रिप्शन (AES-256) बाट सुरक्षित रहन्छ। तपाईंको सहमति बिना केही पनि बचत हुँदैन।',
    confirmButton: 'पुष्टि गरी एन्क्रिप्ट गरेर बचत गर्नुहोस्',
    declineButton: 'बचत नगर्नुहोस्',
    savingButton: 'एन्क्रिप्ट हुँदैछ...',
    savedStatus: 'केवल तपाईंको उपकरणमा एन्ड-टु-एन्ड एन्क्रिप्शनसहित बचत गरियो।',
    declinedStatus: 'बचत गरिएन। यो जानकारी यस सत्रका लागि मात्र अस्थायी रहनेछ।',
    encryptedBadge: 'एन्ड-टु-एन्ड एन्क्रिप्टेड · उपकरणमा मात्र',
    sessionClearedNotice: 'अघिल्लो सत्र पूर्ण रूपमा सफा गरियो',
    purgeAllButton: 'सबै बचत गरिएका रेकर्ड मेटाउनुहोस्',
    savedRecordsHeading: 'यस उपकरणमा एन्क्रिप्टेड रेकर्डहरू',
    replayNotice: 'तपाईंले सुन्न थिच्दा मात्र उपकरणमा डिक्रिप्ट हुन्छ',
    loadReplayButton: 'डिक्रिप्ट गरी सुन्नुहोस्',
    loadedButton: 'लोड भयो',
    recordTitles: {
      symptom: 'एन्क्रिप्टेड लक्षण विवरणहरू',
    },
  },
  sa: {
    title: 'किं भवतः मोबाइल-यन्त्रे एतान् स्वास्थ्य-विवरणान् सुरक्षितं संग्रहीतुम् इच्छति?',
    description:
      'भवतः विवरणानि केवलं भवतः यन्त्रे एव एण्ड्-टु-एण्ड् कूटलेखनेन (AES-256) सुरक्षितानि भवन्ति। भवतः अनुमत्या विना किमपि न संगृह्यते।',
    confirmButton: 'निश्चितं कृत्वा कूटलेखनेन रक्षतु',
    declineButton: 'मा रक्षतु',
    savingButton: 'कूटलेखनं क्रियते...',
    savedStatus: 'केवलं भवतः यन्त्रे एण्ड्-टु-एण्ड् कूटलेखनेन सुरक्षितं रक्षितम्।',
    declinedStatus: 'न रक्षितम्। एषः विवरणः अस्मिन् सत्रे एव अस्थायी भविष्यति।',
    encryptedBadge: 'एण्ड्-टु-एण्ड् कूटलेखितम् · यन्त्रे एव',
    sessionClearedNotice: 'पूर्व-सत्रं पूर्णतया शोधितम्',
    purgeAllButton: 'सर्वाणि रक्षितानि लेखनानि लोपयतु',
    savedRecordsHeading: 'अस्मिन् यन्त्रे कूटलेखितानि विवरणानि',
    replayNotice: 'केवलं श्रवणसमये एव यन्त्रे विकूटितं भवति',
    loadReplayButton: 'विकूट्य शृणोतु',
    loadedButton: 'आनीतम्',
    recordTitles: {
      symptom: 'कूटलेखित-लक्षण-विवरणानि',
    },
  },
  sat: {
    title: 'ᱱᱚᱣᱟ ᱦᱚᱲᱢᱚ ᱥᱟᱶᱟᱨ ᱠᱟᱛᱷᱟ ᱠᱚ ᱟᱢᱟᱜ ᱢᱚᱵᱟᱭᱤᱞ ᱨᱮ ᱱᱤᱨᱟᱹᱭ ᱛᱮ ᱥᱟᱧᱪᱟᱣᱟᱢ ᱥᱮ?',
    description:
      'ᱟᱢᱟᱜ ᱠᱟᱛᱷᱟ ᱠᱚ ᱮᱠᱮᱱ ᱟᱢᱟᱜ ᱰᱤᱵᱷᱟᱭᱤᱥ ᱨᱮᱜᱮ ᱮᱱᱰ-ᱴᱩ-ᱮᱱᱰ ᱮᱱᱠᱨᱤᱯᱥᱚᱱ (AES-256) ᱛᱮ ᱱᱤᱨᱟᱹᱭ ᱛᱟᱦᱮᱸᱱᱟ᱾ ᱟᱢᱟᱜ ᱦᱮᱸ ᱵᱮᱜᱚᱨ ᱪᱮᱫ ᱦᱚᱸ ᱵᱟᱝ ᱥᱟᱧᱪᱟᱣᱟ᱾',
    confirmButton: 'ᱴᱷᱟᱹᱣᱠᱟᱹ ᱢᱮ ᱟᱨ ᱮᱱᱠᱨᱤᱯᱴ ᱠᱟᱛᱮ ᱥᱟᱧᱪᱟᱣ ᱢᱮ',
    declineButton: 'ᱟᱞᱚᱢ ᱥᱟᱧᱪᱟᱣᱟ',
    savingButton: 'ᱮᱱᱠᱨᱤᱯᱴᱚᱜ ᱠᱟᱱᱟ...',
    savedStatus: 'ᱮᱠᱮᱱ ᱟᱢᱟᱜ ᱢᱚᱵᱟᱭᱤᱞ ᱨᱮ ᱮᱱᱰ-ᱴᱩ-ᱮᱱᱰ ᱮᱱᱠᱨᱤᱯᱥᱚᱱ ᱥᱟᱶ ᱥᱟᱧᱪᱟᱣ ᱮᱱᱟ᱾',
    declinedStatus: 'ᱵᱟᱝ ᱥᱟᱧᱪᱟᱣ ᱞᱮᱱᱟ᱾ ᱱᱚᱣᱟ ᱫᱚ ᱱᱤᱛᱚᱜᱟᱜ ᱥᱮᱥᱚᱱ ᱞᱟᱹᱜᱤᱫ ᱜᱮ ᱛᱟᱦᱮᱸᱱᱟ᱾',
    encryptedBadge: 'ᱮᱱᱰ-ᱴᱩ-ᱮᱱᱰ ᱮᱱᱠᱨᱤᱯᱴᱮᱰ · ᱢᱚᱵᱟᱭᱤᱞ ᱨᱮᱜᱮ',
    sessionClearedNotice: 'ᱞᱟᱦᱟᱱᱟᱜ ᱥᱮᱥᱚᱱ ᱯᱩᱨᱟᱹ ᱥᱟᱯᱷᱟ ᱮᱱᱟ',
    purgeAllButton: 'ᱡᱚᱛᱚ ᱥᱟᱧᱪᱟᱣ ᱠᱟᱛᱷᱟ ᱢᱮᱴᱟᱣ ᱢᱮ',
    savedRecordsHeading: 'ᱱᱚᱣᱟ ᱢᱚᱵᱟᱭᱤᱞ ᱨᱮ ᱮᱱᱠᱨᱤᱯᱴᱮᱰ ᱨᱮᱠᱚᱨᱰ ᱠᱚ',
    replayNotice: 'ᱟᱢ ᱟᱸᱡᱚᱢ ᱞᱟᱹᱜᱤᱫ ᱚᱛᱟ ᱞᱮᱠᱷᱟᱱ ᱜᱮ ᱰᱤᱠᱨᱤᱯᱴᱚᱜᱼᱟ',
    loadReplayButton: 'ᱰᱤᱠᱨᱤᱯᱴ ᱠᱟᱛᱮ ᱟᱸᱡᱚᱢ ᱢᱮ',
    loadedButton: 'ᱞᱚᱰ ᱮᱱᱟ',
    recordTitles: {
      symptom: 'ᱮᱱᱠᱨᱤᱯᱴᱮᱰ ᱟᱡᱟᱨ ᱪᱤᱱᱦᱟᱹ ᱠᱚ',
    },
  },
  sd: {
    title: 'छा तव्हां ही सेहत जी जाण पंहिंजे फ़ोन में महफ़ूज़ रखण चाहियो था?',
    description:
      'तव्हांजो डेटा सिर्फ़ तव्हांजे डिवाइस ते एंड-टू-एंड एन्क्रिप्शन (AES-256) सां महफ़ूज़ रहंदो आहे। तव्हांजी मंज़ूरी बिना कुझ बि सेव न थिंदो।',
    confirmButton: 'पको कयो ऐं एन्क्रिप्ट करे सेव कयो',
    declineButton: 'सेव न कयो',
    savingButton: 'एन्क्रिप्ट थी रह्यो आहे...',
    savedStatus: 'सिर्फ़ तव्हांजे डिवाइस ते एंड-टू-एंड एन्क्रिप्शन सां महफ़ूज़ सेव थियो।',
    declinedStatus: 'सेव न थियो। ही जाण सिर्फ़ हिन सत्र ताइं वक़्ती रहंदी।',
    encryptedBadge: 'एंड-टू-एंड एन्क्रिप्टेड · सिर्फ़ डिवाइस ते',
    sessionClearedNotice: 'पहिरियों सत्र मकम्मल साफ़ कयो वियो',
    purgeAllButton: 'सभ सेव कयल रिकॉर्ड मिटाओ',
    savedRecordsHeading: 'हिन डिवाइस ते एन्क्रिप्टेड रिकॉर्ड',
    replayNotice: 'सिर्फ़ तव्हांजे बुधण वक़्त डिवाइस में डिक्रिप्ट थिंदो',
    loadReplayButton: 'डिक्रिप्ट कयो ऐं बुधो',
    loadedButton: 'लोड थियो',
    recordTitles: {
      symptom: 'एन्क्रिप्टेड अलामत विवरण',
    },
  },
};

export function getSavePromptStrings(code: string): LocalizedSavePromptStrings {
  return SAVE_PROMPT_TRANSLATIONS[code] ?? ENGLISH_SAVE_PROMPT_STRINGS;
}
