import { DEMO_PRODUCTS } from '../data/products';
import { DEMO_STORE_BRANCHES, getStoreChain } from '../data/stores';
import {
  CategoryId,
  DealFilters,
  DealWithDistance,
  ProductDeal,
  StoreBranch,
  UserCoordinates,
} from '../types';
import { calculateDistanceKm } from '../utils/geo';

export interface CatalogDataSnapshot {
  source: 'demo' | 'api';
  products: ProductDeal[];
  branches: StoreBranch[];
  lastUpdatedLabel: string;
}

/**
 * Сервіс каталогу, спроєктований із можливістю підключення зовнішнього API.
 * Поки VITE_API_BASE_URL не налаштований, використовує локальні демонстраційні дані.
 */
export async function fetchCatalogSnapshot(): Promise<CatalogDataSnapshot> {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;

  if (apiBaseUrl && import.meta.env.VITE_DATA_SOURCE === 'api') {
    const response = await fetch(`${apiBaseUrl.replace(/\/$/, '')}/catalog`);
    if (!response.ok) {
      throw new Error('Не вдалося отримати дані з API каталогу');
    }
    return (await response.json()) as CatalogDataSnapshot;
  }

  return {
    source: 'demo',
    products: DEMO_PRODUCTS,
    branches: DEMO_STORE_BRANCHES,
    lastUpdatedLabel: 'Демонстраційний набір (тестові дані)',
  };
}

export function enrichDealsWithDistance(
  products: ProductDeal[],
  branches: StoreBranch[],
  userCoords: UserCoordinates | null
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
      branchName: branch ? branch.name : `${chain.name} (тестова точка)`,
      branchAddress: branch ? branch.testAddress : 'Тестова локація',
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
      const searchable = `${deal.title} ${deal.brand ?? ''} ${deal.storeName}`.toLowerCase();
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

  // Залишаємо тестові точки, які мають товари обраної категорії (або належать мережі з такими товарами)
  return branches.filter(
    (branch) =>
      branchIdsWithCategory.has(branch.id) || storeIdsWithCategory.has(branch.storeId)
  );
}
