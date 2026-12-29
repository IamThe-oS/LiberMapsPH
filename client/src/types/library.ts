export type LibraryType = 'Public' | 'School' | 'Special' | 'Research';

export interface User {
  id: string;
  username: string;
  email: string;
}

export interface LibraryImage {
  url: string;
  filename: string;
  thumbnail: string;
}

export interface Review {
  id: string;
  body: string;
  rating: number;
  createdAt: string;
  author: {
    id: string;
    username: string;
  };
}

export interface Library {
  id: string;
  name: string;
  type: LibraryType;
  location: string;
  city: string;
  region: string;
  description: string;
  website: string;
  librarianAndStaff: string;
  operatingDays: string[];
  openTime: string;
  closeTime: string;
  openNow: boolean;
  amenities: string[];
  images: LibraryImage[];
  geometry: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  author: {
    id: string;
    username: string;
  };
  reviews: Review[];
  reviewCount: number;
  avgRating: number;
  createdAt: string;
  updatedAt: string;
}

export interface LibraryListResponse {
  libraries: Library[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const LIBRARY_TYPES: LibraryType[] = ['Public', 'Research', 'School', 'Special'];
export const OPERATING_DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
