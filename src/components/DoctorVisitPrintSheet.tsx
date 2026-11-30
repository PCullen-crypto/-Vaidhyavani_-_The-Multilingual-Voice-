import React, { useEffect } from 'react';
import { FileText, Printer, ShieldAlert, X } from 'lucide-react';
import { getLocalizedStrings } from '../data/languages';
import type { IndianLanguage, SymptomTranslationResponse } from '../types/healthcare';
import { getSymptomWorsenAdvice, getWarningDoctorAdvice } from '../utils/warningGuidance';

interface DoctorVisitPrintSheetProps {
  open: boolean;
  onClose: () => void;
  language: IndianLanguage;
  patientName: string;
  ageGroup: string;
  transcript: string;
  result: SymptomTranslationResponse & { transcript?: string };
  systemLabel?: string;
}

export const DoctorVisitPrintSheet: React.FC<DoctorVisitPrintSheetProps> = ({
  open,
  onClose,
  language,
  patientName,
  ageGroup,
  transcript,
  result,
  systemLabel,
}) => {
  const strings = getLocalizedStrings(language.code);
  const isEnglish = language.code === 'en';
  const doctorAdvice = getWarningDoctorAdvice(language.code);
  const worsenAdvice = getSymptomWorsenAdvice(language.code);
  const spokenNarrative = (transcript || result.transcript || '').trim();
  const generatedStamp = React.useMemo(
    () =>
      new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    [result.id, open]
  );

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const handleTriggerPrint = () => {
    window.print();
  };

  const sheetBody = (
    <article
      id="doctor-visit-print-sheet"
      className="mx-auto max-w-3xl rounded-xl border border-slate-300 bg-white p-6 sm:p-8 text-slate-900 shadow-sm print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none"
    >
      {/* Print Header */}
      <header className="vv-print-avoid-break flex flex-wrap items-start justify-between gap-4 border-b-2 border-teal-700 pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-800">
            VaidyaVani · Patient-to-Doctor Handout
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-950">
            Doctor Visit Summary
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            Language: {isEnglish ? 'English' : `${language.nativeName} (${language.englishName})`} · Generated: {generatedStamp}
          </p>
        </div>

        <div className="text-left sm:text-right">
          <span
            className={`inline-block rounded-md border px-3 py-1 text-xs font-bold ${
              result.redFlagsDetected
                ? 'border-red-600 bg-red-50 text-red-800'
                : 'border-teal-700 bg-teal-50 text-teal-900'
            }`}
          >
            {result.redFlagsDetected
              ? 'EMERGENCY RED-FLAG INTAKE (108 / 112)'
              : 'STANDARD OUTPATIENT SUMMARY'}
          </span>
          {systemLabel && (
            <p className="mt-1 text-xs font-semibold text-slate-700">
              Detected Care Context: {systemLabel}
            </p>
          )}
        </div>
      </header>

      {/* Patient / Context Details */}
      <section className="vv-print-avoid-break mt-5 grid gap-3 rounded-lg border border-slate-300 bg-slate-50 p-4 text-sm sm:grid-cols-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Patient Name
          </p>
          <p className="mt-0.5 font-semibold text-slate-900">
            {patientName.trim() || 'Not provided'}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Age / Patient Context
          </p>
          <p className="mt-0.5 font-semibold text-slate-900">{ageGroup}</p>
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Duration · Severity
          </p>
          <p className="mt-0.5 font-semibold text-slate-900">
            {result.clinicalSummary.duration} · {result.clinicalSummary.severity}
          </p>
        </div>
      </section>

      {/* Emergency Triage Banner if Red Flag */}
      {result.redFlagsDetected && (
        <section className="vv-print-avoid-break mt-4 rounded-lg border-2 border-red-600 bg-red-50 p-4">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
            <div className="space-y-1.5">
              <h2 className="font-display text-sm font-bold text-red-900">
                Urgent Red-Flag Guidance ({language.nativeName}
                {!isEnglish ? ' + English' : ''})
              </h2>
              <p dir={language.rtl ? 'rtl' : 'ltr'} className="text-sm font-medium text-red-950">
                {result.emergencyGuidance}
              </p>
              {!isEnglish && result.englishEmergencyGuidance && (
                <p className="text-xs font-medium text-red-900">
                  {result.englishEmergencyGuidance}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Spoken / Entered Symptom Narrative */}
      <section className="vv-print-avoid-break mt-5 space-y-2">
        <h2 className="font-display text-sm font-bold uppercase tracking-wide text-slate-800">
          Spoken / Entered Symptom Narrative
        </h2>
        <div className="rounded-lg border border-slate-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900">
          <p dir={language.rtl ? 'rtl' : 'ltr'}>
            {spokenNarrative || result.clinicalSummary.chiefComplaint}
          </p>
        </div>
      </section>

      {/* Clinical Triage Summary */}
      <section className="vv-print-avoid-break mt-5 space-y-2">
        <h2 className="font-display text-sm font-bold uppercase tracking-wide text-slate-800">
          Clinical Intake &amp; Triage Details
        </h2>
        <dl className="grid gap-3 rounded-lg border border-slate-300 p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-bold text-slate-500">Chief Complaint</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {result.clinicalSummary.chiefComplaint}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold text-slate-500">Recommended Triage Action</dt>
            <dd className="mt-0.5 text-slate-900">
              {result.clinicalSummary.recommendedTriageAction}
            </dd>
          </div>
          {!isEnglish &&
            result.nativeDetectedSymptoms &&
            result.nativeDetectedSymptoms.length > 0 && (
              <div className="sm:col-span-2">
                <dt className="text-xs font-bold text-slate-500">
                  {strings.speech.symptomSummaryHeading} ({language.nativeName})
                </dt>
                <dd dir={language.rtl ? 'rtl' : 'ltr'} className="mt-0.5 font-semibold text-slate-900">
                  {result.nativeDetectedSymptoms.join(' · ')}
                </dd>
              </div>
            )}
          {result.clinicalSummary.redFlags.length > 0 && (
            <div className="sm:col-span-2">
              <dt className="text-xs font-bold text-red-700">Red Flags Flagged</dt>
              <dd className="mt-0.5 font-semibold text-red-900">
                {result.clinicalSummary.redFlags.join(' · ')}
              </dd>
            </div>
          )}
        </dl>
      </section>

      {/* Bilingual Symptom Summary & Doctor Preparation Notes */}
      <section className="vv-print-avoid-break mt-5 space-y-3">
        <h2 className="font-display text-sm font-bold uppercase tracking-wide text-slate-800">
          Symptom Summary &amp; Doctor Preparation Notes ({language.nativeName}
          {!isEnglish ? ' + English' : ''})
        </h2>
        <div className={`grid gap-3 ${!isEnglish ? 'sm:grid-cols-2' : ''}`}>
          <div className="rounded-lg border border-slate-300 p-4">
            <p className="text-xs font-bold text-teal-800">
              {isEnglish ? 'English Summary' : `${language.nativeName} (${language.englishName})`}
            </p>
            <p
              dir={language.rtl ? 'rtl' : 'ltr'}
              className="mt-1.5 text-sm leading-relaxed text-slate-900"
            >
              {result.vernacularGuidance}
            </p>
          </div>
          {!isEnglish && (
            <div className="rounded-lg border border-slate-300 p-4">
              <p className="text-xs font-bold text-slate-700">English Summary</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-900">
                {result.englishGuidance}
              </p>
            </div>
          )}
        </div>
        {!result.redFlagsDetected && (
          <div className="rounded-lg border border-teal-600/40 bg-teal-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-slate-900">
            {!isEnglish && (
              <p dir={language.rtl ? 'rtl' : 'ltr'} className="font-semibold text-teal-950">
                {worsenAdvice.native}
              </p>
            )}
            <p className={!isEnglish ? 'mt-1 font-medium text-slate-800' : 'font-semibold text-teal-950'}>
              {worsenAdvice.english}
            </p>
          </div>
        )}
      </section>

      {/* Pathyam (Non-Emergency) */}
      {!result.redFlagsDetected &&
        result.pathyamDietaryPrecautions &&
        result.pathyamDietaryPrecautions.length > 0 && (
          <section className="vv-print-avoid-break mt-5 rounded-lg border border-slate-300 p-4">
            <h2 className="font-display text-sm font-bold text-teal-900">
              Pathyam · Dietary Precautions ({language.nativeName}
              {!isEnglish ? ' + English' : ''})
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-900">
              {result.pathyamDietaryPrecautions.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
            {!isEnglish &&
              result.englishPathyamPrecautions &&
              result.englishPathyamPrecautions.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 border-t border-slate-200 pt-2 pl-5 text-xs text-slate-700">
                  {result.englishPathyamPrecautions.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
          </section>
        )}

      {/* Watch For Warning Signs + Mandatory Doctor Consultation Guidance */}
      <section className="vv-print-avoid-break mt-5 rounded-lg border border-amber-400 bg-amber-50/70 p-4">
        <h2 className="font-display text-sm font-bold text-amber-950">
          Watch For Warning Signs ({language.nativeName}
          {!isEnglish ? ' + English' : ''})
        </h2>

        {result.warningSigns && result.warningSigns.length > 0 && (
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-900">
            {result.warningSigns.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        )}

        {!isEnglish &&
          result.englishWarningSigns &&
          result.englishWarningSigns.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 border-t border-amber-200 pt-2 pl-5 text-xs text-slate-800">
              {result.englishWarningSigns.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          )}

        <div className="mt-3 rounded-md border-2 border-amber-600 bg-white p-3.5 text-xs leading-relaxed text-slate-900">
          {!isEnglish && (
            <>
              <p dir={language.rtl ? 'rtl' : 'ltr'} className="font-display text-sm font-bold text-amber-950">
                {doctorAdvice.titleNative}
              </p>
              <p dir={language.rtl ? 'rtl' : 'ltr'} className="mt-1 font-medium text-slate-900">
                {doctorAdvice.native}
              </p>
            </>
          )}
          <div className={!isEnglish ? 'mt-2 border-t border-amber-200 pt-2' : undefined}>
            <p className="font-display text-xs font-bold text-slate-950">
              {doctorAdvice.titleEnglish}
            </p>
            <p className="mt-0.5 font-medium text-slate-800">{doctorAdvice.english}</p>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <footer className="vv-print-avoid-break mt-6 border-t border-slate-300 pt-3 text-[11px] leading-relaxed text-slate-600">
        <p className="font-semibold text-slate-800">
          Disclaimer: Informational Summary — Not a Medical Diagnosis
        </p>
        <p className="mt-0.5">
          This printout is an informational patient communication aid summarizing self-reported
          symptoms for consultation convenience. It is not a clinical diagnosis, medical prescription,
          or substitute for examination by a qualified healthcare professional. In any medical
          emergency, call 108 or 112 immediately or visit the nearest hospital.
        </p>
      </footer>
    </article>
  );

  if (!open) {
    return <div className="vv-print-sheet hidden print:block">{sheetBody}</div>;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Doctor Visit Summary Print Preview"
      className="fixed inset-0 z-[70] overflow-y-auto bg-slate-950/85 p-3 sm:p-6 print:static print:overflow-visible print:bg-white print:p-0"
    >
      {/* Non-printable action toolbar */}
      <div className="vv-no-print mx-auto mb-4 flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-300/35 bg-[#041D2E] px-4 py-3 text-white shadow-lg">
        <div className="flex items-center gap-2.5">
          <FileText className="h-5 w-5 text-teal-200 shrink-0" />
          <div>
            <p className="font-display text-sm font-bold text-white">
              Doctor Visit Summary · Print Preview
            </p>
            <p className="text-xs text-teal-100/80">
              Clean white-paper handout ready for printing or Save as PDF
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTriggerPrint}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500 whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4 shrink-0" />
            <span>Print / Save as PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20 whitespace-nowrap shrink-0"
          >
            <X className="h-4 w-4 shrink-0" />
            <span>Close</span>
          </button>
        </div>
      </div>

      <div className="vv-print-sheet">{sheetBody}</div>
    </div>
  );
};
