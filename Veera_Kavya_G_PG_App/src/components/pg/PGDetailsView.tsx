import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  Copy,
  GitCompareArrows,
  Heart,
  Mail,
  MapPin,
  Phone,
  Send,
  Share2,
  Star,
} from 'lucide-react';
import { formatRentRange } from '../../data/seedPgs';
import { PGHostel, PGReview } from '../../types/pg';
import { PGMapView } from '../maps/PGMapView';
import { SafeImage } from '../SafeImage';

interface PGDetailsViewProps {
  pg: PGHostel;
  reviews: PGReview[];
  isFavourite: boolean;
  isCompared: boolean;
  isPgOfWeek?: boolean;
  canReview: boolean;
  onBack: () => void;
  onToggleFavourite: (pgId: string) => void;
  onToggleCompare: (pgId: string) => void;
  onShare: (pg: PGHostel) => void;
  onSubmitReview: (pgId: string, rating: number, comment: string) => Promise<void>;
}

export const PGDetailsView: React.FC<PGDetailsViewProps> = ({
  pg,
  reviews,
  isFavourite,
  isCompared,
  isPgOfWeek = false,
  canReview,
  onBack,
  onToggleFavourite,
  onToggleCompare,
  onShare,
  onSubmitReview,
}) => {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(pg.contact);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleReviewForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    if (comment.trim().length < 4) {
      setReviewError('Please write at least 4 characters about your experience or visit.');
      return;
    }
    setSubmittingReview(true);
    try {
      await onSubmitReview(pg.id, rating, comment.trim());
      setComment('');
      setRating(5);
    } catch {
      setReviewError('Could not post review right now. Please try again.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Top action bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] bg-white dark:bg-[#15211A] text-sm font-medium hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to PGs
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onShare(pg)}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] bg-white dark:bg-[#15211A] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
          >
            <Share2 className="w-4 h-4 text-[#1E4D2B] dark:text-[#3D9A59]" />
            Share
          </button>
          <button
            type="button"
            onClick={() => onToggleCompare(pg.id)}
            className={`min-h-[44px] px-3.5 rounded-xl text-xs font-medium border inline-flex items-center gap-1.5 ${
              isCompared
                ? 'bg-[#D97706] text-white border-[#D97706]'
                : 'bg-white dark:bg-[#15211A] border-[#E2E7DC] dark:border-[#24352B]'
            }`}
          >
            <GitCompareArrows className="w-4 h-4" />
            {isCompared ? 'In Compare' : 'Compare'}
          </button>
          <button
            type="button"
            onClick={() => onToggleFavourite(pg.id)}
            aria-label="Toggle favourite"
            className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center ${
              isFavourite
                ? 'bg-[#D97706]/10 border-[#D97706] text-[#D97706]'
                : 'bg-white dark:bg-[#15211A] border-[#E2E7DC] dark:border-[#24352B]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavourite ? 'fill-[#D97706] text-[#D97706]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Photo Gallery + Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden border border-[#E2E7DC] dark:border-[#24352B] bg-[#EEF2E9] dark:bg-[#15211A]">
            <SafeImage
              src={pg.photos[activePhotoIndex] || pg.photos[0] || ''}
              alt={`${pg.name} gallery photo ${activePhotoIndex + 1}`}
              className="w-full h-full object-cover"
            />
          </div>
          {pg.photos.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {pg.photos.map((photo, idx) => (
                <button
                  key={`${photo}-${idx}`}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all ${
                    idx === activePhotoIndex
                      ? 'border-[#D97706] ring-2 ring-[#D97706]/30'
                      : 'border-[#E2E7DC] dark:border-[#24352B] opacity-70 hover:opacity-100'
                  }`}
                >
                  <SafeImage src={photo} alt={`${pg.name} thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-5 space-y-5 shadow-sm">
          <div className="space-y-2">
            {isPgOfWeek && (
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D97706] dark:text-[#F59E0B]">
                <Award className="w-4 h-4" />
                PG of the Week · Top Rated Stay
              </p>
            )}
            <h1 className="font-display text-2xl font-bold text-[#142218] dark:text-[#F2F5F0]">
              {pg.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#54665A] dark:text-[#9DB0A2]">
              <span className="font-semibold text-[#142218] dark:text-[#F2F5F0]">{pg.gender} PG</span>
              <span aria-hidden="true">·</span>
              <span>{pg.roomType}</span>
              <span aria-hidden="true">·</span>
              <span>{pg.food}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#142218] dark:text-[#F2F5F0]">
                <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                {pg.ratingAvg > 0 ? `${pg.ratingAvg.toFixed(1)} (${pg.ratingCount})` : 'New'}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B]">
            <p className="text-xs text-[#54665A] dark:text-[#9DB0A2]">Monthly Rent Range</p>
            <p className="font-mono text-xl font-bold text-[#1E4D2B] dark:text-[#3D9A59] tabular-nums mt-0.5">
              {formatRentRange(pg.rentMin, pg.rentMax)}
            </p>
            <p className="text-xs text-[#54665A] dark:text-[#9DB0A2] mt-1">
              Sharing available: {pg.sharingTypes.join(', ')}
            </p>
          </div>

          {pg.description && (
            <p className="text-sm text-[#54665A] dark:text-[#9DB0A2] leading-relaxed">
              {pg.description}
            </p>
          )}

          {/* Contact Details */}
          <div className="space-y-2.5 pt-2 border-t border-[#E2E7DC] dark:border-[#24352B]">
            <h2 className="text-xs font-semibold text-[#54665A] dark:text-[#9DB0A2]">
              PG Contact Details
            </h2>
            <div className="flex items-center justify-between gap-2 text-sm">
              <a
                href={`tel:${pg.contact}`}
                className="inline-flex items-center gap-2 font-mono font-semibold text-[#1E4D2B] dark:text-[#3D9A59] hover:underline"
              >
                <Phone className="w-4 h-4" />
                +91 {pg.contact}
              </a>
              <button
                type="button"
                onClick={() => void handleCopyPhone()}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#54665A] dark:text-[#9DB0A2] hover:text-[#142218] dark:hover:text-white min-h-[36px] px-2.5 rounded-lg bg-[#F7F8F4] dark:bg-[#0D1510]"
              >
                {copiedPhone ? <Check className="w-3.5 h-3.5 text-[#1E4D2B]" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedPhone ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="flex items-center gap-2 text-sm text-[#54665A] dark:text-[#9DB0A2]">
              <Mail className="w-4 h-4 text-[#1E4D2B] dark:text-[#3D9A59]" />
              {pg.email}
            </p>
            <p className="flex items-start gap-2 text-sm text-[#54665A] dark:text-[#9DB0A2]">
              <MapPin className="w-4 h-4 text-[#1E4D2B] dark:text-[#3D9A59] mt-0.5 shrink-0" />
              <span>{pg.address}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Features & Interactive Google Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-5 space-y-4">
          <h2 className="font-display text-base font-bold">PG Features & Facilities</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {pg.features.map((feat) => (
              <div
                key={feat}
                className="flex items-center gap-2 text-sm text-[#142218] dark:text-[#F2F5F0]"
              >
                <Check className="w-4 h-4 text-[#1E4D2B] dark:text-[#3D9A59] shrink-0" />
                <span className="truncate">{feat}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold">Location on Google Maps</h2>
            <span className="text-xs font-mono text-[#54665A] dark:text-[#9DB0A2] tabular-nums">
              {pg.lat.toFixed(4)}, {pg.lng.toFixed(4)}
            </span>
          </div>
          <PGMapView
            pgs={[pg]}
            center={{ lat: pg.lat, lng: pg.lng }}
            zoom={15}
            heightClass="h-[260px]"
            featuredPgId={isPgOfWeek ? pg.id : undefined}
          />
        </section>
      </div>

      {/* Creative Feature: Verified Ratings & Reviews */}
      <section className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold">Verified Ratings & Reviews</h2>
            <p className="text-xs text-[#54665A] dark:text-[#9DB0A2]">
              Resident feedback helps students and professionals choose with confidence.
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono">
            <Star className="w-5 h-5 fill-[#F59E0B] text-[#F59E0B]" />
            <span className="text-lg font-bold tabular-nums">
              {pg.ratingAvg > 0 ? pg.ratingAvg.toFixed(1) : '—'}
            </span>
            <span className="text-xs text-[#54665A] dark:text-[#9DB0A2]">
              ({pg.ratingCount} {pg.ratingCount === 1 ? 'review' : 'reviews'})
            </span>
          </div>
        </div>

        {canReview && (
          <form
            onSubmit={(e) => void handleReviewForm(e)}
            className="p-4 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold">Add Your Review</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-white dark:hover:bg-[#15211A]"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        star <= rating
                          ? 'fill-[#F59E0B] text-[#F59E0B]'
                          : 'text-[#54665A]/40 dark:text-[#9DB0A2]/40'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {reviewError && <p className="text-xs text-red-600 dark:text-red-400">{reviewError}</p>}

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share room cleanliness, food quality, WiFi speed, or safety tips..."
                className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="min-h-[44px] px-4 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60 whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                Post Review
              </button>
            </div>
          </form>
        )}

        {reviews.length === 0 ? (
          <div className="py-6 text-center text-sm text-[#54665A] dark:text-[#9DB0A2]">
            No resident reviews posted yet—be the first to share your thoughts above.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E7DC] dark:divide-[#24352B]">
            {reviews.map((rev) => (
              <div key={rev.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#142218] dark:text-[#F2F5F0]">
                    {rev.reviewerName}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-[#D97706] dark:text-[#F59E0B]">
                    <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    {rev.rating}.0
                  </span>
                </div>
                <p className="text-sm text-[#54665A] dark:text-[#9DB0A2] leading-relaxed">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
