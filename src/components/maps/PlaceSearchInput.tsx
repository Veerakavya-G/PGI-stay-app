import React, { useCallback, useEffect, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { Loader2, MapPin, RefreshCw, Search } from 'lucide-react';
import {
  useAutocompleteSuggestions,
  type AutocompleteSuggestionItem,
} from '../../hooks/useAutocompleteSuggestions';

export interface SelectedPlaceResult {
  label: string;
  area: string;
  address: string;
  lat: number;
  lng: number;
}

interface PlaceSearchInputProps {
  placeholder?: string;
  initialValue?: string;
  onSelectPlace: (place: SelectedPlaceResult) => void;
}

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

interface NominatimItem {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

const GooglePlacesSearchInput: React.FC<PlaceSearchInputProps> = ({
  placeholder = 'Search area or landmark (e.g., Pallavaram, Guindy, OMR Chennai)',
  initialValue = '',
  onSelectPlace,
}) => {
  const placesLib = useMapsLibrary('places');
  const [queryText, setQueryText] = useState(initialValue);
  const [fetchingDetails, setFetchingDetails] = useState(false);

  const { suggestions, isLoading, error, retry, resetSession } =
    useAutocompleteSuggestions(queryText, 'IN');

  const handleSuggestionClick = useCallback(
    async (suggestion: AutocompleteSuggestionItem) => {
      if (!placesLib || !suggestion.placePrediction) return;
      const prediction = suggestion.placePrediction;
      const place = prediction.toPlace();
      setFetchingDetails(true);
      try {
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location'],
        });
        const loc = place.location;
        if (loc) {
          const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
          const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
          const formatted = place.formattedAddress || prediction.text.text;
          const display = place.displayName || prediction.mainText?.text || formatted.split(',')[0];
          onSelectPlace({
            label: display,
            area: display,
            address: formatted,
            lat,
            lng,
          });
          setQueryText(display);
        }
        resetSession();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('OVER_QUERY_LIMIT') || msg.includes('429')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        console.error('Place detail fetch halted:', err);
      } finally {
        setFetchingDetails(false);
      }
    },
    [placesLib, onSelectPlace, resetSession]
  );

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="w-4 h-4 text-[#54665A] dark:text-[#9DB0A2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder={placeholder}
          className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm text-[#142218] dark:text-[#F2F5F0] placeholder:text-[#54665A]/70 dark:placeholder:text-[#9DB0A2]/70 focus:outline-none focus:ring-2 focus:ring-[#1E4D2B] dark:focus:ring-[#3D9A59]"
        />
        {(isLoading || fetchingDetails) && (
          <Loader2 className="w-4 h-4 animate-spin text-[#1E4D2B] dark:text-[#3D9A59] absolute right-3.5 top-1/2 -translate-y-1/2" />
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-900 dark:text-amber-200"
        >
          <span>Location search could not reach Google Places. Use a preset below or retry.</span>
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center gap-1 font-semibold underline shrink-0"
          >
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        </div>
      )}

      {suggestions.length > 0 && (
        <ul className="rounded-xl border border-[#E2E7DC] dark:border-[#24352B] bg-white dark:bg-[#15211A] divide-y divide-[#E2E7DC] dark:divide-[#24352B] overflow-hidden shadow-sm">
          {suggestions.slice(0, 5).map((suggestion) => {
            const pred = suggestion.placePrediction;
            if (!pred) return null;
            return (
              <li key={pred.placeId || pred.text.text}>
                <button
                  type="button"
                  onClick={() => void handleSuggestionClick(suggestion)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 text-left flex items-start gap-2.5 hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23] transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#1E4D2B] dark:text-[#3D9A59] mt-0.5 shrink-0" />
                  <span className="text-sm text-[#142218] dark:text-[#F2F5F0] leading-snug">
                    {pred.text.text}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

const OsmPlaceSearchInput: React.FC<PlaceSearchInputProps> = ({
  placeholder = 'Search area or landmark (e.g., Pallavaram, Guindy, OMR Chennai)',
  initialValue = '',
  onSelectPlace,
}) => {
  const [queryText, setQueryText] = useState(initialValue);
  const [results, setResults] = useState<NominatimItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const trimmed = queryText.trim();
    if (trimmed.length < 3) {
      setResults([]);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=5&q=${encodeURIComponent(trimmed)}`
        );
        if (!res.ok) throw new Error('Search unavailable');
        const data = (await res.json()) as NominatimItem[];
        if (!cancelled) setResults(data);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [queryText]);

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="w-4 h-4 text-[#54665A] dark:text-[#9DB0A2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder={placeholder}
          className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm text-[#142218] dark:text-[#F2F5F0] placeholder:text-[#54665A]/70 dark:placeholder:text-[#9DB0A2]/70 focus:outline-none focus:ring-2 focus:ring-[#1E4D2B] dark:focus:ring-[#3D9A59]"
        />
        {loading && (
          <Loader2 className="w-4 h-4 animate-spin text-[#1E4D2B] dark:text-[#3D9A59] absolute right-3.5 top-1/2 -translate-y-1/2" />
        )}
      </div>

      {results.length > 0 && (
        <ul className="rounded-xl border border-[#E2E7DC] dark:border-[#24352B] bg-white dark:bg-[#15211A] divide-y divide-[#E2E7DC] dark:divide-[#24352B] overflow-hidden shadow-sm">
          {results.map((item) => {
            const area = item.display_name.split(',')[0].trim();
            return (
              <li key={item.place_id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectPlace({
                      label: area,
                      area,
                      address: item.display_name,
                      lat: Number(item.lat),
                      lng: Number(item.lon),
                    });
                    setQueryText(area);
                    setResults([]);
                  }}
                  className="w-full min-h-[44px] px-3.5 py-2.5 text-left flex items-start gap-2.5 hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23] transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#1E4D2B] dark:text-[#3D9A59] mt-0.5 shrink-0" />
                  <span className="text-sm text-[#142218] dark:text-[#F2F5F0] leading-snug">
                    {item.display_name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export const PlaceSearchInput: React.FC<PlaceSearchInputProps> = (props) => {
  if (MAPS_API_KEY) {
    return <GooglePlacesSearchInput {...props} />;
  }
  return <OsmPlaceSearchInput {...props} />;
};
