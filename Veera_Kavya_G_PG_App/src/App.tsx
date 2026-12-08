import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Bell,
  Building2,
  Compass,
  GitCompareArrows,
  Heart,
  Home,
  LayoutGrid,
  Moon,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AuthScreen } from './components/auth/AuthScreen';
import { SplashScreen } from './components/auth/SplashScreen';
import { HomeScreenWidgetModal } from './components/deliverables/HomeScreenWidgetModal';
import { ProjectReportModal } from './components/deliverables/ProjectReportModal';
import { NotificationBanner } from './components/notifications/NotificationBanner';
import { OwnerDashboard } from './components/owner/OwnerDashboard';
import { ChangeLocationModal } from './components/pg/ChangeLocationModal';
import { CompareModal } from './components/pg/CompareModal';
import { PGDetailsView } from './components/pg/PGDetailsView';
import { SharePGModal } from './components/pg/SharePGModal';
import { ProfileView } from './components/profile/ProfileView';
import { OfflineIndicator } from './components/PWAInstallButton';
import { UserDashboard } from './components/user/UserDashboard';
import { getTodayQuote } from './data/quotes';
import {
  CHENNAI_PRESET_LOCATIONS,
  DEMO_OWNER_PROFILE,
  DEMO_USER_PROFILE,
  formatINR,
  INITIAL_NOTIFICATIONS,
  INITIAL_SEED_PGS,
  INITIAL_SEED_REVIEWS,
  PG_ASSETS,
} from './data/seedPgs';
import { useTheme } from './hooks/useTheme';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './lib/firebase';
import {
  LocationPoint,
  OwnerTab,
  PGHostel,
  PGNotification,
  PGReview,
  UserProfile,
  UserRole,
  UserTab,
} from './types/pg';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [showSplash, setShowSplash] = useState(true);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  // Auth & Profile state
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUid, setFirebaseUid] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Navigation state
  const [userTab, setUserTab] = useState<UserTab>('home');
  const [ownerTab, setOwnerTab] = useState<OwnerTab>('home');
  const [selectedPgId, setSelectedPgId] = useState<string | null>(null);

  // Catalog, Favourites, Compare, Reviews, Notifications
  const [pgs, setPgs] = useState<PGHostel[]>(INITIAL_SEED_PGS);
  const [favouriteIds, setFavouriteIds] = useState<string[]>(['pg-sri-sai-pallavaram']);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [reviewsByPg, setReviewsByPg] = useState<Record<string, PGReview[]>>(INITIAL_SEED_REVIEWS);
  const [notifications, setNotifications] = useState<PGNotification[]>(INITIAL_NOTIFICATIONS);
  const [activeBanner, setActiveBanner] = useState<PGNotification | null>(null);
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);

  // Location & Modals
  const [currentLocation, setCurrentLocation] = useState<LocationPoint>(CHENNAI_PRESET_LOCATIONS[0]);
  const [detectingGps, setDetectingGps] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [sharePg, setSharePg] = useState<PGHostel | null>(null);
  const [showWidgetStudio, setShowWidgetStudio] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  // Listen for Google Maps Tier 1 & Tier 2 quota events
  useEffect(() => {
    const onQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  // Deep link handler (?pg=<id>)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const linkedPgId = params.get('pg');
    if (linkedPgId) {
      setSelectedPgId(linkedPgId);
      setShowSplash(false);
    }
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUid(fbUser ? fbUser.uid : null);
      if (fbUser) {
        try {
          const userSnap = await getDoc(doc(db, 'users', fbUser.uid));
          if (userSnap.exists()) {
            const data = userSnap.data() as UserProfile;
            setProfile({ ...data, uid: fbUser.uid, isDemo: false });
          }
        } catch (err) {
          console.error('Failed to load user profile:', err);
        }
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Live Firestore sync for PGs & Notifications when authenticated via Firebase
  useEffect(() => {
    if (!authReady || !firebaseUid) return;

    const pgsQuery = query(
      collection(db, 'pgs'),
      where('isPublished', '==', true),
      limit(50)
    );

    const unsubPgs = onSnapshot(
      pgsQuery,
      (snap) => {
        const remotePgs: PGHostel[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<PGHostel, 'id'>),
          id: d.id,
        }));
        if (remotePgs.length > 0) {
          const mergedMap: Record<string, PGHostel> = {};
          INITIAL_SEED_PGS.forEach((p) => {
            mergedMap[p.id] = p;
          });
          remotePgs.forEach((p) => {
            mergedMap[p.id] = p;
          });
          setPgs(Object.values(mergedMap));
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'pgs');
      }
    );

    const favsQuery = query(
      collection(db, 'users', firebaseUid, 'favourites'),
      where('userId', '==', firebaseUid),
      limit(50)
    );
    const unsubFavs = onSnapshot(
      favsQuery,
      (snap) => {
        setFavouriteIds(snap.docs.map((d) => d.id));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `users/${firebaseUid}/favourites`);
      }
    );

    const notifQuery = query(
      collection(db, 'notifications'),
      where('topic', '==', 'all_users'),
      orderBy('createdAt', 'desc'),
      limit(15)
    );
    const unsubNotifs = onSnapshot(
      notifQuery,
      (snap) => {
        if (snap.docs.length > 0) {
          const list: PGNotification[] = snap.docs.map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              topic: 'all_users',
              type: 'new_pg',
              ownerId: String(raw.ownerId || ''),
              pgId: String(raw.pgId || ''),
              pgName: String(raw.pgName || ''),
              area: String(raw.area || ''),
              rentMin: Number(raw.rentMin || 0),
              rentMax: Number(raw.rentMax || 0),
              title: 'New PG Added Nearby',
              message: String(raw.message || ''),
              createdAt: new Date().toISOString(),
            };
          });
          setNotifications((prev) => {
            const existingIds = new Set(list.map((n) => n.id));
            return [...list, ...prev.filter((p) => !existingIds.has(p.id))].slice(0, 20);
          });
        }
      },
      (error) => {
        console.warn('Notifications listener note:', error.message);
      }
    );

    return () => {
      unsubPgs();
      unsubFavs();
      unsubNotifs();
    };
  }, [authReady, firebaseUid]);

  // Automatic GPS location detection on User login (PDF Section 3.2a)
  const detectUserGps = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) return;
    setDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCurrentLocation({
          label: `Current GPS (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`,
          area: 'Current Area',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          source: 'gps',
        });
        setDetectingGps(false);
      },
      () => {
        // Fallback smoothly to Maduravoyal, Chennai hub
        setCurrentLocation(CHENNAI_PRESET_LOCATIONS[0]);
        setDetectingGps(false);
      },
      { timeout: 6000, maximumAge: 60000 }
    );
  }, []);

  // Compute PG of the Week (highest rated PG)
  const pgOfWeek = useMemo(() => {
    if (pgs.length === 0) return undefined;
    return [...pgs].sort((a, b) => b.ratingAvg - a.ratingAvg || b.favouritesCount - a.favouritesCount)[0];
  }, [pgs]);

  const selectedPg = useMemo(
    () => pgs.find((p) => p.id === selectedPgId) || null,
    [pgs, selectedPgId]
  );

  const ownerPgs = useMemo(() => {
    if (!profile || profile.role !== 'owner') return [];
    return pgs.filter((p) => p.ownerId === profile.uid);
  }, [pgs, profile]);

  const comparePgs = useMemo(
    () => pgs.filter((p) => compareIds.includes(p.id)),
    [pgs, compareIds]
  );

  // Browser Web Notification trigger
  const dispatchLocalNotification = useCallback((notif: PGNotification) => {
    setNotifications((prev) => [notif, ...prev].slice(0, 20));
    setActiveBanner(notif);
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        const n = new Notification(notif.title, {
          body: notif.message,
          icon: '/pwa-192x192.png',
        });
        n.onclick = () => {
          window.focus();
          if (notif.pgId) setSelectedPgId(notif.pgId);
        };
      } catch {
        // Ignore if blocked in iframe sandbox
      }
    }
  }, []);

  const handleRequestNotifications = async () => {
    if (typeof Notification === 'undefined') {
      setNotificationPermission('unsupported');
      return;
    }
    const result = await Notification.requestPermission();
    setNotificationPermission(result);
    if (result === 'granted') {
      handleTriggerQuoteAlert();
    }
  };

  const handleTriggerQuoteAlert = useCallback(() => {
    const quote = getTodayQuote();
    dispatchLocalNotification({
      id: `quote-${Date.now()}`,
      topic: 'all_users',
      type: 'daily_quote',
      ownerId: 'system',
      title: 'Daily 8:00 AM Motivation · PGI Stay',
      message: `“${quote.text}” — ${quote.author}`,
      createdAt: new Date().toISOString(),
    });
  }, [dispatchLocalNotification]);

  // Auth handlers
  const handleDemoLogin = (role: UserRole) => {
    setAuthError(null);
    setSelectedPgId(null);
    if (role === 'user') {
      setProfile(DEMO_USER_PROFILE);
      setUserTab('home');
      detectUserGps();
    } else {
      setProfile(DEMO_OWNER_PROFILE);
      setOwnerTab('home');
    }
  };

  const handleGoogleLogin = async (chosenRole: UserRole) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const fbUser = cred.user;
      const userRef = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        const existingProfile = snap.data() as UserProfile;
        setProfile({ ...existingProfile, uid: fbUser.uid, isDemo: false });
        if (existingProfile.role === 'user') {
          setUserTab('home');
          detectUserGps();
        } else {
          setOwnerTab('home');
        }
      } else {
        const newProfile: UserProfile = {
          uid: fbUser.uid,
          role: chosenRole,
          name: fbUser.displayName || 'PGI Stay Member',
          dob: '2001-01-15',
          email: fbUser.email || 'member@pgistay.in',
          address: 'Chennai, Tamil Nadu',
          phone: '9840000000',
          gender: 'Other',
          occupation: chosenRole === 'owner' ? 'Owner' : 'Studying',
          collegeName: chosenRole === 'user' ? '' : undefined,
          courseDegree: chosenRole === 'user' ? '' : undefined,
          yearOfStudy: chosenRole === 'user' ? '' : undefined,
          pgName: chosenRole === 'owner' ? '' : undefined,
          isDemo: false,
        };
        try {
          await setDoc(userRef, {
            uid: newProfile.uid,
            role: newProfile.role,
            name: newProfile.name,
            dob: newProfile.dob,
            email: newProfile.email,
            address: newProfile.address,
            phone: newProfile.phone,
            gender: newProfile.gender,
            occupation: newProfile.occupation,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (writeErr) {
          handleFirestoreError(writeErr, OperationType.CREATE, `users/${fbUser.uid}`);
        }
        setProfile(newProfile);
        if (chosenRole === 'user') {
          setUserTab('home');
          detectUserGps();
        } else {
          setOwnerTab('home');
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      setAuthError(
        msg.includes('popup-closed')
          ? 'Sign-in popup was closed before completing.'
          : 'Could not complete Google Sign-In. You can also use One-Tap Demo User / Owner access.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCompleteEmailAuth = (
    newProfile: UserProfile,
    newOwnerPg?: Omit<PGHostel, 'id' | 'favouritesCount' | 'ratingAvg' | 'ratingCount' | 'isPublished'>
  ) => {
    setProfile(newProfile);
    setSelectedPgId(null);
    if (newOwnerPg) {
      const newId = `pg-${Date.now()}`;
      const createdPg: PGHostel = {
        ...newOwnerPg,
        id: newId,
        favouritesCount: 0,
        ratingAvg: 0,
        ratingCount: 0,
        isPublished: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setPgs((prev) => [createdPg, ...prev]);
      dispatchLocalNotification({
        id: `notif-${Date.now()}`,
        topic: 'all_users',
        type: 'new_pg',
        ownerId: newProfile.uid,
        pgId: newId,
        pgName: createdPg.name,
        area: createdPg.area,
        rentMin: createdPg.rentMin,
        rentMax: createdPg.rentMax,
        title: 'New PG Added (all_users)',
        message: `New PG added: ${createdPg.name} in ${createdPg.area} - ${formatINR(createdPg.rentMin)} to ${formatINR(createdPg.rentMax)}`,
        createdAt: new Date().toISOString(),
      });
    }
    if (newProfile.role === 'user') {
      setUserTab('home');
      detectUserGps();
    } else {
      setOwnerTab('home');
    }
  };

  const handleLogout = async () => {
    if (firebaseUid) {
      await signOut(auth);
    }
    setProfile(null);
    setSelectedPgId(null);
    setCompareIds([]);
  };

  // Profile Save
  const handleSaveProfile = async (updated: UserProfile) => {
    setProfile(updated);
    if (firebaseUid && !updated.isDemo) {
      try {
        await updateDoc(doc(db, 'users', firebaseUid), {
          name: updated.name,
          dob: updated.dob,
          email: updated.email,
          address: updated.address,
          phone: updated.phone,
          gender: updated.gender,
          occupation: updated.occupation,
          collegeName: updated.collegeName || '',
          courseDegree: updated.courseDegree || '',
          yearOfStudy: updated.yearOfStudy || '',
          experienceYears: updated.experienceYears || '',
          companyName: updated.companyName || '',
          pgName: updated.pgName || '',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUid}`);
      }
    }
  };

  // Toggle Favourite (with atomic Firestore batch for live users)
  const handleToggleFavourite = async (pgId: string) => {
    const isCurrentlyFav = favouriteIds.includes(pgId);
    setFavouriteIds((prev) =>
      isCurrentlyFav ? prev.filter((id) => id !== pgId) : [...prev, pgId]
    );
    setPgs((prev) =>
      prev.map((pg) =>
        pg.id === pgId
          ? {
              ...pg,
              favouritesCount: Math.max(0, pg.favouritesCount + (isCurrentlyFav ? -1 : 1)),
            }
          : pg
      )
    );

    if (firebaseUid && profile && !profile.isDemo) {
      try {
        const pgRef = doc(db, 'pgs', pgId);
        const pgSnap = await getDoc(pgRef);
        if (pgSnap.exists()) {
          const favRef = doc(db, 'users', firebaseUid, 'favourites', pgId);
          const batch = writeBatch(db);
          if (isCurrentlyFav) {
            batch.delete(favRef);
            batch.update(pgRef, { favouritesCount: increment(-1) });
          } else {
            batch.set(favRef, {
              userId: firebaseUid,
              pgId,
              createdAt: serverTimestamp(),
            });
            batch.update(pgRef, { favouritesCount: increment(1) });
          }
          await batch.commit();
        }
      } catch (err) {
        console.error('Favourite batch sync failed:', err);
      }
    }
  };

  // Toggle Compare
  const handleToggleCompare = (pgId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(pgId)) return prev.filter((id) => id !== pgId);
      if (prev.length >= 4) return [...prev.slice(1), pgId];
      return [...prev, pgId];
    });
  };

  // Owner Save / Publish PG (triggers New PG Notification!)
  const handleSaveOwnerPg = async (
    pgData: Omit<PGHostel, 'id' | 'favouritesCount' | 'ratingAvg' | 'ratingCount' | 'isPublished'>,
    existingId?: string
  ) => {
    if (existingId) {
      setPgs((prev) =>
        prev.map((pg) =>
          pg.id === existingId
            ? { ...pg, ...pgData, updatedAt: new Date().toISOString() }
            : pg
        )
      );
      if (firebaseUid && profile && !profile.isDemo) {
        try {
          await updateDoc(doc(db, 'pgs', existingId), {
            ...pgData,
            isPublished: true,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `pgs/${existingId}`);
        }
      }
      return;
    }

    const newPgId = `pg-${Date.now()}`;
    const created: PGHostel = {
      ...pgData,
      id: newPgId,
      favouritesCount: 0,
      ratingAvg: 0,
      ratingCount: 0,
      isPublished: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setPgs((prev) => [created, ...prev]);

    const notifMessage = `New PG added: ${created.name} in ${created.area} - ${formatINR(
      created.rentMin
    )} to ${formatINR(created.rentMax)}`;

    if (firebaseUid && profile && !profile.isDemo) {
      try {
        await setDoc(doc(db, 'pgs', newPgId), {
          ...pgData,
          ownerId: firebaseUid,
          favouritesCount: 0,
          ratingAvg: 0,
          ratingCount: 0,
          isPublished: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await setDoc(doc(db, 'notifications', `notif-${Date.now()}`), {
          topic: 'all_users',
          type: 'new_pg',
          ownerId: firebaseUid,
          pgId: newPgId,
          pgName: created.name,
          area: created.area,
          rentMin: created.rentMin,
          rentMax: created.rentMax,
          message: notifMessage,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `pgs/${newPgId}`);
      }
    }

    dispatchLocalNotification({
      id: `notif-${Date.now()}`,
      topic: 'all_users',
      type: 'new_pg',
      ownerId: created.ownerId,
      pgId: newPgId,
      pgName: created.name,
      area: created.area,
      rentMin: created.rentMin,
      rentMax: created.rentMax,
      title: 'New PG Added (Topic: all_users)',
      message: notifMessage,
      createdAt: new Date().toISOString(),
    });
  };

  // Submit Review
  const handleSubmitReview = async (pgId: string, rating: number, comment: string) => {
    if (!profile) return;
    const firstName = profile.name.split(' ')[0] || 'Resident';
    const newRev: PGReview = {
      id: `rev-${Date.now()}`,
      pgId,
      userId: profile.uid,
      reviewerName: firstName,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };

    setReviewsByPg((prev) => ({
      ...prev,
      [pgId]: [newRev, ...(prev[pgId] || [])],
    }));

    setPgs((prev) =>
      prev.map((pg) => {
        if (pg.id !== pgId) return pg;
        const nextCount = pg.ratingCount + 1;
        const nextAvg =
          Math.round(((pg.ratingAvg * pg.ratingCount + rating) / nextCount) * 10) / 10;
        return { ...pg, ratingCount: nextCount, ratingAvg: nextAvg };
      })
    );

    if (firebaseUid && !profile.isDemo) {
      try {
        const pgRef = doc(db, 'pgs', pgId);
        const pgSnap = await getDoc(pgRef);
        if (pgSnap.exists()) {
          const data = pgSnap.data();
          const prevCount = Number(data.ratingCount || 0);
          const prevAvg = Number(data.ratingAvg || 0);
          const nextCount = prevCount + 1;
          const nextAvg = Math.round(((prevAvg * prevCount + rating) / nextCount) * 10) / 10;

          await setDoc(doc(db, 'pgs', pgId, 'reviews', newRev.id), {
            pgId,
            userId: firebaseUid,
            reviewerName: firstName,
            rating,
            comment,
            createdAt: serverTimestamp(),
          });
          await updateDoc(pgRef, {
            ratingAvg: nextAvg,
            ratingCount: nextCount,
          });
        }
      } catch (err) {
        console.error('Review Firestore write error:', err);
      }
    }
  };

  // Fetch reviews from Firestore when opening a PG Details view (if Firebase signed in)
  useEffect(() => {
    if (!selectedPgId || !firebaseUid) return;
    let active = true;
    const loadRemoteReviews = async () => {
      try {
        const q = query(
          collection(db, 'pgs', selectedPgId, 'reviews'),
          where('pgId', '==', selectedPgId),
          limit(25)
        );
        const snap = await getDocs(q);
        if (!active || snap.empty) return;
        const remote = snap.docs.map((d) => {
          const raw = d.data();
          return {
            id: d.id,
            pgId: String(raw.pgId),
            userId: String(raw.userId),
            reviewerName: String(raw.reviewerName),
            rating: Number(raw.rating),
            comment: String(raw.comment),
            createdAt: new Date().toISOString(),
          } as PGReview;
        });
        setReviewsByPg((prev) => ({
          ...prev,
          [selectedPgId]: remote,
        }));
      } catch {
        // Seed reviews remain visible
      }
    };
    void loadRemoteReviews();
    return () => {
      active = false;
    };
  }, [selectedPgId, firebaseUid]);

  const handleOpenNotification = (notif: PGNotification) => {
    setActiveBanner(null);
    setShowNotifDrawer(false);
    if (notif.pgId) {
      if (!profile) {
        handleDemoLogin('user');
      }
      setSelectedPgId(notif.pgId);
    }
  };

  const content = (
    <div className="min-h-screen bg-[#F7F8F4] dark:bg-[#0D1510] text-[#142218] dark:text-[#F2F5F0] flex flex-col">
      {/* Mandatory Demo Key Quota Banner (Google Maps Platform Skill Section 8 Case A) */}
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {showSplash ? (
        <SplashScreen onFinish={() => setShowSplash(false)} />
      ) : !profile ? (
        <AuthScreen
          theme={theme}
          onToggleTheme={toggleTheme}
          onDemoLogin={handleDemoLogin}
          onGoogleLogin={handleGoogleLogin}
          onCompleteEmailAuth={handleCompleteEmailAuth}
          onOpenReport={() => setShowReportModal(true)}
          onOpenWidget={() => setShowWidgetStudio(true)}
          authError={authError}
          authLoading={authLoading}
        />
      ) : (
        <>
          {/* Compact Top App Bar (<= 56px height to respect 15% mobile sticky cap) */}
          <header className="sticky top-0 z-30 h-14 bg-white/92 dark:bg-[#15211A]/92 backdrop-blur-md border-b border-[#E2E7DC] dark:border-[#24352B]">
            <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
              {/* Zone 1: Single-line Brand Wordmark */}
              <button
                type="button"
                onClick={() => {
                  setSelectedPgId(null);
                  if (profile.role === 'user') setUserTab('home');
                  else setOwnerTab('home');
                }}
                className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
              >
                <img
                  src={PG_ASSETS.appIcon}
                  alt="PGI Stay"
                  className="w-8 h-8 rounded-lg object-cover"
                />
                <span className="font-display font-bold text-lg tracking-tight text-[#1E4D2B] dark:text-[#F2F5F0]">
                  PGI Stay
                </span>
              </button>

              {/* Zone 2: Desktop Single-Line Nav Links */}
              <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#54665A] dark:text-[#9DB0A2]">
                {profile.role === 'user' ? (
                  <>
                    {(
                      [
                        ['home', 'Home'],
                        ['all', 'All PG'],
                        ['favourites', `Favourites (${favouriteIds.length})`],
                        ['profile', 'Profile'],
                      ] as [UserTab, string][]
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setSelectedPgId(null);
                          setUserTab(id);
                        }}
                        className={`whitespace-nowrap transition-colors ${
                          userTab === id && !selectedPgId
                            ? 'text-[#1E4D2B] dark:text-[#3D9A59] font-semibold'
                            : 'hover:text-[#142218] dark:hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </>
                ) : (
                  <>
                    {(
                      [
                        ['home', 'Home'],
                        ['favourites', 'Favourites'],
                        ['profile', 'Profile'],
                      ] as [OwnerTab, string][]
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setOwnerTab(id)}
                        className={`whitespace-nowrap transition-colors ${
                          ownerTab === id
                            ? 'text-[#1E4D2B] dark:text-[#3D9A59] font-semibold'
                            : 'hover:text-[#142218] dark:hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </>
                )}
              </nav>

              {/* Zone 3: Contextual Primary Actions */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowNotifDrawer(true)}
                  aria-label="Open notifications"
                  className="relative min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
                >
                  <Bell className="w-4 h-4 text-[#142218] dark:text-[#F2F5F0]" />
                  {notifications.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 text-[9px] font-mono font-bold bg-[#D97706] text-white rounded-full min-w-[15px] h-[15px] flex items-center justify-center px-1">
                      {notifications.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Switch light or dark theme"
                  className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
                >
                  {theme === 'dark' ? (
                    <Sun className="w-4 h-4 text-[#F59E0B]" />
                  ) : (
                    <Moon className="w-4 h-4 text-[#1E4D2B]" />
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* Main Scrollable Content Area */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-10">
            {profile.role === 'user' ? (
              selectedPg ? (
                <PGDetailsView
                  pg={selectedPg}
                  reviews={reviewsByPg[selectedPg.id] || []}
                  isFavourite={favouriteIds.includes(selectedPg.id)}
                  isCompared={compareIds.includes(selectedPg.id)}
                  isPgOfWeek={pgOfWeek?.id === selectedPg.id}
                  canReview
                  onBack={() => setSelectedPgId(null)}
                  onToggleFavourite={handleToggleFavourite}
                  onToggleCompare={handleToggleCompare}
                  onShare={(pg) => setSharePg(pg)}
                  onSubmitReview={handleSubmitReview}
                />
              ) : userTab === 'profile' ? (
                <ProfileView
                  profile={profile}
                  theme={theme}
                  notificationPermission={notificationPermission}
                  onToggleTheme={toggleTheme}
                  onSaveProfile={handleSaveProfile}
                  onRequestNotifications={handleRequestNotifications}
                  onTriggerQuoteAlert={handleTriggerQuoteAlert}
                  onOpenWidgetStudio={() => setShowWidgetStudio(true)}
                  onOpenReport={() => setShowReportModal(true)}
                  onSwitchDemoRole={handleDemoLogin}
                  onLogout={() => void handleLogout()}
                />
              ) : (
                <UserDashboard
                  activeTab={userTab}
                  pgs={pgs}
                  favouriteIds={favouriteIds}
                  compareIds={compareIds}
                  currentLocation={currentLocation}
                  pgOfWeek={pgOfWeek}
                  onOpenChangeLocation={() => setShowLocationModal(true)}
                  onToggleFavourite={handleToggleFavourite}
                  onToggleCompare={handleToggleCompare}
                  onOpenCompareModal={() => setShowCompareModal(true)}
                  onOpenDetails={(pg) => setSelectedPgId(pg.id)}
                  onSharePg={(pg) => setSharePg(pg)}
                  onTriggerQuoteAlert={handleTriggerQuoteAlert}
                  onOpenWidgetStudio={() => setShowWidgetStudio(true)}
                  onNavigateTab={setUserTab}
                />
              )
            ) : ownerTab === 'profile' ? (
              <ProfileView
                profile={profile}
                theme={theme}
                notificationPermission={notificationPermission}
                onToggleTheme={toggleTheme}
                onSaveProfile={handleSaveProfile}
                onRequestNotifications={handleRequestNotifications}
                onTriggerQuoteAlert={handleTriggerQuoteAlert}
                onOpenWidgetStudio={() => setShowWidgetStudio(true)}
                onOpenReport={() => setShowReportModal(true)}
                onSwitchDemoRole={handleDemoLogin}
                onLogout={() => void handleLogout()}
              />
            ) : (
              <OwnerDashboard
                activeTab={ownerTab}
                profile={profile}
                ownerPgs={ownerPgs}
                onSavePg={handleSaveOwnerPg}
                onTriggerQuoteAlert={handleTriggerQuoteAlert}
                onOpenWidgetStudio={() => setShowWidgetStudio(true)}
              />
            )}
          </main>

          {/* Floating Compare Action Bar when 2+ PGs selected */}
          {profile.role === 'user' && compareIds.length >= 2 && !showCompareModal && (
            <div className="fixed bottom-20 md:bottom-6 right-4 z-40">
              <button
                type="button"
                onClick={() => setShowCompareModal(true)}
                className="min-h-[48px] px-5 rounded-2xl bg-[#D97706] text-white font-semibold text-sm shadow-xl inline-flex items-center gap-2 hover:opacity-95"
              >
                <GitCompareArrows className="w-4 h-4" />
                Compare {compareIds.length} PGs
              </button>
            </div>
          )}

          {/* Fixed Mobile Bottom Navigation Bar (4 tabs for User, 3 tabs for Owner) */}
          <nav
            aria-label="Primary mobile navigation"
            className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#15211A]/95 backdrop-blur-md border-t border-[#E2E7DC] dark:border-[#24352B] pb-safe"
          >
            {profile.role === 'user' ? (
              <div className="grid grid-cols-4 h-16 items-center">
                {(
                  [
                    { id: 'home', label: 'Home', Icon: Home },
                    { id: 'all', label: 'All PG', Icon: Compass },
                    { id: 'favourites', label: 'Favourites', Icon: Heart },
                    { id: 'profile', label: 'Profile', Icon: UserIcon },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const active = userTab === id && !selectedPgId;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setSelectedPgId(null);
                        setUserTab(id);
                      }}
                      className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors ${
                        active
                          ? 'text-[#1E4D2B] dark:text-[#3D9A59]'
                          : 'text-[#54665A] dark:text-[#9DB0A2]'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : ''}`} />
                      <span className="text-[10px] font-medium tracking-tight">{label}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-3 h-16 items-center">
                {(
                  [
                    { id: 'home', label: 'Home', Icon: Building2 },
                    { id: 'favourites', label: 'Favourites', Icon: Heart },
                    { id: 'profile', label: 'Profile', Icon: UserIcon },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const active = ownerTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setOwnerTab(id)}
                      className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors ${
                        active
                          ? 'text-[#1E4D2B] dark:text-[#3D9A59]'
                          : 'text-[#54665A] dark:text-[#9DB0A2]'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : ''}`} />
                      <span className="text-[10px] font-medium tracking-tight">{label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </nav>
        </>
      )}

      {/* Notification Inbox Modal */}
      {showNotifDrawer && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md max-h-[82vh] rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#15211A] border border-[#E2E7DC] dark:border-[#24352B] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-[#E2E7DC] dark:border-[#24352B] flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold">Notifications (Topic: all_users)</h2>
                <p className="text-xs text-[#54665A] dark:text-[#9DB0A2]">
                  Tap a New PG alert to open its details page immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNotifDrawer(false)}
                aria-label="Close notifications"
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 divide-y divide-[#E2E7DC] dark:divide-[#24352B]">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleOpenNotification(n)}
                  className="w-full py-3 text-left hover:bg-[#F7F8F4] dark:hover:bg-[#1D2D23] px-2 rounded-xl transition-colors space-y-1"
                >
                  <p className="text-xs font-semibold text-[#D97706] dark:text-[#F59E0B]">
                    {n.title}
                  </p>
                  <p className="text-sm text-[#142218] dark:text-[#F2F5F0] leading-snug">
                    {n.message}
                  </p>
                </button>
              ))}
            </div>
            <div className="p-4 border-t border-[#E2E7DC] dark:border-[#24352B] flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  handleTriggerQuoteAlert();
                  setShowNotifDrawer(false);
                }}
                className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#1E4D2B] dark:bg-[#3D9A59] text-white text-xs font-semibold"
              >
                Test 8:00 AM Quote
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowNotifDrawer(false);
                  setShowWidgetStudio(true);
                }}
                className="min-h-[42px] px-3 rounded-xl border border-[#E2E7DC] dark:border-[#24352B] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Widget
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Push Notification Banner */}
      <NotificationBanner
        notification={activeBanner}
        onOpenNotification={handleOpenNotification}
        onDismiss={() => setActiveBanner(null)}
      />

      {/* Shared Modals */}
      {showLocationModal && (
        <ChangeLocationModal
          currentLocation={currentLocation}
          detectingGps={detectingGps}
          onDetectGps={detectUserGps}
          onSelectLocation={setCurrentLocation}
          onClose={() => setShowLocationModal(false)}
        />
      )}

      {showCompareModal && comparePgs.length >= 2 && (
        <CompareModal
          pgs={comparePgs}
          onClose={() => setShowCompareModal(false)}
          onRemove={handleToggleCompare}
          onOpenDetails={(pg) => setSelectedPgId(pg.id)}
        />
      )}

      {sharePg && <SharePGModal pg={sharePg} onClose={() => setSharePg(null)} />}

      {showWidgetStudio && (
        <HomeScreenWidgetModal
          latestPg={pgs[0]}
          onTapWidgetOpenApp={() => {
            if (!profile) handleDemoLogin('user');
          }}
          onTapWidgetOpenPg={(pg) => {
            if (!profile) handleDemoLogin('user');
            setSelectedPgId(pg.id);
          }}
          onClose={() => setShowWidgetStudio(false)}
        />
      )}

      {showReportModal && (
        <ProjectReportModal totalPgs={pgs.length} onClose={() => setShowReportModal(false)} />
      )}

      <OfflineIndicator />
    </div>
  );

  if (MAPS_API_KEY) {
    return (
      <APIProvider
        apiKey={MAPS_API_KEY}
        libraries={['marker', 'places']}
        language="en"
        region="IN"
      >
        {content}
      </APIProvider>
    );
  }

  return content;
}
