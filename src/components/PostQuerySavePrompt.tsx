import React from 'react';
import { CheckCircle2, Loader2, Lock, ShieldCheck, ShieldOff, X } from 'lucide-react';
import { ENGLISH_BASE_STRINGS, getLocalizedStrings } from '../data/languages';
import type { IndianLanguage } from '../types/healthcare';

export type PostQuerySaveStatus = 'idle' | 'pending' | 'saving' | 'saved' | 'declined' | 'error';

interface PostQuerySavePromptProps {
  language: IndianLanguage;
  status: PostQuerySaveStatus;
  errorMessage?: string | null;
  onConfirmSave: () => void | Promise<void>;
  onDeclineSave: () => void;
}

export const PostQuerySavePrompt: React.FC<PostQuerySavePromptProps> = ({
  language,
  status,
  errorMessage,
  onConfirmSave,
  onDeclineSave,
}) => {
  if (status === 'idle') return null;

  const strings = getLocalizedStrings(language.code);
  const sp = strings.savePrompt;
  const enSp = ENGLISH_BASE_STRINGS.savePrompt;
  const isEnglish = language.code === 'en';

  if (status === 'saved') {
    return (
      <div
        role="status"
        dir={language.rtl ? 'rtl' : 'ltr'}
        className="rounded-2xl border border-emerald-300/55 bg-emerald-950/60 p-4 text-white shadow-sm"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-300/45 bg-emerald-500/25 text-emerald-200 shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-bold text-emerald-100">
              {sp.savedStatus}
            </p>
            {!isEnglish && (
              <p className="mt-0.5 text-xs text-emerald-100/80">{enSp.savedStatus}</p>
            )}
            <p className="mt-1 text-xs text-teal-100/80">
              <Lock className="mr-1 inline h-3 w-3 align-text-bottom text-emerald-300" />
              {sp.encryptedBadge}
            </p>
          </div>
          <CheckCircle2 className="h-5 w-5 text-emerald-300 shrink-0" />
        </div>
      </div>
    );
  }

  if (status === 'declined') {
    return (
      <div
        role="status"
        dir={language.rtl ? 'rtl' : 'ltr'}
        className="rounded-2xl border border-white/25 bg-black/35 p-4 text-white shadow-sm"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/25 bg-white/10 text-teal-100 shrink-0">
            <ShieldOff className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white">{sp.declinedStatus}</p>
            {!isEnglish && (
              <p className="mt-0.5 text-xs text-teal-100/75">{enSp.declinedStatus}</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const isSaving = status === 'saving';

  return (
    <section
      role="region"
      aria-label={sp.title}
      dir={language.rtl ? 'rtl' : 'ltr'}
      className="rounded-2xl border-2 border-amber-300/70 bg-gradient-to-br from-amber-950/75 via-black/50 to-teal-950/70 p-4 sm:p-5 text-white shadow-md"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-300/50 bg-amber-500/20 text-amber-200 shrink-0">
          <Lock className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-amber-200">
            {sp.encryptedBadge}
          </p>
          <h3 className="mt-0.5 font-display text-base font-bold text-white sm:text-lg text-balance">
            {sp.title}
          </h3>
          {!isEnglish && (
            <p className="mt-0.5 text-xs font-medium text-amber-100/85">
              {enSp.title}
            </p>
          )}
          <p className="mt-2 text-xs leading-relaxed text-teal-50/90 sm:text-sm">
            {sp.description}
          </p>
          {!isEnglish && (
            <p className="mt-1 text-[11px] leading-relaxed text-teal-100/75">
              {enSp.description}
            </p>
          )}
        </div>
      </div>

      {status === 'error' && errorMessage && (
        <p className="mt-3 rounded-xl border border-red-300/50 bg-red-950/60 px-3 py-2 text-xs font-medium text-red-100">
          {errorMessage}
        </p>
      )}

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          disabled={isSaving}
          onClick={() => void onConfirmSave()}
          className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-300/60 bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-500 active:scale-[0.99] disabled:opacity-60"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4.5 w-4.5 animate-spin shrink-0" />
              <span>{sp.savingButton}</span>
            </>
          ) : (
            <>
              <ShieldCheck className="h-4.5 w-4.5 shrink-0" />
              <span>
                {sp.confirmButton}
                {!isEnglish ? ` (${enSp.confirmButton})` : ''}
              </span>
            </>
          )}
        </button>

        <button
          type="button"
          disabled={isSaving}
          onClick={onDeclineSave}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/30 bg-black/35 px-4 py-2.5 text-sm font-semibold text-teal-50 transition hover:bg-white/15 active:scale-[0.99] disabled:opacity-60 sm:min-w-[180px]"
        >
          <X className="h-4.5 w-4.5 shrink-0" />
          <span>
            {sp.declineButton}
            {!isEnglish ? ` (${enSp.declineButton})` : ''}
          </span>
        </button>
      </div>
    </section>
  );
};
