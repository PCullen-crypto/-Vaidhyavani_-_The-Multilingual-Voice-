import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Search, Trash2 } from 'lucide-react';
import { SCHEDULED_INDIAN_LANGUAGES } from '../data/languages';
import type { IndianLanguage } from '../types/healthcare';
import { PWAInstallButton } from './PWAInstallButton';
import { VaidyaVaniLogo } from './VaidyaVaniLogo';

interface HeaderProps {
  selectedLanguage: IndianLanguage;
  onSelectLanguage: (lang: IndianLanguage) => void;
  showLanguageSelector?: boolean;
  cosmosBlack?: boolean;
  onClearAllLocalData?: () => Promise<void> | void;
}

export const Header: React.FC<HeaderProps> = ({
  selectedLanguage,
  onSelectLanguage,
  showLanguageSelector = true,
  cosmosBlack = false,
  onClearAllLocalData,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearingLocalData, setClearingLocalData] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!clearedNotice) return;
    const timer = window.setTimeout(() => setClearedNotice(false), 4000);
    return () => window.clearTimeout(timer);
  }, [clearedNotice]);

  const handleConfirmClearLocalData = async () => {
    if (!onClearAllLocalData || clearingLocalData) return;
    setClearingLocalData(true);
    try {
      await onClearAllLocalData();
      setConfirmClearOpen(false);
      setClearedNotice(true);
    } finally {
      setClearingLocalData(false);
    }
  };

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
    <header
      className={`vv-no-print sticky top-0 z-50 border-b backdrop-blur-md transition-colors duration-500 pt-safe ${
        cosmosBlack
          ? 'border-teal-300/20 bg-[#030912]/90 shadow-[0_4px_24px_rgba(0,0,0,0.65)]'
          : 'border-teal-200/20 bg-[#051B2C] shadow-[0_4px_20px_rgba(0,0,0,0.45)]'
      }`}
    >
      <div className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2.5 px-3 py-2.5 sm:min-h-[76px] sm:flex-nowrap sm:gap-4 sm:px-6 sm:py-2">
        {/* Brand Zone */}
        <VaidyaVaniLogo />

        {/* Single Language Selector + Local Data Control + Install */}
        <div className="flex min-w-0 flex-wrap items-center justify-end gap-2 sm:flex-nowrap sm:gap-3">
          {showLanguageSelector && (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                aria-expanded={dropdownOpen}
                aria-haspopup="listbox"
                aria-label="Change preferred Indian language"
                className="inline-flex min-h-[38px] sm:min-h-[42px] items-center gap-1 rounded-xl border border-white/25 bg-black/25 px-2 py-1 text-[11px] font-semibold text-white transition hover:border-teal-300/60 hover:bg-white/15 sm:gap-1.5 sm:px-3 sm:text-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
              >
                <Globe className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-teal-200 shrink-0" />
                <span className="max-w-[58px] truncate sm:max-w-none">
                  {selectedLanguage.nativeName}
                </span>
                <span className="hidden text-xs font-normal text-teal-100/80 lg:inline">
                  · {selectedLanguage.englishName}
                </span>
                <ChevronDown
                  className={`h-3 w-3 sm:h-3.5 sm:w-3.5 text-teal-100/80 transition-transform ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 z-[60] mt-2 w-72 sm:w-80 max-w-[calc(100vw-20px)] overflow-hidden rounded-2xl border border-white/25 bg-[#062438] shadow-xl">
                  <div className="border-b border-white/15 bg-black/30 p-3">
                    <p className="text-xs font-semibold text-teal-100">
                      Pan-India Languages · 22 Scheduled + English
                    </p>
                    <div className="relative mt-2">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-teal-200/70" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search Telugu, Hindi, Tamil, Odia..."
                        className="w-full min-w-0 rounded-lg border border-white/20 bg-black/35 py-2 pl-8 pr-3 text-xs text-white placeholder:text-teal-100/55 focus:border-teal-300 focus:outline-none"
                      />
                    </div>
                  </div>

                  <ul
                    role="listbox"
                    aria-label="Scheduled Indian languages"
                    className="max-h-72 overflow-y-auto divide-y divide-white/10"
                  >
                    {filteredLanguages.map((lang) => {
                      const isSelected = lang.code === selectedLanguage.code;
                      return (
                        <li key={lang.code}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              onSelectLanguage(lang);
                              setDropdownOpen(false);
                              setSearchQuery('');
                            }}
                            className={`flex min-h-[48px] w-full items-center justify-between px-3.5 py-2.5 text-left transition hover:bg-white/15 ${
                              isSelected ? 'bg-white/20' : ''
                            }`}
                          >
                            <div className="min-w-0 pr-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-sm font-bold text-white">
                                  {lang.nativeName}
                                </span>
                                <span className="text-xs font-medium text-teal-100/80">
                                  · {lang.englishName}
                                </span>
                              </div>
                              <div className="text-[11px] text-teal-100/65">{lang.region}</div>
                            </div>
                            {isSelected && <Check className="h-4 w-4 text-amber-200 shrink-0" />}
                          </button>
                        </li>
                      );
                    })}
                    {filteredLanguages.length === 0 && (
                      <li className="px-4 py-6 text-center text-xs text-teal-100/70">
                        No matching language found.
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}

          {onClearAllLocalData && (
            <button
              type="button"
              onClick={() => {
                setClearedNotice(false);
                setConfirmClearOpen((prev) => !prev);
              }}
              aria-expanded={confirmClearOpen}
              aria-label="Clear All Local Health Data"
              title="Clear All Local Health Data"
              className="inline-flex min-h-[38px] sm:min-h-[42px] items-center gap-1.5 rounded-xl border border-red-300/40 bg-red-950/45 px-2.5 py-1 text-[11px] font-semibold text-red-100 transition hover:border-red-300/70 hover:bg-red-900/60 sm:px-3 sm:text-xs whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5 shrink-0 text-red-200" />
              <span className="hidden md:inline">Clear All Local Health Data</span>
              <span className="md:hidden">Clear Data</span>
            </button>
          )}

          <PWAInstallButton />
        </div>
      </div>

      {confirmClearOpen && (
        <div
          role="alertdialog"
          aria-label="Confirm clearing local health data"
          className="border-t border-red-300/30 bg-red-950 px-3 py-2.5 text-xs text-red-50"
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <p className="font-medium">
              Erase all encrypted local symptom logs and TTS/session caches from this device?
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={clearingLocalData}
                onClick={() => void handleConfirmClearLocalData()}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>
                  {clearingLocalData ? 'Clearing...' : 'Confirm: Clear All Local Health Data'}
                </span>
              </button>
              <button
                type="button"
                disabled={clearingLocalData}
                onClick={() => setConfirmClearOpen(false)}
                className="inline-flex min-h-[36px] items-center rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {clearedNotice && !confirmClearOpen && (
        <div
          role="status"
          className="border-t border-emerald-300/30 bg-emerald-950 px-3 py-2 text-center text-xs font-semibold text-emerald-100"
        >
          All local health data erased from this device (vault, keystore, and session caches).
        </div>
      )}
    </header>
  );
};
