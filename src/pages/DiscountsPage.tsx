import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Globe, Loader2, MapPin, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';
import { useLocationContext } from '../context/LocationContext';
import { CATEGORIES, getCategoryName } from '../data/categories';
import { DEMO_STORE_BRANCHES, STORE_CHAINS } from '../data/stores';
import {
  enrichDealsWithDistance,
  fetchProducts,
  filterAndSortDeals,
} from '../services/catalogService';
import {
  ExternalDealsResult,
  fetchExternalPartnerDeals,
} from '../services/externalDealsService';
import { CategoryId, ProductDeal, SortOption, StoreId } from '../types';
import { pluralizeOffers } from '../utils/format';

export const DiscountsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { userCoords, openLocationModal } = useLocationContext();

  const [products, setProducts] = useState<ProductDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [externalState, setExternalState] = useState<ExternalDealsResult | null>(null);
  const [externalLoading, setExternalLoading] = useState(false);

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [categoryId, setCategoryId] = useState<CategoryId | 'all'>(
    (searchParams.get('category') as CategoryId | null) ?? 'all'
  );
  const [storeId, setStoreId] = useState<StoreId | 'all'>(
    (searchParams.get('store') as StoreId | null) ?? 'all'
  );
  const [maxDistanceKm, setMaxDistanceKm] = useState<number | null>(null);
  const [minDiscountPercent, setMinDiscountPercent] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('discount');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setQuery(searchParams.get('q') ?? '');
    setCategoryId((searchParams.get('category') as CategoryId | null) ?? 'all');
    setStoreId((searchParams.get('store') as StoreId | null) ?? 'all');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchProducts()
      .then((rows) => {
        if (active) setProducts(rows);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Не вдалося завантажити каталог');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLoadExternal = async () => {
    setExternalLoading(true);
    const result = await fetchExternalPartnerDeals(query);
    setExternalState(result);
    setExternalLoading(false);
  };

  const enrichedDeals = useMemo(
    () => enrichDealsWithDistance(products, DEMO_STORE_BRANCHES, userCoords),
    [products, userCoords]
  );

  const filteredDeals = useMemo(
    () =>
      filterAndSortDeals(enrichedDeals, {
        query,
        categoryId,
        storeId,
        maxDistanceKm,
        minDiscountPercent,
        maxPrice,
        sortBy,
      }),
    [enrichedDeals, query, categoryId, storeId, maxDistanceKm, minDiscountPercent, maxPrice, sortBy]
  );

  const handleResetFilters = () => {
    setQuery('');
    setCategoryId('all');
    setStoreId('all');
    setMaxDistanceKm(null);
    setMinDiscountPercent(0);
    setMaxPrice(null);
    setSortBy('discount');
    setSearchParams({});
  };

  const breadcrumbItems =
    categoryId !== 'all'
      ? [
          { label: 'Каталог', to: '/discounts' },
          { label: getCategoryName(categoryId) },
        ]
      : [{ label: 'Каталог' }];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <Breadcrumbs items={breadcrumbItems} />

      {/* Заголовок і пошук */}
      <div className="space-y-6 pb-8 border-b border-[#E2E8DF]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-dark tracking-tight">
              Каталог знижок
            </h1>
            <p className="text-sm text-[#4E6358] mt-1.5">
              Знайдено: <strong className="text-brand-dark">{pluralizeOffers(filteredDeals.length)}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadExternal}
              disabled={externalLoading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E2E8DF] bg-white hover:bg-brand-surface text-brand-dark text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {externalLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Globe className="w-4 h-4" />
              )}
              <span>Партнерське API</span>
            </button>

            <button
              type="button"
              onClick={openLocationModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-mint hover:bg-[#DFECCF] text-brand-dark text-sm font-semibold transition-colors"
            >
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{userCoords ? userCoords.label : 'Вказати локацію'}</span>
            </button>
          </div>
        </div>

        {externalState && (
          <div className="rounded-2xl border border-[#E2E8DF] bg-brand-surface p-4 text-xs sm:text-sm space-y-2">
            {externalState.error ? (
              <div className="text-[#991B1B] font-medium">{externalState.error}</div>
            ) : externalState.offers.length === 0 ? (
              <div className="text-[#4E6358]">Зовнішній API не повернув пропозицій за запитом.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {externalState.offers.map((offer) => (
                  <div key={offer.id} className="bg-white rounded-xl border border-[#E2E8DF] p-3">
                    <div className="text-xs text-[#4E6358]">{offer.store}</div>
                    <div className="font-bold text-brand-dark">{offer.title}</div>
                    <div className="text-sm font-extrabold text-brand-dark mt-1">
                      {offer.price} {offer.currency}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4E6358] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Пошук за назвою, описом або брендом..."
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-brand-surface border border-[#E2E8DF] text-sm text-brand-dark placeholder:text-[#4E6358]/70 focus:outline-none focus:bg-white focus:border-brand-dark transition-colors"
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#E2E8DF] bg-white text-brand-dark text-sm font-semibold"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {mobileFiltersOpen ? 'Приховати фільтри' : 'Фільтри'}
          </button>
        </div>
      </div>

      {/* Двоколонковий каталог: ліворуч фільтри, праворуч сітка товарів */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
        <aside
          className={`${
            mobileFiltersOpen ? 'block' : 'hidden'
          } lg:block bg-brand-surface rounded-2xl border border-[#E2E8DF] p-5 space-y-6 lg:sticky lg:top-24`}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-brand-dark">Фільтри</h2>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4E6358] hover:text-brand-dark transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Скинути
            </button>
          </div>

          <div className="space-y-2">
            <label htmlFor="filter-category" className="block text-xs font-semibold text-[#4E6358]">
              Категорія
            </label>
            <select
              id="filter-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value as CategoryId | 'all')}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2E8DF] text-sm text-brand-dark focus:outline-none focus:border-brand-dark"
            >
              <option value="all">Усі категорії</option>
              {CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="filter-store" className="block text-xs font-semibold text-[#4E6358]">
              Магазин
            </label>
            <select
              id="filter-store"
              value={storeId}
              onChange={(e) => setStoreId(e.target.value as StoreId | 'all')}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2E8DF] text-sm text-brand-dark focus:outline-none focus:border-brand-dark"
            >
              <option value="all">Усі магазини</option>
              {STORE_CHAINS.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="filter-distance" className="block text-xs font-semibold text-[#4E6358]">
              Відстань до магазину
            </label>
            <select
              id="filter-distance"
              value={maxDistanceKm === null ? 'all' : String(maxDistanceKm)}
              onChange={(e) =>
                setMaxDistanceKm(e.target.value === 'all' ? null : Number(e.target.value))
              }
              disabled={!userCoords}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2E8DF] text-sm text-brand-dark disabled:opacity-55 focus:outline-none focus:border-brand-dark"
            >
              <option value="all">
                {userCoords ? 'Будь-яка відстань' : 'Вкажіть локацію'}
              </option>
              <option value="1">До 1 км</option>
              <option value="2">До 2 км</option>
              <option value="5">До 5 км</option>
              <option value="10">До 10 км</option>
            </select>
            {!userCoords && (
              <button
                type="button"
                onClick={openLocationModal}
                className="text-xs font-semibold text-brand-dark underline hover:no-underline"
              >
                Обрати місто або район
              </button>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="filter-discount" className="block text-xs font-semibold text-[#4E6358]">
              Розмір знижки
            </label>
            <select
              id="filter-discount"
              value={minDiscountPercent}
              onChange={(e) => setMinDiscountPercent(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2E8DF] text-sm text-brand-dark focus:outline-none focus:border-brand-dark"
            >
              <option value={0}>Будь-яка знижка</option>
              <option value={25}>Від 25%</option>
              <option value={30}>Від 30%</option>
              <option value={35}>Від 35%</option>
              <option value={40}>Від 40%</option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="filter-price" className="block text-xs font-semibold text-[#4E6358]">
              Ціна до
            </label>
            <select
              id="filter-price"
              value={maxPrice === null ? 'all' : String(maxPrice)}
              onChange={(e) =>
                setMaxPrice(e.target.value === 'all' ? null : Number(e.target.value))
              }
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2E8DF] text-sm text-brand-dark focus:outline-none focus:border-brand-dark"
            >
              <option value="all">Будь-яка ціна</option>
              <option value="35">До 35 грн</option>
              <option value="60">До 60 грн</option>
              <option value="100">До 100 грн</option>
              <option value="150">До 150 грн</option>
            </select>
          </div>
        </aside>

        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4E6358]">
              Сортування
            </span>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'discount' as SortOption, label: 'За найбільшою знижкою' },
                { id: 'price' as SortOption, label: 'За найнижчою ціною' },
                { id: 'distance' as SortOption, label: 'За найближчим магазином' },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    if (option.id === 'distance' && !userCoords) {
                      openLocationModal();
                    }
                    setSortBy(option.id);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors border ${
                    sortBy === option.id
                      ? 'bg-brand-dark text-white border-brand-dark'
                      : 'bg-white text-brand-dark border-[#E2E8DF] hover:bg-brand-mint/50'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="bg-brand-surface rounded-2xl border border-[#E2E8DF] p-12 flex items-center justify-center gap-3 text-sm text-[#4E6358]">
              <Loader2 className="w-5 h-5 animate-spin text-brand-dark" />
              Завантаження каталогу...
            </div>
          ) : error ? (
            <div className="bg-red-50 rounded-2xl border border-red-200 p-8 text-center text-sm text-[#991B1B]">
              {error}
            </div>
          ) : filteredDeals.length === 0 ? (
            <div className="bg-brand-surface rounded-2xl border border-[#E2E8DF] p-12 text-center space-y-3">
              <h2 className="text-lg font-bold text-brand-dark">Нічого не знайдено</h2>
              <p className="text-sm text-[#4E6358] max-w-md mx-auto">
                Жодна пропозиція не відповідає обраним параметрам. Спробуйте змінити або скинути
                фільтри.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-5 py-2.5 rounded-xl bg-brand-dark text-white text-sm font-semibold hover:bg-[#09593E] transition-colors"
              >
                Скинути фільтри
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredDeals.map((deal) => (
                <ProductCard key={deal.id} deal={deal} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
