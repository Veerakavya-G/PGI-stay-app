import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { X } from 'lucide-react';
import { formatRentRange } from '../../data/seedPgs';
import { PGHostel } from '../../types/pg';

interface LeafletFallbackMapProps {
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

function createPinIcon(color: string, borderColor: string, scale = 1): L.DivIcon {
  const size = Math.round(28 * scale);
  return L.divIcon({
    className: 'pgi-leaflet-pin',
    html: `<div style="
      width:${size}px;
      height:${size}px;
      background:${color};
      border:2.5px solid ${borderColor};
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      box-shadow:0 3px 8px rgba(0,0,0,0.3);
      display:flex;
      align-items:center;
      justify-content:center;
    "><div style="
      width:${Math.round(size * 0.34)}px;
      height:${Math.round(size * 0.34)}px;
      background:#ffffff;
      border-radius:50%;
    "></div></div>`,
    iconSize: [size, size],
    iconAnchor: [Math.round(size / 2), size],
  });
}

function createUserDotIcon(): L.DivIcon {
  return L.divIcon({
    className: 'pgi-leaflet-user-dot',
    html: `<div style="
      width:20px;
      height:20px;
      background:#D97706;
      border:3px solid #ffffff;
      border-radius:50%;
      box-shadow:0 2px 8px rgba(0,0,0,0.35);
    "></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

export const LeafletFallbackMap: React.FC<LeafletFallbackMapProps> = ({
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
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const onPickCoordsRef = useRef(onPickCoords);
  const [selectedPg, setSelectedPg] = useState<PGHostel | null>(null);

  useEffect(() => {
    onPickCoordsRef.current = onPickCoords;
  }, [onPickCoords]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng],
      zoom,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    if (pickerMode) {
      map.on('click', (e: L.LeafletMouseEvent) => {
        onPickCoordsRef.current?.({
          lat: Number(e.latlng.lat.toFixed(5)),
          lng: Number(e.latlng.lng.toFixed(5)),
        });
      });
    } else {
      map.on('click', () => {
        setSelectedPg(null);
      });
    }

    // Ensure proper tile sizing inside modals/tabs
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, [pickerMode]);

  // Update center & zoom smoothly
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setView([center.lat, center.lng], zoom, { animate: true });
  }, [center.lat, center.lng, zoom]);

  // Render PG markers, user location dot, or coordinate picker pin
  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    if (userLocation && !pickerMode) {
      L.marker([userLocation.lat, userLocation.lng], {
        icon: createUserDotIcon(),
        title: 'Your active location',
      }).addTo(group);
    }

    if (pickerMode && pickedCoords) {
      L.marker([pickedCoords.lat, pickedCoords.lng], {
        icon: createPinIcon('#D97706', '#92400E', 1.15),
        title: 'Selected PG hostel location',
      }).addTo(group);
      return;
    }

    pgs.forEach((pg) => {
      const isFeatured = pg.id === featuredPgId;
      const isSelected = selectedPg?.id === pg.id;
      const marker = L.marker([pg.lat, pg.lng], {
        icon: createPinIcon(
          isFeatured ? '#D97706' : '#1E4D2B',
          isFeatured ? '#92400E' : '#113019',
          isSelected ? 1.2 : 1
        ),
        title: `${pg.name} — ${formatRentRange(pg.rentMin, pg.rentMax)}`,
      });
      marker.on('click', () => {
        setSelectedPg((prev) => (prev?.id === pg.id ? null : pg));
      });
      marker.addTo(group);
    });
  }, [pgs, featuredPgId, userLocation, pickerMode, pickedCoords, selectedPg]);

  return (
    <div
      className={`${heightClass} w-full rounded-2xl overflow-hidden border border-[#E2E7DC] dark:border-[#24352B] relative bg-[#EEF2E9] dark:bg-[#131F18] z-0`}
    >
      <div ref={containerRef} className="w-full h-full z-0" />

      {!pickerMode && selectedPg && (
        <div className="absolute bottom-3 left-3 right-3 z-[400] flex justify-center pointer-events-none">
          <div className="pointer-events-auto w-full max-w-sm rounded-2xl bg-white/95 dark:bg-[#15211A]/95 backdrop-blur-md border border-[#E2E7DC] dark:border-[#24352B] p-3.5 shadow-xl text-[#142218] dark:text-[#F2F5F0]">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-display font-bold text-sm leading-tight truncate">
                  {selectedPg.name}
                </p>
                <p className="text-xs text-[#54665A] dark:text-[#9DB0A2] mt-0.5 truncate">
                  {selectedPg.area} · {selectedPg.gender} · {selectedPg.roomType}
                </p>
                <p className="text-xs font-mono font-semibold text-[#1E4D2B] dark:text-[#3D9A59] mt-1 tabular-nums">
                  {formatRentRange(selectedPg.rentMin, selectedPg.rentMax)}/mo
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPg(null)}
                aria-label="Close PG preview"
                className="min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {onOpenDetails && (
              <button
                type="button"
                onClick={() => onOpenDetails(selectedPg)}
                className="mt-2.5 w-full min-h-[38px] py-1.5 px-3 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-xs font-semibold hover:opacity-95 transition-opacity"
              >
                View PG Details
              </button>
            )}
          </div>
        </div>
      )}

      {pickerMode && (
        <div className="absolute bottom-3 left-3 right-3 z-[400] pointer-events-none flex justify-center">
          <div className="bg-white/95 dark:bg-[#15211A]/95 backdrop-blur-sm border border-[#E2E7DC] dark:border-[#24352B] rounded-xl px-3 py-1.5 text-xs text-[#142218] dark:text-[#F2F5F0] shadow-sm">
            Tap anywhere on the map to pin your PG coordinates
          </div>
        </div>
      )}
    </div>
  );
};
