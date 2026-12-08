import React, { useState } from 'react';
import {
  BellRing,
  Building2,
  Check,
  Edit3,
  Heart,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
  Star,
  Upload,
  X,
} from 'lucide-react';
import {
  ALL_FEATURES,
  CHENNAI_PRESET_LOCATIONS,
  formatRentRange,
  PG_ASSETS,
  SHARING_OPTIONS,
} from '../../data/seedPgs';
import { FoodType, OwnerTab, PGGenderType, PGHostel, RoomType, UserProfile } from '../../types/pg';
import { DailyQuoteCard } from '../DailyQuoteCard';
import { PGMapView } from '../maps/PGMapView';
import { PlaceSearchInput } from '../maps/PlaceSearchInput';
import { SafeImage } from '../SafeImage';

interface OwnerDashboardProps {
  activeTab: Exclude<OwnerTab, 'profile'>;
  profile: UserProfile;
  ownerPgs: PGHostel[];
  onSavePg: (
    pgData: Omit<PGHostel, 'id' | 'favouritesCount' | 'ratingAvg' | 'ratingCount' | 'isPublished'>,
    existingId?: string
  ) => Promise<void>;
  onTriggerQuoteAlert: () => void;
  onOpenWidgetStudio: () => void;
}

const SAMPLE_PHOTOS = [
  { label: 'Exterior', url: PG_ASSETS.exterior },
  { label: 'Twin AC Room', url: PG_ASSETS.twinAc },
  { label: 'Single Studio', url: PG_ASSETS.singleStudio },
  { label: 'Dining Lounge', url: PG_ASSETS.diningLounge },
];

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  activeTab,
  profile,
  ownerPgs,
  onSavePg,
  onTriggerQuoteAlert,
  onOpenWidgetStudio,
}) => {
  const [editingPg, setEditingPg] = useState<PGHostel | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // PG Form fields
  const [name, setName] = useState('');
  const [contact, setContact] = useState(profile.phone || '');
  const [email, setEmail] = useState(profile.email || '');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState('Pallavaram');
  const [coords, setCoords] = useState({ lat: 12.9675, lng: 80.1491 });
  const [rentMin, setRentMin] = useState('8000');
  const [rentMax, setRentMax] = useState('10000');
  const [gender, setGender] = useState<PGGenderType>('Unisex');
  const [sharingTypes, setSharingTypes] = useState<string[]>(['2 Sharing', '3 Sharing']);
  const [roomType, setRoomType] = useState<RoomType>('AC');
  const [food, setFood] = useState<FoodType>('With food');
  const [features, setFeatures] = useState<string[]>(['Washing Machine', 'High-Speed WiFi']);
  const [photos, setPhotos] = useState<string[]>([PG_ASSETS.exterior, PG_ASSETS.twinAc]);
  const [description, setDescription] = useState('');

  const openEditor = (pg: PGHostel | null) => {
    setFormError(null);
    if (pg) {
      setEditingPg(pg);
      setIsAddingNew(false);
      setName(pg.name);
      setContact(pg.contact);
      setEmail(pg.email);
      setAddress(pg.address);
      setArea(pg.area);
      setCoords({ lat: pg.lat, lng: pg.lng });
      setRentMin(String(pg.rentMin));
      setRentMax(String(pg.rentMax));
      setGender(pg.gender);
      setSharingTypes(pg.sharingTypes);
      setRoomType(pg.roomType);
      setFood(pg.food);
      setFeatures(pg.features);
      setPhotos(pg.photos);
      setDescription(pg.description || '');
    } else {
      setEditingPg(null);
      setIsAddingNew(true);
      setName('');
      setContact(profile.phone || '');
      setEmail(profile.email || '');
      setAddress('');
      setArea('Pallavaram');
      setCoords({ lat: 12.9675, lng: 80.1491 });
      setRentMin('8000');
      setRentMax('10000');
      setGender('Unisex');
      setSharingTypes(['2 Sharing', '3 Sharing']);
      setRoomType('AC');
      setFood('With food');
      setFeatures(['Washing Machine', 'High-Speed WiFi', 'CCTV Security']);
      setPhotos([PG_ASSETS.exterior, PG_ASSETS.twinAc]);
      setDescription('');
    }
  };

  const closeEditor = () => {
    setEditingPg(null);
    setIsAddingNew(false);
    setFormError(null);
  };

  const toggleArr = (arr: string[], item: string, setter: (v: string[]) => void) => {
    setter(arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files)
      .slice(0, 4)
      .forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setPhotos((prev) => (prev.length < 8 ? [...prev, reader.result as string] : prev));
          }
        };
        reader.readAsDataURL(file);
      });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (name.trim().length < 2) return setFormError('Please enter your PG hostel name.');
    if (!/^[0-9]{10}$/.test(contact.trim())) return setFormError('Contact phone must be 10 digits.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setFormError('Enter a valid email.');
    if (address.trim().length < 4) return setFormError('Please provide the PG street address.');
    const minVal = Number(rentMin);
    const maxVal = Number(rentMax);
    if (!minVal || !maxVal || minVal < 1000 || maxVal < minVal) {
      return setFormError('Please enter a valid rent range (max must be >= min).');
    }
    if (sharingTypes.length === 0) return setFormError('Select at least one sharing type.');
    if (photos.length === 0) return setFormError('Include at least one PG photo.');

    setSaving(true);
    try {
      await onSavePg(
        {
          ownerId: profile.uid,
          name: name.trim(),
          contact: contact.trim(),
          email: email.trim(),
          address: address.trim(),
          area: area.trim() || 'Chennai',
          lat: coords.lat,
          lng: coords.lng,
          rentMin: minVal,
          rentMax: maxVal,
          gender,
          sharingTypes,
          roomType,
          food,
          features,
          photos,
          description: description.trim(),
        },
        editingPg?.id
      );
      closeEditor();
    } finally {
      setSaving(false);
    }
  };

  // TAB 2: FAVOURITES (COUNT ONLY — STRICT PRIVACY RULE PDF 4.2b)
  if (activeTab === 'favourites') {
    const totalFavourites = ownerPgs.reduce((acc, pg) => acc + pg.favouritesCount, 0);

    return (
      <div className="space-y-6 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold">PG Favourites Count</h1>
            <p className="text-sm text-[#54665A] dark:text-[#9DB0A2]">
              Anonymized interest counter across your listed hostels.
            </p>
          </div>
        </div>

        {/* Privacy Rule Banner */}
        <div className="rounded-2xl bg-[#1E4D2B]/8 dark:bg-[#1E4D2B]/25 border border-[#1E4D2B]/20 dark:border-[#3D9A59]/30 p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#1E4D2B] dark:text-[#3D9A59] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#142218] dark:text-[#F2F5F0]">
              Strict User Privacy Rule Active
            </p>
            <p className="text-xs text-[#54665A] dark:text-[#9DB0A2] leading-relaxed">
              Per PGI privacy standards and Firestore Security Rules, PG owners can view only the total count of users who favourited a hostel. Seeker names, phone numbers, emails, and addresses are never visible or queryable.
            </p>
          </div>
        </div>

        {/* Aggregate Total Counter */}
        <div className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#54665A] dark:text-[#9DB0A2]">
              Total Users Who Favourited Your PGs
            </p>
            <p className="font-mono text-4xl font-bold text-[#1E4D2B] dark:text-[#3D9A59] tabular-nums">
              {totalFavourites}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#54665A] dark:text-[#9DB0A2] bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] rounded-xl px-4 py-3">
            <Lock className="w-4 h-4 text-[#D97706] shrink-0" />
            <span>Personal user profiles hidden by database rules</span>
          </div>
        </div>

        {/* Per-PG Count Breakdown */}
        {ownerPgs.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-8 text-center space-y-2">
            <Heart className="w-8 h-8 text-[#54665A]/50 mx-auto" />
            <p className="font-display font-semibold text-base">No PG listings yet</p>
            <p className="text-sm text-[#54665A] dark:text-[#9DB0A2]">
              Publish a PG from the Home tab to start tracking anonymized favourite counts.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ownerPgs.map((pg) => (
              <div
                key={pg.id}
                className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-5 flex items-center justify-between gap-4 shadow-sm"
              >
                <div className="min-w-0 space-y-1">
                  <h2 className="font-display font-bold text-base truncate">{pg.name}</h2>
                  <p className="text-xs text-[#54665A] dark:text-[#9DB0A2] truncate">
                    {pg.area} · {formatRentRange(pg.rentMin, pg.rentMax)}
                  </p>
                </div>
                <div className="shrink-0 text-right pl-4 border-l border-[#E2E7DC] dark:border-[#24352B]">
                  <div className="inline-flex items-center gap-1.5 font-mono text-2xl font-bold text-[#D97706] dark:text-[#F59E0B] tabular-nums">
                    <Heart className="w-5 h-5 fill-[#D97706] text-[#D97706]" />
                    {pg.favouritesCount}
                  </div>
                  <p className="text-[11px] text-[#54665A] dark:text-[#9DB0A2]">Saved count</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // TAB 1: OWNER HOME DASHBOARD (PDF 4.2a)
  return (
    <div className="space-y-6 pb-8">
      <DailyQuoteCard
        onTriggerQuoteAlert={onTriggerQuoteAlert}
        onOpenWidgetStudio={onOpenWidgetStudio}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Owner PG Dashboard</h1>
          <p className="text-sm text-[#54665A] dark:text-[#9DB0A2]">
            Manage your PG details, photos, rent range, and publish new hostels to notify all users.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEditor(null)}
          className="min-h-[44px] px-4 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-sm font-semibold inline-flex items-center gap-2 hover:opacity-95 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add New PG
        </button>
      </div>

      {/* Add / Edit PG Form Drawer */}
      {(isAddingNew || editingPg) && (
        <section className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-[#E2E7DC] dark:border-[#24352B] pb-3">
            <div>
              <h2 className="font-display text-lg font-bold">
                {editingPg ? `Edit ${editingPg.name}` : 'Publish a New PG Hostel'}
              </h2>
              {!editingPg && (
                <p className="text-xs text-[#D97706] dark:text-[#F59E0B] flex items-center gap-1.5 mt-0.5">
                  <BellRing className="w-3.5 h-3.5" />
                  Publishing notifies all registered users subscribed to topic all_users.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={closeEditor}
              aria-label="Close editor"
              className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {formError && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-4 py-3 text-xs text-red-800 dark:text-red-200">
              {formError}
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">PG Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Sri Sai PG Residency"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">PG Contact (10 digits) *</label>
                <input
                  type="tel"
                  maxLength={10}
                  value={contact}
                  onChange={(e) => setContact(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g., 9840778899"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm font-mono"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Owner Email *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g., owner@srisai-pg.in"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium">Location & Google Map Pin *</label>
              <PlaceSearchInput
                placeholder="Search locality (e.g., Pallavaram, Velachery, Guindy)"
                onSelectPlace={(p) => {
                  setAddress(p.address);
                  setArea(p.area);
                  setCoords({ lat: p.lat, lng: p.lng });
                }}
              />
              <div className="flex flex-wrap gap-1.5">
                {CHENNAI_PRESET_LOCATIONS.slice(0, 5).map((preset) => (
                  <button
                    key={preset.area}
                    type="button"
                    onClick={() => {
                      setArea(preset.area);
                      setAddress(preset.label);
                      setCoords({ lat: preset.lat, lng: preset.lng });
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-xs border border-[#E2E7DC] dark:border-[#24352B] bg-[#F7F8F4] dark:bg-[#0D1510]"
                  >
                    {preset.area}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="Area (e.g., Pallavaram)"
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                  required
                />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Full street address (e.g., No. 42, GST Road, Pallavaram)"
                  className="sm:col-span-2 min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                  required
                />
              </div>
              <PGMapView
                pgs={[]}
                center={coords}
                zoom={14}
                heightClass="h-[200px]"
                pickerMode
                pickedCoords={coords}
                onPickCoords={setCoords}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium">Rent Min (Rs.) *</label>
                <input
                  type="number"
                  min={1000}
                  value={rentMin}
                  onChange={(e) => setRentMin(e.target.value)}
                  placeholder="e.g., 8000"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm font-mono"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Rent Max (Rs.) *</label>
                <input
                  type="number"
                  min={1000}
                  value={rentMax}
                  onChange={(e) => setRentMax(e.target.value)}
                  placeholder="e.g., 10000"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm font-mono"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Gender *</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as PGGenderType)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                >
                  <option value="Boys">Boys</option>
                  <option value="Girls">Girls</option>
                  <option value="Unisex">Unisex</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Room Type *</label>
                <select
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value as RoomType)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                >
                  <option value="AC">AC</option>
                  <option value="Non-AC">Non-AC</option>
                  <option value="Both">Both (AC & Non-AC)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Sharing Types *</label>
                <div className="flex flex-wrap gap-1.5">
                  {SHARING_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleArr(sharingTypes, opt, setSharingTypes)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium border ${
                        sharingTypes.includes(opt)
                          ? 'bg-[#1E4D2B] text-white border-[#1E4D2B]'
                          : 'bg-[#F7F8F4] dark:bg-[#0D1510] border-[#E2E7DC] dark:border-[#24352B]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium">Food Option *</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['With food', 'Without food'] as FoodType[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFood(f)}
                      className={`min-h-[40px] rounded-xl text-xs font-medium border ${
                        food === f
                          ? 'bg-[#1E4D2B] text-white border-[#1E4D2B]'
                          : 'bg-[#F7F8F4] dark:bg-[#0D1510] border-[#E2E7DC] dark:border-[#24352B]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Amenities & Features</label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_FEATURES.map((feat) => (
                  <button
                    key={feat}
                    type="button"
                    onClick={() => toggleArr(features, feat, setFeatures)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                      features.includes(feat)
                        ? 'bg-[#1E4D2B] text-white border-[#1E4D2B]'
                        : 'bg-[#F7F8F4] dark:bg-[#0D1510] border-[#E2E7DC] dark:border-[#24352B]'
                    }`}
                  >
                    {feat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium">PG Photo Gallery *</label>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D97706] dark:text-[#F59E0B] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Images
                  <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SAMPLE_PHOTOS.map((item) => {
                  const selected = photos.includes(item.url);
                  return (
                    <button
                      key={item.url}
                      type="button"
                      onClick={() => toggleArr(photos, item.url, setPhotos)}
                      className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 ${
                        selected ? 'border-[#D97706]' : 'border-[#E2E7DC] dark:border-[#24352B] opacity-70'
                      }`}
                    >
                      <img src={item.url} alt={item.label} className="w-full h-full object-cover" />
                      <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] py-1 px-1.5">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Hostel Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe meal timings, metro/bus proximity, security rules, or study amenities..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeEditor}
                className="min-h-[44px] px-4 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-5 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-sm font-semibold inline-flex items-center gap-2 hover:opacity-95 disabled:opacity-60"
              >
                <Check className="w-4 h-4" />
                {saving ? 'Saving...' : editingPg ? 'Save PG Changes' : 'Publish PG & Notify Users'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Owner's Listed PGs */}
      {ownerPgs.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-8 text-center space-y-3">
          <Building2 className="w-9 h-9 text-[#1E4D2B] dark:text-[#3D9A59] mx-auto" />
          <h2 className="font-display text-lg font-bold">No PG Hostel Listed Yet</h2>
          <p className="text-sm text-[#54665A] dark:text-[#9DB0A2] max-w-md mx-auto">
            Add your PG hostel with photos, rent range, amenities, and Google Map coordinates so nearby students and professionals can discover it.
          </p>
          <button
            type="button"
            onClick={() => openEditor(null)}
            className="min-h-[44px] px-5 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-sm font-semibold"
          >
            Add Your First PG
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {ownerPgs.map((pg) => (
            <article
              key={pg.id}
              className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12"
            >
              <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto lg:h-full bg-[#EEF2E9] dark:bg-[#0D1510]">
                <SafeImage src={pg.photos[0] || ''} alt={pg.name} className="w-full h-full object-cover" />
              </div>

              <div className="lg:col-span-7 p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-xl font-bold">{pg.name}</h2>
                      <p className="text-xs text-[#54665A] dark:text-[#9DB0A2] mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#3D9A59]" />
                        {pg.address}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEditor(pg)}
                      className="min-h-[40px] px-3.5 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#3D9A59]" />
                      Edit PG Details
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#54665A] dark:text-[#9DB0A2]">
                    <span className="font-mono font-semibold text-[#1E4D2B] dark:text-[#3D9A59] text-sm tabular-nums">
                      {formatRentRange(pg.rentMin, pg.rentMax)}/mo
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{pg.gender}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pg.roomType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pg.food}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pg.sharingTypes.join(', ')}</span>
                  </div>

                  {pg.description && (
                    <p className="text-sm text-[#54665A] dark:text-[#9DB0A2] leading-relaxed">
                      {pg.description}
                    </p>
                  )}

                  <p className="text-xs text-[#54665A] dark:text-[#9DB0A2]">
                    Features: {pg.features.join(' · ')}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E2E7DC] dark:border-[#24352B] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#D97706] dark:text-[#F59E0B] tabular-nums">
                      <Heart className="w-4 h-4 fill-[#D97706] text-[#D97706]" />
                      {pg.favouritesCount} Favourites (Count Only)
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[#54665A] dark:text-[#9DB0A2] tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                      {pg.ratingCount > 0 ? `${pg.ratingAvg.toFixed(1)} (${pg.ratingCount})` : 'No ratings yet'}
                    </span>
                  </div>
                  <span className="font-mono text-[#54665A] dark:text-[#9DB0A2]">
                    +91 {pg.contact} · {pg.photos.length} photos
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
