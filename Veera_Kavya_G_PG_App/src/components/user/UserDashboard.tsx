import React, { useMemo, useState } from 'react';
import {
  Award,
  GitCompareArrows,
  Heart,
  List,
  Map as MapIcon,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { formatRentRange, getDistanceKm, SHARING_OPTIONS } from '../../data/seedPgs';
import {
  FoodType,
  LocationPoint,
  PGFilterState,
  PGGenderType,
  PGHostel,
  UserTab,
} from '../../types/pg';
import { DailyQuoteCard } from '../DailyQuoteCard';
import { PGMapView } from '../maps/PGMapView';
import { PGCard } from '../pg/PGCard';

interface UserDashboardProps {
  activeTab: Exclude<UserTab, 'profile'>;
  pgs: PGHostel[];
  favouriteIds: string[];
  compareIds: string[];
  currentLocation: LocationPoint;
  pgOfWeek?: PGHostel;
  onOpenChangeLocation: () => void;
  onToggleFavourite: (pgId: string) => void;
  onToggleCompare: (pgId: string) => void;
  onOpenCompareModal: () => void;
  onOpenDetails: (pg: PGHostel) => void;
  onSharePg: (pg: PGHostel) => void;
  onTriggerQuoteAlert: () => void;
  onOpenWidgetStudio: () => void;
  onNavigateTab: (tab: UserTab) => void;
}

const NEARBY_RADIUS_KM = 15;

export const UserDashboard: React.FC<UserDashboardProps> = ({
  activeTab,
  pgs,
  favouriteIds,
  compareIds,
  currentLocation,
  pgOfWeek,
  onOpenChangeLocation,
  onToggleFavourite,
  onToggleCompare,
  onOpenCompareModal,
  onOpenDetails,
  onSharePg,
  onTriggerQuoteAlert,
  onOpenWidgetStudio,
  onNavigateTab,
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<PGFilterState>({
    search: '',
    gender: 'All',
    roomType: 'All',
    food: 'All',
    sharing: 'All',
    maxRent: 20000,
  });

  const pgsWithDistance = useMemo(
    () =>
      pgs.map((pg) => ({
        pg,
        distanceKm: getDistanceKm(currentLocation.lat, currentLocation.lng, pg.lat, pg.lng),
      })),
    [pgs, currentLocation.lat, currentLocation.lng]
  );

  const nearbyPgs = useMemo(
    () =>
      pgsWithDistance
        .filter((item) => item.distanceKm <= NEARBY_RADIUS_KM)
        .sort((a, b) => a.distanceKm - b.distanceKm),
    [pgsWithDistance]
  );

  const filteredAllPgs = useMemo(() => {
    return pgsWithDistance.filter(({ pg }) => {
      const q = filters.search.trim().toLowerCase();
      if (
        q &&
        !pg.name.toLowerCase().includes(q) &&
        !pg.area.toLowerCase().includes(q) &&
        !pg.address.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (filters.gender !== 'All' && pg.gender !== filters.gender) return false;
      if (filters.roomType !== 'All') {
        if (filters.roomType === 'AC' && pg.roomType === 'Non-AC') return false;
        if (filters.roomType === 'Non-AC' && pg.roomType === 'AC') return false;
      }
      if (filters.food !== 'All' && pg.food !== filters.food) return false;
      if (filters.sharing !== 'All' && !pg.sharingTypes.includes(filters.sharing)) return false;
      if (pg.rentMin > filters.maxRent) return false;
      return true;
    });
  }, [pgsWithDistance, filters]);

  const favouritePgs = useMemo(
    () => pgsWithDistance.filter(({ pg }) => favouriteIds.includes(pg.id)),
    [pgsWithDistance, favouriteIds]
  );

  const resetFilters = () =>
    setFilters({
      search: '',
      gender: 'All',
      roomType: 'All',
      food: 'All',
      sharing: 'All',
      maxRent: 20000,
    });

  // TAB 3: FAVOURITES (WITH SIDE-BY-SIDE COMPARE)
  if (activeTab === 'favourites') {
    return (
      <div className="space-y-6 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold">Saved Favourites</h1>
            <p className="text-sm text-[#54665A] dark:text-[#9DB0A2]">
              Select two or more PG hostels to compare rent, sharing, food, and amenities side by side.
            </p>
          </div>

          <button
            type="button"
            disabled={compareIds.length < 2}
            onClick={onOpenCompareModal}
            className="min-h-[44px] px-4 rounded-xl bg-[#D97706] text-white text-sm font-semibold inline-flex items-center gap-2 hover:opacity-95 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
          >
            <GitCompareArrows className="w-4 h-4" />
            Compare Selected ({compareIds.length})
          </button>
        </div>

        {favouritePgs.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-10 text-center space-y-3">
            <Heart className="w-9 h-9 text-[#D97706]/60 mx-auto" />
            <h2 className="font-display text-lg font-bold">No favourites saved yet</h2>
            <p className="text-sm text-[#54665A] dark:text-[#9DB0A2] max-w-sm mx-auto">
              Tap the heart icon on any PG hostel card to save it here for quick comparison.
            </p>
            <button
              type="button"
              onClick={() => onNavigateTab('all')}
              className="min-h-[44px] px-5 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-sm font-semibold"
            >
              Browse All PGs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {favouritePgs.map(({ pg, distanceKm }) => (
              <PGCard
                key={pg.id}
                pg={pg}
                distanceKm={distanceKm}
                isFavourite
                isCompared={compareIds.includes(pg.id)}
                isPgOfWeek={pgOfWeek?.id === pg.id}
                onToggleFavourite={onToggleFavourite}
                onToggleCompare={onToggleCompare}
                onOpenDetails={onOpenDetails}
                onShare={onSharePg}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // TAB 2: ALL PG (SEARCH + FILTERS + LIST/MAP TOGGLE)
  if (activeTab === 'all') {
    return (
      <div className="space-y-5 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold">All PG Hostels</h1>
            <p className="text-sm text-[#54665A] dark:text-[#9DB0A2]">
              Showing {filteredAllPgs.length} of {pgs.length} verified hostels
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex p-1 rounded-xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B]">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                  viewMode === 'list' ? 'bg-[#1E4D2B] text-white' : 'text-[#54665A] dark:text-[#9DB0A2]'
                }`}
              >
                <List className="w-3.5 h-3.5" /> List
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                  viewMode === 'map' ? 'bg-[#1E4D2B] text-white' : 'text-[#54665A] dark:text-[#9DB0A2]'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" /> Map
              </button>
            </div>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-4 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#54665A] dark:text-[#9DB0A2] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                placeholder="Search by PG name, area, or landmark (e.g., Pallavaram, Guindy, OMR)..."
                className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              className={`min-h-[44px] px-4 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap ${
                showFilters
                  ? 'bg-[#1E4D2B] text-white border-[#1E4D2B]'
                  : 'border-[#E2E7DC] dark:border-[#24352B] hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>
          </div>

          {showFilters && (
            <div className="pt-3 border-t border-[#E2E7DC] dark:border-[#24352B] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#54665A] dark:text-[#9DB0A2]">Gender</label>
                <select
                  value={filters.gender}
                  onChange={(e) => setFilters((f) => ({ ...f, gender: e.target.value as 'All' | PGGenderType }))}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-xs"
                >
                  <option value="All">All Genders</option>
                  <option value="Boys">Boys</option>
                  <option value="Girls">Girls</option>
                  <option value="Unisex">Unisex</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[#54665A] dark:text-[#9DB0A2]">Room Type</label>
                <select
                  value={filters.roomType}
                  onChange={(e) => setFilters((f) => ({ ...f, roomType: e.target.value as 'All' | 'AC' | 'Non-AC' }))}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-xs"
                >
                  <option value="All">AC & Non-AC</option>
                  <option value="AC">AC Available</option>
                  <option value="Non-AC">Non-AC Available</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[#54665A] dark:text-[#9DB0A2]">Food</label>
                <select
                  value={filters.food}
                  onChange={(e) => setFilters((f) => ({ ...f, food: e.target.value as 'All' | FoodType }))}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-xs"
                >
                  <option value="All">Any Food Option</option>
                  <option value="With food">With food</option>
                  <option value="Without food">Without food</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[#54665A] dark:text-[#9DB0A2]">Sharing Type</label>
                <select
                  value={filters.sharing}
                  onChange={(e) => setFilters((f) => ({ ...f, sharing: e.target.value }))}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-xs"
                >
                  <option value="All">All Sharing</option>
                  {SHARING_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-medium text-[#54665A] dark:text-[#9DB0A2]">Max Starting Rent</label>
                  <span className="font-mono font-semibold text-[#1E4D2B] dark:text-[#3D9A59] tabular-nums">
                    Rs. {filters.maxRent.toLocaleString('en-IN')}
                  </span>
                </div>
                <input
                  type="range"
                  min={5000}
                  max={20000}
                  step={500}
                  value={filters.maxRent}
                  onChange={(e) => setFilters((f) => ({ ...f, maxRent: Number(e.target.value) }))}
                  className="w-full accent-[#1E4D2B] mt-2"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-5 flex justify-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#D97706] hover:underline"
                >
                  <X className="w-3.5 h-3.5" /> Reset all filters
                </button>
              </div>
            </div>
          )}
        </div>

        {viewMode === 'map' ? (
          <PGMapView
            pgs={filteredAllPgs.map((x) => x.pg)}
            center={{ lat: currentLocation.lat, lng: currentLocation.lng }}
            zoom={11}
            heightClass="h-[460px]"
            featuredPgId={pgOfWeek?.id}
            userLocation={{ lat: currentLocation.lat, lng: currentLocation.lng }}
            onOpenDetails={onOpenDetails}
          />
        ) : filteredAllPgs.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-10 text-center space-y-3">
            <p className="font-display font-bold text-base">No PG hostels match your filters</p>
            <p className="text-sm text-[#54665A] dark:text-[#9DB0A2]">
              Try clearing one of the active filters or increasing your monthly rent ceiling.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[44px] px-4 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-sm font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAllPgs.map(({ pg, distanceKm }) => (
              <PGCard
                key={pg.id}
                pg={pg}
                distanceKm={distanceKm}
                isFavourite={favouriteIds.includes(pg.id)}
                isCompared={compareIds.includes(pg.id)}
                isPgOfWeek={pgOfWeek?.id === pg.id}
                onToggleFavourite={onToggleFavourite}
                onToggleCompare={onToggleCompare}
                onOpenDetails={onOpenDetails}
                onShare={onSharePg}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // TAB 1: USER HOME (DAILY QUOTE + PG OF THE WEEK + LOCATION NEARBY + LIST/MAP)
  return (
    <div className="space-y-6 pb-8">
      {/* Daily Motivational Quote (Section 5.2) */}
      <DailyQuoteCard
        onTriggerQuoteAlert={onTriggerQuoteAlert}
        onOpenWidgetStudio={onOpenWidgetStudio}
      />

      {/* Active Location Bar & Change Location (Section 3.2a) */}
      <section className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#1E4D2B]/10 dark:bg-[#3D9A59]/20 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5 text-[#1E4D2B] dark:text-[#3D9A59]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-[#54665A] dark:text-[#9DB0A2]">
              {currentLocation.source === 'gps' ? 'Auto-detected GPS location' : 'Selected search location'}
            </p>
            <p className="font-display font-bold text-base truncate">{currentLocation.label}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenChangeLocation}
            className="min-h-[42px] px-4 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-xs font-semibold hover:opacity-95 whitespace-nowrap"
          >
            Change Location
          </button>
          <div className="inline-flex p-1 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B]">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                viewMode === 'list' ? 'bg-white dark:bg-[#15211A] text-[#1E4D2B] dark:text-white shadow-sm' : 'text-[#54665A] dark:text-[#9DB0A2]'
              }`}
            >
              <List className="w-3.5 h-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              aria-label="Map view"
              className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                viewMode === 'map' ? 'bg-white dark:bg-[#15211A] text-[#1E4D2B] dark:text-white shadow-sm' : 'text-[#54665A] dark:text-[#9DB0A2]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" /> Map
            </button>
          </div>
        </div>
      </section>

      {/* PG of the Week Spotlight (Creative Feature) */}
      {pgOfWeek && (
        <section className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#D97706]/35 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1 min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D97706] dark:text-[#F59E0B]">
              <Award className="w-4 h-4" />
              PG of the Week Spotlight
            </p>
            <h2 className="font-display text-lg font-bold truncate">{pgOfWeek.name}</h2>
            <p className="text-xs text-[#54665A] dark:text-[#9DB0A2]">
              {pgOfWeek.area} · {pgOfWeek.gender} · {pgOfWeek.roomType} ·{' '}
              <span className="font-mono font-semibold text-[#1E4D2B] dark:text-[#3D9A59] tabular-nums">
                {formatRentRange(pgOfWeek.rentMin, pgOfWeek.rentMax)}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenDetails(pgOfWeek)}
            className="min-h-[42px] px-4 rounded-xl bg-[#D97706] text-white text-xs font-semibold hover:opacity-95 whitespace-nowrap shrink-0"
          >
            Inspect Top Rated PG
          </button>
        </section>
      )}

      {/* Nearby PG Hostels List / Map */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold">
            Nearby PG Hostels ({nearbyPgs.length})
          </h2>
          <span className="text-xs text-[#54665A] dark:text-[#9DB0A2]">
            Within {NEARBY_RADIUS_KM} km of {currentLocation.area}
          </span>
        </div>

        {nearbyPgs.length === 0 ? (
          /* EXACT REQUIRED EMPTY STATE MESSAGE (PDF Section 3.2a) */
          <div className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-10 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-[#D97706]/12 text-[#D97706] flex items-center justify-center mx-auto">
              <MapPin className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-display text-lg font-bold text-[#142218] dark:text-[#F2F5F0]">
                No PG hostels available in this location.
              </h3>
              <p className="text-sm text-[#54665A] dark:text-[#9DB0A2] max-w-md mx-auto">
                We couldn’t find PG hostels within {NEARBY_RADIUS_KM} km of {currentLocation.label}. Try searching Chennai hubs like Pallavaram, Maduravoyal, Guindy, or Velachery.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onOpenChangeLocation}
                className="min-h-[44px] px-5 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-sm font-semibold"
              >
                Change Location
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('all')}
                className="min-h-[44px] px-5 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] text-sm font-semibold"
              >
                View All PGs ({pgs.length})
              </button>
            </div>
          </div>
        ) : viewMode === 'map' ? (
          <PGMapView
            pgs={nearbyPgs.map((x) => x.pg)}
            center={{ lat: currentLocation.lat, lng: currentLocation.lng }}
            zoom={12}
            heightClass="h-[420px]"
            featuredPgId={pgOfWeek?.id}
            userLocation={{ lat: currentLocation.lat, lng: currentLocation.lng }}
            onOpenDetails={onOpenDetails}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {nearbyPgs.map(({ pg, distanceKm }) => (
              <PGCard
                key={pg.id}
                pg={pg}
                distanceKm={distanceKm}
                isFavourite={favouriteIds.includes(pg.id)}
                isCompared={compareIds.includes(pg.id)}
                isPgOfWeek={pgOfWeek?.id === pg.id}
                onToggleFavourite={onToggleFavourite}
                onToggleCompare={onToggleCompare}
                onOpenDetails={onOpenDetails}
                onShare={onSharePg}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
