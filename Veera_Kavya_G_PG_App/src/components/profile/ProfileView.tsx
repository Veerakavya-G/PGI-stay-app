import React, { useState } from 'react';
import {
  Bell,
  Check,
  Edit3,
  FileText,
  LayoutGrid,
  LogOut,
  Moon,
  RefreshCw,
  Sun,
  UserCircle2,
} from 'lucide-react';
import { GenderType, OccupationType, UserProfile, UserRole } from '../../types/pg';
import { PWAInstallButton } from '../PWAInstallButton';

interface ProfileViewProps {
  profile: UserProfile;
  theme: 'light' | 'dark';
  notificationPermission: string;
  onToggleTheme: () => void;
  onSaveProfile: (updated: UserProfile) => Promise<void>;
  onRequestNotifications: () => Promise<void>;
  onTriggerQuoteAlert: () => void;
  onOpenWidgetStudio: () => void;
  onOpenReport: () => void;
  onSwitchDemoRole?: (role: UserRole) => void;
  onLogout: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  theme,
  notificationPermission,
  onToggleTheme,
  onSaveProfile,
  onRequestNotifications,
  onTriggerQuoteAlert,
  onOpenWidgetStudio,
  onOpenReport,
  onSwitchDemoRole,
  onLogout,
}) => {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(profile.name);
  const [dob, setDob] = useState(profile.dob);
  const [email, setEmail] = useState(profile.email);
  const [address, setAddress] = useState(profile.address);
  const [phone, setPhone] = useState(profile.phone);
  const [gender, setGender] = useState<GenderType>(profile.gender);
  const [occupation, setOccupation] = useState<OccupationType>(profile.occupation);
  const [collegeName, setCollegeName] = useState(profile.collegeName || '');
  const [courseDegree, setCourseDegree] = useState(profile.courseDegree || '');
  const [yearOfStudy, setYearOfStudy] = useState(profile.yearOfStudy || '');
  const [experienceYears, setExperienceYears] = useState(profile.experienceYears || '');
  const [companyName, setCompanyName] = useState(profile.companyName || '');
  const [pgName, setPgName] = useState(profile.pgName || '');

  const initials = (profile.name || 'PG')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) return setError('Full name must be at least 2 characters.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Please enter a valid email.');
    if (!/^[0-9]{10}$/.test(phone.trim())) return setError('Phone number must be exactly 10 digits.');

    setSaving(true);
    try {
      await onSaveProfile({
        ...profile,
        name: name.trim(),
        dob,
        email: email.trim(),
        address: address.trim(),
        phone: phone.trim(),
        gender,
        occupation: profile.role === 'owner' ? 'Owner' : occupation,
        collegeName: occupation === 'Studying' ? collegeName.trim() : '',
        courseDegree: occupation === 'Studying' ? courseDegree.trim() : '',
        yearOfStudy: occupation === 'Studying' ? yearOfStudy.trim() : '',
        experienceYears: occupation === 'Employee' ? experienceYears.trim() : '',
        companyName: occupation === 'Employee' ? companyName.trim() : '',
        pgName: profile.role === 'owner' ? pgName.trim() : '',
      });
      setEditing(false);
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 2200);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-8 max-w-4xl mx-auto">
      {/* Header card with avatar placeholder */}
      <section className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white font-display text-xl font-bold flex items-center justify-center shrink-0">
            {initials || <UserCircle2 className="w-8 h-8" />}
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl font-bold truncate">
              {profile.name || 'Add your full name'}
            </h1>
            <p className="text-xs text-[#54665A] dark:text-[#9DB0A2] mt-0.5">
              {profile.role === 'owner' ? 'PG Owner Account' : `User Account · ${profile.occupation}`}
              <span aria-hidden="true"> · </span>
              {profile.email || 'Add your email'}
            </p>
            {savedToast && (
              <p className="text-xs font-semibold text-[#1E4D2B] dark:text-[#3D9A59] mt-1">
                Profile changes saved successfully.
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="min-h-[44px] px-4 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
            >
              <Edit3 className="w-4 h-4 text-[#1E4D2B] dark:text-[#3D9A59]" />
              Edit Profile
            </button>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="min-h-[44px] px-4 rounded-xl bg-red-600 text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-red-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </section>

      {/* Profile Details View / Edit Form with placeholders everywhere */}
      <section className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-[#E2E7DC] dark:border-[#24352B] pb-3">
          <h2 className="font-display text-base font-bold">
            {profile.role === 'owner' ? 'PG Owner Profile Details' : 'Personal & Occupation Details'}
          </h2>
          <span className="text-xs text-[#54665A] dark:text-[#9DB0A2]">
            {editing ? 'Editing mode' : 'Private to your account'}
          </span>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-4 py-3 text-xs text-red-800 dark:text-red-200">
            {error}
          </div>
        )}

        {editing ? (
          <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Full Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Karthik Subramanian"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Email Address *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g., name@domain.com"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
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
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm font-mono"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Date of Birth (DOB)</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g., No. 14, Alapakkam Main Road, Maduravoyal, Chennai - 600095"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
              />
            </div>

            {profile.role === 'owner' ? (
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Primary PG Hostel Name</label>
                <input
                  type="text"
                  value={pgName}
                  onChange={(e) => setPgName(e.target.value)}
                  placeholder="e.g., Sri Sai Green Residency PG"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Gender</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as GenderType)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Occupation</label>
                    <select
                      value={occupation}
                      onChange={(e) => setOccupation(e.target.value as OccupationType)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                    >
                      <option value="Studying">Studying</option>
                      <option value="Employee">Employee</option>
                    </select>
                  </div>
                </div>

                {occupation === 'Studying' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      placeholder="College / School name"
                      className="min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                    />
                    <input
                      type="text"
                      value={courseDegree}
                      onChange={(e) => setCourseDegree(e.target.value)}
                      placeholder="Course / Degree"
                      className="min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                    />
                    <input
                      type="text"
                      value={yearOfStudy}
                      onChange={(e) => setYearOfStudy(e.target.value)}
                      placeholder="Year of study"
                      className="min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      placeholder="Years of experience (e.g., 3 years)"
                      className="min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                    />
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Company name (e.g., Plant Green Inertia)"
                      className="min-h-[44px] px-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] text-sm"
                    />
                  </div>
                )}
              </>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="min-h-[44px] px-4 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-5 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
            <div>
              <dt className="text-xs text-[#54665A] dark:text-[#9DB0A2]">Full Name</dt>
              <dd className="font-medium mt-0.5">{profile.name || 'Not added yet — tap Edit Profile'}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#54665A] dark:text-[#9DB0A2]">Email</dt>
              <dd className="font-medium mt-0.5">{profile.email || 'Not added yet'}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#54665A] dark:text-[#9DB0A2]">Phone Number</dt>
              <dd className="font-mono font-medium mt-0.5 tabular-nums">
                {profile.phone ? `+91 ${profile.phone}` : 'Add 10-digit phone number'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#54665A] dark:text-[#9DB0A2]">Date of Birth</dt>
              <dd className="font-mono font-medium mt-0.5 tabular-nums">
                {profile.dob || 'Add date of birth'}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-[#54665A] dark:text-[#9DB0A2]">Address</dt>
              <dd className="font-medium mt-0.5">
                {profile.address || 'Add residential or hostel address'}
              </dd>
            </div>

            {profile.role === 'owner' ? (
              <div className="sm:col-span-2">
                <dt className="text-xs text-[#54665A] dark:text-[#9DB0A2]">Primary PG Hostel</dt>
                <dd className="font-medium mt-0.5">
                  {profile.pgName || 'Add your hostel name'}
                </dd>
              </div>
            ) : (
              <>
                <div>
                  <dt className="text-xs text-[#54665A] dark:text-[#9DB0A2]">Gender</dt>
                  <dd className="font-medium mt-0.5">{profile.gender || 'Select gender'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#54665A] dark:text-[#9DB0A2]">Occupation</dt>
                  <dd className="font-medium mt-0.5">{profile.occupation}</dd>
                </div>
                {profile.occupation === 'Studying' ? (
                  <>
                    <div>
                      <dt className="text-xs text-[#54665A] dark:text-[#9DB0A2]">College / School</dt>
                      <dd className="font-medium mt-0.5">
                        {profile.collegeName || 'Add college or school name'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#54665A] dark:text-[#9DB0A2]">Course & Year</dt>
                      <dd className="font-medium mt-0.5">
                        {profile.courseDegree || profile.yearOfStudy
                          ? `${profile.courseDegree || 'Course'} · ${profile.yearOfStudy || 'Year'}`
                          : 'Add course/degree and year of study'}
                      </dd>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <dt className="text-xs text-[#54665A] dark:text-[#9DB0A2]">Company Name</dt>
                      <dd className="font-medium mt-0.5">
                        {profile.companyName || 'Add current company name'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#54665A] dark:text-[#9DB0A2]">Experience</dt>
                      <dd className="font-medium mt-0.5">
                        {profile.experienceYears || 'Add years of experience'}
                      </dd>
                    </div>
                  </>
                )}
              </>
            )}
          </dl>
        )}
      </section>

      {/* App Preferences, Notifications, PWA, Widget & Report */}
      <section className="rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="font-display text-base font-bold">App Features & Deliverables</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            className="min-h-[52px] px-4 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] flex items-center justify-between text-sm font-medium hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
          >
            <span className="flex items-center gap-2.5">
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#F59E0B]" />
              ) : (
                <Moon className="w-4 h-4 text-[#1E4D2B]" />
              )}
              Appearance Mode
            </span>
            <span className="text-xs font-semibold text-[#54665A] dark:text-[#9DB0A2] capitalize">
              {theme}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void onRequestNotifications()}
            className="min-h-[52px] px-4 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] flex items-center justify-between text-sm font-medium hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
          >
            <span className="flex items-center gap-2.5">
              <Bell className="w-4 h-4 text-[#D97706]" />
              Push & 8:00 AM Alerts
            </span>
            <span className="text-xs font-semibold text-[#1E4D2B] dark:text-[#3D9A59] capitalize">
              {notificationPermission}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenWidgetStudio}
            className="min-h-[52px] px-4 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] flex items-center justify-between text-sm font-medium hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
          >
            <span className="flex items-center gap-2.5">
              <LayoutGrid className="w-4 h-4 text-[#1E4D2B] dark:text-[#3D9A59]" />
              Home Screen Widget Studio
            </span>
            <span className="text-xs text-[#54665A] dark:text-[#9DB0A2]">Android & iOS</span>
          </button>

          <button
            type="button"
            onClick={onOpenReport}
            className="min-h-[52px] px-4 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] flex items-center justify-between text-sm font-medium hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
          >
            <span className="flex items-center gap-2.5">
              <FileText className="w-4 h-4 text-[#1E4D2B] dark:text-[#3D9A59]" />
              Short Project Report
            </span>
            <span className="text-xs text-[#54665A] dark:text-[#9DB0A2]">View / Print</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <div className="flex-1 min-w-[180px]">
            <PWAInstallButton />
          </div>
          <button
            type="button"
            onClick={onTriggerQuoteAlert}
            className="min-h-[44px] px-4 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] text-xs font-semibold hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
          >
            Trigger Daily Quote Notification
          </button>
          {onSwitchDemoRole && (
            <button
              type="button"
              onClick={() => onSwitchDemoRole(profile.role === 'user' ? 'owner' : 'user')}
              className="min-h-[44px] px-4 rounded-xl bg-[#D97706] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-95"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Switch to Demo {profile.role === 'user' ? 'PG Owner' : 'User'}
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
