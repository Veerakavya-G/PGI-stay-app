import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { PG_ASSETS } from '../../data/seedPgs';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  useEffect(() => {
    const timer = window.setTimeout(onFinish, 1800);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#1E4D2B] text-white px-6 text-center">
      <div className="max-w-sm w-full flex flex-col items-center space-y-6">
        <div className="w-24 h-24 rounded-3xl overflow-hidden shadow-xl border-2 border-white/20 bg-[#15381F]">
          <img
            src={PG_ASSETS.appIcon}
            alt="PGI Stay emblem"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">
            PGI Stay
          </h1>
          <p className="text-sm text-white/80 leading-relaxed">
            Discover verified Paying Guest hostels near your campus or workplace, compare amenities, and stay inspired every morning.
          </p>
        </div>

        <div className="w-36 h-1 rounded-full bg-white/15 overflow-hidden">
          <div className="h-full w-2/3 rounded-full bg-[#F59E0B] animate-pulse" />
        </div>

        <button
          type="button"
          onClick={onFinish}
          className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#1E4D2B] font-semibold text-sm hover:bg-[#F7F8F4] transition-colors"
        >
          Continue to App
          <ArrowRight className="w-4 h-4" />
        </button>

        <p className="text-xs text-white/60 pt-4">
          Plant Green Inertia Private Limited · Chennai
        </p>
      </div>
    </div>
  );
};
