import React from 'react';
import { Crosshair, Loader2, MapPin, X } from 'lucide-react';
import { CHENNAI_PRESET_LOCATIONS } from '../../data/seedPgs';
import { LocationPoint } from '../../types/pg';
import { PlaceSearchInput } from '../maps/PlaceSearchInput';

interface ChangeLocationModalProps {
  currentLocation: LocationPoint;
  detectingGps: boolean;
  onDetectGps: () => void;
  onSelectLocation: (loc: LocationPoint) => void;
  onClose: () => void;
}

export const ChangeLocationModal: React.FC<ChangeLocationModalProps> = ({
  currentLocation,
  detectingGps,
  onDetectGps,
  onSelectLocation,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] overflow-hidden shadow-2xl">
        <div className="w-10 h-1.5 rounded-full bg-[#E2E7DC] dark:bg-[#24352B] mx-auto mt-3 sm:hidden" />
        <div className="px-5 py-4 border-b border-[#E2E7DC] dark:border-[#24352B] flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-bold">Change Location</h2>
            <p className="text-xs text-[#54665A] dark:text-[#9DB0A2]">
              Current: {currentLocation.label}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close change location"
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
          <button
            type="button"
            onClick={() => {
              onDetectGps();
              onClose();
            }}
            disabled={detectingGps}
            className="w-full min-h-[48px] px-4 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60"
          >
            {detectingGps ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Crosshair className="w-4 h-4 text-[#F59E0B]" />
            )}
            Use My Current GPS Location
          </button>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#54665A] dark:text-[#9DB0A2]">
              Search Place via Google Maps Places
            </label>
            <PlaceSearchInput
              placeholder="Type any area or city (e.g., Pallavaram, T. Nagar, Coimbatore)"
              onSelectPlace={(p) => {
                onSelectLocation({
                  label: p.label,
                  area: p.area,
                  lat: p.lat,
                  lng: p.lng,
                  source: 'search',
                });
                onClose();
              }}
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#54665A] dark:text-[#9DB0A2]">
              Quick Areas & Test Locations
            </p>
            <div className="divide-y divide-[#E2E7DC] dark:divide-[#24352B] rounded-xl border border-[#E2E7DC] dark:border-[#24352B] overflow-hidden">
              {CHENNAI_PRESET_LOCATIONS.map((loc) => (
                <button
                  key={loc.label}
                  type="button"
                  onClick={() => {
                    onSelectLocation(loc);
                    onClose();
                  }}
                  className="w-full min-h-[52px] px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MapPin className="w-4 h-4 text-[#1E4D2B] dark:text-[#3D9A59] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#142218] dark:text-[#F2F5F0] truncate">
                        {loc.label}
                      </p>
                      <p className="text-[11px] font-mono text-[#54665A] dark:text-[#9DB0A2] tabular-nums">
                        {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                      </p>
                    </div>
                  </div>
                  {currentLocation.area === loc.area && (
                    <span className="text-xs font-semibold text-[#D97706] dark:text-[#F59E0B] shrink-0">
                      Active
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
