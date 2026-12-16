export type TriggerMode = 'both' | 'leave' | 'arrive';

export type AppView = 'splash' | 'home' | 'places' | 'editor' | 'calendar' | 'alert';

export interface PlaceRule {
  id: string;
  name: string;
  icon: string;
  radius: string;
  trigger: TriggerMode;
  repeatDays: number[];
  repeatUntil?: string;
  enabled: boolean;
  items: string[];
  coords?: string;
}

export interface DateFilter {
  dateLabel: string;
  dayOfWeek: number;
  isoDate: string;
}

export type CheckedStateMap = Record<string, Record<string, boolean>>;

export interface PersistedCarryCheckState {
  updatedAt: number;
  places: Record<string, PlaceRule>;
  checkedState: CheckedStateMap;
  activeHomePlaceId: string;
}
