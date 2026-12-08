import React, { useState } from 'react';
import { Archive, Check, Download, Loader2, Printer, Smartphone, X } from 'lucide-react';
import { DEMO_CREDENTIALS } from '../../data/seedPgs';

interface ProjectReportModalProps {
  totalPgs: number;
  onClose: () => void;
}

export const ProjectReportModal: React.FC<ProjectReportModalProps> = ({ totalPgs, onClose }) => {
  const [downloadingZip, setDownloadingZip] = useState(false);

  const handleDownloadZip = async () => {
    try {
      setDownloadingZip(true);
      const res = await fetch('/downloads/Veera_Kavya_G_PG_App_Source_Code.zip');
      if (!res.ok) throw new Error('Zip archive unavailable');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Veera_Kavya_G_PG_App_Source_Code.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      const fallback = document.createElement('a');
      fallback.href = '/downloads/Veera_Kavya_G_PG_App_Source_Code.zip';
      fallback.download = 'Veera_Kavya_G_PG_App_Source_Code.zip';
      fallback.click();
    } finally {
      setDownloadingZip(false);
    }
  };

  const handleDownloadMarkdown = () => {
    const md = `# Veera_Kavya_G_PG_APK & Veera_Kavya_G_PG_IPA — Project Report

**Candidate Name:** Veera Kavya G  
**Role:** App Developer — Practical Development Task  
**Organization:** Plant Green Inertia Private Limited (PGI), Chennai  
**Application Name:** PGI Stay (Paying Guest Hostel Finder & Owner Platform)  
**Deliverable Names:** \`Veera_Kavya_G_PG_APK\` & \`Veera_Kavya_G_PG_IPA\`  

---

## 1. Executive Summary
**PGI Stay** is a cross-platform mobile-first Paying Guest (PG) hostel finder and property management application built in TypeScript and React (installable Android/iOS PWA, ready to package as native Android APK and iOS IPA via Capacitor). It enables students and working professionals to discover nearby PGs using GPS and Google Maps, filter and compare stays side by side, and bookmark favourites, while enabling PG Owners to publish and manage hostels with strict tenant privacy protection.

- **3-Color Visual System:** PGI Forest Green (\`#1E4D2B\`), Warm Amber (\`#D97706\`), Crisp Off-White (\`#F7F8F4\`) with Adaptive Dark Mode (\`#0D1510\`, \`#3D9A59\`, \`#F59E0B\`).
- **Backend & Cloud Services:** Firebase Authentication, Cloud Firestore (strict security rules), Google Maps Platform (Maps JS API + AdvancedMarkerElement + Places API New), and Web/FCM Notification workflows.

---

## 2. Demo Login Credentials (Ready for Immediate Evaluation)
| Role | Email | Password | Quick Access |
| :--- | :--- | :--- | :--- |
| **User (Student / Employee)** | \`${DEMO_CREDENTIALS.user.email}\` | \`${DEMO_CREDENTIALS.user.password}\` | One-Tap **Demo User** button on Sign In |
| **PG Owner** | \`${DEMO_CREDENTIALS.owner.email}\` | \`${DEMO_CREDENTIALS.owner.password}\` | One-Tap **Demo PG Owner** button on Sign In |

---

## 3. Modules & Screens Implemented
### Common Screens
1. **Splash Screen:** Branded PGI Stay intro screen.
2. **Sign In & Role Selection:** Mandatory User vs. PG Owner toggle, email/password validation, Google Sign-In via Firebase Auth, and One-Tap Demo Evaluator buttons.
3. **Sign Up (User & PG Owner):**
   - **User Sign Up:** Full Name, DOB picker, Email, 10-digit Phone, Address, Gender, Occupation (**Studying** -> College/School, Course/Degree, Year of Study; **Employee** -> Years of Experience, Company Name), with clear placeholders on every field.
   - **PG Owner Sign Up:** PG Name, Owner Name, 10-digit Contact, Email, Address + interactive Google Maps pin picker, Monthly Rent Range (Min–Max), Gender (Boys/Girls/Unisex), Multi-select Sharing (1–4 Sharing), AC/Non-AC, With/Without Food, Features, and Multi-Photo upload.

### User Module (4 Bottom Navigation Tabs)
1. **Home:** Automatic GPS location detection showing nearby PGs, exact empty-state copy (\`"No PG hostels available in this location."\`), **Change Location** modal with Google Places Autocomplete (New), **Daily Motivational Quote** banner, and **PG of the Week** spotlight.
2. **All PG:** Full searchable catalog (${totalPgs} active PGs) with Gender, AC/Non-AC, Food, Sharing, and Rent Budget filters, plus an interactive **List / Google Map View** toggle.
3. **Favourites (with Compare):** Saved PGs with one-tap removal and multi-select **Side-by-Side Comparison Matrix** (rent, sharing, AC/Non-AC, food, features, location).
4. **Profile:** View & edit all sign-up details, toggle Light/Dark mode, access Home Screen Widget Studio & Project Report, and Logout.
5. **PG Details:** Swipeable multi-photo gallery, rent range, call/WhatsApp contact, Google Map location pin, amenities, verified ratings & reviews, Favourite toggle, Compare button, and Shareable PG Card / Deep Link.

### PG Owner Module (3 Bottom Navigation Tabs)
1. **Home Dashboard:** Daily Motivational Quote, live preview of owner PG listings, **Edit PG Details**, and **Add New PG** (which automatically broadcasts a push notification to all users).
2. **Favourites (Strict Privacy Mode):** Displays **only the total count** of users who favourited each PG. Zero personal details (names, phones, emails) are ever exposed.
3. **Profile:** View/edit owner profile details, switch theme, open Widget Studio/Report, and Logout.

---

## 4. Mandatory Features & Creative Additions (Section 5)
- **5.1 New PG Notification:** Adding a PG triggers an \`all_users\` topic notification (\`"New PG added: <Name> in <Area> - Rs. <Min> to Rs. <Max>"\`) that opens the PG Details screen when tapped.
- **5.2 Daily Motivational Quote:** Deterministic offline-ready daily quote displayed on both User and PG Owner Home dashboards with 8:00 AM local notification scheduling.
- **5.3 Home Screen Widget (Android & iOS):** Interactive Android & iOS Home Screen Widget Studio displaying today's motivational quote + latest added PG, tap-to-open behavior, plus ready-to-paste native Android Kotlin \`AppWidgetProvider\` source code.
- **5.4 Creative Standout Features:**
  1. Interactive **Google Maps View** with color-coded Advanced Marker pins & Places Autocomplete (New).
  2. **Verified Ratings, Reviews & Automated PG of the Week** spotlight.
  3. **Shareable PG Card & Instant Deep Link** (\`?pg=<id>\`).
  4. **Adaptive Light & Dark Mode** switch.

---

## 5. Security & Data Privacy Architecture
- \`/users/{uid}\` and \`/users/{uid}/favourites/{pgId}\` are strictly locked to \`request.auth.uid == uid\` in \`firestore.rules\`.
- PG Owners can only read the integer \`favouritesCount\` on \`/pgs/{pgId}\`, updated atomically via batched writes.

---

## 6. Deployment & Packaging Steps (Web/PWA, Android APK, iOS IPA)
1. **Install & Run Locally:** \`npm install\` -> set \`VITE_GOOGLE_MAPS_API_KEY\` in \`.env\` -> \`npm run build\`.
2. **Deploy Web/PWA to Firebase Hosting:** \`firebase login && firebase init hosting && firebase deploy\`.
3. **Package Android APK (\`Veera_Kavya_G_PG_APK.apk\`):**
   - \`npm install @capacitor/core @capacitor/cli @capacitor/android\`
   - \`npx cap init "PGI Stay" com.pgi.pgistay --web-dir dist\`
   - \`npx cap add android && npx cap sync android\`
   - \`cd android && ./gradlew assembleRelease\` -> rename output APK to \`Veera_Kavya_G_PG_APK.apk\`.
4. **Package iOS IPA (\`Veera_Kavya_G_PG_IPA.ipa\`):** (Requires macOS + Xcode)
   - \`npm install @capacitor/ios && npx cap add ios && npx cap sync ios && npx cap open ios\`
   - Product -> Archive -> Distribute App (Ad Hoc / TestFlight) -> export as \`Veera_Kavya_G_PG_IPA.ipa\`.

---

## 7. Demo Walkthrough Script (All Screens & Mandatory Features)
1. Launch app -> observe **Splash Screen** -> Sign In screen with Role Toggle & One-Tap Demo buttons.
2. Demonstrate **Sign Up validation** (show conditional Studying vs. Employee fields for User, and Map Pin + Multi-photo upload for PG Owner).
3. Tap **Demo User** -> show **Home** (Daily Motivational Quote, GPS nearby PGs, PG of the Week, Change Location -> test "No PG hostels available in this location." on an empty area like Tambaram, then switch to Pallavaram).
4. Open **All PG** -> apply filters (AC, With food, Rent range) and toggle **Map View** to inspect pins.
5. Open a **PG Details** screen -> browse photo gallery, submit a review, tap **Share PG**, and tap the Heart icon.
6. Open **Favourites** -> select 2+ PGs and launch **Compare Side-by-Side**.
7. Open **Profile** -> edit details, toggle **Dark Mode**, open **Home Screen Widget Studio** (Android + iOS preview & Kotlin code), and **Logout**.
8. Tap **Demo PG Owner** -> inspect **Owner Home** (Daily Quote + PG preview) -> click **Add New PG** to publish a hostel and trigger the **New PG Notification** banner (tap notification to jump straight to PG Details).
9. Open **Owner Favourites** -> verify the strict **Count-Only Privacy Rule** (only total count shown, no user PII).
`;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Veera_Kavya_G_PG_APK_IPA_Project_Report.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-3xl max-h-[90vh] rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] flex flex-col overflow-hidden shadow-2xl">
        <div className="w-10 h-1.5 rounded-full bg-[#E2E7DC] dark:bg-[#24352B] mx-auto mt-3 sm:hidden" />

        <div className="px-5 py-4 border-b border-[#E2E7DC] dark:border-[#24352B] flex flex-wrap items-center justify-between gap-3 no-print">
          <div>
            <h2 className="font-display text-lg font-bold">
              Veera_Kavya_G_PG_APK &amp; Veera_Kavya_G_PG_IPA
            </h2>
            <p className="text-xs text-[#54665A] dark:text-[#9DB0A2]">
              Submission Pack, Full Source Code (.zip), Demo Credentials &amp; Short Project Report
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={downloadingZip}
              onClick={() => void handleDownloadZip()}
              className="min-h-[40px] px-3 rounded-xl bg-[#D97706] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-95 disabled:opacity-60"
            >
              {downloadingZip ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Archive className="w-3.5 h-3.5" />
              )}
              {downloadingZip ? 'Preparing Zip...' : 'Source Code .zip'}
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="min-h-[40px] px-3 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
            >
              <Download className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#3D9A59]" />
              Report .md
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[40px] px-3 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close report"
              className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-6 text-sm leading-relaxed">
          <div className="space-y-1.5 border-b border-[#E2E7DC] dark:border-[#24352B] pb-4">
            <p className="text-xs font-semibold text-[#D97706] dark:text-[#F59E0B]">
              Plant Green Inertia Private Limited (PGI), Chennai — App Developer Practical Task
            </p>
            <h3 className="font-display text-xl font-bold">
              PGI Stay — Paying Guest Mobile Application Project Report
            </h3>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#54665A] dark:text-[#9DB0A2] pt-1">
              <span>
                <strong className="text-[#142218] dark:text-[#F2F5F0]">Candidate:</strong> Veera Kavya G
              </span>
              <span>
                <strong className="text-[#142218] dark:text-[#F2F5F0]">Deliverables:</strong>{' '}
                <code className="font-mono">Veera_Kavya_G_PG_APK</code> &amp;{' '}
                <code className="font-mono">Veera_Kavya_G_PG_IPA</code>
              </span>
              <span>
                <strong className="text-[#142218] dark:text-[#F2F5F0]">Catalog:</strong> {totalPgs} Active PGs
              </span>
            </div>
          </div>

          <section className="space-y-2">
            <h4 className="font-display font-bold text-base">1. Demo Login Credentials</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B]">
                <p className="text-xs font-semibold text-[#1E4D2B] dark:text-[#3D9A59]">
                  User Account (Student / Employee)
                </p>
                <p className="font-mono text-xs mt-1">Email: {DEMO_CREDENTIALS.user.email}</p>
                <p className="font-mono text-xs">Password: {DEMO_CREDENTIALS.user.password}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B]">
                <p className="text-xs font-semibold text-[#D97706] dark:text-[#F59E0B]">
                  PG Owner Account
                </p>
                <p className="font-mono text-xs mt-1">Email: {DEMO_CREDENTIALS.owner.email}</p>
                <p className="font-mono text-xs">Password: {DEMO_CREDENTIALS.owner.password}</p>
              </div>
            </div>
          </section>

          <section className="space-y-2">
            <h4 className="font-display font-bold text-base">2. Functional &amp; Mandatory Features Checklist</h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#54665A] dark:text-[#9DB0A2]">
              {[
                'Separate User & PG Owner Sign Up / Sign In + Role Routing',
                'Full Form Validation (email, 10-digit phone, rent range, Studying/Employee conditional fields)',
                'Automatic GPS Nearby Detection + Exact Empty-Location Message',
                'Change Location with Google Maps Places Autocomplete (New)',
                'PG List & Details (multi-photo gallery, rent range, contact, features, map)',
                'Add / Remove Favourites + Side-by-Side Comparison Matrix',
                'Owner Favourites Count-Only Privacy Rule enforced in Firestore Rules',
                'Profile View & Edit + Logout for both roles',
                'New PG Broadcast Notification (topic all_users) opening PG Details',
                'Daily Motivational Quote on Home Dashboards + 8:00 AM Schedule',
                'Installable Mobile PWA + Interactive Android/iOS Home Screen Widget Studio & Kotlin code',
                'Creative Features: Map View, Reviews & PG of the Week, Shareable Card, Dark Mode',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#1E4D2B] dark:text-[#3D9A59] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-2">
            <h4 className="font-display font-bold text-base flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#1E4D2B] dark:text-[#3D9A59]" />
              3. Deployment &amp; APK / IPA Packaging Steps
            </h4>
            <div className="p-4 rounded-xl bg-[#F7F8F4] dark:bg-[#0D1510] border border-[#E2E7DC] dark:border-[#24352B] space-y-2 text-xs text-[#54665A] dark:text-[#9DB0A2]">
              <p>
                <strong className="text-[#142218] dark:text-[#F2F5F0]">A. Web &amp; PWA Deploy (Firebase Hosting):</strong>{' '}
                Unzip source code → <code className="font-mono">npm install</code> → add{' '}
                <code className="font-mono">VITE_GOOGLE_MAPS_API_KEY</code> in <code className="font-mono">.env</code> →{' '}
                <code className="font-mono">npm run build</code> →{' '}
                <code className="font-mono">firebase deploy</code>.
              </p>
              <p>
                <strong className="text-[#142218] dark:text-[#F2F5F0]">B. Android APK (Veera_Kavya_G_PG_APK.apk):</strong>{' '}
                Run <code className="font-mono">npm install @capacitor/core @capacitor/cli @capacitor/android</code> →{' '}
                <code className="font-mono">npx cap init &quot;PGI Stay&quot; com.pgi.pgistay --web-dir dist</code> →{' '}
                <code className="font-mono">npx cap add android &amp;&amp; npx cap sync android</code> → build signed APK via Android Studio or{' '}
                <code className="font-mono">./gradlew assembleRelease</code>.
              </p>
              <p>
                <strong className="text-[#142218] dark:text-[#F2F5F0]">C. iOS IPA (Veera_Kavya_G_PG_IPA.ipa):</strong>{' '}
                On macOS with Xcode, run <code className="font-mono">npm install @capacitor/ios &amp;&amp; npx cap add ios &amp;&amp; npx cap sync ios &amp;&amp; npx cap open ios</code> → Product → Archive → Distribute App (Ad Hoc / TestFlight).
              </p>
            </div>
          </section>

          <section className="space-y-2">
            <h4 className="font-display font-bold text-base">4. Demo Walkthrough Script (All Screens)</h4>
            <ol className="list-decimal list-inside space-y-1 text-xs text-[#54665A] dark:text-[#9DB0A2]">
              <li>Splash Screen → Role-based Sign In &amp; Sign Up (highlight placeholders and conditional fields).</li>
              <li>Demo User → Home (Daily Quote, GPS nearby PGs, PG of the Week, Change Location &amp; empty state).</li>
              <li>All PG → Filters (Gender, AC, Food, Rent) + interactive Google Maps View with pin inspection.</li>
              <li>PG Details → Multi-photo gallery, map pin, ratings/reviews, Share PG card/link, Favourite toggle.</li>
              <li>Favourites → Remove item &amp; Side-by-Side Comparison Matrix of 2+ PGs.</li>
              <li>Profile → Edit details, Light/Dark mode toggle, Home Screen Widget Studio (Android/iOS), Logout.</li>
              <li>Demo PG Owner → Home Dashboard (Daily Quote, Edit PG, Add New PG → triggers New PG push notification) &amp; Favourites (Count-Only privacy enforcement).</li>
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
};
