import React from 'react';
import { HeartHandshake, Sparkles } from 'lucide-react';
import type { IndianLanguage } from '../types/healthcare';

interface EmpatheticBannerProps {
  variant: 'opening' | 'closing';
  nativeText?: string;
  englishText?: string;
  language: IndianLanguage;
}

export const EmpatheticBanner: React.FC<EmpatheticBannerProps> = ({
  variant,
  nativeText,
  englishText,
  language,
}) => {
  const cleanNative = nativeText?.trim();
  const cleanEnglish = englishText?.trim();
  if (!cleanNative && !cleanEnglish) return null;

  const isEnglish = language.code === 'en';
  const isOpening = variant === 'opening';

  return (
    <div
      className={`rounded-2xl border p-4 text-white bg-black/25 ${
        isOpening ? 'border-teal-300/40' : 'border-amber-300/35'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl border shrink-0 ${
            isOpening
              ? 'border-teal-300/35 bg-teal-500/20 text-teal-200'
              : 'border-amber-300/35 bg-amber-500/20 text-amber-200'
          }`}
        >
          {isOpening ? (
            <HeartHandshake className="h-4.5 w-4.5" />
          ) : (
            <Sparkles className="h-4.5 w-4.5" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <p
            className={`text-xs font-bold tracking-wide ${
              isOpening ? 'text-teal-200' : 'text-amber-200'
            }`}
          >
            {isOpening
              ? `Warm Reassurance · ${language.nativeName}${!isEnglish ? ' + English' : ''}`
              : `Encouragement & Care Closing · ${language.nativeName}${!isEnglish ? ' + English' : ''}`}
          </p>

          {cleanNative && (
            <p
              dir={language.rtl ? 'rtl' : 'ltr'}
              className="text-sm font-medium leading-relaxed text-white/95"
            >
              {cleanNative}
            </p>
          )}

          {!isEnglish && cleanEnglish && (
            <p className="border-t border-white/10 pt-1.5 text-xs leading-relaxed text-teal-100/85">
              {cleanEnglish}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
