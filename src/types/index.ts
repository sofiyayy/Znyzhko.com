export type StoreId = 'atb' | 'silpo' | 'blyzenko' | 'rukavychka' | 'avrora';

export type CategoryId =
  | 'dairy'
  | 'meat'
  | 'produce'
  | 'bakery'
  | 'drinks'
  | 'sweets'
  | 'grocery'
  | 'frozen'
  | 'fish'
  | 'other';

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
}

export interface StoreChain {
  id: StoreId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  focusCategories: string[];
  accentBg: string;
  accentText: string;
}

export interface StoreBranch {
  id: string;
  storeId: StoreId;
  name: string;
  cityId: string;
  cityName: string;
  district: string;
  testAddress: string;
  lat: number;
  lng: number;
  workingHours: string;
  isDemoLocation: true;
}

export interface ProductDeal {
  id: string;
  title: string;
  brand?: string;
  categoryId: CategoryId;
  storeId: StoreId;
  branchId: string;
  oldPrice: number;
  newPrice: number;
  discountPercent: number;
  unit: string;
  validUntil: string;
  imageUrl: string;
  isDemo: true;
}

export interface DealWithDistance extends ProductDeal {
  storeName: string;
  branchName: string;
  branchAddress: string;
  distanceKm: number | null;
}

export interface CityAreaPreset {
  id: string;
  city: string;
  district: string;
  label: string;
  lat: number;
  lng: number;
}

export interface UserCoordinates {
  lat: number;
  lng: number;
  source: 'geolocation' | 'manual';
  label: string;
}

export type SortOption = 'discount' | 'price' | 'distance';

export interface DealFilters {
  query: string;
  categoryId: CategoryId | 'all';
  storeId: StoreId | 'all';
  maxDistanceKm: number | null;
  minDiscountPercent: number;
  maxPrice: number | null;
  sortBy: SortOption;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}
