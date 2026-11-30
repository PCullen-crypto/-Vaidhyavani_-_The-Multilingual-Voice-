import type {
  MedicineSystemType,
  SavedHealthRecord,
  SymptomTranslationResponse,
} from '../types/healthcare';

export type DistinctMedicineSystem = 'Allopathy' | 'Ayurveda' | 'Homeopathy' | 'Unani' | 'Siddha';

export const HERB_DRUG_INTERACTION_WARNING =
  'Combined Allopathic and AYUSH medicines detected. Consult your treating physicians before taking them together to avoid herb-drug interactions.';

const AYUSH_SYSTEMS = new Set<DistinctMedicineSystem>([
  'Ayurveda',
  'Homeopathy',
  'Unani',
  'Siddha',
]);

export interface MedicineSystemReport {
  primarySystem: MedicineSystemType;
  detectedSystemsInCurrent: DistinctMedicineSystem[];
  systemsAcrossActiveAndSaved: DistinctMedicineSystem[];
  hasMultipleSystems: boolean;
  hasAllopathyAndAyushMix: boolean;
  careNoteEnglish: string;
  multiSystemReminderEnglish: string;
}

const HOMEOPATHY_PATTERN =
  /\b(\d+\s*[ckmx]|30\s*c|200\s*c|1\s*m|10\s*m|6\s*x|12\s*x|q\b|mother\s*tincture|globules?|pilules?|pellets?|homeopath\w*|arnica|nux\s*vomica|pulsatilla|belladonna|rhus\s*tox|sepia|calcarea|lycopodium|bryonia|ignatia|thuja|arsenicum|biochemic)\b/i;

const AYURVEDA_PATTERN =
  /\b(churna|vati|guggul\w*|arishta\w*|asava\w*|kashaya\w*|kwath\w*|lehya\w*|ghrita\w*|taila\w*|bhasma|rasayana|anupana|ashwagandha|shatavari|triphala|giloy|guduchi|brahmi|dashamoola|punarnava|chyawanprash|ayurved\w*)\b/i;

const SIDDHA_PATTERN =
  /\b(siddha|chooranam|kudineer|parpam|chendooram|thailam|legiyam|mathirai|nilavembu|kabasura|adathodai|thirikadugu)\b/i;

const UNANI_PATTERN =
  /\b(majun|majoon|safoof|sharbat|habb|khamira|arq|qurs|laooq|itrifal|jawarish|roghan|kushta|unani|joshanda)\b/i;

const ALLOPATHY_PATTERN =
  /\b(\d+\s*(?:mg|mcg|ml|iu)|tab\.?|tablet|cap\.?|capsule|syrup|inhaler|ointment|od|bd|tid|tds|qid|hs|sos|paracetamol|metformin|amlodipine|amoxicillin|azithromycin|pantoprazole|omeprazole|atorvastatin|rosuvastatin|losartan|telmisartan|ibuprofen|cetirizine|insulin|allopath\w*)\b/i;

function normalizeExplicitSystem(hint?: string | null): DistinctMedicineSystem | null {
  if (!hint) return null;
  const h = hint.toLowerCase();
  if (h.includes('homeo')) return 'Homeopathy';
  if (h.includes('ayur')) return 'Ayurveda';
  if (h.includes('siddha')) return 'Siddha';
  if (h.includes('unani')) return 'Unani';
  if (h.includes('allopath') || h.includes('modern')) return 'Allopathy';
  return null;
}

function detectDistinctSystemsFromText(
  corpus: string,
  hint?: string | null
): DistinctMedicineSystem[] {
  const found = new Set<DistinctMedicineSystem>();
  const normalizedHint = normalizeExplicitSystem(hint);
  if (normalizedHint) found.add(normalizedHint);

  if (HOMEOPATHY_PATTERN.test(corpus)) found.add('Homeopathy');
  if (AYURVEDA_PATTERN.test(corpus)) found.add('Ayurveda');
  if (SIDDHA_PATTERN.test(corpus)) found.add('Siddha');
  if (UNANI_PATTERN.test(corpus)) found.add('Unani');
  if (ALLOPATHY_PATTERN.test(corpus)) found.add('Allopathy');

  if (
    !found.has('Homeopathy') &&
    /\b(30|200|1m)\b.*\b(drops?|pills?|pellets?)\b|\b(drops?|pills?|pellets?)\b.*\b(30|200|1m)\b/i.test(
      corpus
    )
  ) {
    found.add('Homeopathy');
  }

  return Array.from(found);
}

export function buildSymptomCorpus(sym: SymptomTranslationResponse, extraTranscript = ''): string {
  return [
    extraTranscript,
    sym.detectedMedicineSystem || '',
    sym.englishGuidance || '',
    sym.clinicalSummary?.chiefComplaint || '',
    ...(sym.detectedSymptoms || []),
  ].join(' ');
}

function getSystemCareNote(primary: MedicineSystemType): string {
  switch (primary) {
    case 'Homeopathy':
      return 'Homeopathic formulation cues noted: consult your homeopathic physician regarding dose spacing and dietary habits.';
    case 'Ayurveda':
      return 'Ayurvedic formulation cues noted: follow the practitioner-advised anupana and dose schedule, and review any concurrent medicines with your doctors.';
    case 'Siddha':
      return 'Siddha formulation cues noted: follow the practitioner-advised timing and consult your treating physicians before combining with other medicines.';
    case 'Unani':
      return 'Unani formulation cues noted: follow your hakim or physician’s exact timing guidance and review any concurrent medicines.';
    case 'Allopathy':
      return 'Allopathic medication schedule noted: take each prescribed dose as directed by your doctor and verify any supplements or herbal remedies.';
    case 'Mixed / Integrative':
      return 'Multiple medicine traditions noted in this list. Keep guidance strictly non-diagnostic and confirm combined use with your treating physicians.';
    case 'Emergency Care':
      return 'Emergency red-flag symptoms detected: seek immediate in-person hospital or 108 or 112 ambulance care without delay.';
    default:
      return 'Follow your prescribing physician’s directions and verify any concurrent medicines or supplements.';
  }
}

export function analyzeActiveAndSavedMedicineSystems(
  currentCorpus: string,
  currentHint: string | undefined,
  savedRecords: SavedHealthRecord[],
  options?: { isEmergencyRedFlag?: boolean }
): MedicineSystemReport {
  const inCurrent = detectDistinctSystemsFromText(currentCorpus, currentHint);
  const acrossSet = new Set<DistinctMedicineSystem>(inCurrent);

  for (const rec of savedRecords) {
    if (rec.type !== 'symptom') continue;
    const sym = rec.payload as SymptomTranslationResponse | undefined;
    if (sym && typeof sym.englishGuidance === 'string') {
      const systems = detectDistinctSystemsFromText(
        buildSymptomCorpus(sym, rec.title),
        sym.detectedMedicineSystem
      );
      systems.forEach((s) => acrossSet.add(s));
    } else {
      detectDistinctSystemsFromText(`${rec.title} ${rec.subtitle}`).forEach((s) =>
        acrossSet.add(s)
      );
    }
  }

  const isEmergencyContext = Boolean(
    options?.isEmergencyRedFlag ||
      (currentHint && currentHint.toLowerCase().includes('emergency'))
  );

  let primarySystem: MedicineSystemType = isEmergencyContext ? 'Emergency Care' : 'General Care';
  if (inCurrent.length > 1) {
    primarySystem = 'Mixed / Integrative';
  } else if (inCurrent.length === 1) {
    primarySystem = inCurrent[0];
  } else if (currentHint && currentHint.toLowerCase().includes('mixed')) {
    primarySystem = 'Mixed / Integrative';
  }

  const systemsAcrossActiveAndSaved = Array.from(acrossSet);
  const hasMultipleSystems = systemsAcrossActiveAndSaved.length > 1;
  const hasAllopathy = systemsAcrossActiveAndSaved.includes('Allopathy');
  const hasAyush = systemsAcrossActiveAndSaved.some((s) => AYUSH_SYSTEMS.has(s));
  const hasAllopathyAndAyushMix =
    (hasAllopathy && hasAyush) ||
    (Boolean(currentHint && currentHint.toLowerCase().includes('mixed')) &&
      (hasAllopathy || hasAyush));

  const multiSystemReminderEnglish = hasAllopathyAndAyushMix
    ? HERB_DRUG_INTERACTION_WARNING
    : hasMultipleSystems
      ? `Multiple medicine systems noted across your active or saved records (${systemsAcrossActiveAndSaved.join(' + ')}). Consult your treating physicians before taking them together to avoid herb-drug or formulation interactions.`
      : '';

  return {
    primarySystem,
    detectedSystemsInCurrent: inCurrent,
    systemsAcrossActiveAndSaved,
    hasMultipleSystems,
    hasAllopathyAndAyushMix,
    careNoteEnglish: getSystemCareNote(primarySystem),
    multiSystemReminderEnglish,
  };
}
