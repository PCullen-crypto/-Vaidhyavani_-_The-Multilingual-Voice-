export interface IndianLanguage {
  code: string;
  englishName: string;
  nativeName: string;
  speechLang: string;
  region: string;
  rtl?: boolean;
}

export interface RegionalDietGuide {
  conditionFocus: string;
  nativeMilletAndStapleOptions: string[];
  englishMilletAndStapleOptions: string[];
  nativeHydrationTip: string;
  englishHydrationTip: string;
  nativeSmartSwaps: string[];
  englishSmartSwaps: string[];
}

export type MedicineSystemType =
  | 'Allopathy'
  | 'Ayurveda'
  | 'Homeopathy'
  | 'Unani'
  | 'Siddha'
  | 'Mixed / Integrative'
  | 'Emergency Care'
  | 'General Care';

export interface ClinicalSummary {
  chiefComplaint: string;
  duration: string;
  severity: 'Mild' | 'Moderate' | 'Severe' | 'Critical';
  redFlags: string[];
  possibleDifferentials: string[];
  recommendedTriageAction: string;
}

export interface SymptomTranslationResponse {
  id: string;
  detectedMedicineSystem?: MedicineSystemType | string;
  vernacularGuidance: string;
  englishGuidance: string;
  emotionalReassuranceOpening?: string;
  englishEmotionalReassuranceOpening?: string;
  emotionalReassuranceClosing?: string;
  englishEmotionalReassuranceClosing?: string;
  pathyamDietaryPrecautions?: string[];
  englishPathyamPrecautions?: string[];
  regionalDietGuide?: RegionalDietGuide;
  warningSigns?: string[];
  englishWarningSigns?: string[];
  detectedSymptoms: string[];
  nativeDetectedSymptoms?: string[];
  redFlagsDetected: boolean;
  emergencyGuidance: string;
  englishEmergencyGuidance?: string;
  clinicalSummary: ClinicalSummary;
}

export interface ConsultationRecord {
  id: string;
  createdAt: string;
  patientName: string;
  ageGroup: string;
  languageCode: string;
  languageName: string;
  nativeLanguageName: string;
  dialectTranscript: string;
  vernacularGuidance: string;
  redFlagsDetected: boolean;
  clinicalSummary: ClinicalSummary;
  status: 'Pending Review' | 'Reviewed' | 'Escalated';
  doctorRemark?: string;
  source: 'Voice Web App';
}

export type SavedRecordType = 'symptom';

export interface SavedHealthRecord<T = unknown> {
  id: string;
  type: SavedRecordType;
  title: string;
  subtitle: string;
  languageCode: string;
  createdAt: string;
  detectedConditions: string[];
  payload: T;
}
