import { useState } from 'react';
import { getRepeatLabel, getTriggerLabel } from '../data/defaults';
import { DateFilter, PlaceRule } from '../types/carrycheck';

type TriggerFilter = 'all' | 'leave' | 'arrive';

interface PlaceSettingsProps {
  places: Record<string, PlaceRule>;
  dateFilter: DateFilter | null;
  onClearDateFilter: () => void;
  onTogglePlaceEnabled: (placeId: string) => void;
  onRemovePlaceItem: (placeId: string, itemIndex: number) => void;
  onEditPlace: (placeId: string) => void;
  onAddNewPlace: () => void;
}

export function PlaceSettings({
  places,
  dateFilter,
  onClearDateFilter,
  onTogglePlaceEnabled,
  onRemovePlaceItem,
  onEditPlace,
  onAddNewPlace,
}: PlaceSettingsProps) {
  const [triggerFilter, setTriggerFilter] = useState<TriggerFilter>('all');

  const allPlaces = Object.values(places);

  const filteredPlaces = allPlaces.filter((place) => {
    const triggerCategory = place.trigger === 'leave' ? 'leave' : 'arrive';
    const matchTrigger = triggerFilter === 'all' || triggerCategory === triggerFilter;

    let matchDate = true;
    if (dateFilter) {
      const days = Array.isArray(place.repeatDays) ? place.repeatDays : [0, 1, 2, 3, 4, 5, 6];
      const hasDay = days.includes(dateFilter.dayOfWeek);
      const withinUntil =
        !place.repeatUntil || !dateFilter.isoDate || dateFilter.isoDate <= place.repeatUntil;
      matchDate = hasDay && withinUntil;
    }

    return matchTrigger && matchDate;
  });

  return (
    <div className="flex flex-col">
      {/* Top App Header */}
      <header className="px-page-margin lg:px-0 pt-gutter-xl lg:pt-0 pb-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant lg:hidden">隨行備忘</span>
          <h1 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface text-balance">
            地點與物品規則
          </h1>
        </div>
        <button
          type="button"
          onClick={onAddNewPlace}
          aria-label="新增地點規則"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin lg:px-0 pb-24 lg:pb-8 flex flex-col gap-gutter-lg">
        {/* Date Filter Banner (shown when navigated from Calendar) */}
        {dateFilter && (
          <div className="rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                calendar_today
              </span>
              <span className="font-label text-label-lg truncate">
                檢視：{dateFilter.dateLabel} 應帶物品
              </span>
            </div>
            <button
              type="button"
              onClick={onClearDateFilter}
              className="px-gutter-sm py-gutter-xs rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              顯示全部
            </button>
          </div>
        )}

        {/* Trigger Mode Filter Chips */}
        <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="篩選提醒觸發時機">
          {(
            [
              { id: 'all', label: '全部地點' },
              { id: 'leave', label: '離開時提醒' },
              { id: 'arrive', label: '抵達時提醒' },
            ] as const
          ).map((chip) => {
            const active = triggerFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTriggerFilter(chip.id)}
                className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full font-label transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                }`}
              >
                <span className="text-label-sm whitespace-nowrap">{chip.label}</span>
              </button>
            );
          })}
        </div>

        {/* Saved GPS Locations List */}
        <section
          className="flex flex-col lg:grid lg:grid-cols-2 gap-gutter-md lg:gap-gutter-lg"
          aria-label="已設定的 GPS 地點清單"
        >
          {filteredPlaces.length === 0 ? (
            <div className="lg:col-span-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
              <span className="material-symbols-outlined text-[32px] text-light-on-surface-variant" aria-hidden="true">
                location_off
              </span>
              <p className="font-body text-body-md text-light-on-surface-variant">
                目前篩選條件下沒有符合的地點規則。
              </p>
              <button
                type="button"
                onClick={() => {
                  setTriggerFilter('all');
                  if (dateFilter) onClearDateFilter();
                }}
                className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container cursor-pointer"
              >
                重設篩選條件
              </button>
            </div>
          ) : (
            filteredPlaces.map((place) => {
              const isHome = place.id === 'home';
              const metaLine = `半徑 ${place.radius}m・${getTriggerLabel(place.trigger)}・${getRepeatLabel(
                place.repeatDays
              )}${place.repeatUntil ? `・重複至 ${place.repeatUntil.replace(/-/g, '/')}` : '・永久重複'}`;

              return (
                <article
                  key={place.id}
                  className={`w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md transition-opacity duration-state-change ${
                    place.enabled === false ? 'opacity-65' : 'opacity-100'
                  }`}
                >
                  <header className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-md min-w-0">
                      <div
                        className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${
                          isHome
                            ? 'bg-light-surface-container text-light-on-surface'
                            : 'bg-light-secondary-container text-light-on-secondary-container'
                        }`}
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {place.icon || 'location_on'}
                        </span>
                      </div>
                      <div className="flex flex-col gap-gutter-xs min-w-0">
                        <h2 className="font-title text-title-md text-light-on-surface truncate">
                          {place.name}
                        </h2>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums text-balance">
                          {metaLine}
                        </p>
                        {place.repeatUntil && (
                          <span className="inline-flex items-center gap-1 self-start px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                            <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                              event
                            </span>
                            <span>重複至 {place.repeatUntil.replace(/-/g, '/')}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <label className="inline-flex items-center cursor-pointer shrink-0 p-1" aria-label={`啟用${place.name}提醒`}>
                      <input
                        type="checkbox"
                        checked={place.enabled !== false}
                        onChange={() => onTogglePlaceEnabled(place.id)}
                        className="carry-checkbox w-5 h-5 rounded-sm border-light-outline text-light-primary focus:ring-light-primary cursor-pointer"
                      />
                    </label>
                  </header>

                  <div className="flex flex-wrap items-center gap-gutter-sm flex-1 content-start">
                    {place.items.map((itemName, idx) => (
                      <span
                        key={`${itemName}-${idx}`}
                        className="inline-flex items-center gap-gutter-xs pl-gutter-md pr-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant"
                      >
                        <span className="text-label-sm font-label">{itemName}</span>
                        <button
                          type="button"
                          onClick={() => onRemovePlaceItem(place.id, idx)}
                          aria-label={`移除${itemName}`}
                          className="inline-flex items-center justify-center w-5 h-5 rounded-full text-light-on-surface-variant hover:bg-light-surface-container transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                            close
                          </span>
                        </button>
                      </span>
                    ))}
                  </div>

                  <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      共 {place.items.length} 項物品
                    </span>
                    <button
                      type="button"
                      onClick={() => onEditPlace(place.id)}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                        edit
                      </span>
                      <span className="font-label text-label-sm whitespace-nowrap">調整物品</span>
                    </button>
                  </footer>
                </article>
              );
            })
          )}
        </section>

        {/* Add New Place CTA */}
        <button
          type="button"
          onClick={onAddNewPlace}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md min-h-[48px] rounded-md bg-light-primary text-light-on-primary font-label hover:bg-light-primary-container transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add_location_alt
          </span>
          <span className="text-label-lg whitespace-nowrap">新增地點清單</span>
        </button>
      </main>
    </div>
  );
}
