import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Globe, Search, Volume2 } from 'lucide-react';
import {
  ENGLISH_LANGUAGE,
  SCHEDULED_INDIAN_LANGUAGES,
  getLanguageByCode,
} from '../data/languages';
import type { IndianLanguage } from '../types/healthcare';

interface LanguageWelcomeScreenProps {
  currentLanguage: IndianLanguage;
  onChooseLanguage: (lang: IndianLanguage) => void;
}

export const LanguageWelcomeScreen: React.FC<LanguageWelcomeScreenProps> = ({
  currentLanguage,
  onChooseLanguage,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const teluguLang = getLanguageByCode('te');
  const hindiLang = getLanguageByCode('hi');

  const filteredLanguages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SCHEDULED_INDIAN_LANGUAGES;
    return SCHEDULED_INDIAN_LANGUAGES.filter(
      (lang) =>
        lang.englishName.toLowerCase().includes(q) ||
        lang.nativeName.toLowerCase().includes(q) ||
        lang.region.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <section
      aria-label="Choose preferred language"
      className="mx-auto max-w-4xl space-y-5"
    >
      {/* Opening Bilingual Hero & Tagline */}
      <div className="rounded-2xl border border-teal-300/30 bg-[#040B12]/62 p-5 text-white shadow-[0_14px_38px_rgba(0,0,0,0.55)] backdrop-blur-md sm:p-7">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-teal-300/35 bg-gradient-to-br from-teal-500/25 via-cyan-500/15 to-indigo-500/20 text-teal-200">
            <Globe className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-teal-200/90">
              Preferred Language Selection · 22 Scheduled Indian Languages + English
            </p>
            <h1 className="mt-1 font-display text-xl font-bold tracking-tight text-white text-balance sm:text-2xl">
              మీ భాషను ఎంచుకోండి · Choose Your Preferred Language
            </h1>
            <p className="mt-1.5 text-sm font-medium text-teal-100/95">
              ప్రతి భారతీయ కుటుంబానికి ఆత్మీయ ఆరోగ్య స్వరం
            </p>
            <p className="text-xs text-slate-300 sm:text-sm">
              The Healing Voice for Every Indian Family
            </p>
          </div>
        </div>

        {/* Prominent Bilingual Telugu + English Spotlight */}
        <div className="mt-5 grid gap-3 sm:grid-cols-12">
          <button
            type="button"
            onClick={() => onChooseLanguage(teluguLang)}
            className="flex min-h-[68px] w-full items-center justify-between gap-3 rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#09242E]/90 via-[#0B2C38]/85 to-[#121936]/90 px-4 py-3.5 text-left text-white shadow-sm transition hover:border-amber-200/85 hover:from-[#0C2F3C]/95 hover:to-[#172147]/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:col-span-7"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-lg font-extrabold text-white">
                  తెలుగు + English
                </span>
                <span className="text-[11px] font-semibold text-amber-200">
                  · Telugu Bilingual
                </span>
              </div>
              <p className="mt-0.5 text-xs text-teal-100/90">
                తెలుగు వాయిస్ గైడ్ + ఇంగ్లీష్ వివరణ · Andhra Pradesh &amp; Telangana
              </p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-amber-200" />
          </button>

          <div className="grid grid-cols-2 gap-2.5 sm:col-span-5">
            <button
              type="button"
              onClick={() => onChooseLanguage(ENGLISH_LANGUAGE)}
              className="flex min-h-[68px] min-w-0 flex-col justify-center rounded-2xl border border-teal-200/20 bg-[#06121C]/82 px-3.5 py-2.5 text-left transition hover:border-teal-300/60 hover:bg-[#0B202E]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
            >
              <span className="text-sm font-bold text-white">English</span>
              <span className="mt-0.5 text-[11px] text-teal-100/80">
                Pan-India Clinical
              </span>
            </button>

            <button
              type="button"
              onClick={() => onChooseLanguage(hindiLang)}
              className="flex min-h-[68px] min-w-0 flex-col justify-center rounded-2xl border border-teal-200/20 bg-[#06121C]/82 px-3.5 py-2.5 text-left transition hover:border-teal-300/60 hover:bg-[#0B202E]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
            >
              <span className="text-sm font-bold text-white">हिन्दी + English</span>
              <span className="mt-0.5 text-[11px] text-teal-100/80">
                Hindi Bilingual
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* All 22 Scheduled Indian Languages + English Picker */}
      <div className="rounded-2xl border border-teal-300/28 bg-[#040B12]/62 p-5 text-white shadow-[0_14px_38px_rgba(0,0,0,0.55)] backdrop-blur-md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              All 22+1 Languages — 22 Scheduled Indian Languages + English
            </h2>
            <p className="mt-0.5 text-xs text-slate-300">
              Every Indian language speaks &amp; displays side-by-side with clear English support.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-teal-200/80" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search language or state..."
              aria-label="Search Indian languages"
              className="min-h-[42px] w-full min-w-0 rounded-xl border border-teal-200/25 bg-[#02080E]/85 pl-9 pr-3 text-xs text-white placeholder:text-slate-400 focus:border-teal-300 focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {filteredLanguages.map((lang) => {
            const isSelected = lang.code === currentLanguage.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChooseLanguage(lang)}
                className={`flex min-h-[68px] min-w-0 items-start justify-between gap-2 rounded-xl border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 ${
                  isSelected
                    ? 'border-amber-300/85 bg-gradient-to-br from-[#0B2834]/88 via-[#0A202D]/85 to-[#151B3B]/88 text-white shadow-[0_0_20px_rgba(45,212,191,0.18)]'
                    : 'border-teal-200/22 bg-[#06121D]/68 text-white hover:border-teal-300/65 hover:bg-[#0B202E]/85'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <span className="block break-words text-sm font-bold text-white">
                    {lang.nativeName}
                  </span>
                  <span className="mt-0.5 block break-words text-[11px] font-medium text-teal-100/90">
                    {lang.englishName}
                    {lang.code !== 'en' ? ' + English' : ''}
                  </span>
                  <span className="mt-0.5 block break-words text-[10px] text-slate-300/85">
                    {lang.region}
                  </span>
                </div>
                {isSelected && (
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
                )}
              </button>
            );
          })}
        </div>

        {filteredLanguages.length === 0 && (
          <p className="py-6 text-center text-xs text-slate-300">
            No matching language found. Try typing Telugu, Hindi, Tamil, Marathi, or English.
          </p>
        )}

        <p className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-300">
          <Volume2 className="h-3.5 w-3.5 shrink-0 text-teal-200" />
          <span>You can switch your language anytime later from the single header selector.</span>
        </p>
      </div>
    </section>
  );
};
