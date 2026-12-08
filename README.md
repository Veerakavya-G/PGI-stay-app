# PGI Stay — Paying Guest Mobile Application

**Candidate:** Veera Kavya G  
**Deliverables:** `Veera_Kavya_G_PG_APK` & `Veera_Kavya_G_PG_IPA`  
**Organization:** Plant Green Inertia Private Limited (PGI), Chennai  

---

## Quick Start (Local Development)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Add your Google Maps API key to .env:
# VITE_GOOGLE_MAPS_API_KEY="YOUR_GOOGLE_MAPS_API_KEY"

# 3. Start local dev server (http://localhost:3000)
npm run dev

# 4. Production build
npm run build
```

---

## Demo Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **User (Student / Employee)** | `demo.user@pgistay.in` | `UserDemo@2026` |
| **PG Owner** | `demo.owner@pgistay.in` | `OwnerDemo@2026` |

*(One-Tap **Demo User** and **Demo PG Owner** buttons are also available directly on the Sign In screen.)*

---

## Deployment Steps

### 1. Deploy Web / Installable PWA to Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
# Choose "dist" as public directory and configure as Single-Page App (Yes)
npm run build
firebase deploy --only hosting,firestore:rules
```

### 2. Build Android APK (`Veera_Kavya_G_PG_APK.apk`)
```bash
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "PGI Stay" com.pgi.pgistay --web-dir dist
npx cap add android
npx cap sync android

# Optional: Add the native Android Home Screen Widget (Kotlin AppWidgetProvider)
# found inside src/components/deliverables/HomeScreenWidgetModal.tsx

# Build APK via Gradle or Android Studio:
cd android
./gradlew assembleDebug
# Output: android/app/build/outputs/apk/debug/app-debug.apk
# Rename to: Veera_Kavya_G_PG_APK.apk
```

### 3. Build iOS IPA (`Veera_Kavya_G_PG_IPA.ipa`)
*(Requires macOS + Xcode + Apple Developer Account)*
```bash
npm run build
npm install @capacitor/ios
npx cap add ios
npx cap sync ios
npx cap open ios
# In Xcode: Select Signing Team -> Product -> Archive -> Distribute App (Ad Hoc / TestFlight)
# Rename exported IPA to: Veera_Kavya_G_PG_IPA.ipa
```

---

## Project Structure
- `src/components/auth/` — SplashScreen, role-based Sign In & Sign Up forms
- `src/components/user/` — UserDashboard (Home, All PG, Favourites, Profile)
- `src/components/owner/` — OwnerDashboard (Home, Count-Only Favourites, Profile)
- `src/components/pg/` — PGCard, PGDetailsView, CompareModal, SharePGModal, ChangeLocationModal
- `src/components/maps/` — PGMapView (Google Maps + AdvancedMarkerElement), PlaceSearchInput (Places API New)
- `src/components/deliverables/` — HomeScreenWidgetModal (Android/iOS Widget Studio + Kotlin code), ProjectReportModal
- `src/components/notifications/` — NotificationBanner (New PG broadcasts + Daily Quote alert)
- `src/lib/firebase.ts` & `firestore.rules` — Firebase Auth, Firestore setup & strict privacy rules
