import React from 'react';
import { FileText, Mic, Pill, Stethoscope } from 'lucide-react';

/**
 * Lightweight VaidyaVani brand logo:
 * - Both "VaidyaVani" (English) and "వైద్యవాణి" (Telugu) rendered in identical crisp red (#FF4242)
 * - Revolving GPU-composited medallion with tiny, very clear icons for:
 *   Stethoscope, Medicines (Pill), Microphone, and Reports (FileText)
 * - Revolving shiny 4-point sparkles orbiting around the four symbols
 */
export const VaidyaVaniLogo: React.FC = () => {
  return (
    <div className="flex min-w-0 items-center gap-2 sm:gap-3.5 shrink-0">
      {/* Prominent Revolving Red VaidyaVani Healthcare Medallion with Subtle Golden Sparkles */}
      <div
        className="relative flex h-11 w-11 items-center justify-center sm:h-[58px] sm:w-[58px] md:h-[62px] md:w-[62px] shrink-0 select-none"
        aria-hidden="true"
      >
        {/* Subtle Warm Crimson & Golden Halo Glow */}
        <div className="pointer-events-none absolute inset-[2px] sm:inset-[3px] rounded-full bg-radial from-red-500/30 via-amber-300/10 to-transparent" />

        {/* Crisp Orbital Track Rings */}
        <div className="pointer-events-none absolute inset-[3px] sm:inset-[4px] rounded-full border border-red-400/60" />
        <div className="pointer-events-none absolute inset-[8px] sm:inset-[10px] rounded-full border border-dashed border-amber-200/45" />

        {/* Central Radiant Red VaidyaVani Cross Emblem */}
        <div className="relative z-10 flex h-[22px] w-[22px] sm:h-7 sm:w-7 md:h-8 md:w-8 items-center justify-center rounded-full border-2 border-amber-100/90 bg-gradient-to-br from-[#FF5252] via-[#E11D48] to-[#991B1B] shadow-[0_0_16px_rgba(255,66,66,0.55),0_0_6px_rgba(253,230,138,0.45)]">
          <svg viewBox="0 0 24 24" className="h-3 w-3 sm:h-4 sm:w-4 md:h-[18px] md:w-[18px]">
            <rect x="9.8" y="3.2" width="4.4" height="17.6" rx="1.8" fill="#FFFFFF" />
            <rect x="3.2" y="9.8" width="17.6" height="4.4" rx="1.8" fill="#FFFFFF" />
            <circle cx="12" cy="12" r="1.45" fill="#EF4444" />
          </svg>
        </div>

        {/* Revolving Orbit of 4 Crisp Healthcare Symbols + Subtle Golden/Warm Sparkles */}
        <div className="vv-orbit-cw pointer-events-none absolute inset-0 z-20">
          {/* 12 o'clock: Stethoscope */}
          <div className="absolute left-1/2 top-0 -translate-x-1/2">
            <div className="vv-orbit-ccw flex h-[15px] w-[15px] sm:h-[20px] sm:w-[20px] items-center justify-center rounded-full border border-cyan-200/85 bg-black/60 shadow-sm">
              <Stethoscope className="h-[8.5px] w-[8.5px] sm:h-[11.5px] sm:w-[11.5px] text-cyan-200 stroke-[2.3]" />
            </div>
          </div>

          {/* 3 o'clock: Medicines (Pill) */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2">
            <div className="vv-orbit-ccw flex h-[15px] w-[15px] sm:h-[20px] sm:w-[20px] items-center justify-center rounded-full border border-red-200/90 bg-black/60 shadow-sm">
              <Pill className="h-[8.5px] w-[8.5px] sm:h-[11.5px] sm:w-[11.5px] text-[#FF6B6B] stroke-[2.3]" />
            </div>
          </div>

          {/* 6 o'clock: Microphone */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
            <div className="vv-orbit-ccw flex h-[15px] w-[15px] sm:h-[20px] sm:w-[20px] items-center justify-center rounded-full border border-amber-200/85 bg-black/60 shadow-sm">
              <Mic className="h-[8.5px] w-[8.5px] sm:h-[11.5px] sm:w-[11.5px] text-amber-200 stroke-[2.3]" />
            </div>
          </div>

          {/* 9 o'clock: Reports (FileText) */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2">
            <div className="vv-orbit-ccw flex h-[15px] w-[15px] sm:h-[20px] sm:w-[20px] items-center justify-center rounded-full border border-emerald-200/85 bg-black/60 shadow-sm">
              <FileText className="h-[8.5px] w-[8.5px] sm:h-[11.5px] sm:w-[11.5px] text-emerald-200 stroke-[2.3]" />
            </div>
          </div>

          {/* Subtle Golden & Warm-Light 4-Point Sparkles Orbiting Between Symbols */}
          <svg
            viewBox="0 0 16 16"
            className="vv-sparkle-twinkle vv-sparkle-glow absolute right-[11%] top-[11%] h-2.5 w-2.5 sm:h-3 sm:w-3"
          >
            <path
              d="M8 0 L9.7 6.3 L16 8 L9.7 9.7 L8 16 L6.3 9.7 L0 8 L6.3 6.3 Z"
              fill="#FDE68A"
            />
          </svg>
          <svg
            viewBox="0 0 16 16"
            className="vv-sparkle-twinkle-delay vv-sparkle-glow absolute bottom-[11%] right-[11%] h-2 w-2 sm:h-2.5 sm:w-2.5"
          >
            <path
              d="M8 0 L9.7 6.3 L16 8 L9.7 9.7 L8 16 L6.3 9.7 L0 8 L6.3 6.3 Z"
              fill="#FFFBEB"
            />
          </svg>
          <svg
            viewBox="0 0 16 16"
            className="vv-sparkle-twinkle vv-sparkle-glow absolute bottom-[11%] left-[11%] h-2.5 w-2.5 sm:h-3 sm:w-3"
          >
            <path
              d="M8 0 L9.7 6.3 L16 8 L9.7 9.7 L8 16 L6.3 9.7 L0 8 L6.3 6.3 Z"
              fill="#FBBF24"
            />
          </svg>
          <svg
            viewBox="0 0 16 16"
            className="vv-sparkle-twinkle-delay vv-sparkle-glow absolute left-[11%] top-[11%] h-2 w-2 sm:h-2.5 sm:w-2.5"
          >
            <path
              d="M8 0 L9.7 6.3 L16 8 L9.7 9.7 L8 16 L6.3 9.7 L0 8 L6.3 6.3 Z"
              fill="#FDE68A"
            />
          </svg>
        </div>

        {/* Counter-Revolving Outer Golden & Warm Sparkles Ring */}
        <div className="vv-sparkle-orbit pointer-events-none absolute -inset-1 z-30">
          <svg
            viewBox="0 0 16 16"
            className="vv-sparkle-twinkle-delay vv-sparkle-glow absolute left-[22%] -top-0.5 h-2 w-2 sm:h-2.5 sm:w-2.5"
          >
            <path
              d="M8 0 L9.6 6.4 L16 8 L9.6 9.6 L8 16 L6.4 9.6 L0 8 L6.4 6.4 Z"
              fill="#FFFBEB"
            />
          </svg>
          <svg
            viewBox="0 0 16 16"
            className="vv-sparkle-twinkle vv-sparkle-glow absolute -bottom-0.5 right-[22%] h-2 w-2 sm:h-2.5 sm:w-2.5"
          >
            <path
              d="M8 0 L9.6 6.4 L16 8 L9.6 9.6 L8 16 L6.4 9.6 L0 8 L6.4 6.4 Z"
              fill="#FDE68A"
            />
          </svg>
        </div>
      </div>

      {/* Prominent Red Bilingual Wordmark with Subtle Golden Accent Sparkle */}
      <div className="relative flex flex-col sm:flex-row sm:items-baseline sm:gap-2 leading-tight">
        <div className="flex items-center gap-1">
          <span className="font-display text-[14px] font-extrabold tracking-tight text-[#FF3B3B] drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)] sm:text-[19px] md:text-[22px] whitespace-nowrap">
            VaidyaVani
          </span>
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className="vv-sparkle-twinkle vv-sparkle-glow hidden sm:inline-block h-2.5 w-2.5 shrink-0 -mt-3"
          >
            <path
              d="M8 0 L9.7 6.3 L16 8 L9.7 9.7 L8 16 L6.3 9.7 L0 8 L6.3 6.3 Z"
              fill="#FDE68A"
            />
          </svg>
        </div>
        <span className="font-display text-[13px] font-bold tracking-tight text-[#FF3B3B] drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)] sm:text-[18px] md:text-[21px] whitespace-nowrap">
          వైద్యవాణి
        </span>
      </div>
    </div>
  );
};
