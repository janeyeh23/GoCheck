import { CheckedStateMap, PersistedCarryCheckState, PlaceRule, TriggerMode } from '../types/carrycheck';

export const STORAGE_KEY = 'carrycheck_places_v1';

export const WEEK_NAMES = ['日', '一', '二', '三', '四', '五', '六'] as const;
export const WEEK_LABELS = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'] as const;

export const ITEM_ICON_MAP: Record<string, string> = {
  '課本': 'menu_book',
  '筆記本': 'edit_note',
  '學生證': 'badge',
  '運動服': 'checkroom',
  '水壺': 'water_bottle',
  '毛巾': 'dry_cleaning',
  '手機': 'smartphone',
  '錢包': 'account_balance_wallet',
  '鑰匙': 'key',
  '行動電源': 'battery_charging_full',
  '雨傘': 'umbrella',
  '筆電': 'laptop_mac',
  '識別證': 'badge',
  '計算機': 'calculate',
};

export const QUICK_SUGGESTIONS = ['水壺', '行動電源', '雨傘'];

export const PLACE_ICON_OPTIONS = [
  { icon: 'school', label: '學校' },
  { icon: 'fitness_center', label: '健身房' },
  { icon: 'home', label: '住家' },
  { icon: 'work', label: '公司' },
] as const;

export const DEFAULT_PLACES: Record<string, PlaceRule> = {
  school: {
    id: 'school',
    name: '學校',
    icon: 'school',
    radius: '150',
    trigger: 'both',
    repeatDays: [1, 2, 3, 4, 5],
    repeatUntil: '',
    enabled: true,
    items: ['課本', '筆記本', '學生證'],
    coords: '25.0173° N, 121.5397° E',
  },
  gym: {
    id: 'gym',
    name: '健身房',
    icon: 'fitness_center',
    radius: '120',
    trigger: 'both',
    repeatDays: [2, 4, 6],
    repeatUntil: '',
    enabled: true,
    items: ['運動服', '水壺', '毛巾'],
    coords: '25.0338° N, 121.5645° E',
  },
  home: {
    id: 'home',
    name: '家（每日必帶）',
    icon: 'home',
    radius: '80',
    trigger: 'leave',
    repeatDays: [0, 1, 2, 3, 4, 5, 6],
    repeatUntil: '',
    enabled: true,
    items: ['手機', '錢包', '鑰匙'],
    coords: '25.0261° N, 121.5432° E',
  },
};

export const DEFAULT_CHECKED_STATE: CheckedStateMap = {
  school: { '學生證': true },
  gym: { '水壺': true },
  home: {},
  essentials: { '手機': true },
  alert_essentials: { '手機': true },
  alert_dest: { '學生證': true },
};

export function getItemIcon(name: string): string {
  return ITEM_ICON_MAP[name] || 'inventory_2';
}

export function getTriggerLabel(trigger: TriggerMode): string {
  if (trigger === 'leave') return '離開時提醒';
  if (trigger === 'arrive') return '抵達時提醒';
  return '抵達與出發提醒';
}

export function getHomeBadgeLabel(placeId: string, trigger: TriggerMode): string {
  if (placeId === 'school' && trigger === 'both') return '抵達時提醒';
  if (placeId === 'gym' && trigger === 'both') return '抵達與出發皆提醒';
  if (placeId === 'home') return '離開家門前提醒';
  if (trigger === 'leave') return '離開時提醒';
  if (trigger === 'arrive') return '抵達時提醒';
  return '抵達與出發皆提醒';
}

export function getHomeCardMeta(place: PlaceRule): {
  title: string;
  status: string;
  heading: string;
  chipLabel: string;
} {
  if (place.id === 'school') {
    const isDefaultName = place.name === '學校';
    return {
      title: isDefaultName ? '學校校區' : place.name,
      status: isDefaultName && place.radius === '150' ? 'GPS 已定位・精準度 15m' : `GPS 已定位・半徑 ${place.radius}m`,
      heading: `${place.name}專屬提醒物品`,
      chipLabel: place.name,
    };
  }
  if (place.id === 'gym') {
    const isDefaultName = place.name === '健身房';
    return {
      title: isDefaultName ? '城市健身房' : place.name,
      status: `GPS 已定位・場館半徑 ${place.radius}m`,
      heading: `${place.name}專屬提醒物品`,
      chipLabel: place.name,
    };
  }
  if (place.id === 'home') {
    return {
      title: '家中（準備出發）',
      status: `GPS 已定位・玄關圍籬 ${place.radius}m`,
      heading: '即將前往：健身房加帶物品',
      chipLabel: '家（準備出發）',
    };
  }
  return {
    title: place.name,
    status: `GPS 已定位・半徑 ${place.radius}m`,
    heading: `${place.name}專屬提醒物品`,
    chipLabel: place.name,
  };
}

export function getRepeatLabel(days: number[]): string {
  if (!Array.isArray(days) || days.length === 0) return '不重複';
  if (days.length === 7) return '每日';
  const sorted = [...days].sort((a, b) => a - b);
  const key = sorted.join(',');
  if (key === '1,2,3,4,5') return '平日';
  if (key === '0,6') return '假日';
  return '週' + sorted.map((d) => WEEK_NAMES[d]).join('、');
}

export function loadPersistedState(): PersistedCarryCheckState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const rawPlaces = parsed?.places ? parsed.places : parsed;
      const mergedPlaces: Record<string, PlaceRule> = { ...DEFAULT_PLACES };
      if (rawPlaces && typeof rawPlaces === 'object') {
        Object.keys(rawPlaces).forEach((key) => {
          const item = rawPlaces[key];
          if (item && typeof item === 'object' && item.name) {
            mergedPlaces[key] = {
              id: item.id || key,
              name: item.name,
              icon: item.icon || 'location_on',
              radius: String(item.radius || '150'),
              trigger: item.trigger || 'both',
              repeatDays: Array.isArray(item.repeatDays)
                ? item.repeatDays
                : DEFAULT_PLACES[key]?.repeatDays || [0, 1, 2, 3, 4, 5, 6],
              repeatUntil: item.repeatUntil || '',
              enabled: item.enabled !== false,
              items: Array.isArray(item.items) ? item.items : [],
              coords: item.coords || DEFAULT_PLACES[key]?.coords || '25.0173° N, 121.5397° E',
            };
          }
        });
      }
      return {
        updatedAt: parsed?.updatedAt || Date.now(),
        places: mergedPlaces,
        checkedState: parsed?.checkedState || DEFAULT_CHECKED_STATE,
        activeHomePlaceId: parsed?.activeHomePlaceId && mergedPlaces[parsed.activeHomePlaceId]
          ? parsed.activeHomePlaceId
          : 'school',
      };
    }
  } catch {
    // Fallback to defaults if localStorage is unavailable or corrupted
  }
  return {
    updatedAt: Date.now(),
    places: { ...DEFAULT_PLACES },
    checkedState: { ...DEFAULT_CHECKED_STATE },
    activeHomePlaceId: 'school',
  };
}

export function savePersistedState(state: PersistedCarryCheckState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
