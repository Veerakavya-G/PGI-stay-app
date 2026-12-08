import React, { useState } from 'react';
import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  MapMouseEvent,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { MapPin, Navigation } from 'lucide-react';
import { formatRentRange } from '../../data/seedPgs';
import { PGHostel } from '../../types/pg';

interface PGMarkerItemProps {
  pg: PGHostel;
  isSelected: boolean;
  isFeatured?: boolean;
  onSelect: (pg: PGHostel) => void;
  onOpenDetails?: (pg: PGHostel) => void;
}

const PGMarkerItem: React.FC<PGMarkerItemProps> = ({
  pg,
  isSelected,
  isFeatured,
  onSelect,
  onOpenDetails,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: pg.lat, lng: pg.lng }}
        title={`${pg.name} — ${formatRentRange(pg.rentMin, pg.rentMax)}`}
        onClick={() => onSelect(pg)}
      >
        <Pin
          background={isFeatured ? '#D97706' : '#1E4D2B'}
          borderColor={isFeatured ? '#92400E' : '#113019'}
          glyphColor="#FFFFFF"
          scale={isSelected ? 1.25 : 1.05}
        />
      </AdvancedMarker>
      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={250} onCloseClick={() => onSelect(pg)}>
          <div className="p-1 text-[#142218] space-y-1.5">
            <p className="font-semibold text-sm leading-tight">{pg.name}</p>
            <p className="text-xs text-[#54665A]">{pg.area} · {pg.gender} · {pg.roomType}</p>
            <p className="text-xs font-mono font-semibold text-[#1E4D2B] tabular-nums">
              {formatRentRange(pg.rentMin, pg.rentMax)}/mo
            </p>
            {onOpenDetails && (
              <button
                type="button"
                onClick={() => onOpenDetails(pg)}
                className="mt-1 w-full py-1.5 px-3 rounded-lg bg-[#1E4D2B] text-white text-xs font-medium hover:bg-[#15381F] transition-colors"
              >
                View PG Details
              </button>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface PGMapViewProps {
  pgs: PGHostel[];
  center: { lat: number; lng: number };
  zoom?: number;
  heightClass?: string;
  featuredPgId?: string;
  userLocation?: { lat: number; lng: number } | null;
  onOpenDetails?: (pg: PGHostel) => void;
  pickerMode?: boolean;
  pickedCoords?: { lat: number; lng: number };
  onPickCoords?: (coords: { lat: number; lng: number }) => void;
}

export const PGMapView: React.FC<PGMapViewProps> = ({
  pgs,
  center,
  zoom = 12,
  heightClass = 'h-[340px]',
  featuredPgId,
  userLocation,
  onOpenDetails,
  pickerMode = false,
  pickedCoords,
  onPickCoords,
}) => {
  const [selectedPgId, setSelectedPgId] = useState<string | null>(null);
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const handleMapClick = (event: MapMouseEvent) => {
    if (!pickerMode || !onPickCoords || !event.detail.latLng) return;
    onPickCoords({
      lat: Number(event.detail.latLng.lat.toFixed(5)),
      lng: Number(event.detail.latLng.lng.toFixed(5)),
    });
  };

  if (!apiKey) {
    return (
      <div
        className={`${heightClass} w-full rounded-2xl border border-[#E2E7DC] dark:border-[#24352B] bg-[#F1F4EC] dark:bg-[#15211A] flex flex-col items-center justify-center p-6 text-center gap-2`}
      >
        <MapPin className="w-7 h-7 text-[#1E4D2B] dark:text-[#3D9A59]" />
        <p className="text-sm font-semibold text-[#142218] dark:text-[#F2F5F0]">
          Google Maps Preview Unavailable
        </p>
        <p className="text-xs text-[#54665A] dark:text-[#9DB0A2] max-w-xs">
          Enable VITE_GOOGLE_MAPS_API_KEY to render interactive pins for {pgs.length} PG locations.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`${heightClass} w-full rounded-2xl overflow-hidden border border-[#E2E7DC] dark:border-[#24352B] relative bg-[#EEF2E9] dark:bg-[#131F18]`}
    >
      <GoogleMap
        key={`${center.lat.toFixed(3)}-${center.lng.toFixed(3)}-${zoom}`}
        mapId="DEMO_MAP_ID"
        defaultCenter={center}
        defaultZoom={zoom}
        gestureHandling="greedy"
        disableDefaultUI={false}
        streetViewControl={false}
        mapTypeControl={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        onClick={handleMapClick}
        style={{ width: '100%', height: '100%' }}
      >
        {userLocation && !pickerMode && (
          <AdvancedMarker position={userLocation} title="Your active location">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#D97706] text-white border-2 border-white shadow-md">
              <Navigation className="w-4 h-4" />
            </div>
          </AdvancedMarker>
        )}

        {pickerMode && pickedCoords && (
          <AdvancedMarker position={pickedCoords} title="Selected PG hostel location">
            <Pin background="#D97706" borderColor="#92400E" glyphColor="#FFFFFF" scale={1.25} />
          </AdvancedMarker>
        )}

        {!pickerMode &&
          pgs.map((pg) => (
            <PGMarkerItem
              key={pg.id}
              pg={pg}
              isFeatured={pg.id === featuredPgId}
              isSelected={selectedPgId === pg.id}
              onSelect={(clicked) =>
                setSelectedPgId((prev) => (prev === clicked.id ? null : clicked.id))
              }
              onOpenDetails={onOpenDetails}
            />
          ))}
      </GoogleMap>

      {pickerMode && (
        <div className="absolute bottom-3 left-3 right-3 pointer-events-none flex justify-center">
          <div className="bg-white/95 dark:bg-[#15211A]/95 backdrop-blur-sm border border-[#E2E7DC] dark:border-[#24352B] rounded-xl px-3 py-1.5 text-xs text-[#142218] dark:text-[#F2F5F0] shadow-sm">
            Tap anywhere on the map to pin your PG coordinates
          </div>
        </div>
      )}
    </div>
  );
};
