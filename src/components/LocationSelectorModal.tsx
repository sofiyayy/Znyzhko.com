import React from 'react';
import { LocateFixed, MapPin, Navigation, X } from 'lucide-react';
import { CITY_AREA_PRESETS } from '../data/locations';
import { useLocationContext } from '../context/LocationContext';

export const LocationSelectorModal: React.FC = () => {
  const {
    isModalOpen,
    closeLocationModal,
    requestGeolocation,
    selectManualArea,
    geoStatus,
    geoError,
    userCoords,
  } = useLocationContext();

  if (!isModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/45 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-modal-title"
    >
      <div className="bg-white rounded-2xl shadow-xl border border-brand-dark/10 w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 bg-brand-mint flex items-center justify-between border-b border-brand-dark/10">
          <div className="flex items-center gap-2.5">
            <MapPin className="w-5 h-5 text-brand-dark" />
            <h2 id="location-modal-title" className="text-base font-bold text-brand-dark">
              Оберіть ваше місцезнаходження
            </h2>
          </div>
          <button
            type="button"
            onClick={closeLocationModal}
            className="p-1.5 rounded-lg text-brand-dark/70 hover:text-brand-dark hover:bg-white/70 transition-colors"
            aria-label="Закрити вікно"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <button
              type="button"
              onClick={requestGeolocation}
              disabled={geoStatus === 'loading'}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-brand-dark hover:bg-[#09593E] disabled:opacity-60 text-white font-semibold text-sm transition-colors"
            >
              <LocateFixed className="w-4 h-4 text-brand-lime" />
              {geoStatus === 'loading'
                ? 'Визначаємо координати...'
                : 'Визначити моє місцезнаходження автоматично'}
            </button>
            {geoError && (
              <p className="mt-2.5 text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5">
                {geoError}
              </p>
            )}
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-brand-dark/10" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-brand-dark/60 font-medium">
                Або оберіть місто / район вручну
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CITY_AREA_PRESETS.map((preset) => {
              const isSelected = userCoords?.label === preset.label;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectManualArea(preset.id)}
                  className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all ${
                    isSelected
                      ? 'border-brand-dark bg-brand-mint ring-1 ring-brand-dark'
                      : 'border-brand-dark/10 bg-brand-surface hover:border-brand-dark/30 hover:bg-brand-mint/60'
                  }`}
                >
                  <Navigation className="w-4 h-4 text-brand-dark shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-brand-dark">{preset.city}</div>
                    <div className="text-xs text-brand-dark/70">Район: {preset.district}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-brand-dark/65 leading-relaxed">
            Координати районів використовуються для демонстрації карти, сортування за найближчим
            магазином та розрахунку орієнтовної відстані.
          </p>
        </div>
      </div>
    </div>
  );
};
