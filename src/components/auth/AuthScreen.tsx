import React, { useState } from 'react';
import {
  ArrowDown,
  Building2,
  Check,
  Chrome,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  LayoutGrid,
  Loader2,
  Lock,
  MailCheck,
  MapPin,
  Moon,
  RefreshCw,
  Sun,
  Upload,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  ALL_FEATURES,
  CHENNAI_PRESET_LOCATIONS,
  DEMO_CREDENTIALS,
  PG_ASSETS,
  SHARING_OPTIONS,
} from '../../data/seedPgs';
import { isNativeMobileApp } from '../../lib/platform';
import {
  FoodType,
  GenderType,
  OccupationType,
  PGGenderType,
  PGHostel,
  RoomType,
  UserProfile,
  UserRole,
} from '../../types/pg';
import { PlaceSearchInput } from '../maps/PlaceSearchInput';
import { PGMapView } from '../maps/PGMapView';
import { PWAInstallButton } from '../PWAInstallButton';

interface AuthScreenProps {
  pgCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onDemoLogin: (role: UserRole) => void;
  onGoogleLogin: (role: UserRole) => Promise<void>;
  onEmailSignIn: (email: string, password: string, role: UserRole) => Promise<void>;
  onEmailSignUp: (
    profile: UserProfile,
    password: string,
    newOwnerPg?: Omit<PGHostel, 'id' | 'favouritesCount' | 'ratingAvg' | 'ratingCount' | 'isPublished'>
  ) => Promise<void>;
  pendingVerificationEmail: string | null;
  onCheckEmailVerified: () => Promise<void>;
  onResendVerification: () => Promise<void>;
  onCancelVerification: () => Promise<void>;
  onOpenReport: () => void;
  onOpenWidget: () => void;
  authError: string | null;
  authNotice: string | null;
  authLoading: boolean;
}

const SAMPLE_GALLERY_CHOICES = [
  { label: 'Building Exterior', url: PG_ASSETS.exterior },
  { label: 'Twin Sharing AC Room', url: PG_ASSETS.twinAc },
  { label: 'Single Executive Studio', url: PG_ASSETS.singleStudio },
  { label: 'Dining & Lounge Area', url: PG_ASSETS.diningLounge },
];

export const AuthScreen: React.FC<AuthScreenProps> = ({
  pgCount,
  theme,
  onToggleTheme,
  onDemoLogin,
  onGoogleLogin,
  onEmailSignIn,
  onEmailSignUp,
  pendingVerificationEmail,
  onCheckEmailVerified,
  onResendVerification,
  onCancelVerification,
  onOpenReport,
  onOpenWidget,
  authError,
  authNotice,
  authLoading,
}) => {
  const isNativeApk = isNativeMobileApp();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [role, setRole] = useState<UserRole>('user');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Sign In fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // User Sign Up fields (PDF 3.1)
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<GenderType>('Male');
  const [occupation, setOccupation] = useState<OccupationType>('Studying');
  const [collegeName, setCollegeName] = useState('');
  const [courseDegree, setCourseDegree] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [companyName, setCompanyName] = useState('');

  // PG Owner Sign Up fields (PDF 4.1)
  const [pgName, setPgName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [pgContact, setPgContact] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [pgAddress, setPgAddress] = useState('');
  const [pgArea, setPgArea] = useState('Pallavaram');
  const [pgCoords, setPgCoords] = useState({ lat: 12.9675, lng: 80.1491 });
  const [rentMin, setRentMin] = useState('8000');
  const [rentMax, setRentMax] = useState('10000');
  const [pgGender, setPgGender] = useState<PGGenderType>('Unisex');
  const [sharingTypes, setSharingTypes] = useState<string[]>(['2 Sharing', '3 Sharing']);
  const [roomType, setRoomType] = useState<RoomType>('AC');
  const [food, setFood] = useState<FoodType>('With food');
  const [features, setFeatures] = useState<string[]>(['Washing Machine', 'High-Speed WiFi', 'CCTV Security']);
  const [photos, setPhotos] = useState<string[]>([PG_ASSETS.exterior, PG_ASSETS.twinAc]);
  const [pgDescription, setPgDescription] = useState('');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^[0-9]{10}$/;

  const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files)
      .slice(0, 4)
      .forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setPhotos((prev) => (prev.length < 6 ? [...prev, reader.result as string] : prev));
          }
        };
        reader.readAsDataURL(file);
      });
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!emailRegex.test(loginEmail.trim())) {
      setFormError('Please enter a valid email address (e.g., demo.user@pgistay.in).');
      return;
    }
    if (loginPassword.trim().length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }

    // Match published PGI evaluator demo credentials directly
    if (
      loginEmail.trim().toLowerCase() === DEMO_CREDENTIALS.user.email &&
      loginPassword === DEMO_CREDENTIALS.user.password
    ) {
      onDemoLogin('user');
      return;
    }
    if (
      loginEmail.trim().toLowerCase() === DEMO_CREDENTIALS.owner.email &&
      loginPassword === DEMO_CREDENTIALS.owner.password
    ) {
      onDemoLogin('owner');
      return;
    }

    // Strict real Firebase Authentication check (rejects arbitrary/invalid credentials)
    await onEmailSignIn(loginEmail.trim(), loginPassword, role);
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (role === 'user') {
      if (name.trim().length < 2) return setFormError('Please enter your full name.');
      if (!dob) return setFormError('Please select your Date of Birth.');
      if (!emailRegex.test(email.trim())) return setFormError('Please enter a valid email address.');
      if (password.length < 6) return setFormError('Password must be at least 6 characters.');
      if (address.trim().length < 4) return setFormError('Please enter your residential address.');
      if (!phoneRegex.test(phone.trim())) return setFormError('Phone number must be exactly 10 digits.');
      if (occupation === 'Studying') {
        if (!collegeName.trim() || !courseDegree.trim() || !yearOfStudy.trim()) {
          return setFormError('Please complete your college/school, course/degree, and year of study.');
        }
      } else if (occupation === 'Employee') {
        if (!experienceYears.trim() || !companyName.trim()) {
          return setFormError('Please enter your years of experience and company name.');
        }
      }

      await onEmailSignUp(
        {
          uid: '',
          role: 'user',
          name: name.trim(),
          dob,
          email: email.trim(),
          address: address.trim(),
          phone: phone.trim(),
          gender,
          occupation,
          collegeName: occupation === 'Studying' ? collegeName.trim() : '',
          courseDegree: occupation === 'Studying' ? courseDegree.trim() : '',
          yearOfStudy: occupation === 'Studying' ? yearOfStudy.trim() : '',
          experienceYears: occupation === 'Employee' ? experienceYears.trim() : '',
          companyName: occupation === 'Employee' ? companyName.trim() : '',
          isDemo: false,
        },
        password
      );
      return;
    }

    // PG Owner Sign Up validation (PDF 4.1)
    if (pgName.trim().length < 2) return setFormError('Please enter your PG hostel name.');
    if (!phoneRegex.test(pgContact.trim())) return setFormError('PG contact number must be exactly 10 digits.');
    if (!emailRegex.test(ownerEmail.trim())) return setFormError('Please enter a valid owner email address.');
    if (ownerPassword.length < 6) return setFormError('Password must be at least 6 characters.');
    if (pgAddress.trim().length < 4) return setFormError('Please enter the PG address or pick a map location.');
    const minVal = Number(rentMin);
    const maxVal = Number(rentMax);
    if (!minVal || !maxVal || minVal < 1000 || maxVal < minVal) {
      return setFormError('Please enter a valid monthly rent range where maximum is greater than or equal to minimum.');
    }
    if (sharingTypes.length === 0) return setFormError('Please select at least one sharing option.');
    if (photos.length === 0) return setFormError('Please select or upload at least one PG photo.');

    await onEmailSignUp(
      {
        uid: '',
        role: 'owner',
        name: ownerName.trim() || `${pgName.trim()} Manager`,
        dob: '1986-08-15',
        email: ownerEmail.trim(),
        address: pgAddress.trim(),
        phone: pgContact.trim(),
        gender: 'Other',
        occupation: 'Owner',
        pgName: pgName.trim(),
        isDemo: false,
      },
      ownerPassword,
      {
        ownerId: '',
        name: pgName.trim(),
        contact: pgContact.trim(),
        email: ownerEmail.trim(),
        address: pgAddress.trim(),
        area: pgArea.trim() || 'Chennai',
        lat: pgCoords.lat,
        lng: pgCoords.lng,
        rentMin: minVal,
        rentMax: maxVal,
        gender: pgGender,
        sharingTypes,
        roomType,
        food,
        features,
        photos,
        description:
          pgDescription.trim() ||
          `Clean ${pgGender.toLowerCase()} PG in ${pgArea} with ${roomType} rooms (${food.toLowerCase()}).`,
      }
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F8F4] dark:bg-[#0D1510] text-[#142218] dark:text-[#F2F5F0] flex flex-col">
      {/* Clean 3-zone top bar with Android/iOS safe-area top inset */}
      <header className="sticky top-0 z-30 pt-safe bg-white/92 dark:bg-[#15211A]/92 backdrop-blur-md border-b border-[#E2E7DC] dark:border-[#24352B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <img
              src={PG_ASSETS.appIcon}
              alt="PGI Stay"
              className="w-8 h-8 rounded-lg object-cover"
            />
            <span className="font-display font-bold text-lg tracking-tight text-[#1E4D2B] dark:text-[#F2F5F0]">
              PGI Stay
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#54665A] dark:text-[#9DB0A2]">
            <button
              type="button"
              onClick={onOpenWidget}
              className="hover:text-[#1E4D2B] dark:hover:text-white transition-colors whitespace-nowrap"
            >
              Widget Preview
            </button>
            <button
              type="button"
              onClick={onOpenReport}
              className="hover:text-[#1E4D2B] dark:hover:text-white transition-colors whitespace-nowrap"
            >
              Project Report
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {!isNativeApk && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    fetch('/downloads/Veera_Kavya_G_PG_App_Source_Code.zip')
                      .then((res) => res.blob())
                      .then((blob) => {
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'Veera_Kavya_G_PG_App_Source_Code.zip';
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                        URL.revokeObjectURL(url);
                      })
                      .catch(() => {
                        window.location.href = '/downloads/Veera_Kavya_G_PG_App_Source_Code.zip';
                      });
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-[#D97706] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-95 transition-opacity whitespace-nowrap"
                >
                  Download .zip
                </button>
                <PWAInstallButton compact />
              </>
            )}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle light or dark mode"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[#E2E7DC] dark:border-[#24352B] bg-white dark:bg-[#15211A] text-[#142218] dark:text-[#F2F5F0] hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#F59E0B]" /> : <Moon className="w-4 h-4 text-[#1E4D2B]" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left editorial showcase & one-tap demo evaluator box */}
        <section className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#D97706] dark:text-[#F59E0B]">
              Plant Green Inertia Private Limited · Chennai
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#142218] dark:text-[#F2F5F0] leading-tight">
              Find trusted PG hostels near your campus or office.
            </h1>
            <p className="text-sm sm:text-base text-[#54665A] dark:text-[#9DB0A2] leading-relaxed">
              Browse nearby Paying Guest stays on interactive maps, compare amenities side by side, or list your hostel with privacy-protected owner insights.
            </p>
          </div>

          {/* Animated Frosted-Blur Nearby PG Teaser (hides PG names & photos until signed in) */}
          <div className="relative rounded-2xl overflow-hidden border border-[#E2E7DC] dark:border-[#24352B] bg-[#15211A] shadow-sm">
            <div className="aspect-[16/10] w-full relative overflow-hidden">
              <img
                src={PG_ASSETS.exterior}
                alt="Nearby Paying Guest listings locked until sign in"
                aria-hidden="true"
                className="w-full h-full object-cover scale-110 blur-lg brightness-75 select-none pointer-events-none"
              />
              {/* Animated frosted glass shimmer veil */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0D1510]/90 via-[#1E4D2B]/45 to-[#0D1510]/65 backdrop-blur-md"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 overflow-hidden pointer-events-none"
              >
                <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12 animate-pgi-shimmer" />
              </div>

              {/* Centered Privacy Lock & Count Callout */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-5 py-4 gap-2.5">
                <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-[#F59E0B] shadow-md">
                  <Lock className="w-5 h-5" />
                </div>
                <p className="font-display text-lg sm:text-xl font-bold text-white leading-snug drop-shadow-sm tabular-nums">
                  {pgCount} {pgCount === 1 ? 'PG' : 'PGs'} found near your location
                </p>
                <p className="text-xs sm:text-sm text-white/85 max-w-xs leading-relaxed">
                  Please sign in below to view available PGs
                </p>
                <a
                  href="#auth-card"
                  className="lg:hidden mt-1 min-h-[36px] px-4 py-1.5 rounded-xl bg-[#D97706] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm hover:opacity-95 transition-opacity"
                >
                  Sign In Below
                  <ArrowDown className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Evaluator One-Tap Demo Access */}
          <div className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-[#142218] dark:text-[#F2F5F0]">
                One-Tap Evaluator Demo Access
              </h2>
              <span className="text-xs text-[#54665A] dark:text-[#9DB0A2]">Instant login</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onDemoLogin('user')}
                className="min-h-[48px] px-4 py-3 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-left hover:opacity-95 transition-opacity"
              >
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Users className="w-4 h-4 text-[#F59E0B]" />
                  Demo User
                </div>
                <p className="text-[11px] text-white/80 font-mono mt-1 truncate">
                  {DEMO_CREDENTIALS.user.email}
                </p>
              </button>

              <button
                type="button"
                onClick={() => onDemoLogin('owner')}
                className="min-h-[48px] px-4 py-3 rounded-xl bg-[#D97706] text-white text-left hover:opacity-95 transition-opacity"
              >
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Building2 className="w-4 h-4 text-white" />
                  Demo PG Owner
                </div>
                <p className="text-[11px] text-white/85 font-mono mt-1 truncate">
                  {DEMO_CREDENTIALS.owner.email}
                </p>
              </button>
            </div>

            <div className="pt-2 border-t border-[#E2E7DC] dark:border-[#24352B] flex flex-wrap items-center justify-between gap-2 text-xs text-[#54665A] dark:text-[#9DB0A2]">
              <span className="font-mono">
                Pass: {DEMO_CREDENTIALS.user.password} / {DEMO_CREDENTIALS.owner.password}
              </span>
              <div className="flex items-center gap-3 md:hidden">
                <button type="button" onClick={onOpenWidget} className="inline-flex items-center gap-1 font-medium text-[#1E4D2B] dark:text-[#3D9A59]">
                  <LayoutGrid className="w-3.5 h-3.5" /> Widget
                </button>
                <button type="button" onClick={onOpenReport} className="inline-flex items-center gap-1 font-medium text-[#1E4D2B] dark:text-[#3D9A59]">
                  <FileText className="w-3.5 h-3.5" /> Report
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Right authentication card */}
        <section
          id="auth-card"
          className="lg:col-span-7 scroll-mt-20 rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-5 sm:p-7 shadow-sm space-y-6"
        >
          {pendingVerificationEmail ? (
            <div className="space-y-5 py-2">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#1E4D2B]/10 dark:bg-[#3D9A59]/20 text-[#1E4D2B] dark:text-[#3D9A59] flex items-center justify-center shrink-0">
                  <MailCheck className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-bold text-[#142218] dark:text-[#F2F5F0]">
                    Verify Your Email Address
                  </h2>
                  <p className="text-xs sm:text-sm text-[#54665A] dark:text-[#9DB0A2] leading-relaxed">
                    We sent a Firebase verification link to{' '}
                    <span className="font-mono font-semibold text-[#142218] dark:text-[#F2F5F0]">
                      {pendingVerificationEmail}
                    </span>
                    . Open the email, click the link, and tap below to complete your sign-in.
                  </p>
                </div>
              </div>

              {authNotice && (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-4 py-3 text-xs font-medium text-emerald-900 dark:text-emerald-200">
                  {authNotice}
                </div>
              )}

              {(formError || authError) && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-4 py-3 text-xs font-medium text-red-800 dark:text-red-200"
                >
                  {formError || authError}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => void onCheckEmailVerified()}
                  className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60"
                >
                  {authLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  I&apos;ve Verified — Continue
                </button>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => void onResendVerification()}
                  className="min-h-[46px] px-4 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23] disabled:opacity-60"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Resend Link
                </button>
              </div>

              <button
                type="button"
                onClick={() => void onCancelVerification()}
                className="text-xs font-medium text-[#54665A] dark:text-[#9DB0A2] hover:underline"
              >
                Use a different account
              </button>
            </div>
          ) : (
            <>
          {/* Role selector (Mandatory per PDF Section 2) */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#54665A] dark:text-[#9DB0A2] block">
              Step 1 — Choose your role
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B]">
              <button
                type="button"
                onClick={() => setRole('user')}
                className={`min-h-[44px] rounded-lg px-3 py-2 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                  role === 'user'
                    ? 'bg-[#1E4D2B] text-white shadow-sm'
                    : 'text-[#54665A] dark:text-[#9DB0A2] hover:text-[#142218] dark:hover:text-white'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                User (Seeker)
              </button>
              <button
                type="button"
                onClick={() => setRole('owner')}
                className={`min-h-[44px] rounded-lg px-3 py-2 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                  role === 'owner'
                    ? 'bg-[#1E4D2B] text-white shadow-sm'
                    : 'text-[#54665A] dark:text-[#9DB0A2] hover:text-[#142218] dark:hover:text-white'
                }`}
              >
                <Building2 className="w-4 h-4" />
                PG Owner
              </button>
            </div>
          </div>

          {/* Sign In / Sign Up Switch */}
          <div className="flex items-center justify-between border-b border-[#E2E7DC] dark:border-[#24352B] pb-3">
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setFormError(null);
                }}
                className={`text-sm font-semibold pb-2 -mb-3.5 border-b-2 transition-colors ${
                  mode === 'signin'
                    ? 'border-[#D97706] text-[#142218] dark:text-white'
                    : 'border-transparent text-[#54665A] dark:text-[#9DB0A2]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setFormError(null);
                }}
                className={`text-sm font-semibold pb-2 -mb-3.5 border-b-2 transition-colors ${
                  mode === 'signup'
                    ? 'border-[#D97706] text-[#142218] dark:text-white'
                    : 'border-transparent text-[#54665A] dark:text-[#9DB0A2]'
                }`}
              >
                Create {role === 'user' ? 'User' : 'PG Owner'} Account
              </button>
            </div>
          </div>

          {/* Real Firebase Google Sign-In (shown on web; Android WebView blocks OAuth popups) */}
          {!isNativeApk && (
            <>
              <button
                type="button"
                disabled={authLoading}
                onClick={() => void onGoogleLogin(role)}
                className="w-full min-h-[46px] rounded-xl border border-[#E2E7DC] dark:border-[#24352B] bg-[#F7F8F4] dark:bg-[#0D1510] hover:bg-[#EDF1E7] dark:hover:bg-[#1A2920] text-sm font-semibold text-[#142218] dark:text-[#F2F5F0] flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
              >
                <Chrome className="w-4 h-4 text-[#1E4D2B] dark:text-[#3D9A59]" />
                {authLoading
                  ? 'Connecting to Firebase Auth...'
                  : `Continue with Google as ${role === 'user' ? 'User' : 'PG Owner'}`}
              </button>

              <div className="flex items-center gap-3 text-xs text-[#54665A] dark:text-[#9DB0A2]">
                <div className="flex-1 h-px bg-[#E2E7DC] dark:bg-[#24352B]" />
                <span>or use Firebase Email &amp; Password</span>
                <div className="flex-1 h-px bg-[#E2E7DC] dark:bg-[#24352B]" />
              </div>
            </>
          )}

          {authNotice && (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-4 py-3 text-xs font-medium text-emerald-900 dark:text-emerald-200">
              {authNotice}
            </div>
          )}

          {(formError || authError) && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-4 py-3 text-xs font-medium text-red-800 dark:text-red-200"
            >
              {formError || authError}
            </div>
          )}

          {mode === 'signin' ? (
            <form onSubmit={(e) => void handleSignInSubmit(e)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#142218] dark:text-[#F2F5F0]">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder={
                    role === 'user'
                      ? 'e.g., demo.user@pgistay.in'
                      : 'e.g., demo.owner@pgistay.in'
                  }
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65 dark:placeholder:text-[#9DB0A2]/65 focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#142218] dark:text-[#F2F5F0]">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password (min. 6 characters)"
                    className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65 dark:placeholder:text-[#9DB0A2]/65 focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label="Toggle password visibility"
                    className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-[#54665A] dark:text-[#9DB0A2]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    const creds = role === 'user' ? DEMO_CREDENTIALS.user : DEMO_CREDENTIALS.owner;
                    setLoginEmail(creds.email);
                    setLoginPassword(creds.password);
                  }}
                  className="inline-flex items-center gap-1.5 font-medium text-[#D97706] dark:text-[#F59E0B] hover:underline"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  Fill Demo {role === 'user' ? 'User' : 'Owner'} Credentials
                </button>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-[48px] rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity disabled:opacity-60"
              >
                {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {authLoading ? 'Verifying Credentials...' : `Sign In as ${role === 'user' ? 'User' : 'PG Owner'}`}
              </button>
            </form>
          ) : role === 'user' ? (
            /* USER SIGN UP FORM (PDF Section 3.1) */
            <form onSubmit={(e) => void handleSignUpSubmit(e)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Full Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Karthik Subramanian"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65 focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Date of Birth (DOB) *</label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    max="2012-12-31"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Email *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g., karthik.s@gmail.com"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65 focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Phone Number (10 digits) *</label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g., 9840123456"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm font-mono placeholder:font-sans placeholder:text-[#54665A]/65 focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Password *</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a secure password (6+ chars)"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65 focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Gender *</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['Male', 'Female', 'Other'] as GenderType[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGender(g)}
                        className={`min-h-[44px] rounded-xl text-xs font-medium border transition-colors ${
                          gender === g
                            ? 'bg-[#1E4D2B] text-white border-[#1E4D2B]'
                            : 'bg-[#F7F8F4] dark:bg-[#0D1510] border-[#E2E7DC] dark:border-[#24352B]'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium">Home / Current Address *</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g., No. 14, Alapakkam Main Road, Maduravoyal, Chennai - 600095"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65 focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium block">Occupation *</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Studying', 'Employee'] as OccupationType[]).map((occ) => (
                    <button
                      key={occ}
                      type="button"
                      onClick={() => setOccupation(occ)}
                      className={`min-h-[44px] rounded-xl text-sm font-medium border transition-colors ${
                        occupation === occ
                          ? 'bg-[#1E4D2B] text-white border-[#1E4D2B]'
                          : 'bg-[#F7F8F4] dark:bg-[#0D1510] border-[#E2E7DC] dark:border-[#24352B]'
                      }`}
                    >
                      {occ}
                    </button>
                  ))}
                </div>
              </div>

              {/* Conditional Fields Based on Occupation (PDF 3.1) */}
              {occupation === 'Studying' ? (
                <div className="p-4 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] space-y-3">
                  <p className="text-xs font-semibold text-[#1E4D2B] dark:text-[#3D9A59]">
                    Educational Details (Studying)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      placeholder="College / School (e.g., Anna Univ.)"
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65"
                      required
                    />
                    <input
                      type="text"
                      value={courseDegree}
                      onChange={(e) => setCourseDegree(e.target.value)}
                      placeholder="Course / Degree (e.g., B.E. CSE)"
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65"
                      required
                    />
                    <input
                      type="text"
                      value={yearOfStudy}
                      onChange={(e) => setYearOfStudy(e.target.value)}
                      placeholder="Year (e.g., 3rd Year)"
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65"
                      required
                    />
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] space-y-3">
                  <p className="text-xs font-semibold text-[#1E4D2B] dark:text-[#3D9A59]">
                    Employment Details (Employee)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      placeholder="Years of experience (e.g., 2.5 years)"
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65"
                      required
                    />
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Company name (e.g., PGI Pvt. Ltd.)"
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65"
                      required
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-[48px] rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity disabled:opacity-60"
              >
                {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {authLoading ? 'Creating Account...' : 'Create User Account'}
              </button>
            </form>
          ) : (
            /* PG OWNER SIGN UP FORM (PDF Section 4.1) */
            <form onSubmit={(e) => void handleSignUpSubmit(e)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">PG Hostel Name *</label>
                  <input
                    type="text"
                    value={pgName}
                    onChange={(e) => setPgName(e.target.value)}
                    placeholder="e.g., Sri Sai Green Residency PG"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Owner / Manager Name *</label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g., Meenakshi Sundaram"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">PG Contact (10 digits) *</label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={pgContact}
                    onChange={(e) => setPgContact(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g., 9840778899"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm font-mono placeholder:font-sans placeholder:text-[#54665A]/65"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Owner Email *</label>
                  <input
                    type="email"
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    placeholder="e.g., owner@srisai-pg.in"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Password *</label>
                  <input
                    type="password"
                    value={ownerPassword}
                    onChange={(e) => setOwnerPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65"
                    required
                  />
                </div>
              </div>

              {/* Location with Google Maps Places Search + Interactive Pin */}
              <div className="space-y-2.5">
                <label className="text-xs font-medium flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#3D9A59]" />
                  PG Location (Search via Google Maps or tap map pin) *
                </label>
                <PlaceSearchInput
                  placeholder="Search street or locality (e.g., Station Road, Pallavaram)"
                  onSelectPlace={(p) => {
                    setPgAddress(p.address);
                    setPgArea(p.area);
                    setPgCoords({ lat: p.lat, lng: p.lng });
                  }}
                />
                <div className="flex flex-wrap gap-1.5">
                  {CHENNAI_PRESET_LOCATIONS.slice(0, 5).map((preset) => (
                    <button
                      key={preset.area}
                      type="button"
                      onClick={() => {
                        setPgArea(preset.area);
                        setPgAddress(preset.label);
                        setPgCoords({ lat: preset.lat, lng: preset.lng });
                      }}
                      className="px-2.5 py-1.5 rounded-lg text-xs border border-[#E2E7DC] dark:border-[#24352B] bg-[#F7F8F4] dark:bg-[#0D1510] hover:border-[#1E4D2B]"
                    >
                      {preset.area}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={pgAddress}
                  onChange={(e) => setPgAddress(e.target.value)}
                  placeholder="Full PG address (e.g., No. 42, GST Road, Pallavaram, Chennai - 600043)"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65"
                  required
                />
                <PGMapView
                  pgs={[]}
                  center={pgCoords}
                  zoom={14}
                  heightClass="h-[190px]"
                  pickerMode
                  pickedCoords={pgCoords}
                  onPickCoords={setPgCoords}
                />
              </div>

              {/* Rent range & Gender */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Rent Min (Rs./mo) *</label>
                  <input
                    type="number"
                    min={1000}
                    value={rentMin}
                    onChange={(e) => setRentMin(e.target.value)}
                    placeholder="e.g., 8000"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm font-mono"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Rent Max (Rs./mo) *</label>
                  <input
                    type="number"
                    min={1000}
                    value={rentMax}
                    onChange={(e) => setRentMax(e.target.value)}
                    placeholder="e.g., 10000"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm font-mono"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Gender Type *</label>
                  <div className="grid grid-cols-3 gap-1">
                    {(['Boys', 'Girls', 'Unisex'] as PGGenderType[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setPgGender(g)}
                        className={`min-h-[44px] rounded-xl text-xs font-medium border ${
                          pgGender === g
                            ? 'bg-[#1E4D2B] text-white border-[#1E4D2B]'
                            : 'bg-[#F7F8F4] dark:bg-[#0D1510] border-[#E2E7DC] dark:border-[#24352B]'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sharing (Multi-select), Room Type, Food */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Sharing Options (Multi-select) *</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SHARING_OPTIONS.map((opt) => {
                      const active = sharingTypes.includes(opt);
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => toggleItem(sharingTypes, opt, setSharingTypes)}
                          className={`min-h-[40px] px-3 rounded-xl text-xs font-medium border flex items-center justify-between ${
                            active
                              ? 'bg-[#1E4D2B] text-white border-[#1E4D2B]'
                              : 'bg-[#F7F8F4] dark:bg-[#0D1510] border-[#E2E7DC] dark:border-[#24352B]'
                          }`}
                        >
                          <span>{opt}</span>
                          {active && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Room Type *</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['AC', 'Non-AC', 'Both'] as RoomType[]).map((rt) => (
                        <button
                          key={rt}
                          type="button"
                          onClick={() => setRoomType(rt)}
                          className={`min-h-[40px] rounded-xl text-xs font-medium border ${
                            roomType === rt
                              ? 'bg-[#1E4D2B] text-white border-[#1E4D2B]'
                              : 'bg-[#F7F8F4] dark:bg-[#0D1510] border-[#E2E7DC] dark:border-[#24352B]'
                          }`}
                        >
                          {rt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Food Preference *</label>
                    <div className="grid grid-cols-2 gap-1.5">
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
              </div>

              {/* Amenities */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium">PG Features & Amenities</label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_FEATURES.map((feat) => {
                    const active = features.includes(feat);
                    return (
                      <button
                        key={feat}
                        type="button"
                        onClick={() => toggleItem(features, feat, setFeatures)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-[#1E4D2B] text-white border-[#1E4D2B]'
                            : 'bg-[#F7F8F4] dark:bg-[#0D1510] border-[#E2E7DC] dark:border-[#24352B]'
                        }`}
                      >
                        {feat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Multiple PG Photos */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium">PG Photos (Multiple allowed) *</label>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D97706] dark:text-[#F59E0B] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Photos
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SAMPLE_GALLERY_CHOICES.map((choice) => {
                    const selected = photos.includes(choice.url);
                    return (
                      <button
                        key={choice.url}
                        type="button"
                        onClick={() => toggleItem(photos, choice.url, setPhotos)}
                        className={`relative rounded-xl overflow-hidden aspect-[4/3] border-2 transition-all ${
                          selected
                            ? 'border-[#D97706] ring-2 ring-[#D97706]/30'
                            : 'border-[#E2E7DC] dark:border-[#24352B] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img src={choice.url} alt={choice.label} className="w-full h-full object-cover" />
                        <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] py-1 px-1.5 truncate">
                          {choice.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium">Short Hostel Description (Optional)</label>
                <textarea
                  rows={2}
                  value={pgDescription}
                  onChange={(e) => setPgDescription(e.target.value)}
                  placeholder="e.g., 5 mins walk from railway station, home-cooked South Indian meals, quiet study space..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm placeholder:text-[#54665A]/65"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-[48px] rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity disabled:opacity-60"
              >
                {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {authLoading ? 'Creating Account...' : 'Register PG Owner & Publish Hostel'}
              </button>
            </form>
          )}
            </>
          )}
        </section>
      </main>
    </div>
  );
};
