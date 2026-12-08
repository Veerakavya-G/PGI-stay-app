import React, { useState } from 'react';
import { Check, Copy, Link2, MapPin, MessageCircle, Star, X } from 'lucide-react';
import { formatRentRange } from '../../data/seedPgs';
import { PGHostel } from '../../types/pg';
import { SafeImage } from '../SafeImage';

interface SharePGModalProps {
  pg: PGHostel;
  onClose: () => void;
}

export const SharePGModal: React.FC<SharePGModalProps> = ({ pg, onClose }) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const shareUrl = `${window.location.origin}${window.location.pathname}?pg=${encodeURIComponent(pg.id)}`;
  const shareText = `Check out ${pg.name} in ${pg.area} (${pg.gender}, ${pg.roomType}, ${pg.food}) — ${formatRentRange(
    pg.rentMin,
    pg.rentMax
  )}/mo on PGI Stay: ${shareUrl}`;

  const copyText = async (text: string, setFlag: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      setFlag(true);
      window.setTimeout(() => setFlag(false), 2000);
    } catch {
      // Clipboard API fallback
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] overflow-hidden shadow-2xl">
        <div className="w-10 h-1.5 rounded-full bg-[#E2E7DC] dark:bg-[#24352B] mx-auto mt-3 sm:hidden" />
        <div className="px-5 py-4 border-b border-[#E2E7DC] dark:border-[#24352B] flex items-center justify-between">
          <h2 className="font-display text-base font-bold">Shareable PG Card</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Visual Share Card Preview */}
          <div className="rounded-2xl overflow-hidden border border-[#E2E7DC] dark:border-[#24352B] bg-[#F7F8F4] dark:bg-[#0D1510]">
            <div className="aspect-[16/9] w-full overflow-hidden relative">
              <SafeImage src={pg.photos[0] || ''} alt={pg.name} className="w-full h-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/75 to-transparent" />
              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-xs text-white font-semibold">
                <span>PGI Stay Verified</span>
                {pg.ratingCount > 0 && (
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    {pg.ratingAvg.toFixed(1)}
                  </span>
                )}
              </div>
            </div>
            <div className="p-4 space-y-1.5">
              <h3 className="font-display font-bold text-base text-[#142218] dark:text-[#F2F5F0]">
                {pg.name}
              </h3>
              <p className="text-xs text-[#54665A] dark:text-[#9DB0A2] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#3D9A59]" />
                {pg.area} · {pg.gender} · {pg.roomType} · {pg.food}
              </p>
              <p className="font-mono text-sm font-bold text-[#1E4D2B] dark:text-[#3D9A59] tabular-nums pt-1">
                {formatRentRange(pg.rentMin, pg.rentMax)} / month
              </p>
            </div>
          </div>

          {/* Deep Link Copy Box */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#54665A] dark:text-[#9DB0A2]">
              Direct PG Invite Link
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 min-h-[44px] px-3 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-xs font-mono text-[#54665A] dark:text-[#9DB0A2]"
              />
              <button
                type="button"
                onClick={() => void copyText(shareUrl, setCopiedLink)}
                className="min-h-[44px] px-3.5 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                {copiedLink ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
                {copiedLink ? 'Copied' : 'Copy Link'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => void copyText(shareText, setCopiedSummary)}
              className="min-h-[44px] px-3 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
            >
              {copiedSummary ? <Check className="w-4 h-4 text-[#1E4D2B]" /> : <Copy className="w-4 h-4" />}
              {copiedSummary ? 'Card Copied' : 'Copy Invite Text'}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-3 rounded-xl bg-[#D97706] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-95"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Share
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
