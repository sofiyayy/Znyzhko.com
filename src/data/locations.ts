import { CityAreaPreset } from '../types';

/**
 * Умовні координати центрів міст і районів для ручного вибору,
 * якщо користувач не надав доступ до Geolocation API.
 */
export const CITY_AREA_PRESETS: CityAreaPreset[] = [
  {
    id: 'lviv-center',
    city: 'Львів',
    district: 'Центр',
    label: 'Львів — Центр (тестова зона)',
    lat: 49.8419,
    lng: 24.0315,
  },
  {
    id: 'lviv-sykhiv',
    city: 'Львів',
    district: 'Сихів',
    label: 'Львів — Сихів (тестова зона)',
    lat: 49.7968,
    lng: 24.0586,
  },
  {
    id: 'kyiv-center',
    city: 'Київ',
    district: 'Центр',
    label: 'Київ — Центр (тестова зона)',
    lat: 50.4501,
    lng: 30.5234,
  },
  {
    id: 'kyiv-obolon',
    city: 'Київ',
    district: 'Оболонь',
    label: 'Київ — Оболонь (тестова зона)',
    lat: 50.5015,
    lng: 30.4985,
  },
  {
    id: 'ternopil-center',
    city: 'Тернопіль',
    district: 'Центр',
    label: 'Тернопіль — Центр (тестова зона)',
    lat: 49.5535,
    lng: 25.5948,
  },
  {
    id: 'ivano-frankivsk-center',
    city: 'Івано-Франківськ',
    district: 'Центр',
    label: 'Івано-Франківськ — Центр (тестова зона)',
    lat: 48.9226,
    lng: 24.7111,
  },
];
