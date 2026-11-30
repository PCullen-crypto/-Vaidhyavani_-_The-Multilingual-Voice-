import React, { useEffect, useMemo, useState } from 'react';

interface PeacockBackgroundProps {
  scene: 'language' | 'symptoms';
  transitionKey?: number;
}

interface StarSpec {
  id: number;
  cx: number;
  cy: number;
  r: number;
  fill: string;
  opacity: number;
  twinkle?: 'fast' | 'slow';
  cross?: boolean;
  halo?: boolean;
}

interface SparkleSpec {
  id: number;
  left: string;
  top: string;
  size: number;
  sx: string;
  sy: string;
  sr: string;
  delayMs: number;
  color: string;
  eightPoint?: boolean;
}

function detectHighSpecDevice(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    if (nav.connection?.saveData) {
      return false;
    }
    if (typeof nav.deviceMemory === 'number') {
      return nav.deviceMemory >= 4;
    }
    if (typeof navigator.hardwareConcurrency === 'number') {
      return navigator.hardwareConcurrency >= 4;
    }
  } catch {
    return false;
  }
  return false;
}

// Crisp CSS repeating star-speck layers so dense pinprick stars render sharply at any viewport size
const MICRO_STARFIELD_LAYER_A = [
  'radial-gradient(1.5px 1.5px at 24px 36px, rgba(248,250,252,0.95) 0%, transparent 100%)',
  'radial-gradient(1.2px 1.2px at 88px 112px, rgba(153,246,228,0.85) 0%, transparent 100%)',
  'radial-gradient(1.8px 1.8px at 156px 54px, rgba(224,242,254,0.92) 0%, transparent 100%)',
  'radial-gradient(1.1px 1.1px at 212px 178px, rgba(199,210,254,0.85) 0%, transparent 100%)',
  'radial-gradient(1.6px 1.6px at 268px 94px, rgba(255,255,255,0.9) 0%, transparent 100%)',
  'radial-gradient(1.2px 1.2px at 54px 228px, rgba(103,232,249,0.82) 0%, transparent 100%)',
  'radial-gradient(1.5px 1.5px at 138px 256px, rgba(240,253,250,0.88) 0%, transparent 100%)',
  'radial-gradient(1.3px 1.3px at 242px 264px, rgba(167,243,208,0.84) 0%, transparent 100%)',
].join(', ');

const MICRO_STARFIELD_LAYER_B = [
  'radial-gradient(1.4px 1.4px at 46px 68px, rgba(255,255,255,0.9) 0%, transparent 100%)',
  'radial-gradient(1.9px 1.9px at 172px 134px, rgba(165,243,252,0.92) 0%, transparent 100%)',
  'radial-gradient(1.2px 1.2px at 286px 42px, rgba(199,210,254,0.8) 0%, transparent 100%)',
  'radial-gradient(1.6px 1.6px at 344px 218px, rgba(248,250,252,0.92) 0%, transparent 100%)',
  'radial-gradient(1.3px 1.3px at 108px 312px, rgba(153,246,228,0.85) 0%, transparent 100%)',
  'radial-gradient(1.7px 1.7px at 228px 352px, rgba(255,255,255,0.88) 0%, transparent 100%)',
  'radial-gradient(1.2px 1.2px at 368px 116px, rgba(110,231,183,0.8) 0%, transparent 100%)',
  'radial-gradient(1.5px 1.5px at 312px 328px, rgba(224,231,255,0.88) 0%, transparent 100%)',
].join(', ');

// Distinct hero stars & sparkling constellations (viewBox 1200x800)
const COSMOS_STARS: StarSpec[] = [
  { id: 1, cx: 74, cy: 62, r: 1.8, fill: '#F8FAFC', opacity: 0.9, twinkle: 'slow', halo: true },
  { id: 2, cx: 142, cy: 118, r: 1.4, fill: '#99F6E4', opacity: 0.78 },
  { id: 3, cx: 218, cy: 54, r: 2.3, fill: '#E0F2FE', opacity: 0.96, cross: true, halo: true, twinkle: 'fast' },
  { id: 4, cx: 294, cy: 148, r: 1.3, fill: '#C7D2FE', opacity: 0.72 },
  { id: 5, cx: 368, cy: 88, r: 1.7, fill: '#F0FDFA', opacity: 0.88, twinkle: 'slow' },
  { id: 6, cx: 446, cy: 42, r: 1.4, fill: '#A5F3FC', opacity: 0.8 },
  { id: 7, cx: 532, cy: 114, r: 2.1, fill: '#FFFFFF', opacity: 0.94, halo: true, twinkle: 'fast' },
  { id: 8, cx: 612, cy: 66, r: 1.3, fill: '#99F6E4', opacity: 0.74 },
  { id: 9, cx: 698, cy: 132, r: 2.4, fill: '#E0E7FF', opacity: 0.95, cross: true, halo: true, twinkle: 'slow' },
  { id: 10, cx: 774, cy: 58, r: 1.5, fill: '#F8FAFC', opacity: 0.84 },
  { id: 11, cx: 846, cy: 104, r: 1.9, fill: '#67E8F9', opacity: 0.9, halo: true, twinkle: 'fast' },
  { id: 12, cx: 928, cy: 48, r: 1.35, fill: '#FFFFFF', opacity: 0.78 },
  { id: 13, cx: 1018, cy: 126, r: 2.4, fill: '#99F6E4', opacity: 0.96, cross: true, halo: true, twinkle: 'slow' },
  { id: 14, cx: 1114, cy: 74, r: 1.6, fill: '#C7D2FE', opacity: 0.84 },
  { id: 15, cx: 1164, cy: 158, r: 1.35, fill: '#FFFFFF', opacity: 0.75 },
  { id: 16, cx: 52, cy: 236, r: 1.7, fill: '#A5F3FC', opacity: 0.82 },
  { id: 17, cx: 168, cy: 274, r: 2.2, fill: '#FFFFFF', opacity: 0.95, cross: true, halo: true, twinkle: 'fast' },
  { id: 18, cx: 256, cy: 212, r: 1.3, fill: '#99F6E4', opacity: 0.7 },
  { id: 19, cx: 342, cy: 294, r: 1.6, fill: '#E0E7FF', opacity: 0.82 },
  { id: 20, cx: 428, cy: 238, r: 2.3, fill: '#CCFBF1', opacity: 0.94, cross: true, halo: true, twinkle: 'slow' },
  { id: 21, cx: 514, cy: 312, r: 1.4, fill: '#FFFFFF', opacity: 0.76 },
  { id: 22, cx: 604, cy: 248, r: 1.8, fill: '#A5F3FC', opacity: 0.86, halo: true },
  { id: 23, cx: 688, cy: 288, r: 1.45, fill: '#C7D2FE', opacity: 0.78, twinkle: 'slow' },
  { id: 24, cx: 786, cy: 224, r: 2.0, fill: '#F8FAFC', opacity: 0.9, halo: true },
  { id: 25, cx: 882, cy: 272, r: 2.5, fill: '#67E8F9', opacity: 0.98, cross: true, halo: true, twinkle: 'fast' },
  { id: 26, cx: 968, cy: 214, r: 1.5, fill: '#FFFFFF', opacity: 0.82 },
  { id: 27, cx: 1054, cy: 296, r: 1.8, fill: '#99F6E4', opacity: 0.88, twinkle: 'slow' },
  { id: 28, cx: 1142, cy: 244, r: 1.4, fill: '#E0F2FE', opacity: 0.78 },
  { id: 29, cx: 88, cy: 404, r: 1.9, fill: '#E0E7FF', opacity: 0.88, halo: true, twinkle: 'slow' },
  { id: 30, cx: 184, cy: 468, r: 1.5, fill: '#FFFFFF', opacity: 0.78 },
  { id: 31, cx: 278, cy: 386, r: 2.2, fill: '#99F6E4', opacity: 0.94, cross: true, halo: true, twinkle: 'fast' },
  { id: 32, cx: 392, cy: 448, r: 1.35, fill: '#A5F3FC', opacity: 0.72 },
  { id: 33, cx: 486, cy: 396, r: 1.75, fill: '#FFFFFF', opacity: 0.86 },
  { id: 34, cx: 578, cy: 462, r: 1.4, fill: '#C7D2FE', opacity: 0.76 },
  { id: 35, cx: 668, cy: 412, r: 2.0, fill: '#F0FDFA', opacity: 0.92, halo: true, twinkle: 'slow' },
  { id: 36, cx: 758, cy: 476, r: 1.5, fill: '#67E8F9', opacity: 0.82 },
  { id: 37, cx: 856, cy: 408, r: 1.85, fill: '#FFFFFF', opacity: 0.88 },
  { id: 38, cx: 954, cy: 454, r: 2.3, fill: '#99F6E4', opacity: 0.95, cross: true, halo: true, twinkle: 'fast' },
  { id: 39, cx: 1044, cy: 398, r: 1.35, fill: '#E0E7FF', opacity: 0.74 },
  { id: 40, cx: 1134, cy: 468, r: 1.75, fill: '#FFFFFF', opacity: 0.86 },
  { id: 41, cx: 64, cy: 584, r: 1.55, fill: '#99F6E4', opacity: 0.8 },
  { id: 42, cx: 152, cy: 646, r: 2.3, fill: '#E0F2FE', opacity: 0.94, cross: true, halo: true, twinkle: 'slow' },
  { id: 43, cx: 248, cy: 562, r: 1.4, fill: '#FFFFFF', opacity: 0.76 },
  { id: 44, cx: 338, cy: 622, r: 1.85, fill: '#C7D2FE', opacity: 0.86, halo: true, twinkle: 'fast' },
  { id: 45, cx: 432, cy: 576, r: 1.3, fill: '#67E8F9', opacity: 0.72 },
  { id: 46, cx: 526, cy: 664, r: 2.0, fill: '#FFFFFF', opacity: 0.9, halo: true },
  { id: 47, cx: 622, cy: 598, r: 1.55, fill: '#99F6E4', opacity: 0.82 },
  { id: 48, cx: 718, cy: 652, r: 2.4, fill: '#CCFBF1', opacity: 0.96, cross: true, halo: true, twinkle: 'slow' },
  { id: 49, cx: 814, cy: 572, r: 1.45, fill: '#E0E7FF', opacity: 0.78 },
  { id: 50, cx: 908, cy: 636, r: 1.8, fill: '#FFFFFF', opacity: 0.88, twinkle: 'fast' },
  { id: 51, cx: 1004, cy: 588, r: 1.5, fill: '#A5F3FC', opacity: 0.82 },
  { id: 52, cx: 1096, cy: 654, r: 2.1, fill: '#99F6E4', opacity: 0.92, cross: true, halo: true },
  { id: 53, cx: 1168, cy: 602, r: 1.4, fill: '#FFFFFF', opacity: 0.76 },
  { id: 54, cx: 112, cy: 742, r: 1.75, fill: '#A5F3FC', opacity: 0.84 },
  { id: 55, cx: 298, cy: 758, r: 2.0, fill: '#FFFFFF', opacity: 0.9, halo: true, twinkle: 'slow' },
  { id: 56, cx: 494, cy: 736, r: 1.45, fill: '#99F6E4', opacity: 0.8 },
  { id: 57, cx: 682, cy: 764, r: 1.9, fill: '#C7D2FE', opacity: 0.88 },
  { id: 58, cx: 874, cy: 738, r: 2.1, fill: '#E0F2FE', opacity: 0.92, halo: true, twinkle: 'fast' },
  { id: 59, cx: 1062, cy: 754, r: 1.55, fill: '#FFFFFF', opacity: 0.84 },
];

// Lightweight transition sparkles
const LOW_RAM_SPARKLES: SparkleSpec[] = [
  { id: 1, left: '8%', top: '12%', size: 18, sx: '28px', sy: '95px', sr: '140deg', delayMs: 0, color: '#FDE68A' },
  { id: 2, left: '16%', top: '26%', size: 14, sx: '-24px', sy: '110px', sr: '-120deg', delayMs: 60, color: '#FFFFFF' },
  { id: 3, left: '25%', top: '8%', size: 20, sx: '36px', sy: '130px', sr: '180deg', delayMs: 30, color: '#99F6E4' },
  { id: 4, left: '43%', top: '10%', size: 22, sx: '14px', sy: '140px', sr: '-160deg', delayMs: 20, color: '#FDE68A' },
  { id: 5, left: '61%', top: '9%', size: 19, sx: '-30px', sy: '125px', sr: '-145deg', delayMs: 45, color: '#A5F3FC' },
  { id: 6, left: '79%', top: '11%', size: 21, sx: '-22px', sy: '135px', sr: '170deg', delayMs: 15, color: '#FFFFFF' },
  { id: 7, left: '28%', top: '62%', size: 17, sx: '-26px', sy: '95px', sr: '-130deg', delayMs: 160, color: '#FDE68A' },
  { id: 8, left: '66%', top: '58%', size: 18, sx: '-28px', sy: '90px', sr: '-150deg', delayMs: 150, color: '#99F6E4' },
];

const HIGH_SPEC_SPARKLES: SparkleSpec[] = [
  ...LOW_RAM_SPARKLES.map((s, idx) => ({ ...s, eightPoint: idx % 2 === 0 })),
  { id: 9, left: '14%', top: '68%', size: 16, sx: '30px', sy: '112px', sr: '-170deg', delayMs: 190, color: '#FED7AA' },
  { id: 10, left: '39%', top: '44%', size: 20, sx: '-22px', sy: '128px', sr: '160deg', delayMs: 55, color: '#C7D2FE', eightPoint: true },
  { id: 11, left: '55%', top: '16%', size: 23, sx: '-38px', sy: '150px', sr: '195deg', delayMs: 35, color: '#99F6E4', eightPoint: true },
  { id: 12, left: '85%', top: '14%', size: 24, sx: '-40px', sy: '160px', sr: '210deg', delayMs: 25, color: '#FFFFFF', eightPoint: true },
];

export const PeacockBackground: React.FC<PeacockBackgroundProps> = ({
  scene,
  transitionKey = 0,
}) => {
  const isHighSpec = useMemo(() => detectHighSpecDevice(), []);
  const sparkles = isHighSpec ? HIGH_SPEC_SPARKLES : LOW_RAM_SPARKLES;
  const [burstKey, setBurstKey] = useState<number>(0);

  useEffect(() => {
    if (!transitionKey || transitionKey <= 0) return;
    setBurstKey(transitionKey);
    const timer = window.setTimeout(() => {
      setBurstKey(0);
    }, isHighSpec ? 1650 : 1400);
    return () => window.clearTimeout(timer);
  }, [transitionKey, isHighSpec]);

  return (
    <>
      <div
        aria-hidden="true"
        className="vv-no-print pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#02050A]"
      >
        {/* 1. Language Selection Screen: Clearly Visible Cosmos in Metallic Peacock-Black */}
        <div
          className={`absolute inset-0 transition-opacity duration-700 ease-out ${
            scene === 'language' ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background:
              'linear-gradient(138deg, #010306 0%, #040B12 26%, #061A26 52%, #070C1E 78%, #020408 100%)',
          }}
        >
          {/* Distinct Peacock-Teal, Deep Cyan/Emerald & Dark Indigo Nebula Clouds */}
          <div
            className="absolute inset-0"
            style={{
              background: [
                'radial-gradient(ellipse 68% 52% at 18% 22%, rgba(20, 184, 166, 0.34) 0%, rgba(13, 148, 136, 0.18) 38%, transparent 72%)',
                'radial-gradient(ellipse 64% 50% at 80% 24%, rgba(67, 56, 202, 0.34) 0%, rgba(14, 116, 144, 0.22) 42%, transparent 74%)',
                'radial-gradient(ellipse 66% 52% at 62% 84%, rgba(16, 185, 129, 0.24) 0%, rgba(15, 118, 110, 0.16) 42%, transparent 74%)',
                'radial-gradient(ellipse 56% 46% at 14% 82%, rgba(49, 46, 129, 0.30) 0%, rgba(6, 182, 212, 0.14) 44%, transparent 76%)',
              ].join(', '),
            }}
          />

          {/* Diagonal Milky-Way / Peacock Cosmic Dust Band */}
          <div
            className="absolute -left-[15%] top-[10%] h-[78%] w-[130%] -rotate-12 opacity-75 blur-2xl"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(13, 148, 136, 0.20) 24%, rgba(56, 189, 248, 0.24) 48%, rgba(79, 70, 229, 0.26) 72%, transparent 100%)',
            }}
          />

          {/* Prominent Spiral Galaxy Core & Glowing Peacock-Black Arms */}
          <div className="absolute -right-[14%] -top-[16%] h-[740px] w-[740px] sm:-right-[6%] sm:-top-[12%] sm:h-[920px] sm:w-[920px]">
            <div
              className={`h-full w-full rounded-full ${isHighSpec ? 'vv-galaxy-drift' : ''}`}
              style={{
                background:
                  'conic-gradient(from 32deg at 50% 50%, rgba(45,212,191,0.36) 0deg, rgba(2,6,14,0.02) 52deg, rgba(99,102,241,0.32) 118deg, rgba(34,211,238,0.28) 174deg, rgba(2,6,14,0.03) 225deg, rgba(16,185,129,0.28) 285deg, rgba(67,56,202,0.28) 332deg, rgba(45,212,191,0.36) 360deg)',
                maskImage:
                  'radial-gradient(ellipse 70% 56% at 50% 50%, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.62) 44%, transparent 74%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 70% 56% at 50% 50%, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.62) 44%, transparent 74%)',
              }}
            />
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(236, 254, 255, 0.42) 0%, rgba(45, 212, 191, 0.26) 15%, rgba(56, 189, 248, 0.16) 32%, rgba(67, 56, 202, 0.12) 50%, transparent 72%)',
              }}
            />
          </div>

          {/* Dense Crisp Micro-Starfield Tiles */}
          <div
            className="absolute inset-0 opacity-90"
            style={{
              backgroundImage: MICRO_STARFIELD_LAYER_A,
              backgroundSize: '290px 290px',
            }}
          />
          <div
            className="absolute inset-0 opacity-75"
            style={{
              backgroundImage: MICRO_STARFIELD_LAYER_B,
              backgroundSize: '410px 410px',
              backgroundPosition: '60px 90px',
            }}
          />

          {/* Spiral Dust Filaments & Hero Constellation Stars */}
          <svg
            viewBox="0 0 1200 800"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="peacock-spiral-arm-a" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.34" />
                <stop offset="50%" stopColor="#22D3EE" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#4338CA" stopOpacity="0.03" />
              </linearGradient>
              <linearGradient id="peacock-spiral-arm-b" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#818CF8" stopOpacity="0.32" />
                <stop offset="55%" stopColor="#10B981" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#0F766E" stopOpacity="0.03" />
              </linearGradient>
            </defs>

            <g opacity="0.88">
              <path
                d="M 885 215 C 760 110, 560 125, 420 250 C 295 360, 260 540, 355 685"
                fill="none"
                stroke="url(#peacock-spiral-arm-a)"
                strokeWidth="52"
                strokeLinecap="round"
              />
              <path
                d="M 895 225 C 1020 320, 1025 505, 890 635 C 765 755, 565 780, 410 705"
                fill="none"
                stroke="url(#peacock-spiral-arm-b)"
                strokeWidth="44"
                strokeLinecap="round"
              />
              <path
                d="M 890 218 C 795 160, 645 180, 540 285"
                fill="none"
                stroke="#99F6E4"
                strokeOpacity="0.22"
                strokeWidth="1.4"
                strokeDasharray="3 8"
              />
              <path
                d="M 890 218 C 975 295, 970 435, 865 545"
                fill="none"
                stroke="#A5B4FC"
                strokeOpacity="0.22"
                strokeWidth="1.4"
                strokeDasharray="2 7"
              />
            </g>

            {COSMOS_STARS.map((star) => (
              <g
                key={star.id}
                className={
                  star.twinkle === 'fast'
                    ? 'vv-cosmos-twinkle'
                    : star.twinkle === 'slow'
                      ? 'vv-cosmos-twinkle-slow'
                      : undefined
                }
                style={{ transformOrigin: `${star.cx}px ${star.cy}px` }}
              >
                {star.halo && (
                  <circle
                    cx={star.cx}
                    cy={star.cy}
                    r={star.r * 3.1}
                    fill={star.fill}
                    fillOpacity={star.opacity * 0.18}
                  />
                )}
                <circle
                  cx={star.cx}
                  cy={star.cy}
                  r={star.r}
                  fill={star.fill}
                  fillOpacity={star.opacity}
                />
                {star.cross && (
                  <path
                    d={`M ${star.cx - 6.5} ${star.cy} L ${star.cx + 6.5} ${star.cy} M ${star.cx} ${star.cy - 6.5} L ${star.cx} ${star.cy + 6.5}`}
                    stroke={star.fill}
                    strokeOpacity={star.opacity * 0.78}
                    strokeWidth="0.85"
                    strokeLinecap="round"
                  />
                )}
              </g>
            ))}
          </svg>

          {/* Subtle Metallic Peacock-Black Specular Sheen */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(122deg, rgba(255, 255, 255, 0.05) 0%, rgba(20, 184, 166, 0.05) 26%, rgba(2, 6, 14, 0.22) 56%, rgba(99, 102, 241, 0.05) 82%, rgba(2, 4, 9, 0.28) 100%)',
            }}
          />
        </div>

        {/* 2. Symptoms Voice Upload Page: Existing Metallic Peacock Green Base + Clearly Visible Merged Cosmos */}
        <div
          className={`absolute inset-0 transition-opacity duration-700 ease-out ${
            scene === 'symptoms' ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background:
              'linear-gradient(135deg, #02241C 0%, #065F46 40%, #047857 60%, #093E58 100%)',
          }}
        >
          {/* Preserved Existing Symptoms Radial Glow */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 20% 18%, rgba(52, 211, 153, 0.26) 0%, transparent 55%), radial-gradient(ellipse at 84% 80%, rgba(56, 189, 248, 0.18) 0%, transparent 58%)',
            }}
          />

          {/* Smooth Deep-Space Contrast Pockets Merged Into Emerald-Teal Base */}
          <div
            className="absolute inset-0 mix-blend-multiply opacity-65"
            style={{
              background: [
                'radial-gradient(ellipse 58% 46% at 84% 18%, #041D2E 0%, transparent 70%)',
                'radial-gradient(ellipse 54% 44% at 14% 78%, #021A18 0%, transparent 72%)',
              ].join(', '),
            }}
          />

          {/* Clearly Visible Nebula Clouds & Galaxy Swirl Merged Into Green Base */}
          <div
            className="absolute inset-0 mix-blend-screen"
            style={{
              background: [
                'radial-gradient(ellipse 62% 48% at 74% 22%, rgba(110, 231, 183, 0.28) 0%, rgba(34, 211, 238, 0.18) 38%, transparent 72%)',
                'radial-gradient(ellipse 58% 48% at 22% 76%, rgba(45, 212, 191, 0.24) 0%, rgba(99, 102, 241, 0.18) 42%, transparent 74%)',
                'radial-gradient(ellipse 50% 38% at 48% 48%, rgba(167, 243, 208, 0.16) 0%, transparent 70%)',
              ].join(', '),
            }}
          />

          {/* Diagonal Cosmic Dust Band Merged Smoothly Across the Emerald Canvas */}
          <div
            className="absolute -left-[12%] top-[14%] h-[72%] w-[124%] -rotate-12 opacity-65 mix-blend-screen blur-2xl"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(52, 211, 153, 0.18) 25%, rgba(45, 212, 191, 0.26) 50%, rgba(56, 189, 248, 0.24) 76%, transparent 100%)',
            }}
          />

          {/* Luminous Spiral Galaxy Halo Merged in Upper-Right Sky */}
          <div className="absolute -right-[14%] -top-[16%] h-[760px] w-[760px] opacity-75 mix-blend-screen">
            <div
              className={`h-full w-full rounded-full ${isHighSpec ? 'vv-galaxy-drift' : ''}`}
              style={{
                background:
                  'conic-gradient(from 40deg at 50% 50%, rgba(110,231,183,0.32) 0deg, transparent 68deg, rgba(56,189,248,0.28) 148deg, transparent 225deg, rgba(45,212,191,0.30) 298deg, transparent 360deg)',
                maskImage:
                  'radial-gradient(ellipse 68% 54% at 50% 50%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.52) 44%, transparent 74%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 68% 54% at 50% 50%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.52) 44%, transparent 74%)',
              }}
            />
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(236, 253, 245, 0.34) 0%, rgba(110, 231, 183, 0.22) 18%, rgba(56, 189, 248, 0.14) 38%, transparent 70%)',
              }}
            />
          </div>

          {/* Crisp Merged Star-Specks */}
          <div
            className="absolute inset-0 opacity-85 mix-blend-screen"
            style={{
              backgroundImage: MICRO_STARFIELD_LAYER_A,
              backgroundSize: '310px 310px',
            }}
          />
          <div
            className="absolute inset-0 opacity-70 mix-blend-screen"
            style={{
              backgroundImage: MICRO_STARFIELD_LAYER_B,
              backgroundSize: '430px 430px',
              backgroundPosition: '85px 45px',
            }}
          />

          {/* Preserved Existing Peacock Green SVG Filigree + Visible Soft Glowing Starfield */}
          <svg
            viewBox="0 0 1200 800"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern id="peacock-green-pattern" width="176" height="176" patternUnits="userSpaceOnUse">
                <path
                  d="M88 12 C126 52, 138 112, 88 164 C38 112, 50 52, 88 12 Z"
                  fill="none"
                  stroke="#A7F3D0"
                  strokeWidth="0.75"
                />
                <path
                  d="M12 88 C52 50, 112 38, 164 88 C112 138, 52 126, 12 88 Z"
                  fill="none"
                  stroke="#6EE7B7"
                  strokeWidth="0.65"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#peacock-green-pattern)" opacity="0.11" />

            {/* Clearly Noticeable Soft Glowing Stars Merged Into Peacock Green */}
            <g opacity="0.92">
              {COSMOS_STARS.filter((_, idx) => idx % 2 === 0 || Boolean(COSMOS_STARS[idx]?.cross)).map((star) => (
                <g
                  key={`sym-${star.id}`}
                  className={
                    star.twinkle === 'fast'
                      ? 'vv-cosmos-twinkle'
                      : star.twinkle === 'slow'
                        ? 'vv-cosmos-twinkle-slow'
                        : undefined
                  }
                  style={{ transformOrigin: `${star.cx}px ${star.cy}px` }}
                >
                  {star.halo && (
                    <circle
                      cx={star.cx}
                      cy={star.cy}
                      r={star.r * 2.8}
                      fill={star.id % 3 === 0 ? '#A7F3D0' : '#E0F2FE'}
                      fillOpacity={0.18}
                    />
                  )}
                  <circle
                    cx={star.cx}
                    cy={star.cy}
                    r={star.r * 0.95}
                    fill={star.id % 3 === 0 ? '#CCFBF1' : '#FFFFFF'}
                    fillOpacity={star.opacity * 0.88}
                  />
                  {star.cross && (
                    <path
                      d={`M ${star.cx - 5.5} ${star.cy} L ${star.cx + 5.5} ${star.cy} M ${star.cx} ${star.cy - 5.5} L ${star.cx} ${star.cy + 5.5}`}
                      stroke="#ECFDF5"
                      strokeOpacity={0.72}
                      strokeWidth="0.75"
                      strokeLinecap="round"
                    />
                  )}
                </g>
              ))}
            </g>
          </svg>

          {/* Smooth Brushed Metallic Satin Sheen & Readability Vignette */}
          <div
            className="absolute inset-0"
            style={{
              background: isHighSpec
                ? 'linear-gradient(118deg, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0.02) 34%, rgba(2, 12, 22, 0.16) 55%, rgba(255, 255, 255, 0.04) 85%, rgba(2, 12, 22, 0.14) 100%)'
                : 'linear-gradient(118deg, rgba(255, 255, 255, 0.05) 0%, rgba(2, 12, 22, 0.15) 55%, rgba(255, 255, 255, 0.03) 100%)',
            }}
          />
        </div>

        {/* Transition Aurora Veil */}
        {burstKey > 0 && (
          <div key={`veil-${burstKey}`} className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="vv-twilight-veil absolute inset-0"
              style={{
                background:
                  'linear-gradient(125deg, rgba(4, 24, 34, 0.65) 0%, rgba(13, 148, 136, 0.36) 38%, rgba(14, 116, 144, 0.36) 68%, rgba(253, 230, 138, 0.18) 100%)',
              }}
            />
            <div
              className="vv-twilight-ribbon absolute inset-y-0 left-[-25%] w-[150%]"
              style={{
                background:
                  'linear-gradient(105deg, transparent 20%, rgba(253, 230, 138, 0.22) 43%, rgba(167, 243, 208, 0.20) 51%, rgba(165, 243, 252, 0.20) 60%, transparent 78%)',
              }}
            />
          </div>
        )}
      </div>

      {/* Foreground Non-Blocking Transition Sparkles */}
      {burstKey > 0 && (
        <div
          key={`sparkles-${burstKey}`}
          aria-hidden="true"
          className="vv-no-print pointer-events-none fixed inset-0 z-20 overflow-hidden"
        >
          {sparkles.map((sp) => (
            <svg
              key={sp.id}
              viewBox="0 0 24 24"
              width={sp.size}
              height={sp.size}
              className={`vv-sparkle-spill absolute ${isHighSpec ? 'vv-sparkle-glow' : ''}`}
              style={
                {
                  left: sp.left,
                  top: sp.top,
                  animationDelay: `${sp.delayMs}ms`,
                  '--sx': sp.sx,
                  '--sy': sp.sy,
                  '--sr': sp.sr,
                } as React.CSSProperties
              }
            >
              <path
                d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z"
                fill={sp.color}
              />
              {sp.eightPoint && (
                <path
                  d="M4 4 L11 10.2 L12 12 L10.2 11 Z M20 4 L13.8 11 L12 12 L13 10.2 Z M20 20 L13 13.8 L12 12 L13.8 13 Z M4 20 L10.2 13 L12 12 L11 13.8 Z"
                  fill="#FFFFFF"
                  fillOpacity="0.88"
                />
              )}
            </svg>
          ))}
        </div>
      )}
    </>
  );
};
