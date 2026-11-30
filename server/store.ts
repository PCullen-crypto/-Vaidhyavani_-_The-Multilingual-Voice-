import fs from 'node:fs';
import path from 'node:path';
import type { ConsultationRecord } from '../src/types/healthcare.ts';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DATA_FILE = path.join(DATA_DIR, 'consultations.json');

const INITIAL_CONSULTATIONS: ConsultationRecord[] = [];

function ensureDataFile(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(INITIAL_CONSULTATIONS, null, 2), 'utf-8');
    }
  } catch {
    // Allow app to continue running if filesystem storage is read-only
  }
}

export function readConsultations(): ConsultationRecord[] {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as ConsultationRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addConsultation(record: ConsultationRecord): ConsultationRecord {
  const existing = readConsultations();
  const updated = [record, ...existing].slice(0, 100);
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(updated, null, 2), 'utf-8');
  } catch {
    // Non-fatal in read-only or ephemeral environments
  }
  return record;
}
