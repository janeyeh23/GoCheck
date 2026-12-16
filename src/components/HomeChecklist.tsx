import { useState } from 'react';
import {
  getHomeBadgeLabel,
  getHomeCardMeta,
  getItemIcon,
} from '../data/defaults';
import { CheckedStateMap, PlaceRule } from '../types/carrycheck';

interface HomeChecklistProps {
  places: Record<string, PlaceRule>;
  activePlaceId: string;
  onSelectPlace: (placeId: string) => void;
  checkedState: CheckedStateMap;
  onToggleItem: (contextKey: string, itemName: string) => void;
  onNotify: (message: string) => void;
}

export function HomeChecklist({
  places,
  activePlaceId,
  onSelectPlace,
  checkedState,
  onToggleItem,
  onNotify,
}: HomeChecklistProps) {
  const [isRefreshingGps, setIsRefreshingGps] = useState(false);
  const [gpsAccuracyOverride, setGpsAccuracyOverride] = useState<number | null>(null);

  const placeList = Object.values(places).filter((p) => p.enabled !== false);
  const effectivePlace =
    places[activePlaceId] || placeList[0] || places.school || Object.values(places)[0];

  const meta = getHomeCardMeta(effectivePlace);
  const badgeLabel = getHomeBadgeLabel(effectivePlace.id, effectivePlace.trigger);

  // When 'home' is selected, show the upcoming destination's items (matching Stitch HomeChecklist behavior)
  const upcomingDest =
    places.gym ||
    placeList.find((p) => p.id !== 'home') ||
    effectivePlace;

  const locationContextKey =
    effectivePlace.id === 'home' ? `home_next_${upcomingDest.id}` : effectivePlace.id;

  const locationItems =
    effectivePlace.id === 'home' ? upcomingDest.items : effectivePlace.items;

  const homePlace = places.home;
  const essentialItems = homePlace ? homePlace.items : ['手機', '錢包', '鑰匙'];

  const locationCheckedMap = checkedState[locationContextKey] || {};
  const essentialsCheckedMap = checkedState.essentials || {};

  const totalItems = locationItems.length + essentialItems.length;
  const completedItems =
    locationItems.filter((name) => Boolean(locationCheckedMap[name])).length +
    essentialItems.filter((name) => Boolean(essentialsCheckedMap[name])).length;

  const progressPct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const displayStatus =
    gpsAccuracyOverride !== null && effectivePlace.id === 'school'
      ? `GPS 已定位・精準度 ${gpsAccuracyOverride}m`
      : meta.status;

  const handleRefreshGps = () => {
    setIsRefreshingGps(true);
    window.setTimeout(() => {
      setIsRefreshingGps(false);
      const nextAcc = gpsAccuracyOverride === 12 ? 15 : 12;
      setGpsAccuracyOverride(nextAcc);
      onNotify(`GPS 已重新校準（目前位於「${meta.title}」）`);
    }, 450);
  };

  return (
    <div className="flex flex-col">
      {/* Top App Header */}
      <header className="px-page-margin lg:px-0 pt-gutter-xl lg:pt-0 pb-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant lg:hidden">隨行備忘</span>
          <h1 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface text-balance">
            今日攜帶清單
          </h1>
        </div>
        <button
          id="refresh-gps-btn"
          type="button"
          onClick={handleRefreshGps}
          aria-label="重新偵測 GPS 定位"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
        >
          <span
            className={`material-symbols-outlined text-title-md transition-transform duration-300 ${
              isRefreshingGps ? 'animate-spin' : ''
            }`}
            aria-hidden="true"
          >
            my_location
          </span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin lg:px-0 pb-24 lg:pb-8 flex flex-col gap-gutter-xl">
        {/* Active GPS Location Card */}
        <section aria-label="目前 GPS 定位狀態">
          <article className="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-start justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <div className="inline-flex items-center gap-gutter-xs text-light-secondary">
                  <span className="material-symbols-outlined material-symbols-filled text-label-lg" aria-hidden="true">
                    location_on
                  </span>
                  <span className="font-label text-label-sm text-light-secondary">{displayStatus}</span>
                </div>
                <h2 className="font-headline text-display-lg-mobile text-light-on-surface truncate">
                  {meta.title}
                </h2>
              </div>
              <span className="px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm whitespace-nowrap shrink-0">
                {badgeLabel}
              </span>
            </header>

            {/* Location Context Switcher */}
            <div
              className="flex flex-wrap items-center gap-gutter-sm"
              role="group"
              aria-label="切換模擬 GPS 定位地點"
            >
              {placeList.map((place) => {
                const isSelected = place.id === effectivePlace.id;
                const chipMeta = getHomeCardMeta(place);
                return (
                  <button
                    key={place.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectPlace(place.id)}
                    className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full font-label transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer ${
                      isSelected
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                      {place.icon || 'location_on'}
                    </span>
                    <span className="text-label-sm whitespace-nowrap">{chipMeta.chipLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Progress Summary */}
            <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-md text-light-on-surface-variant">目前清單完成度</span>
                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {completedItems} / {totalItems} 項
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className="h-full bg-light-primary rounded-full transition-all duration-surface-enter ease-surface-enter"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </article>
        </section>

        {/* Checklists Grid (1-col mobile, 2-col desktop) */}
        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-gutter-xl items-start">
          {/* Section 1: Location-Specific Items */}
          <section className="w-full flex flex-col gap-gutter-md" aria-labelledby="location-items-heading">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 id="location-items-heading" className="font-title text-title-md text-light-on-surface">
                {meta.heading}
              </h2>
              <span className="font-label text-label-sm text-light-secondary whitespace-nowrap">
                依定位自動顯示
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {locationItems.length === 0 ? (
                <div className="p-gutter-lg rounded-lg bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface-variant">
                  此地點尚未設定攜帶物品。
                </div>
              ) : (
                locationItems.map((itemName) => {
                  const isChecked = Boolean(locationCheckedMap[itemName]);
                  return (
                    <label
                      key={itemName}
                      className={`flex items-center justify-between gap-gutter-md p-gutter-lg rounded-lg border border-light-outline-variant cursor-pointer transition-colors duration-state-change ease-state-change ${
                        isChecked
                          ? 'bg-light-surface-container-low'
                          : 'bg-light-surface-container-lowest hover:bg-light-surface-container-low'
                      }`}
                    >
                      <div className="flex items-center gap-gutter-md min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleItem(locationContextKey, itemName)}
                          className="carry-checkbox w-5 h-5 rounded-sm border-light-outline text-light-primary focus:ring-light-primary cursor-pointer"
                        />
                        <span
                          className={`font-body text-body-lg truncate ${
                            isChecked
                              ? 'text-light-on-surface-variant line-through'
                              : 'text-light-on-surface'
                          }`}
                        >
                          {itemName}
                        </span>
                      </div>
                      <span
                        className="material-symbols-outlined text-light-on-surface-variant text-title-md shrink-0"
                        aria-hidden="true"
                      >
                        {getItemIcon(itemName)}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          </section>

          {/* Section 2: Everyday Essentials */}
          <section className="w-full flex flex-col gap-gutter-md" aria-labelledby="essentials-heading">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 id="essentials-heading" className="font-title text-title-md text-light-on-surface">
                每日隨身必帶
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                離開家門時檢查
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {essentialItems.length === 0 ? (
                <div className="p-gutter-lg rounded-lg bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface-variant">
                  尚未設定每日必帶物品。
                </div>
              ) : (
                essentialItems.map((itemName) => {
                  const isChecked = Boolean(essentialsCheckedMap[itemName]);
                  return (
                    <label
                      key={itemName}
                      className={`flex items-center justify-between gap-gutter-md p-gutter-lg rounded-lg border border-light-outline-variant cursor-pointer transition-colors duration-state-change ease-state-change ${
                        isChecked
                          ? 'bg-light-surface-container-low'
                          : 'bg-light-surface-container-lowest hover:bg-light-surface-container-low'
                      }`}
                    >
                      <div className="flex items-center gap-gutter-md min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleItem('essentials', itemName)}
                          className="carry-checkbox w-5 h-5 rounded-sm border-light-outline text-light-primary focus:ring-light-primary cursor-pointer"
                        />
                        <span
                          className={`font-body text-body-lg truncate ${
                            isChecked
                              ? 'text-light-on-surface-variant line-through'
                              : 'text-light-on-surface'
                          }`}
                        >
                          {itemName}
                        </span>
                      </div>
                      <span
                        className="material-symbols-outlined text-light-on-surface-variant text-title-md shrink-0"
                        aria-hidden="true"
                      >
                        {getItemIcon(itemName)}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
