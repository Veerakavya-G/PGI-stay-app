import React from 'react';
import { Check, Star, X } from 'lucide-react';
import { formatRentRange } from '../../data/seedPgs';
import { PGHostel } from '../../types/pg';
import { SafeImage } from '../SafeImage';

interface CompareModalProps {
  pgs: PGHostel[];
  onClose: () => void;
  onRemove: (pgId: string) => void;
  onOpenDetails: (pg: PGHostel) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  pgs,
  onClose,
  onRemove,
  onOpenDetails,
}) => {
  const allAmenities = Array.from(new Set(pgs.flatMap((p) => p.features)));

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-5xl max-h-[90vh] bg-white dark:bg-[#15211A] rounded-t-3xl sm:rounded-2xl border border-[#E2E7DC] dark:border-[#24352B] flex flex-col overflow-hidden shadow-2xl">
        <div className="w-10 h-1.5 rounded-full bg-[#E2E7DC] dark:bg-[#24352B] mx-auto mt-3 sm:hidden" />
        <div className="px-5 py-4 border-b border-[#E2E7DC] dark:border-[#24352B] flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#142218] dark:text-[#F2F5F0]">
              Side-by-Side PG Comparison ({pgs.length})
            </h2>
            <p className="text-xs text-[#54665A] dark:text-[#9DB0A2]">
              Compare monthly rent, sharing options, AC/Non-AC, food, features, and location.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-auto flex-1 p-5">
          <table className="w-full border-collapse text-left text-sm min-w-[560px]">
            <thead>
              <tr className="border-b border-[#E2E7DC] dark:border-[#24352B]">
                <th className="py-3 pr-4 w-36 text-xs font-semibold text-[#54665A] dark:text-[#9DB0A2] align-top">
                  Criteria
                </th>
                {pgs.map((pg) => (
                  <th key={pg.id} className="py-3 px-3 align-top min-w-[200px]">
                    <div className="space-y-2">
                      <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-[#E2E7DC] dark:border-[#24352B]">
                        <SafeImage src={pg.photos[0] || ''} alt={pg.name} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => onRemove(pg.id)}
                          aria-label={`Remove ${pg.name} from compare`}
                          className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-black/65 text-white flex items-center justify-center hover:bg-black/80"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenDetails(pg);
                        }}
                        className="font-display font-bold text-sm text-left text-[#142218] dark:text-[#F2F5F0] hover:text-[#1E4D2B] dark:hover:text-[#3D9A59]"
                      >
                        {pg.name}
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E7DC] dark:divide-[#24352B]">
              <tr>
                <td className="py-3 pr-4 text-xs font-semibold text-[#54665A] dark:text-[#9DB0A2]">
                  Rent Range
                </td>
                {pgs.map((pg) => (
                  <td
                    key={pg.id}
                    className="py-3 px-3 font-mono font-semibold text-[#1E4D2B] dark:text-[#3D9A59] tabular-nums"
                  >
                    {formatRentRange(pg.rentMin, pg.rentMax)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-xs font-semibold text-[#54665A] dark:text-[#9DB0A2]">
                  Location
                </td>
                {pgs.map((pg) => (
                  <td key={pg.id} className="py-3 px-3 text-xs text-[#142218] dark:text-[#F2F5F0]">
                    <span className="font-semibold">{pg.area}</span> — {pg.address}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-xs font-semibold text-[#54665A] dark:text-[#9DB0A2]">
                  Gender Type
                </td>
                {pgs.map((pg) => (
                  <td key={pg.id} className="py-3 px-3 font-medium">
                    {pg.gender}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-xs font-semibold text-[#54665A] dark:text-[#9DB0A2]">
                  Sharing Options
                </td>
                {pgs.map((pg) => (
                  <td key={pg.id} className="py-3 px-3">
                    {pg.sharingTypes.join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-xs font-semibold text-[#54665A] dark:text-[#9DB0A2]">
                  AC / Non-AC
                </td>
                {pgs.map((pg) => (
                  <td key={pg.id} className="py-3 px-3 font-medium">
                    {pg.roomType}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-xs font-semibold text-[#54665A] dark:text-[#9DB0A2]">
                  Food
                </td>
                {pgs.map((pg) => (
                  <td key={pg.id} className="py-3 px-3 font-medium">
                    {pg.food}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-xs font-semibold text-[#54665A] dark:text-[#9DB0A2]">
                  Rating
                </td>
                {pgs.map((pg) => (
                  <td key={pg.id} className="py-3 px-3 font-mono tabular-nums">
                    {pg.ratingCount > 0 ? (
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                        {pg.ratingAvg.toFixed(1)} ({pg.ratingCount})
                      </span>
                    ) : (
                      'New listing'
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-xs font-semibold text-[#54665A] dark:text-[#9DB0A2]">
                  Contact
                </td>
                {pgs.map((pg) => (
                  <td key={pg.id} className="py-3 px-3 font-mono text-xs tabular-nums">
                    +91 {pg.contact}
                  </td>
                ))}
              </tr>
              {allAmenities.map((amenity) => (
                <tr key={amenity}>
                  <td className="py-2.5 pr-4 text-xs text-[#54665A] dark:text-[#9DB0A2]">
                    {amenity}
                  </td>
                  {pgs.map((pg) => (
                    <td key={pg.id} className="py-2.5 px-3">
                      {pg.features.includes(amenity) ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1E4D2B] dark:text-[#3D9A59]">
                          <Check className="w-4 h-4" /> Included
                        </span>
                      ) : (
                        <span className="text-xs text-[#54665A]/50 dark:text-[#9DB0A2]/50">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
