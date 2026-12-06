import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, MapPin, Search } from 'lucide-react';
import { CategoryPills } from '../components/CategoryPills';
import { HowItWorks } from '../components/HowItWorks';
import { InteractiveMap } from '../components/InteractiveMap';
import { PrimaryNav } from '../components/PrimaryNav';
import { ProductCard } from '../components/ProductCard';
import { StoreCard } from '../components/StoreCard';
import { useLocationContext } from '../context/LocationContext';
import { getCategoryName } from '../data/categories';
import { DEMO_STORE_BRANCHES, STORE_CHAINS } from '../data/stores';
import {
  enrichDealsWithDistance,
  fetchProducts,
  filterAndSortDeals,
  getMatchingBranchesForCategory,
} from '../services/catalogService';
import { CategoryId, ProductDeal, StoreId } from '../types';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { userCoords, openLocationModal } = useLocationContext();

  const [products, setProducts] = useState<ProductDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');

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
          setError(err instanceof Error ? err.message : 'Не вдалося завантажити товари');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const enrichedDeals = useMemo(
    () => enrichDealsWithDistance(products, DEMO_STORE_BRANCHES, userCoords),
    [products, userCoords]
  );

  const visibleDeals = useMemo(() => {
    const filtered = filterAndSortDeals(enrichedDeals, {
      query: searchQuery,
      categoryId: selectedCategory,
      storeId: 'all',
      maxDistanceKm: null,
      minDiscountPercent: 0,
      maxPrice: null,
      sortBy: userCoords ? 'distance' : 'discount',
    });
    return filtered.slice(0, 8);
  }, [enrichedDeals, searchQuery, selectedCategory, userCoords]);

  const mapBranches = useMemo(
    () =>
      getMatchingBranchesForCategory(
        DEMO_STORE_BRANCHES,
        products,
        selectedCategory
      ),
    [products, selectedCategory]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) {
      params.set('q', searchQuery.trim());
    }
    if (selectedCategory !== 'all') {
      params.set('category', selectedCategory);
    }
    navigate(`/discounts${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleStoreFromMap = (storeId: StoreId) => {
    const params = new URLSearchParams();
    params.set('store', storeId);
    if (selectedCategory !== 'all') {
      params.set('category', selectedCategory);
    }
    navigate(`/discounts?${params.toString()}`);
  };

  return (
    <div>
      {/* 1. Мінімалістичний головний екран */}
      <section className="bg-brand-mint/55 border-b border-[#E2E8DF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-2xl space-y-5">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-brand-dark tracking-tight leading-[1.12]">
              Знаходь вигідні пропозиції поруч
            </h1>
            <p className="text-base sm:text-lg text-[#3B5246] leading-relaxed">
              Порівнюйте знижки на щоденні продукти у найближчих магазинах, замовляйте онлайн та
              економте без зайвих пошуків.
            </p>
            <div className="pt-2">
              <Link
                to="/discounts"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-brand-lime hover:bg-[#99C827] text-brand-dark text-sm sm:text-base font-bold transition-colors"
              >
                Знайти знижки
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Горизонтальна навігація безпосередньо під головним блоком */}
      <PrimaryNav />

      {/* 3. Компактний блок пошуку товарів */}
      <section className="bg-white border-b border-[#E2E8DF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#4E6358] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Пошук товарів: молоко, кава, яблука, шоколад..."
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-brand-surface border border-[#E2E8DF] text-sm text-brand-dark placeholder:text-[#4E6358]/70 focus:outline-none focus:bg-white focus:border-brand-dark transition-colors"
                aria-label="Пошук товарів"
              />
            </div>

            <button
              type="button"
              onClick={openLocationModal}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#E2E8DF] bg-white hover:bg-brand-mint/50 text-brand-dark text-sm font-medium transition-colors shrink-0"
            >
              <MapPin className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-[180px]">
                {userCoords ? userCoords.label : 'Вказати район'}
              </span>
            </button>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand-dark hover:bg-[#09593E] text-white text-sm font-semibold transition-colors shrink-0"
            >
              Шукати
            </button>
          </form>
        </div>
      </section>

      {/* 4. Категорії товарів у рівній сітці */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-dark tracking-tight">
                Категорії товарів
              </h2>
              <p className="text-sm text-[#4E6358] mt-1.5">
                Оберіть категорію, щоб відфільтрувати товари та магазини на карті.
              </p>
            </div>
            {selectedCategory !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className="self-start sm:self-auto text-sm font-semibold text-brand-dark underline hover:no-underline"
              >
                Показати всі категорії
              </button>
            )}
          </div>

          <CategoryPills
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            layout="grid"
          />
        </div>
      </section>

      {/* 5. Блок популярних знижок */}
      <section className="py-16 sm:py-20 bg-brand-surface border-y border-[#E2E8DF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-dark tracking-tight">
                Популярні знижки
                {selectedCategory !== 'all' ? ` · ${getCategoryName(selectedCategory)}` : ''}
              </h2>
              <p className="text-sm text-[#4E6358] mt-1.5">
                Актуальні пропозиції з бази даних магазину.
              </p>
            </div>

            <Link
              to={`/discounts${selectedCategory !== 'all' ? `?category=${selectedCategory}` : ''}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark hover:text-[#09593E] transition-colors"
            >
              Усі товари
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="bg-white rounded-2xl border border-[#E2E8DF] p-10 flex items-center justify-center gap-3 text-sm text-[#4E6358]">
              <Loader2 className="w-5 h-5 animate-spin text-brand-dark" />
              Завантаження пропозицій...
            </div>
          ) : error ? (
            <div className="bg-white rounded-2xl border border-red-200 p-8 text-center text-sm text-[#991B1B]">
              {error}
            </div>
          ) : visibleDeals.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E2E8DF] p-10 text-center space-y-3">
              <p className="text-base font-bold text-brand-dark">Пропозицій не знайдено</p>
              <p className="text-sm text-[#4E6358]">
                Спробуйте змінити пошуковий запит або обрати іншу категорію.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="px-5 py-2.5 rounded-xl bg-brand-dark text-white text-sm font-semibold"
              >
                Скинути вибір
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {visibleDeals.map((deal) => (
                <ProductCard key={deal.id} deal={deal} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Окремий блок із магазинами */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-dark tracking-tight">
                Магазини
              </h2>
              <p className="text-sm text-[#4E6358] mt-1.5">
                На платформі представлені п’ять торгових мереж.
              </p>
            </div>

            <Link
              to="/stores"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark hover:text-[#09593E] transition-colors"
            >
              Детальніше про мережі
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {STORE_CHAINS.map((chain) => (
              <StoreCard
                key={chain.id}
                chain={chain}
                dealsCount={products.filter((p) => p.storeId === chain.id).length}
                compact
              />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Повноцінна секція карти */}
      <section className="py-16 sm:py-20 bg-brand-surface border-y border-[#E2E8DF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-dark tracking-tight">
              Магазини на карті
            </h2>
            <p className="text-sm text-[#4E6358] mt-1.5">
              {selectedCategory === 'all'
                ? 'Натисніть на маркер, щоб побачити доступні пропозиції та приблизну відстань.'
                : `Показано магазини з пропозиціями категорії «${getCategoryName(
                    selectedCategory
                  )}».`}
            </p>
          </div>

          <InteractiveMap
            branches={mapBranches}
            products={products}
            selectedCategory={selectedCategory}
            onSelectStoreFilter={handleStoreFromMap}
          />
        </div>
      </section>

      {/* 8. Секція «Як це працює?» */}
      <HowItWorks />
    </div>
  );
};
