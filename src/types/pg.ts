export type UserRole = 'user' | 'owner';
export type GenderType = 'Male' | 'Female' | 'Other';
export type OccupationType = 'Studying' | 'Employee' | 'Owner';
export type PGGenderType = 'Boys' | 'Girls' | 'Unisex';
export type RoomType = 'AC' | 'Non-AC' | 'Both';
export type FoodType = 'With food' | 'Without food';

export interface UserProfile {
  uid: string;
  role: UserRole;
  name: string;
  dob: string;
  email: string;
  address: string;
  phone: string;
  gender: GenderType;
  occupation: OccupationType;
  collegeName?: string;
  courseDegree?: string;
  yearOfStudy?: string;
  experienceYears?: string;
  companyName?: string;
  pgName?: string;
  isDemo?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PGHostel {
  id: string;
  ownerId: string;
  name: string;
  contact: string;
  email: string;
  address: string;
  area: string;
  lat: number;
  lng: number;
  rentMin: number;
  rentMax: number;
  gender: PGGenderType;
  sharingTypes: string[];
  roomType: RoomType;
  food: FoodType;
  features: string[];
  photos: string[];
  description?: string;
  favouritesCount: number;
  ratingAvg: number;
  ratingCount: number;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PGReview {
  id: string;
  pgId: string;
  userId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface PGNotification {
  id: string;
  topic: 'all_users';
  type: 'new_pg' | 'daily_quote';
  ownerId: string;
  pgId?: string;
  pgName?: string;
  area?: string;
  rentMin?: number;
  rentMax?: number;
  title: string;
  message: string;
  createdAt: string;
  read?: boolean;
}

export interface LocationPoint {
  label: string;
  area: string;
  lat: number;
  lng: number;
  source: 'gps' | 'search' | 'preset';
}

export interface PGFilterState {
  search: string;
  gender: 'All' | PGGenderType;
  roomType: 'All' | 'AC' | 'Non-AC';
  food: 'All' | FoodType;
  sharing: 'All' | string;
  maxRent: number;
}

export interface DailyQuote {
  text: string;
  author: string;
  theme: string;
}

export type UserTab = 'home' | 'all' | 'favourites' | 'profile';
export type OwnerTab = 'home' | 'favourites' | 'profile';
