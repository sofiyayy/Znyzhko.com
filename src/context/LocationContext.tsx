import React, { createContext, useCallback, useContext, useState } from 'react';
import { CITY_AREA_PRESETS } from '../data/locations';
import { UserCoordinates } from '../types';

type GeolocationStatus = 'idle' | 'loading' | 'granted' | 'denied' | 'unsupported';

interface LocationContextValue {
  userCoords: UserCoordinates | null;
  geoStatus: GeolocationStatus;
  geoError: string | null;
  isModalOpen: boolean;
  openLocationModal: () => void;
  closeLocationModal: () => void;
  requestGeolocation: () => void;
  selectManualArea: (presetId: string) => void;
  clearLocation: () => void;
}

const LocationContext = createContext<LocationContextValue | undefined>(undefined);

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userCoords, setUserCoords] = useState<UserCoordinates | null>(null);
  const [geoStatus, setGeoStatus] = useState<GeolocationStatus>('idle');
  const [geoError, setGeoError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const requestGeolocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setGeoStatus('unsupported');
      setGeoError('Ваш браузер не підтримує автоматичне визначення геолокації. Оберіть місто вручну.');
      setIsModalOpen(true);
      return;
    }

    setGeoStatus('loading');
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          source: 'geolocation',
          label: 'Ваше поточне місцезнаходження',
        });
        setGeoStatus('granted');
        setGeoError(null);
        setIsModalOpen(false);
      },
      (error) => {
        setGeoStatus('denied');
        if (error.code === error.PERMISSION_DENIED) {
          setGeoError(
            'Доступ до геолокації не надано. Ви можете обрати місто або район вручну нижче.'
          );
        } else {
          setGeoError(
            'Не вдалося точно визначити місцезнаходження. Оберіть місто або район вручну.'
          );
        }
        setIsModalOpen(true);
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 300000,
      }
    );
  }, []);

  const selectManualArea = useCallback((presetId: string) => {
    const preset = CITY_AREA_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;

    setUserCoords({
      lat: preset.lat,
      lng: preset.lng,
      source: 'manual',
      label: preset.label,
    });
    setGeoError(null);
    setIsModalOpen(false);
  }, []);

  const clearLocation = useCallback(() => {
    setUserCoords(null);
    setGeoStatus('idle');
    setGeoError(null);
  }, []);

  return (
    <LocationContext.Provider
      value={{
        userCoords,
        geoStatus,
        geoError,
        isModalOpen,
        openLocationModal: () => setIsModalOpen(true),
        closeLocationModal: () => setIsModalOpen(false),
        requestGeolocation,
        selectManualArea,
        clearLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export function useLocationContext(): LocationContextValue {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error('useLocationContext must be used within a LocationProvider');
  }
  return ctx;
}
