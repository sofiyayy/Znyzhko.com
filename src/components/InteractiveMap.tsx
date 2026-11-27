import React, { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import { LocateFixed, MapPin, Navigation } from 'lucide-react';
import { useLocationContext } from '../context/LocationContext';
import { getStoreChain } from '../data/stores';
import { CategoryId, ProductDeal, StoreBranch } from '../types';
import { formatPrice, pluralizeOffers } from '../utils/format';
import { calculateDistanceKm, formatDistance } from '../utils/geo';

interface InteractiveMapProps {
  branches: StoreBranch[];
  products: ProductDeal[];
  selectedCategory: CategoryId | 'all';
  onSelectStoreFilter?: (storeId: StoreBranch['storeId']) => void;
  heightClass?: string;
}

const DEFAULT_CENTER: [number, number] = [49.8419, 24.0315];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  branches,
  products,
  selectedCategory,
  onSelectStoreFilter,
  heightClass = 'h-[460px] sm:h-[520px]',
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const { userCoords, geoStatus, requestGeolocation, openLocationModal } =
    useLocationContext();

  const dealsByStoreAndBranch = useMemo(() => {
    const filteredProducts =
      selectedCategory === 'all'
        ? products
        : products.filter((p) => p.categoryId === selectedCategory);

    return branches.map((branch) => {
      const exactDeals = filteredProducts.filter((p) => p.branchId === branch.id);
      const chainDeals = filteredProducts.filter((p) => p.storeId === branch.storeId);
      const relevantDeals = exactDeals.length > 0 ? exactDeals : chainDeals;

      return {
        branch,
        deals: relevantDeals,
        distanceKm: userCoords
          ? calculateDistanceKm(userCoords.lat, userCoords.lng, branch.lat, branch.lng)
          : null,
      };
    });
  }, [branches, products, selectedCategory, userCoords]);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: DEFAULT_CENTER,
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    markersLayerRef.current = markersLayer;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !userCoords) return;

    map.setView([userCoords.lat, userCoords.lng], 14, { animate: true });
  }, [userCoords]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    if (userCoords) {
      const userIcon = L.divIcon({
        className: 'znyzhko-map-pin',
        html: `
          <div style="position:relative;display:flex;align-items:center;justify-content:center;width:28px;height:28px;">
            <span style="position:absolute;inset:0;border-radius:9999px;background:#A8D832;opacity:0.45;"></span>
            <span style="width:14px;height:14px;border-radius:9999px;background:#06452F;border:3px solid #FFFFFF;box-shadow:0 2px 6px rgba(6,69,47,0.35);"></span>
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      L.marker([userCoords.lat, userCoords.lng], { icon: userIcon })
        .bindPopup(
          `<div style="min-width:170px;">
            <div style="font-weight:700;color:#06452F;font-size:13px;">${escapeHtml(
              userCoords.label
            )}</div>
            <div style="font-size:11px;color:#4E6358;margin-top:3px;">${
              userCoords.source === 'geolocation'
                ? 'Визначено через Geolocation API'
                : 'Обрано вручну'
            }</div>
          </div>`,
          { autoPanPaddingTopLeft: L.point(24, 64) }
        )
        .addTo(layer);
    }

    dealsByStoreAndBranch.forEach(({ branch, deals, distanceKm }) => {
      const chain = getStoreChain(branch.storeId);

      const storeIcon = L.divIcon({
        className: 'znyzhko-map-pin',
        html: `
          <div style="display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:9999px;background:#06452F;color:#FFFFFF;border:2px solid #A8D832;box-shadow:0 4px 12px rgba(6,69,47,0.22);font-size:12px;font-weight:700;white-space:nowrap;">
            <span style="width:7px;height:7px;border-radius:9999px;background:#A8D832;display:inline-block;"></span>
            <span>${escapeHtml(chain.shortName)}</span>
          </div>
        `,
        iconSize: [96, 30],
        iconAnchor: [48, 15],
      });

      const topDealsHtml = deals
        .slice(0, 3)
        .map(
          (deal) => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #EDF3E8;font-size:12px;">
            <span style="color:#06452F;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:155px;">${escapeHtml(
              deal.title
            )}</span>
            <span style="font-weight:700;color:#06452F;white-space:nowrap;">${escapeHtml(
              formatPrice(deal.newPrice)
            )} <span style="background:#A8D832;color:#06452F;padding:1px 5px;border-radius:5px;font-size:10px;">-${deal.discountPercent}%</span></span>
          </div>
        `
        )
        .join('');

      const popupContent = document.createElement('div');
      popupContent.style.minWidth = '235px';
      popupContent.innerHTML = `
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <strong style="color:#06452F;font-size:14px;">${escapeHtml(branch.name)}</strong>
            ${
              distanceKm !== null
                ? `<span style="background:#EDF3E8;color:#06452F;font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;">${escapeHtml(
                    formatDistance(distanceKm)
                  )}</span>`
                : ''
            }
          </div>
          <div style="font-size:11px;color:#4E6358;margin-top:3px;">${escapeHtml(
            branch.testAddress
          )}</div>
          <div style="font-size:11px;color:#06452F;font-weight:600;margin-top:8px;">
            Доступно: ${escapeHtml(pluralizeOffers(deals.length))} (тестові дані)
          </div>
          <div style="margin-top:6px;">
            ${topDealsHtml}
          </div>
        </div>
      `;

      if (onSelectStoreFilter) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = `Пропозиції ${chain.name}`;
        btn.style.cssText =
          'margin-top:10px;width:100%;padding:8px 12px;border-radius:10px;background:#06452F;color:#FFFFFF;font-size:12px;font-weight:600;border:none;cursor:pointer;';
        btn.onclick = () => onSelectStoreFilter(branch.storeId);
        popupContent.appendChild(btn);
      }

      L.marker([branch.lat, branch.lng], { icon: storeIcon })
        .bindPopup(popupContent, { autoPanPaddingTopLeft: L.point(24, 64) })
        .addTo(layer);
    });
  }, [dealsByStoreAndBranch, userCoords, onSelectStoreFilter]);

  return (
    <div className="bg-white rounded-2xl border border-[#E2E8DF] overflow-hidden">
      <div className="px-5 py-4 bg-brand-surface border-b border-[#E2E8DF] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-brand-dark">
          <MapPin className="w-4 h-4 shrink-0" />
          <span>
            {userCoords ? (
              <>
                Локація: <strong>{userCoords.label}</strong>
              </>
            ) : (
              <>
                Показано <strong>{branches.length}</strong> тестових точок на карті
              </>
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={requestGeolocation}
            disabled={geoStatus === 'loading'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-dark hover:bg-[#09593E] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
          >
            <LocateFixed className="w-3.5 h-3.5 text-brand-lime" />
            {geoStatus === 'loading' ? 'Визначення...' : 'Моє місцезнаходження'}
          </button>

          <button
            type="button"
            onClick={openLocationModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-brand-mint text-brand-dark text-xs font-semibold border border-[#E2E8DF] transition-colors"
          >
            <Navigation className="w-3.5 h-3.5" />
            {userCoords ? 'Змінити район' : 'Обрати місто'}
          </button>
        </div>
      </div>

      <div ref={mapContainerRef} className={`w-full ${heightClass}`} />

      <div className="px-5 py-3 bg-white border-t border-[#E2E8DF] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4E6358]">
        <span>OpenStreetMap + Leaflet</span>
        <span>Маркери магазинів позначають тестові демонстраційні локації</span>
      </div>
    </div>
  );
};
