import React from 'react';
import { Loader2, Pause, Play, Square, Volume2 } from 'lucide-react';
import type { IndianLanguage } from '../types/healthcare';

interface VoicePlayerCardProps {
  title: string;
  englishTitle?: string;
  nativeText: string;
  englishText?: string;
  nativeContent?: React.ReactNode;
  englishContent?: React.ReactNode;
  language: IndianLanguage;
  isPlayingNative: boolean;
  isPausedNative?: boolean;
  isLoadingNative: boolean;
  onTogglePlayNative: () => void;
  isPlayingEnglish: boolean;
  isPausedEnglish?: boolean;
  isLoadingEnglish: boolean;
  onTogglePlayEnglish: () => void;
  onPauseAudio?: () => void;
  onResumeAudio?: () => void;
  onStopAudio?: () => void;
  listenNativeLabel?: string;
  stopLabel: string;
  footerNote?: React.ReactNode;
}

export const VoicePlayerCard: React.FC<VoicePlayerCardProps> = ({
  title,
  englishTitle,
  nativeText,
  englishText,
  nativeContent,
  englishContent,
  language,
  isPlayingNative,
  isPausedNative = false,
  isLoadingNative,
  onTogglePlayNative,
  isPlayingEnglish,
  isPausedEnglish = false,
  isLoadingEnglish,
  onTogglePlayEnglish,
  onPauseAudio,
  onResumeAudio,
  onStopAudio,
  listenNativeLabel,
  stopLabel,
  footerNote,
}) => {
  const isEnglishSelected = language.code === 'en';
  const nativeButtonLabel = listenNativeLabel
    ? `${listenNativeLabel} · Listen in ${language.nativeName}`
    : `Listen in ${language.nativeName}`;

  const nativeActive = isPlayingNative || isPausedNative;
  const englishActive = isPlayingEnglish || isPausedEnglish;

  return (
    <div className="rounded-2xl border border-teal-200/35 bg-black/28 p-4 sm:p-5 text-white space-y-4 shadow-sm">
      {/* a) Native Language Explanation */}
      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-bold text-teal-200 break-words">
              {title} · {language.nativeName}
              {!isEnglishSelected ? ` (${language.englishName})` : ''}
            </p>
            {englishTitle && !isEnglishSelected && (
              <p className="text-[11px] font-medium text-teal-100/75">{englishTitle}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onTogglePlayNative}
              disabled={isLoadingNative}
              className={`inline-flex min-h-[44px] max-w-full items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-center text-xs sm:text-sm font-bold text-white transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 ${
                nativeActive
                  ? 'border border-white/60 bg-white/25 hover:bg-white/30'
                  : 'border border-white/35 bg-white/18 hover:bg-white/28'
              }`}
            >
              {isLoadingNative ? (
                <>
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  <span>Preparing {language.nativeName}...</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 shrink-0" />
                  <span>{nativeButtonLabel}</span>
                </>
              )}
            </button>

            {(nativeActive || isLoadingNative) && (
              <div className="inline-flex flex-wrap items-center gap-1.5">
                {nativeActive && onPauseAudio && onResumeAudio && (
                  <button
                    type="button"
                    onClick={isPausedNative ? onResumeAudio : onPauseAudio}
                    aria-label={isPausedNative ? 'Resume Audio' : 'Pause Audio'}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-amber-300/45 bg-amber-950/60 px-3 py-2 text-xs font-bold text-amber-100 transition hover:bg-amber-900/70"
                  >
                    {isPausedNative ? (
                      <>
                        <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                        <span>Resume</span>
                      </>
                    ) : (
                      <>
                        <Pause className="h-3.5 w-3.5 shrink-0" />
                        <span>Pause</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={onStopAudio ?? onTogglePlayNative}
                  aria-label="Stop Audio"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-red-300/45 bg-red-950/65 px-3 py-2 text-xs font-bold text-red-100 transition hover:bg-red-900/75"
                >
                  <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
                  <span>{stopLabel || 'Stop Audio'}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {nativeContent ? (
          <div dir={language.rtl ? 'rtl' : 'ltr'} className="mt-3">
            {nativeContent}
          </div>
        ) : (
          <p
            dir={language.rtl ? 'rtl' : 'ltr'}
            className="mt-3 break-words text-base leading-relaxed text-white/95 sm:text-lg"
          >
            {nativeText}
          </p>
        )}
      </div>

      {/* b) English Clinical & Patient Explanation */}
      {!isEnglishSelected && (
        <div className="border-t border-white/15 pt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-200">
              English Clinical & Patient Explanation
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onTogglePlayEnglish}
                disabled={isLoadingEnglish || !englishText}
                className={`inline-flex min-h-[44px] max-w-full items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-white transition active:scale-[0.98] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 ${
                  englishActive
                    ? 'border border-white/60 bg-white/25 hover:bg-white/30'
                    : 'border border-amber-300/45 bg-black/25 hover:bg-white/15'
                }`}
              >
                {isLoadingEnglish ? (
                  <>
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                    <span>Preparing English...</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4 shrink-0 text-amber-200" />
                    <span>Listen in English</span>
                  </>
                )}
              </button>

              {(englishActive || isLoadingEnglish) && (
                <div className="inline-flex flex-wrap items-center gap-1.5">
                  {englishActive && onPauseAudio && onResumeAudio && (
                    <button
                      type="button"
                      onClick={isPausedEnglish ? onResumeAudio : onPauseAudio}
                      aria-label={isPausedEnglish ? 'Resume English Audio' : 'Pause English Audio'}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-amber-300/45 bg-amber-950/60 px-3 py-2 text-xs font-bold text-amber-100 transition hover:bg-amber-900/70"
                    >
                      {isPausedEnglish ? (
                        <>
                          <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                          <span>Resume</span>
                        </>
                      ) : (
                        <>
                          <Pause className="h-3.5 w-3.5 shrink-0" />
                          <span>Pause</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onStopAudio ?? onTogglePlayEnglish}
                    aria-label="Stop English Audio"
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-red-300/45 bg-red-950/65 px-3 py-2 text-xs font-bold text-red-100 transition hover:bg-red-900/75"
                  >
                    <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
                    <span>Stop Audio</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {englishContent ? (
            <div className="mt-2.5">{englishContent}</div>
          ) : (
            <p className="mt-2.5 break-words text-sm leading-relaxed text-teal-50/90 sm:text-base">
              {englishText || 'Generating clear English translation...'}
            </p>
          )}
        </div>
      )}

      {footerNote && <div className="border-t border-white/15 pt-3.5">{footerNote}</div>}
    </div>
  );
};
