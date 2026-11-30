import React, { useEffect, useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { getSavedRecordsCountAsync } from '../utils/offlineHealthStore';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="Install VaidyaVani app"
        className="inline-flex min-h-[38px] sm:min-h-[44px] items-center gap-1.5 rounded-lg border border-white/30 bg-white/18 px-2 py-1.5 sm:px-3 sm:py-2 text-xs font-semibold text-white transition hover:bg-white/28 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
      >
        <Download className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline">Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Install VaidyaVani on iPhone"
          className="inline-flex min-h-[38px] sm:min-h-[44px] items-center gap-1.5 rounded-lg border border-white/25 bg-black/25 px-2 py-1.5 sm:px-2.5 text-xs font-medium text-white transition hover:bg-white/15 whitespace-nowrap shrink-0"
        >
          <Smartphone className="h-4 w-4 text-teal-200" />
          <span className="hidden sm:inline">Install</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
            <div className="w-full max-w-sm rounded-2xl border border-white/25 bg-[#062438]/95 p-6 text-white">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-white">
                  Install VaidyaVani on iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close guide"
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-teal-100/75 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-sm leading-relaxed text-teal-50/90">
                <li>1. Tap the <strong>Share</strong> icon in the Safari toolbar.</li>
                <li>2. Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>3. Open VaidyaVani anytime like a native health companion.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[44px] w-full rounded-xl bg-[#0F766E] py-2.5 text-sm font-semibold text-white transition hover:bg-[#115E59]"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    if (isOnline) return;
    let mounted = true;
    void getSavedRecordsCountAsync().then((count) => {
      if (mounted) setSavedCount(count);
    });
    return () => {
      mounted = false;
    };
  }, [isOnline]);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="vv-no-print fixed bottom-4 left-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-xl border border-amber-300/45 bg-amber-950/85 px-3.5 py-2 text-xs font-semibold text-amber-100 shadow-sm"
    >
      <WifiOff className="h-4 w-4 text-amber-300 shrink-0" />
      <span className="truncate">
        Offline Mode · {savedCount > 0 ? `${savedCount} encrypted item(s) ready` : 'On-device vault ready'}
      </span>
    </div>
  );
};
