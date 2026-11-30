import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { LanguageWelcomeScreen } from './components/LanguageWelcomeScreen';
import { OfflineIndicator } from './components/PWAInstallButton';
import { PeacockBackground } from './components/PeacockBackground';
import { SymptomTranslatorModule } from './components/modules/SymptomTranslatorModule';
import {
  DEFAULT_LANGUAGE_CODE,
  ENGLISH_BASE_STRINGS,
  getLanguageByCode,
  getLocalizedStrings,
} from './data/languages';
import { useHealingVoice } from './hooks/useHealingVoice';
import type { IndianLanguage, SavedHealthRecord } from './types/healthcare';
import {
  purgeAllEncryptedVaultData,
  purgeLegacyPrototypeStateOnce,
} from './utils/deviceCryptoVault';
import { clearAllSessionInquiryCaches } from './utils/instantCache';

export default function App() {
  const [selectedLanguage, setSelectedLanguage] = useState<IndianLanguage>(() => {
    try {
      const savedCode = localStorage.getItem('vaidyavani_preferred_lang');
      return getLanguageByCode(savedCode || DEFAULT_LANGUAGE_CODE);
    } catch {
      return getLanguageByCode(DEFAULT_LANGUAGE_CODE);
    }
  });
  const [hasChosenLanguage, setHasChosenLanguage] = useState(false);
  const [transitionKey, setTransitionKey] = useState(0);
  const [activeSessionRecords, setActiveSessionRecords] = useState<SavedHealthRecord[]>([]);
  const [vaultEpoch, setVaultEpoch] = useState(0);

  const voice = useHealingVoice();
  const strings = getLocalizedStrings(selectedLanguage.code);

  const beginRigidNewSession = useCallback(() => {
    voice.clearTransientAudioCache();
    clearAllSessionInquiryCaches();
    setActiveSessionRecords([]);
  }, [voice]);

  const handleClearAllLocalHealthData = useCallback(async () => {
    voice.clearTransientAudioCache();
    clearAllSessionInquiryCaches();
    await purgeAllEncryptedVaultData();
    if (typeof window !== 'undefined' && 'caches' in window) {
      try {
        const cacheNames = await window.caches.keys();
        await Promise.all(cacheNames.map((name) => window.caches.delete(name)));
      } catch {
        // Ignore Cache Storage API restrictions
      }
    }
    setActiveSessionRecords([]);
    setTransitionKey((k) => k + 1);
    setVaultEpoch((e) => e + 1);
  }, [voice]);

  const registerSessionRecord = useCallback((record: SavedHealthRecord) => {
    setActiveSessionRecords((prev) => [
      record,
      ...prev.filter((r) => r.id !== record.id),
    ]);
  }, []);

  useEffect(() => {
    void purgeLegacyPrototypeStateOnce();
  }, []);

  useEffect(() => {
    document.documentElement.lang = selectedLanguage.code;
  }, [selectedLanguage]);

  const handleSelectLanguage = (lang: IndianLanguage) => {
    if (lang.code !== selectedLanguage.code) {
      beginRigidNewSession();
      setTransitionKey((k) => k + 1);
    } else {
      voice.stop();
    }
    setSelectedLanguage(lang);
    try {
      localStorage.setItem('vaidyavani_preferred_lang', lang.code);
    } catch {
      // Ignore storage error
    }
  };

  const handleChooseOpeningLanguage = (lang: IndianLanguage) => {
    handleSelectLanguage(lang);
    setHasChosenLanguage(true);
    setTransitionKey((k) => k + 1);
  };

  const isEnglish = selectedLanguage.code === 'en';

  return (
    <div className="relative min-h-screen overflow-x-clip text-stone-900 pb-10 print:min-h-0 print:bg-white print:pb-0">
      <PeacockBackground
        scene={hasChosenLanguage ? 'symptoms' : 'language'}
        transitionKey={transitionKey}
      />

      <div className="relative z-10">
        <Header
          selectedLanguage={selectedLanguage}
          onSelectLanguage={handleSelectLanguage}
          showLanguageSelector={hasChosenLanguage}
          cosmosBlack={!hasChosenLanguage}
          onClearAllLocalData={handleClearAllLocalHealthData}
        />

        <main className="mx-auto max-w-6xl px-3 pt-4 sm:px-6 sm:pt-7 print:max-w-none print:p-0">
          {!hasChosenLanguage ? (
            <LanguageWelcomeScreen
              currentLanguage={selectedLanguage}
              onChooseLanguage={handleChooseOpeningLanguage}
            />
          ) : (
            <>
              <section className="vv-no-print mb-6 space-y-2">
                <h1
                  dir={selectedLanguage.rtl ? 'rtl' : 'ltr'}
                  className="font-display text-xl font-bold tracking-tight text-white sm:text-3xl text-balance"
                >
                  {strings.heroTitle}
                </h1>
                {!isEnglish && (
                  <p className="text-sm font-medium text-teal-100/90 sm:text-base">
                    {ENGLISH_BASE_STRINGS.heroTitle}
                  </p>
                )}
              </section>

              <SymptomTranslatorModule
                key={`symptoms-${vaultEpoch}`}
                language={selectedLanguage}
                voice={voice}
                activeSessionRecords={activeSessionRecords}
                onActiveRecordUpdate={registerSessionRecord}
                onBeginNewSession={beginRigidNewSession}
              />
            </>
          )}
        </main>

        <OfflineIndicator />
      </div>
    </div>
  );
}
