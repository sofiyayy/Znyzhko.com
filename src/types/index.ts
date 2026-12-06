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

export type UserRole = 'admin' | 'shop_admin' | 'customer';

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  address: string;
  created_at: string;
}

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

export interface ProductApiRow {
  id: number;
  title: string;
  description: string;
  price: number;
  old_price: number;
  discount_percent: number;
  category: CategoryId;
  stock: number;
  image_url: string;
  brand: string;
  unit: string;
  store_id: StoreId;
  branch_id: string;
  valid_until: string;
  created_at?: string;
}

export interface ProductDeal {
  id: number;
  title: string;
  description: string;
  brand?: string;
  categoryId: CategoryId;
  storeId: StoreId;
  branchId: string;
  oldPrice: number;
  newPrice: number;
  discountPercent: number;
  stock: number;
  unit: string;
  validUntil: string;
  imageUrl: string;
}

export interface DealWithDistance extends ProductDeal {
  storeName: string;
  branchName: string;
  branchAddress: string;
  distanceKm: number | null;
}

export interface OrderItem {
  productId: number;
  title: string;
  price: number;
  oldPrice: number;
  quantity: number;
  image_url: string;
  storeId?: string;
}

export interface Order {
  id: number;
  user_id: number;
  items: OrderItem[];
  total_price: number;
  status: OrderStatus;
  shipping_address: string;
  created_at: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
}

export interface AdminStats {
  usersTotal: number;
  productsTotal: number;
  ordersTotal: number;
  totalRevenue: number;
  lowStockCount: number;
  rolesBreakdown: Array<{ role: UserRole; count: number }>;
  ordersByStatus: Array<{ status: OrderStatus; count: number }>;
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
