import { useCallback, useEffect, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';

export interface PlaceLocationLike {
  lat: (() => number) | number;
  lng: (() => number) | number;
}

export interface PlaceInstanceLike {
  displayName?: string | null;
  formattedAddress?: string | null;
  location?: PlaceLocationLike | null;
  fetchFields: (options: { fields: string[] }) => Promise<unknown>;
}

export interface AutocompletePredictionLike {
  placeId?: string;
  text: { text: string };
  mainText?: { text: string };
  toPlace: () => PlaceInstanceLike;
}

export interface AutocompleteSuggestionItem {
  placePrediction?: AutocompletePredictionLike | null;
}

interface AutocompleteRequestLike {
  input: string;
  includedRegionCodes?: string[];
  sessionToken?: unknown;
}

interface PlacesLibraryLike {
  AutocompleteSessionToken: new () => unknown;
  AutocompleteSuggestion: {
    fetchAutocompleteSuggestions: (
      request: AutocompleteRequestLike
    ) => Promise<{ suggestions?: AutocompleteSuggestionItem[] }>;
  };
}

export interface UseAutocompleteReturn {
  suggestions: AutocompleteSuggestionItem[];
  isLoading: boolean;
  error: Error | null;
  retry: () => void;
  resetSession: () => void;
}

export function useAutocompleteSuggestions(
  inputString: string,
  region: string = 'IN'
): UseAutocompleteReturn {
  const placesLib = useMapsLibrary('places') as unknown as PlacesLibraryLike | null;

  const sessionTokenRef = useRef<unknown>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);

  const [suggestions, setSuggestions] = useState<AutocompleteSuggestionItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const trimmed = inputString.trim();

  useEffect(() => {
    if (!placesLib) return;

    if (trimmed.length < 2) {
      lastFetchedKeyRef.current = null;
      setSuggestions((prev) => (prev.length > 0 ? [] : prev));
      setError(null);
      setIsLoading(false);
      return;
    }

    const requestKey = `${trimmed}::${region}::${retryCount}`;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    let completed = false;

    const timerId = window.setTimeout(() => {
      if (cancelled) return;
      lastFetchedKeyRef.current = requestKey;

      const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
      if (!sessionTokenRef.current) {
        sessionTokenRef.current = new AutocompleteSessionToken();
      }

      const request: AutocompleteRequestLike = {
        input: trimmed,
        includedRegionCodes: [region.toLowerCase()],
        sessionToken: sessionTokenRef.current,
      };

      setIsLoading(true);
      setError(null);

      AutocompleteSuggestion.fetchAutocompleteSuggestions(request)
        .then((res) => {
          if (cancelled) return;
          completed = true;
          setSuggestions(res.suggestions ?? []);
          setIsLoading(false);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          completed = true;
          setSuggestions([]);
          setIsLoading(false);
          const message = err instanceof Error ? err.message : String(err);
          if (
            message.includes('RESOURCE_EXHAUSTED') ||
            message.includes('OVER_QUERY_LIMIT') ||
            message.includes('429')
          ) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          setError(err instanceof Error ? err : new Error(message));
          console.error('Autocomplete request failed:', err);
        });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      if (!completed) {
        if (lastFetchedKeyRef.current === requestKey) {
          lastFetchedKeyRef.current = null;
        }
        setIsLoading(false);
      }
    };
  }, [placesLib, trimmed, region, retryCount]);

  const retry = useCallback(() => {
    lastFetchedKeyRef.current = null;
    setError(null);
    setRetryCount((c) => c + 1);
  }, []);

  const resetSession = useCallback(() => {
    sessionTokenRef.current = null;
    lastFetchedKeyRef.current = null;
    setError(null);
    setSuggestions([]);
    setIsLoading(false);
  }, []);

  return {
    suggestions,
    isLoading,
    error,
    retry,
    resetSession,
  };
}
