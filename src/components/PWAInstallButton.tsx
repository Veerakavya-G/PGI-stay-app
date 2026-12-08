import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white font-medium whitespace-nowrap shrink-0 hover:opacity-95 transition-opacity ${
          compact ? 'min-h-[40px] px-3.5 py-2 text-xs' : 'min-h-[44px] px-4 py-2.5 text-sm w-full'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        Install App
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowIOSGuide(true)}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] bg-white dark:bg-[#15211A] text-[#142218] dark:text-[#F2F5F0] font-medium whitespace-nowrap shrink-0 hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23] transition-colors ${
          compact ? 'min-h-[40px] px-3 py-2 text-xs' : 'min-h-[44px] px-4 py-2.5 text-sm w-full'
        }`}
      >
        <Download className="w-4 h-4 shrink-0 text-[#1E4D2B] dark:text-[#3D9A59]" />
        {isIOS ? 'Install on iOS' : 'Add to Home Screen'}
      </button>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#142218] dark:text-[#F2F5F0]">
                Install PGI Stay on Mobile
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close install guide"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#54665A] dark:text-[#9DB0A2] hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-sm text-[#54665A] dark:text-[#9DB0A2]">
              <p className="font-medium text-[#142218] dark:text-[#F2F5F0]">iPhone / iPad (Safari)</p>
              <p className="flex items-start gap-2">
                <Share className="w-4 h-4 text-[#1E4D2B] dark:text-[#3D9A59] mt-0.5 shrink-0" />
                <span>Tap the Share icon in Safari, then choose Add to Home Screen.</span>
              </p>
              <p className="font-medium text-[#142218] dark:text-[#F2F5F0] pt-1">Android (Chrome)</p>
              <p>Open the browser menu (three dots) and tap Install App or Add to Home Screen.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-sm font-medium"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#D97706] px-3.5 py-2 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      Offline Mode — Cached PG data & daily quote active
    </div>
  );
};
