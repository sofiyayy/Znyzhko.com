import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { InteractiveMap } from '../components/InteractiveMap';
import { StoreCard } from '../components/StoreCard';
import { DEMO_STORE_BRANCHES, STORE_CHAINS } from '../data/stores';
import { fetchProducts } from '../services/catalogService';
import { ProductDeal, StoreId } from '../types';

export const StoresPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedStore, setSelectedStore] = useState<StoreId | 'all'>('all');
  const [products, setProducts] = useState<ProductDeal[]>([]);

  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch(() => setProducts([]));
  }, []);

  const visibleBranches =
    selectedStore === 'all'
      ? DEMO_STORE_BRANCHES
      : DEMO_STORE_BRANCHES.filter((branch) => branch.storeId === selectedStore);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <Breadcrumbs items={[{ label: 'Магазини' }]} />

      <section className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-dark tracking-tight">
            Магазини
          </h1>
          <p className="text-sm sm:text-base text-[#4E6358] leading-relaxed">
            На сайті представлені п’ять торгових мереж: АТБ, Сільпо, Близенько, Рукавичка та
            Аврора. Усі вказані локації є тестовими.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {STORE_CHAINS.map((chain) => (
            <StoreCard
              key={chain.id}
              chain={chain}
              dealsCount={products.filter((p) => p.storeId === chain.id).length}
              branchesCount={DEMO_STORE_BRANCHES.filter((b) => b.storeId === chain.id).length}
            />
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-dark tracking-tight">
              Карта тестових точок
            </h2>
            <p className="text-sm text-[#4E6358] mt-1">
              Оберіть мережу, щоб переглянути її умовні локації на карті.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedStore('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                selectedStore === 'all'
                  ? 'bg-brand-dark text-white border-brand-dark'
                  : 'bg-white text-brand-dark border-[#E2E8DF] hover:bg-brand-mint/50'
              }`}
            >
              Усі мережі
            </button>
            {STORE_CHAINS.map((chain) => (
              <button
                key={chain.id}
                type="button"
                onClick={() => setSelectedStore(chain.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                  selectedStore === chain.id
                    ? 'bg-brand-dark text-white border-brand-dark'
                    : 'bg-white text-brand-dark border-[#E2E8DF] hover:bg-brand-mint/50'
                }`}
              >
                {chain.name}
              </button>
            ))}
          </div>
        </div>

        <InteractiveMap
          branches={visibleBranches}
          products={products}
          selectedCategory="all"
          onSelectStoreFilter={(storeId) => navigate(`/discounts?store=${storeId}`)}
          heightClass="h-[480px] sm:h-[540px]"
        />
      </section>
    </div>
  );
};
