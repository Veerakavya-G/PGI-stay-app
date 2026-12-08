import { LocationPoint, PGHostel, PGNotification, PGReview, UserProfile } from '../types/pg';

export const PG_ASSETS = {
  exterior: '/src/assets/images/pg_exterior_green_residency_1796730422708.jpg',
  twinAc: '/src/assets/images/pg_room_twin_ac_1796730424262.jpg',
  singleStudio: '/src/assets/images/pg_room_single_studio_1796730424019.jpg',
  diningLounge: '/src/assets/images/pg_dining_lounge_1796730424898.jpg',
  appIcon: '/src/assets/images/pgi_stay_app_icon_1796730422226.jpg',
};

export const CHENNAI_PRESET_LOCATIONS: LocationPoint[] = [
  {
    label: 'Maduravoyal, Chennai (PGI Hub)',
    area: 'Maduravoyal',
    lat: 13.0658,
    lng: 80.1636,
    source: 'preset',
  },
  {
    label: 'Pallavaram, Chennai',
    area: 'Pallavaram',
    lat: 12.9675,
    lng: 80.1491,
    source: 'preset',
  },
  {
    label: 'Guindy, Chennai',
    area: 'Guindy',
    lat: 13.0067,
    lng: 80.2206,
    source: 'preset',
  },
  {
    label: 'Velachery, Chennai',
    area: 'Velachery',
    lat: 12.9815,
    lng: 80.218,
    source: 'preset',
  },
  {
    label: 'OMR Thoraipakkam, Chennai',
    area: 'Thoraipakkam',
    lat: 12.9416,
    lng: 80.2362,
    source: 'preset',
  },
  {
    label: 'Coimbatore (Test Empty Location)',
    area: 'Coimbatore',
    lat: 11.0168,
    lng: 76.9558,
    source: 'preset',
  },
];

export const ALL_FEATURES = [
  'Washing Machine',
  'High-Speed WiFi',
  'Two-Wheeler Parking',
  'Power Backup',
  'CCTV Security',
  'RO Drinking Water',
  'Daily Housekeeping',
  'Biometric Entry',
  'Study Desk',
  'Attached Bathroom',
  'Refrigerator',
  'Lift Access',
];

export const SHARING_OPTIONS = ['1 Sharing', '2 Sharing', '3 Sharing', '4 Sharing'];

export const DEMO_CREDENTIALS = {
  user: {
    email: 'demo.user@pgistay.in',
    password: 'UserDemo@2026',
    role: 'user' as const,
  },
  owner: {
    email: 'demo.owner@pgistay.in',
    password: 'OwnerDemo@2026',
    role: 'owner' as const,
  },
};

export const DEMO_USER_PROFILE: UserProfile = {
  uid: 'demo-user-01',
  role: 'user',
  name: 'Karthik Subramanian',
  dob: '2002-06-14',
  email: DEMO_CREDENTIALS.user.email,
  address: 'No. 14, Alapakkam Main Road, Maduravoyal, Chennai - 600095',
  phone: '9840123456',
  gender: 'Male',
  occupation: 'Studying',
  collegeName: 'Anna University, CEG Campus',
  courseDegree: 'B.E. Computer Science & Engineering',
  yearOfStudy: 'Final Year (4th Year)',
  experienceYears: '',
  companyName: '',
  isDemo: true,
};

export const DEMO_OWNER_PROFILE: UserProfile = {
  uid: 'demo-owner-01',
  role: 'owner',
  name: 'Meenakshi Sundaram',
  dob: '1984-03-22',
  email: DEMO_CREDENTIALS.owner.email,
  address: 'No. 42, GST Road, Pallavaram, Chennai - 600043',
  phone: '9840778899',
  gender: 'Female',
  occupation: 'Owner',
  pgName: 'Sri Sai Green Residency PG',
  isDemo: true,
};

export const INITIAL_SEED_PGS: PGHostel[] = [
  {
    id: 'pg-sri-sai-pallavaram',
    ownerId: 'demo-owner-01',
    name: 'Sri Sai Green Residency PG',
    contact: '9840778899',
    email: 'demo.owner@pgistay.in',
    address: 'No. 42, Station Road, Near Pallavaram Bus Stand, Chennai - 600043',
    area: 'Pallavaram',
    lat: 12.9682,
    lng: 80.1502,
    rentMin: 8000,
    rentMax: 10000,
    gender: 'Unisex',
    sharingTypes: ['2 Sharing', '3 Sharing', '4 Sharing'],
    roomType: 'AC',
    food: 'With food',
    features: [
      'Washing Machine',
      'High-Speed WiFi',
      'Two-Wheeler Parking',
      'CCTV Security',
      'RO Drinking Water',
      'Daily Housekeeping',
      'Study Desk',
    ],
    photos: [PG_ASSETS.exterior, PG_ASSETS.twinAc, PG_ASSETS.diningLounge],
    description:
      'Well-ventilated PG located 400m from Pallavaram Railway Station with homestyle South Indian meals, fiber WiFi, and quiet study corners.',
    favouritesCount: 18,
    ratingAvg: 4.8,
    ratingCount: 12,
    isPublished: true,
    createdAt: '2026-12-01T08:00:00.000Z',
    updatedAt: '2026-12-05T10:30:00.000Z',
  },
  {
    id: 'pg-greenhaven-maduravoyal',
    ownerId: 'owner-greenhaven-02',
    name: 'GreenHaven Executive PG',
    contact: '9884112233',
    email: 'stay@greenhavenpg.in',
    address: 'No. 19, Alapakkam Main Road, Maduravoyal, Chennai - 600095',
    area: 'Maduravoyal',
    lat: 13.0649,
    lng: 80.1652,
    rentMin: 9500,
    rentMax: 13500,
    gender: 'Boys',
    sharingTypes: ['1 Sharing', '2 Sharing'],
    roomType: 'AC',
    food: 'With food',
    features: [
      'Washing Machine',
      'High-Speed WiFi',
      'Power Backup',
      'Biometric Entry',
      'Attached Bathroom',
      'Study Desk',
    ],
    photos: [PG_ASSETS.singleStudio, PG_ASSETS.exterior, PG_ASSETS.diningLounge],
    description:
      'Executive rooms minutes from PGI Training Campus and Porur IT Corridor. Includes ergonomic study desks, split AC, and hygienic dining.',
    favouritesCount: 24,
    ratingAvg: 4.9,
    ratingCount: 19,
    isPublished: true,
    createdAt: '2026-11-28T09:00:00.000Z',
    updatedAt: '2026-12-04T11:00:00.000Z',
  },
  {
    id: 'pg-annai-guindy',
    ownerId: 'owner-annai-03',
    name: 'Annai Lotus Ladies PG',
    contact: '9790554433',
    email: 'care@annailotuspg.in',
    address: 'Plot 8, SIDCO Industrial Estate Road, Guindy, Chennai - 600032',
    area: 'Guindy',
    lat: 13.0085,
    lng: 80.2145,
    rentMin: 7500,
    rentMax: 11000,
    gender: 'Girls',
    sharingTypes: ['2 Sharing', '3 Sharing'],
    roomType: 'Both',
    food: 'With food',
    features: [
      'Washing Machine',
      'High-Speed WiFi',
      'CCTV Security',
      'Biometric Entry',
      'RO Drinking Water',
      'Daily Housekeeping',
      'Lift Access',
    ],
    photos: [PG_ASSETS.twinAc, PG_ASSETS.diningLounge, PG_ASSETS.exterior],
    description:
      'Safe, sunlit ladies hostel near Guindy Metro and Anna University with 24/7 warden support, biometric access, and nutritious 3-time meals.',
    favouritesCount: 15,
    ratingAvg: 4.7,
    ratingCount: 14,
    isPublished: true,
    createdAt: '2026-11-25T07:30:00.000Z',
    updatedAt: '2026-12-03T16:15:00.000Z',
  },
  {
    id: 'pg-velachery-oakwood',
    ownerId: 'owner-oakwood-04',
    name: 'Oakwood Co-Living & PG',
    contact: '9444667788',
    email: 'hello@oakwoodvelachery.in',
    address: 'No. 112, 100 Feet Bypass Road, Velachery, Chennai - 600042',
    area: 'Velachery',
    lat: 12.9792,
    lng: 80.2212,
    rentMin: 6500,
    rentMax: 9000,
    gender: 'Unisex',
    sharingTypes: ['2 Sharing', '3 Sharing', '4 Sharing'],
    roomType: 'Non-AC',
    food: 'Without food',
    features: [
      'Washing Machine',
      'High-Speed WiFi',
      'Two-Wheeler Parking',
      'Refrigerator',
      'RO Drinking Water',
      'Power Backup',
    ],
    photos: [PG_ASSETS.diningLounge, PG_ASSETS.twinAc, PG_ASSETS.exterior],
    description:
      'Budget-friendly co-living rooms with shared pantry, washing machines on every floor, and quick bus connectivity to Taramani and OMR.',
    favouritesCount: 9,
    ratingAvg: 4.4,
    ratingCount: 8,
    isPublished: true,
    createdAt: '2026-11-20T10:00:00.000Z',
    updatedAt: '2026-12-02T14:20:00.000Z',
  },
  {
    id: 'pg-omr-horizon',
    ownerId: 'owner-horizon-05',
    name: 'Horizon Tech Park PG',
    contact: '9841990022',
    email: 'desk@horizonpgomr.in',
    address: 'No. 7, Rajiv Gandhi Salai, OMR Thoraipakkam, Chennai - 600097',
    area: 'Thoraipakkam',
    lat: 12.9428,
    lng: 80.2351,
    rentMin: 10500,
    rentMax: 15000,
    gender: 'Boys',
    sharingTypes: ['1 Sharing', '2 Sharing'],
    roomType: 'AC',
    food: 'With food',
    features: [
      'Washing Machine',
      'High-Speed WiFi',
      'Two-Wheeler Parking',
      'Power Backup',
      'CCTV Security',
      'Attached Bathroom',
      'Lift Access',
      'Study Desk',
    ],
    photos: [PG_ASSETS.singleStudio, PG_ASSETS.twinAc, PG_ASSETS.exterior],
    description:
      'Designed for IT professionals along OMR with 300 Mbps dual-ISP WiFi, dedicated laptop workstations, and weekend North & South Indian buffets.',
    favouritesCount: 14,
    ratingAvg: 4.6,
    ratingCount: 11,
    isPublished: true,
    createdAt: '2026-11-18T12:00:00.000Z',
    updatedAt: '2026-12-01T09:10:00.000Z',
  },
];

export const INITIAL_SEED_REVIEWS: Record<string, PGReview[]> = {
  'pg-sri-sai-pallavaram': [
    {
      id: 'rev-1',
      pgId: 'pg-sri-sai-pallavaram',
      userId: 'resident-101',
      reviewerName: 'Aravind R.',
      rating: 5,
      comment: 'Spotless rooms and reliable morning food before my 8:30 AM train from Pallavaram station.',
      createdAt: '2026-12-02T09:15:00.000Z',
    },
    {
      id: 'rev-2',
      pgId: 'pg-sri-sai-pallavaram',
      userId: 'resident-102',
      reviewerName: 'Divya K.',
      rating: 5,
      comment: 'Strong WiFi for remote meetings and very responsive management whenever maintenance is needed.',
      createdAt: '2026-11-29T18:40:00.000Z',
    },
  ],
  'pg-greenhaven-maduravoyal': [
    {
      id: 'rev-3',
      pgId: 'pg-greenhaven-maduravoyal',
      userId: 'resident-103',
      reviewerName: 'Praveen M.',
      rating: 5,
      comment: 'Best single-sharing study setup in Maduravoyal. Quiet street and uninterrupted power backup.',
      createdAt: '2026-12-04T14:20:00.000Z',
    },
  ],
  'pg-annai-guindy': [
    {
      id: 'rev-4',
      pgId: 'pg-annai-guindy',
      userId: 'resident-104',
      reviewerName: 'Sneha V.',
      rating: 5,
      comment: 'Biometric entry and CCTV gave my family full peace of mind. Metro station is a quick walk away.',
      createdAt: '2026-12-01T11:10:00.000Z',
    },
  ],
};

export const INITIAL_NOTIFICATIONS: PGNotification[] = [
  {
    id: 'notif-seed-1',
    topic: 'all_users',
    type: 'new_pg',
    ownerId: 'demo-owner-01',
    pgId: 'pg-sri-sai-pallavaram',
    pgName: 'Sri Sai Green Residency PG',
    area: 'Pallavaram',
    rentMin: 8000,
    rentMax: 10000,
    title: 'New PG Added Nearby',
    message: 'New PG added: Sri Sai Green Residency PG in Pallavaram - Rs. 8,000 to Rs. 10,000',
    createdAt: '2026-12-08T02:15:00.000Z',
    read: false,
  },
];

export function formatINR(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-IN')}`;
}

export function formatRentRange(min: number, max: number): string {
  return `${formatINR(min)} – ${formatINR(max)}`;
}

export function getDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}
