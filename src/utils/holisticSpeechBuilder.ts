import { getLocalizedStrings } from '../data/languages.ts';
import type {
  IndianLanguage,
  RegionalDietGuide,
  SavedHealthRecord,
  SymptomTranslationResponse,
} from '../types/healthcare.ts';
import {
  HERB_DRUG_INTERACTION_WARNING,
  analyzeActiveAndSavedMedicineSystems,
  buildSymptomCorpus,
} from './medicineSystemDetector.ts';

const EMERGENCY_OR_WORD: Record<string, string> = {
  en: 'or',
  te: 'లేదా',
  hi: 'या',
  ta: 'அல்லது',
  kn: 'ಅথವಾ',
  ml: 'അല്ലെങ്കിൽ',
  bn: 'অথবা',
  mr: 'किंवा',
  gu: 'અથવા',
  pa: 'ਜਾਂ',
  or: 'କିମ୍ବା',
  as: 'নাইবা',
  ur: 'یا',
  mai: 'वा',
  kok: 'वा',
  mni: 'নত্রগা',
  brx: 'एबा',
  doi: 'जां',
  ks: 'یا',
  ne: 'वा',
  sa: 'वा',
  sat: 'ᱟᱨᱵᱟᱝ',
  sd: 'یا',
};

/**
 * Replaces slash-separated emergency numbers (108/112, 108 / 112, १०८ / ११२, ১০৮ / ১১২)
 * with natural spoken words ("108 or 112", "108 లేదా 112", etc.) so TTS never reads "108 by 112".
 */
export function normalizeEmergencyHelplinesForSpeech(
  text: string | undefined | null,
  languageCode: string
): string {
  const raw = text ?? '';
  if (!raw) return '';
  const orWord = EMERGENCY_OR_WORD[languageCode.trim().toLowerCase()] || 'or';
  return raw
    .replace(
      /(^|[^\p{N}])(108|१०८|১০৮)\s*(?:\/|by)\s*(112|११२|১১২)(?![\p{N}])/giu,
      `$1$2 ${orWord} $3`
    )
    .replace(
      /(^|[^\p{N}])(112|११२|১১২)\s*(?:\/|by)\s*(108|१०८|১০৮)(?![\p{N}])/giu,
      `$1$2 ${orWord} $3`
    );
}

function cleanJoin(parts: Array<string | undefined | null>, separator = ' '): string {
  return parts
    .map((p) => (p ?? '').trim())
    .filter(Boolean)
    .join(separator);
}

/**
 * Returns true when text contains ASCII letters and zero non-ASCII regional script characters.
 * Used to prevent leaking untranslated English strings into non-English voice playback.
 */
function isPurelyAsciiLatin(text: string | undefined | null): boolean {
  const s = (text ?? '').trim();
  if (!s) return false;
  return /[A-Za-z]/.test(s) && !/[^\u0000-\u007F]/.test(s);
}

export function localizeMultiSystemNotice(langCode: string): string {
  return getLocalizedStrings(langCode).speech.multiSystemNotice;
}

function formatRegionalDietSpeech(
  guide: RegionalDietGuide | undefined,
  langCode: string,
  isEnglishTarget: boolean
): string {
  if (!guide) return '';
  const targetLang = isEnglishTarget ? 'en' : langCode;
  const { speech } = getLocalizedStrings(targetLang);

  if (targetLang === 'en') {
    const staples = guide.englishMilletAndStapleOptions?.filter(Boolean).join('. ');
    const swaps = guide.englishSmartSwaps?.filter(Boolean).join('. ');
    return cleanJoin(
      [
        guide.conditionFocus
          ? `${speech.regionalDietHeading} for ${guide.conditionFocus}.`
          : `${speech.regionalDietHeading}.`,
        staples ? `Recommended local staples and millets: ${staples}.` : '',
        swaps ? `Simple daily salt, sugar, and oil swaps: ${swaps}.` : '',
        guide.englishHydrationTip ? `Hydration advice: ${guide.englishHydrationTip}.` : '',
      ],
      ' '
    );
  }

  const staples = guide.nativeMilletAndStapleOptions?.filter(Boolean).join('. ');
  const swaps = guide.nativeSmartSwaps?.filter(Boolean).join('. ');
  return cleanJoin(
    [
      `${speech.regionalDietHeading}.`,
      staples ? `${staples}.` : '',
      swaps ? `${swaps}.` : '',
      guide.nativeHydrationTip,
    ],
    ' '
  );
}

/**
 * Builds the continuous spoken holistic care guide for Symptom Triage
 * strictly in the target language.
 */
export function buildSymptomHolisticSpeech(
  result: SymptomTranslationResponse,
  language: IndianLanguage,
  isEnglishTarget: boolean,
  savedRecords: SavedHealthRecord[] = []
): string {
  const useEnglish = isEnglishTarget || language.code === 'en';
  const targetLang = useEnglish ? 'en' : language.code;
  const strings = getLocalizedStrings(targetLang);
  const sections: string[] = [];

  const systemReport = analyzeActiveAndSavedMedicineSystems(
    buildSymptomCorpus(result),
    result.detectedMedicineSystem,
    savedRecords,
    { isEmergencyRedFlag: result.redFlagsDetected }
  );

  // 1. Warm Emotional Opening & Clinical Overview
  const opening = useEnglish
    ? cleanJoin([
        result.englishEmotionalReassuranceOpening,
        result.englishGuidance,
        systemReport.detectedSystemsInCurrent.length > 0 ? systemReport.careNoteEnglish : '',
      ])
    : cleanJoin([
        result.emotionalReassuranceOpening,
        result.vernacularGuidance,
      ]);
  if (opening) sections.push(opening);

  // 2. Clinical Summary / Detected Symptoms (skipped for red-flag emergency to focus strictly on immediate escalation)
  if (!result.redFlagsDetected && result.clinicalSummary) {
    if (useEnglish) {
      sections.push(
        cleanJoin([
          `Symptom Summary: ${result.clinicalSummary.chiefComplaint}.`,
          `Severity: ${result.clinicalSummary.severity}.`,
          result.clinicalSummary.recommendedTriageAction,
        ])
      );
    } else {
      const nativeSymptoms = (result.nativeDetectedSymptoms || []).filter(
        (s) => s.trim() && !isPurelyAsciiLatin(s)
      );
      if (nativeSymptoms.length > 0) {
        sections.push(`${strings.speech.symptomSummaryHeading}: ${nativeSymptoms.join(', ')}.`);
      }
    }
  }

  // 3. Pathyam & Regional Indian Diet Guide (strictly skipped for emergency cases)
  if (!result.redFlagsDetected) {
    const pathyamList = useEnglish
      ? result.englishPathyamPrecautions?.length
        ? result.englishPathyamPrecautions
        : result.pathyamDietaryPrecautions
      : result.pathyamDietaryPrecautions;
    if (pathyamList && pathyamList.length > 0) {
      sections.push(`${strings.speech.pathyamHeading}. ${pathyamList.join('. ')}.`);
    }

    const regionalDietSpeech = formatRegionalDietSpeech(
      result.regionalDietGuide,
      targetLang,
      useEnglish
    );
    if (regionalDietSpeech) sections.push(regionalDietSpeech);
  }

  // 4. Watch For Warning Signs
  const warningList = useEnglish
    ? result.englishWarningSigns?.length
      ? result.englishWarningSigns
      : result.warningSigns
    : result.warningSigns;
  const emergencyGuidance = result.redFlagsDetected
    ? useEnglish
      ? result.englishEmergencyGuidance || result.emergencyGuidance
      : result.emergencyGuidance
    : '';
  if ((warningList && warningList.length > 0) || emergencyGuidance) {
    sections.push(
      cleanJoin([
        `${strings.speech.warningSignsHeading}.`,
        emergencyGuidance,
        warningList?.length ? `${warningList.join('. ')}.` : '',
      ])
    );
  }

  // 5. Encouragement & Care Closing
  const closing = cleanJoin([
    useEnglish
      ? result.englishEmotionalReassuranceClosing
      : result.emotionalReassuranceClosing,
    systemReport.hasAllopathyAndAyushMix
      ? useEnglish
        ? HERB_DRUG_INTERACTION_WARNING
        : localizeMultiSystemNotice(targetLang)
      : systemReport.hasMultipleSystems
        ? useEnglish
          ? systemReport.multiSystemReminderEnglish
          : localizeMultiSystemNotice(targetLang)
        : '',
  ]);
  if (closing) sections.push(closing);

  return normalizeEmergencyHelplinesForSpeech(
    sections.filter(Boolean).join('\n\n'),
    targetLang
  );
}
