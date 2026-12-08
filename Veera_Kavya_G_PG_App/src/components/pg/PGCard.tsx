import React from 'react';
import { Award, GitCompareArrows, Heart, MapPin, Phone, Share2, Star } from 'lucide-react';
import { formatRentRange } from '../../data/seedPgs';
import { PGHostel } from '../../types/pg';
import { SafeImage } from '../SafeImage';

interface PGCardProps {
  pg: PGHostel;
  distanceKm?: number;
  isFavourite: boolean;
  isCompared: boolean;
  isPgOfWeek?: boolean;
  onToggleFavourite: (pgId: string) => void;
  onToggleCompare: (pgId: string) => void;
  onOpenDetails: (pg: PGHostel) => void;
  onShare: (pg: PGHostel) => void;
}

export const PGCard: React.FC<PGCardProps> = ({
  pg,
  distanceKm,
  isFavourite,
  isCompared,
  isPgOfWeek = false,
  onToggleFavourite,
  onToggleCompare,
  onOpenDetails,
  onShare,
}) => {
  return (
    <article className="group rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] overflow-hidden shadow-sm hover:border-[#1E4D2B]/40 dark:hover:border-[#3D9A59]/50 transition-colors flex flex-col">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EEF2E9] dark:bg-[#0D1510]">
        <button
          type="button"
          onClick={() => onOpenDetails(pg)}
          className="w-full h-full block text-left focus-visible:outline-none"
        >
          <SafeImage
            src={pg.photos[0] || ''}
            alt={`${pg.name} in ${pg.area}`}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
          />
        </button>

        {/* Measured bottom gradient scrim for photo caption */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onShare(pg)}
            aria-label={`Share ${pg.name}`}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/92 dark:bg-[#15211A]/90 backdrop-blur-sm text-[#142218] dark:text-[#F2F5F0] flex items-center justify-center shadow-sm hover:bg-white transition-colors"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onToggleFavourite(pg.id)}
            aria-label={isFavourite ? `Remove ${pg.name} from favourites` : `Add ${pg.name} to favourites`}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/92 dark:bg-[#15211A]/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-white transition-colors"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isFavourite
                  ? 'fill-[#D97706] text-[#D97706]'
                  : 'text-[#142218] dark:text-[#F2F5F0]'
              }`}
            />
          </button>
        </div>

        <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between text-xs text-white font-medium">
          <span className="truncate">
            {pg.photos.length} photos · {pg.area}
          </span>
          {pg.ratingCount > 0 && (
            <span className="inline-flex items-center gap-1 font-mono tabular-nums shrink-0">
              <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
              {pg.ratingAvg.toFixed(1)}
            </span>
          )}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          {isPgOfWeek && (
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D97706] dark:text-[#F59E0B]">
              <Award className="w-3.5 h-3.5" />
              PG of the Week
            </p>
          )}

          <button
            type="button"
            onClick={() => onOpenDetails(pg)}
            className="text-left block w-full"
          >
            <h3 className="font-display text-base font-bold text-[#142218] dark:text-[#F2F5F0] group-hover:text-[#1E4D2B] dark:group-hover:text-[#3D9A59] transition-colors line-clamp-1">
              {pg.name}
            </h3>
          </button>

          {/* Clean unboxed metadata per Zero-Pill discipline */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#54665A] dark:text-[#9DB0A2]">
            <span className="font-medium text-[#142218] dark:text-[#F2F5F0]">{pg.gender}</span>
            <span aria-hidden="true">·</span>
            <span>{pg.roomType}</span>
            <span aria-hidden="true">·</span>
            <span>{pg.food}</span>
            <span aria-hidden="true">·</span>
            <span>{pg.sharingTypes.join(', ')}</span>
          </div>

          <p className="flex items-start gap-1.5 text-xs text-[#54665A] dark:text-[#9DB0A2] pt-0.5">
            <MapPin className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#3D9A59] shrink-0 mt-0.5" />
            <span className="line-clamp-1">
              {pg.address}
              {typeof distanceKm === 'number' ? ` (${distanceKm} km away)` : ''}
            </span>
          </p>

          <p className="text-xs text-[#54665A] dark:text-[#9DB0A2] line-clamp-1">
            {pg.features.slice(0, 4).join(' · ')}
            {pg.features.length > 4 ? ` · +${pg.features.length - 4} more` : ''}
          </p>
        </div>

        <div className="pt-3 border-t border-[#E2E7DC] dark:border-[#24352B] flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] text-[#54665A] dark:text-[#9DB0A2]">Monthly rent</p>
            <p className="font-mono text-sm font-semibold text-[#1E4D2B] dark:text-[#3D9A59] tabular-nums">
              {formatRentRange(pg.rentMin, pg.rentMax)}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={`tel:${pg.contact}`}
              aria-label={`Call ${pg.name}`}
              className="min-h-[40px] min-w-[40px] rounded-xl border border-[#E2E7DC] dark:border-[#24352B] flex items-center justify-center text-[#142218] dark:text-[#F2F5F0] hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#1E4D2B] dark:text-[#3D9A59]" />
            </a>
            <button
              type="button"
              onClick={() => onToggleCompare(pg.id)}
              className={`min-h-[40px] px-3 rounded-xl text-xs font-medium border inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                isCompared
                  ? 'bg-[#D97706] text-white border-[#D97706]'
                  : 'border-[#E2E7DC] dark:border-[#24352B] text-[#142218] dark:text-[#F2F5F0] hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]'
              }`}
            >
              <GitCompareArrows className="w-3.5 h-3.5" />
              {isCompared ? 'Selected' : 'Compare'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
