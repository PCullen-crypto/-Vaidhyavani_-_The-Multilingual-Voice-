import type {
  SavedHealthRecord,
  SavedRecordType,
  SymptomTranslationResponse,
} from '../types/healthcare';
import {
  deleteEncryptedRecord,
  getEncryptedRecordCount,
  getEncryptedTts,
  isDeviceEncryptionSupported,
  listDecryptedRecords,
  purgeAllEncryptedVaultData,
  putEncryptedRecord,
  putEncryptedTts,
} from './deviceCryptoVault';

export { isDeviceEncryptionSupported };

function extractDetectedConditionsFromText(text: string): string[] {
  const lower = text.toLowerCase();
  const detected: string[] = [];

  if (
    /metformin|glimepiride|insulin|sitagliptin|hba1c|glucose|fasting blood sugar|diabetes|sugar|ppbs|fbs/.test(
      lower
    )
  ) {
    detected.push('Diabetes');
  }
  if (
    /amlodipine|telmisartan|losartan|atenolol|metoprolol|hypertension|blood pressure|\bbp\b/.test(
      lower
    )
  ) {
    detected.push('Hypertension / BP');
  }
  if (
    /thyroid|levothyroxine|thyronorm|eltroxin|tsh|hypothyroid|hyperthyroid/.test(lower)
  ) {
    detected.push('Thyroid Balance Care');
  }
  if (
    /budesonide|salbutamol|montelukast|inhaler|asthma|wheez|bronch|breathless/.test(lower)
  ) {
    detected.push('Asthma / Breathing');
  }
  if (
    /diclofenac|aceclofenac|ibuprofen|paracetamol|ortho|arthritis|joint|knee|back pain|sciatica|cervical|uric acid|vitamin d/.test(
      lower
    )
  ) {
    detected.push('Joint / Back Pain');
  }
  if (
    /pantoprazole|omeprazole|rabeprazole|domperidone|antacid|acidity|gastritis|reflux|gerd|bloating/.test(
      lower
    )
  ) {
    detected.push('Digestive & Acidity Care');
  }
  if (
    /sleep|insomnia|stress|anxiety|palpitation|headache|migraine|sumatriptan|naproxen|alprazolam|escitalopram/.test(
      lower
    )
  ) {
    detected.push('Stress / Insomnia');
  }
  if (/cholesterol|triglyceride|ldl|hdl|lipid|atorvastatin|rosuvastatin|ecosprin|aspirin/.test(lower)) {
    detected.push('Heart & Cholesterol Care');
  }
  return Array.from(new Set(detected));
}

export function inferConditionsFromSymptom(sym: SymptomTranslationResponse): string[] {
  const corpus = [
    sym.englishGuidance,
    sym.vernacularGuidance,
    sym.clinicalSummary?.chiefComplaint || '',
    ...(sym.clinicalSummary?.possibleDifferentials || []),
    ...(sym.detectedSymptoms || []),
  ].join(' ');
  const keywordMatches = extractDetectedConditionsFromText(corpus);
  if (keywordMatches.length > 0) return keywordMatches;
  if (sym.clinicalSummary?.chiefComplaint?.trim()) {
    return [sym.clinicalSummary.chiefComplaint.trim()];
  }
  if (sym.detectedSymptoms && sym.detectedSymptoms.length > 0) {
    return [sym.detectedSymptoms[0]];
  }
  return [];
}

export async function saveHealthRecord<T>(record: SavedHealthRecord<T>): Promise<void> {
  await putEncryptedRecord(record.id, record.type, record.createdAt, record);
}

export async function getSavedHealthRecords<T = unknown>(
  type?: SavedRecordType
): Promise<SavedHealthRecord<T>[]> {
  try {
    const items = await listDecryptedRecords<SavedHealthRecord<T>>(type);
    return items.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch {
    return [];
  }
}

export async function deleteSavedHealthRecord(id: string): Promise<void> {
  try {
    await deleteEncryptedRecord(id);
  } catch {
    // Ignore storage deletion failure
  }
}

export async function purgeAllHealthRecords(): Promise<void> {
  await purgeAllEncryptedVaultData();
}

export async function getSavedRecordsCountAsync(): Promise<number> {
  try {
    return await getEncryptedRecordCount();
  } catch {
    return 0;
  }
}

export async function saveOfflineTtsAudio(
  cacheKey: string,
  dataUrl: string
): Promise<void> {
  try {
    await putEncryptedTts(cacheKey, dataUrl, 45);
  } catch {
    // Ignore offline TTS cache write error
  }
}

export async function getOfflineTtsAudio(cacheKey: string): Promise<string | null> {
  try {
    return await getEncryptedTts(cacheKey);
  } catch {
    return null;
  }
}
