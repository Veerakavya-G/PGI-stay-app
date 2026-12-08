# Veera_Kavya_G_PG_APK & Veera_Kavya_G_PG_IPA
## Short Project Report — PGI Stay (Paying Guest Mobile Application)

- **Candidate Name:** Veera Kavya G
- **Submitted To:** HR & Recruitment Team, Plant Green Inertia Private Limited (PGI), Chennai
- **Role:** App Developer
- **Application Name:** PGI Stay
- **Deliverable Format:** `Veera_Kavya_G_PG_APK` & `Veera_Kavya_G_PG_IPA`

---

## 1. Project Overview
**PGI Stay** is a cross-platform mobile-first Paying Guest (PG) hostel finder and property management application designed for students and working professionals to discover, filter, compare, and bookmark nearby PGs, while allowing PG owners to list and manage properties with strict tenant privacy protection.

### Visual Design System (3-Color Contrast Palette)
- **Primary:** PGI Forest Green (`#1E4D2B` / Dark Mode `#3D9A59`)
- **Accent:** Warm Amber (`#D97706` / Dark Mode `#F59E0B`)
- **Surface:** Crisp Off-White (`#F7F8F4` / Dark Mode `#0D1510`)
- All input forms and profile screens feature descriptive placeholders for seamless layout and accessibility.

---

## 2. Technology Stack
- **Frontend:** TypeScript, React, Tailwind CSS, Vite PWA (installable Android/iOS mobile app; Capacitor-ready for native APK/IPA packaging)
- **Backend & Auth:** Firebase Authentication (Google Sign-In + Role-based Email/Password), Cloud Firestore with audited `firestore.rules`
- **Maps & Geolocation:** Google Maps Platform (`@vis.gl/react-google-maps`, `AdvancedMarkerElement`, Places API New `AutocompleteSuggestion`)
- **Notifications & Widget:** New PG topic broadcast (`all_users`), offline-ready 31-day Daily Motivational Quote (8:00 AM alert), Android/iOS Home Screen Widget Studio + native Kotlin `AppWidgetProvider` implementation.

---

## 3. Demo Login Credentials
| Role | Email | Password | Quick Access |
| :--- | :--- | :--- | :--- |
| **User (Student / Employee)** | `demo.user@pgistay.in` | `UserDemo@2026` | One-Tap **Demo User** button |
| **PG Owner** | `demo.owner@pgistay.in` | `OwnerDemo@2026` | One-Tap **Demo PG Owner** button |

---

## 4. Implemented Modules & Functional Checklist
1. **Authentication (Common):** Splash Screen, Sign In, Role-based Sign Up (User vs. PG Owner), full validation (email, 10-digit phone, rent range, required fields), Logout in Profile.
2. **User Module (4 Bottom Tabs — Home, All PG, Favourites, Profile):**
   - **Sign Up Conditional Fields:** Studying (college/school, course/degree, year) vs. Employee (years of experience, company name).
   - **Home:** Automatic GPS detection of nearby PGs, exact empty-state message (`"No PG hostels available in this location."`), Change Location with Google Places search, Daily Motivational Quote, PG of the Week.
   - **All PG:** Full catalog with search, Gender / AC / Food / Sharing / Rent filters, and List/Map view toggle.
   - **Favourites:** Saved PGs, remove favourite, and Side-by-Side Comparison Matrix for 2+ PGs.
   - **PG Details:** Photo gallery, contact details, address + Google Map, rent range, features, reviews, Favourite & Compare buttons, Shareable PG Card.
   - **Profile:** View & edit all sign-up details + Logout.
3. **PG Owner Module (3 Bottom Tabs — Home, Favourites, Profile):**
   - **Sign Up:** PG name, contact, email, address + map pin, rent range, gender (Boys/Girls/Unisex), multi-select sharing, AC/Non-AC, food, features, multi-photo upload.
   - **Home:** Daily Motivational Quote, PG dashboard preview, Edit PG details, Add New PG (triggers broadcast notification).
   - **Favourites (Privacy Rule Enforced):** Shows **only the numeric count** of users who favourited the PG. Zero user personal details are accessible in UI or `firestore.rules`.
   - **Profile:** View & edit owner details + Logout.

---

## 5. Mandatory Features & Creative Additions (Section 5)
- **5.1 New PG Notification:** Publishing a new PG sends a notification (`"New PG added: <Name> in <Area> - Rs. <Min> to Rs. <Max>"`) to all users; tapping opens PG Details.
- **5.2 Daily Motivational Quote:** Shown on both User and PG Owner Home screens with 8:00 AM daily notification support.
- **5.3 Home Screen Widget:** Interactive Android & iOS Home Screen Widget preview (today's quote + latest PG, tap to open app) plus native Android Kotlin `AppWidgetProvider` code.
- **5.4 Creative Standout Features:**
  1. Interactive **Google Maps View** with Nearby Pins & Places Autocomplete (New)
  2. **Ratings, Reviews & Automated PG of the Week** Spotlight
  3. **Shareable PG Card & Instant Deep Link** (`?pg=<id>`)
  4. **Adaptive Light & Dark Mode** Switch

---

## 6. Security & Privacy Compliance
- `firestore.rules` restricts `/users/{uid}` and `/users/{uid}/favourites/{pgId}` exclusively to `request.auth.uid == uid`.
- Owners can only read `favouritesCount` on `/pgs/{pgId}`, ensuring complete tenant PII protection.
