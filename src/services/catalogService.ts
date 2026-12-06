import { DEMO_STORE_BRANCHES, getStoreChain } from '../data/stores';
import {
  CategoryId,
  DealFilters,
  DealWithDistance,
  ProductApiRow,
  ProductDeal,
  StoreBranch,
  UserCoordinates,
} from '../types';
import { calculateDistanceKm } from '../utils/geo';
import { apiRequest } from './api';

export function mapApiProductToDeal(row: ProductApiRow): ProductDeal {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    brand: row.brand || undefined,
    categoryId: row.category,
    storeId: row.store_id,
    branchId: row.branch_id,
    oldPrice: Number(row.old_price),
    newPrice: Number(row.price),
    discountPercent: Number(row.discount_percent),
    stock: Number(row.stock),
    unit: row.unit || 'шт',
    validUntil: row.valid_until || '2026-12-31',
    imageUrl: row.image_url || '',
  };
}

export async function fetchProducts(params?: {
  q?: string;
  category?: CategoryId | 'all';
  store?: string;
  minDiscount?: number;
  maxPrice?: number | null;
}): Promise<ProductDeal[]> {
  const search = new URLSearchParams();
  if (params?.q) search.set('q', params.q);
  if (params?.category && params.category !== 'all') search.set('category', params.category);
  if (params?.store && params.store !== 'all') search.set('store', params.store);
  if (params?.minDiscount) search.set('minDiscount', String(params.minDiscount));
  if (params?.maxPrice !== null && params?.maxPrice !== undefined) {
    search.set('maxPrice', String(params.maxPrice));
  }
  const qs = search.toString();
  const data = await apiRequest<{ products: ProductApiRow[] }>(`/products${qs ? `?${qs}` : ''}`);
  return data.products.map(mapApiProductToDeal);
}

export async function fetchProductById(id: number): Promise<ProductDeal> {
  const data = await apiRequest<{ product: ProductApiRow }>(`/products/${id}`);
  return mapApiProductToDeal(data.product);
}

export function enrichDealsWithDistance(
  products: ProductDeal[],
  branches: StoreBranch[] = DEMO_STORE_BRANCHES,
  userCoords: UserCoordinates | null = null
): DealWithDistance[] {
  const branchMap = new Map(branches.map((b) => [b.id, b]));

  return products.map((product) => {
    const branch = branchMap.get(product.branchId);
    const chain = getStoreChain(product.storeId);

    const distanceKm =
      userCoords && branch
        ? calculateDistanceKm(userCoords.lat, userCoords.lng, branch.lat, branch.lng)
        : null;

    return {
      ...product,
      storeName: chain.name,
      branchName: branch ? branch.name : `${chain.name} (філія)`,
      branchAddress: branch ? branch.testAddress : 'Локація мережі',
      distanceKm,
    };
  });
}

export function filterAndSortDeals(
  deals: DealWithDistance[],
  filters: DealFilters
): DealWithDistance[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  const filtered = deals.filter((deal) => {
    if (filters.categoryId !== 'all' && deal.categoryId !== filters.categoryId) {
      return false;
    }

    if (filters.storeId !== 'all' && deal.storeId !== filters.storeId) {
      return false;
    }

    if (normalizedQuery) {
      const searchable = `${deal.title} ${deal.brand ?? ''} ${deal.storeName} ${deal.description}`.toLowerCase();
      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    if (filters.minDiscountPercent > 0 && deal.discountPercent < filters.minDiscountPercent) {
      return false;
    }

    if (filters.maxPrice !== null && deal.newPrice > filters.maxPrice) {
      return false;
    }

    if (filters.maxDistanceKm !== null) {
      if (deal.distanceKm === null || deal.distanceKm > filters.maxDistanceKm) {
        return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'discount') {
      return b.discountPercent - a.discountPercent || a.newPrice - b.newPrice;
    }
    if (filters.sortBy === 'price') {
      return a.newPrice - b.newPrice || b.discountPercent - a.discountPercent;
    }
    if (filters.sortBy === 'distance') {
      if (a.distanceKm === null && b.distanceKm === null) {
        return b.discountPercent - a.discountPercent;
      }
      if (a.distanceKm === null) return 1;
      if (b.distanceKm === null) return -1;
      return a.distanceKm - b.distanceKm || b.discountPercent - a.discountPercent;
    }
    return 0;
  });
}

export function getMatchingBranchesForCategory(
  branches: StoreBranch[],
  products: ProductDeal[],
  categoryId: CategoryId | 'all'
): StoreBranch[] {
  if (categoryId === 'all') {
    return branches;
  }

  const branchIdsWithCategory = new Set(
    products.filter((p) => p.categoryId === categoryId).map((p) => p.branchId)
  );
  const storeIdsWithCategory = new Set(
    products.filter((p) => p.categoryId === categoryId).map((p) => p.storeId)
  );

  return branches.filter(
    (branch) =>
      branchIdsWithCategory.has(branch.id) || storeIdsWithCategory.has(branch.storeId)
  );
}
