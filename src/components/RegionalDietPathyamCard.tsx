import React from 'react';
import { Droplets, Loader2, Square, UtensilsCrossed, Volume2, Wheat } from 'lucide-react';
import {
  ENGLISH_BASE_STRINGS,
  ENGLISH_LANGUAGE,
  formatBilingual,
  getLocalizedStrings,
} from '../data/languages';
import type { IndianLanguage, RegionalDietGuide } from '../types/healthcare';

interface RegionalDietPathyamCardProps {
  guide?: RegionalDietGuide;
  language: IndianLanguage;
  voice: {
    isLoadingAudio: boolean;
    isPlaying: boolean;
    activeKey: string | null;
    speak: (text: string, language: IndianLanguage, key?: string) => void;
    stop: () => void;
  };
  keyPrefix: string;
}

export const RegionalDietPathyamCard: React.FC<RegionalDietPathyamCardProps> = ({
  guide,
  language,
  voice,
  keyPrefix,
}) => {
  if (!guide) return null;

  const strings = getLocalizedStrings(language.code);
  const isEnglish = language.code === 'en';
  const nativeKey = `${keyPrefix}-diet-native`;
  const englishKey = `${keyPrefix}-diet-en`;

  const isPlayingNative = voice.isPlaying && voice.activeKey === nativeKey;
  const isLoadingNative = voice.isLoadingAudio && voice.activeKey === nativeKey;
  const isPlayingEnglish = voice.isPlaying && voice.activeKey === englishKey;
  const isLoadingEnglish = voice.isLoadingAudio && voice.activeKey === englishKey;

  const nativeSpeech = [
    strings.regionalDietTitle,
    guide.nativeMilletAndStapleOptions.join('. '),
    guide.nativeHydrationTip,
    guide.nativeSmartSwaps.join('. '),
  ]
    .filter(Boolean)
    .join('. ');

  const englishSpeech = [
    ENGLISH_BASE_STRINGS.regionalDietTitle,
    guide.englishMilletAndStapleOptions.join('. '),
    guide.englishHydrationTip,
    guide.englishSmartSwaps.join('. '),
  ]
    .filter(Boolean)
    .join('. ');

  return (
    <div className="rounded-2xl border border-emerald-300/40 bg-black/25 p-4 sm:p-5 text-white space-y-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-300/35 bg-emerald-500/20 text-emerald-200 shrink-0">
            <Wheat className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h4 className="font-display text-base font-bold text-white break-words">
              {formatBilingual(
                strings.regionalDietTitle,
                ENGLISH_BASE_STRINGS.regionalDietTitle,
                language.code
              )}
            </h4>
            <p className="mt-0.5 text-xs font-medium text-emerald-200">
              {guide.conditionFocus} · Millets, Hydration & Daily Swaps
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              isPlayingNative
                ? voice.stop()
                : voice.speak(nativeSpeech, language, nativeKey)
            }
            disabled={isLoadingNative || !nativeSpeech}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              isPlayingNative
                ? 'border-white/75 bg-white/28 text-white'
                : 'border-white/35 bg-white/18 text-white hover:bg-white/28'
            }`}
          >
            {isLoadingNative ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
            ) : isPlayingNative ? (
              <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
            ) : (
              <Volume2 className="h-4 w-4 shrink-0" />
            )}
            <span>
              {isPlayingNative ? strings.stopListeningButton : `Listen in ${language.nativeName}`}
            </span>
          </button>

          {!isEnglish && englishSpeech && (
            <button
              type="button"
              onClick={() =>
                isPlayingEnglish
                  ? voice.stop()
                  : voice.speak(englishSpeech, ENGLISH_LANGUAGE, englishKey)
              }
              disabled={isLoadingEnglish}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                isPlayingEnglish
                  ? 'border-white/75 bg-white/28 text-white'
                  : 'border-amber-300/45 bg-black/25 text-amber-100 hover:bg-white/15'
              }`}
            >
              {isLoadingEnglish ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              ) : isPlayingEnglish ? (
                <Square className="h-3.5 w-3.5 shrink-0 fill-current" />
              ) : (
                <Volume2 className="h-4 w-4 shrink-0 text-amber-200" />
              )}
              <span>{isPlayingEnglish ? 'Stop English' : 'Listen in English'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Indian Millet / Staple Food Recommendations */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-white/15 bg-black/22 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-200">
            <Wheat className="h-4 w-4 shrink-0" />
            <span>Millet & Local Staple Foods (Jowar / Ragi / Bajra)</span>
          </div>
          <ul
            dir={language.rtl ? 'rtl' : 'ltr'}
            className="space-y-1.5 text-sm leading-relaxed text-white/95"
          >
            {guide.nativeMilletAndStapleOptions.map((item, idx) => (
              <li key={idx}>• {item}</li>
            ))}
          </ul>
          {!isEnglish && guide.englishMilletAndStapleOptions.length > 0 && (
            <ul className="space-y-1 border-t border-white/10 pt-2 text-xs leading-relaxed text-teal-100/80">
              {guide.englishMilletAndStapleOptions.map((item, idx) => (
                <li key={idx}>• {item}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Simple Salt / Sugar / Oil Swaps */}
        <div className="rounded-xl border border-white/15 bg-black/22 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
            <UtensilsCrossed className="h-4 w-4 shrink-0" />
            <span>Simple Salt, Sugar & Oil Swaps</span>
          </div>
          <ul
            dir={language.rtl ? 'rtl' : 'ltr'}
            className="space-y-1.5 text-sm leading-relaxed text-white/95"
          >
            {guide.nativeSmartSwaps.map((item, idx) => (
              <li key={idx}>• {item}</li>
            ))}
          </ul>
          {!isEnglish && guide.englishSmartSwaps.length > 0 && (
            <ul className="space-y-1 border-t border-white/10 pt-2 text-xs leading-relaxed text-teal-100/80">
              {guide.englishSmartSwaps.map((item, idx) => (
                <li key={idx}>• {item}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Hydration Tip */}
      <div className="rounded-xl border border-cyan-300/30 bg-black/22 p-3.5">
        <div className="flex items-start gap-2.5">
          <Droplets className="mt-0.5 h-4 w-4 text-cyan-200 shrink-0" />
          <div className="space-y-1">
            <p
              dir={language.rtl ? 'rtl' : 'ltr'}
              className="text-sm font-medium leading-relaxed text-white/95"
            >
              {guide.nativeHydrationTip}
            </p>
            {!isEnglish && guide.englishHydrationTip && (
              <p className="text-xs leading-relaxed text-teal-100/80">
                {guide.englishHydrationTip}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
