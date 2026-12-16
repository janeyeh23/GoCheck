import { getItemIcon } from '../data/defaults';
import { CheckedStateMap, PlaceRule } from '../types/carrycheck';

interface DepartureAlertProps {
  places: Record<string, PlaceRule>;
  activePlaceId: string;
  checkedState: CheckedStateMap;
  onToggleItem: (contextKey: string, itemName: string) => void;
  onBack: () => void;
  onConfirmDeparture: (destName: string) => void;
  onSnooze: () => void;
}

export function DepartureAlert({
  places,
  activePlaceId,
  checkedState,
  onToggleItem,
  onBack,
  onConfirmDeparture,
  onSnooze,
}: DepartureAlertProps) {
  const homePlace = places.home;
  const essentialItems = homePlace ? homePlace.items : ['手機', '錢包', '鑰匙'];

  // Determine destination place: if user created a custom place or selected one (non-home), prefer it; else school
  const extraKeys = Object.keys(places).filter((k) => k !== 'home' && k !== 'school' && k !== 'gym');
  let destPlace: PlaceRule = places.school || Object.values(places)[0];
  if (activePlaceId && activePlaceId !== 'home' && places[activePlaceId]) {
    destPlace = places[activePlaceId];
  } else if (extraKeys.length > 0) {
    destPlace = places[extraKeys[extraKeys.length - 1]];
  }

  const destItems = destPlace ? destPlace.items : [];
  const essentialsCheckedMap = checkedState.alert_essentials || {};
  const destContextKey = `alert_dest_${destPlace.id}`;
  const destCheckedMap = checkedState[destContextKey] ?? checkedState.alert_dest ?? {};

  const totalCount = essentialItems.length + destItems.length;
  const checkedCount =
    essentialItems.filter((name) => Boolean(essentialsCheckedMap[name])).length +
    destItems.filter((name) => Boolean(destCheckedMap[name])).length;
  const remainingCount = totalCount - checkedCount;

  return (
    <div className="flex flex-col min-h-screen lg:min-h-0">
      {/* Contextual Task Header */}
      <header className="px-page-margin lg:px-0 pt-gutter-xl lg:pt-0 pb-gutter-md flex items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回今日清單"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <span className="font-label text-label-lg text-light-on-surface">即時提醒確認</span>
        <span className="w-11" aria-hidden="true" />
      </header>

      {/* Main Focused Confirmation Flow */}
      <main className="flex-1 px-page-margin lg:px-0 pb-40 lg:pb-8 flex flex-col gap-gutter-xl">
        {/* GPS Trigger Banner */}
        <section aria-label="GPS 觸發通知">
          <div className="rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-lg flex items-start gap-gutter-md">
            <span
              className="material-symbols-outlined material-symbols-filled text-headline-md shrink-0"
              aria-hidden="true"
            >
              radar
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm">
                GPS 地理圍籬觸發・距離家門 {homePlace?.radius || '80'}m
              </span>
              <p className="font-body text-body-md">
                偵測到您正離開「家」，系統已自動整合今日必帶與目的地「{destPlace.name}」物品。
              </p>
            </div>
          </div>
        </section>

        {/* Hero Prompt */}
        <section className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-display-lg-mobile text-light-on-surface text-balance">
            出門前，再確認一次
          </h1>
          <p
            className={`font-body text-body-md ${
              remainingCount === 0 ? 'text-success font-medium' : 'text-light-on-surface-variant'
            }`}
          >
            {remainingCount === 0
              ? '物品已全數帶齊，安心出發吧！'
              : `還有 ${remainingCount} 項物品尚未確認，輕觸項目即可打勾。`}
          </p>
        </section>

        {/* Checklist Groups */}
        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-gutter-xl items-start">
          {/* Group 1: Essentials */}
          <fieldset className="w-full flex flex-col gap-gutter-sm">
            <legend className="font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
              隨身基礎必帶
            </legend>

            {essentialItems.map((name) => {
              const isChecked = Boolean(essentialsCheckedMap[name]);
              const displayLabel = name === '手機' ? '手機（已偵測在身邊）' : name;
              return (
                <label
                  key={name}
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
                      onChange={() => onToggleItem('alert_essentials', name)}
                      className="carry-checkbox w-5 h-5 rounded-sm border-light-outline text-light-primary focus:ring-light-primary cursor-pointer"
                    />
                    <span
                      className={`font-body text-body-lg truncate ${
                        isChecked
                          ? 'text-light-on-surface-variant line-through'
                          : 'text-light-on-surface'
                      }`}
                    >
                      {displayLabel}
                    </span>
                  </div>
                  <span
                    className="material-symbols-outlined text-light-on-surface-variant text-title-md shrink-0"
                    aria-hidden="true"
                  >
                    {getItemIcon(name)}
                  </span>
                </label>
              );
            })}
          </fieldset>

          {/* Group 2: Destination Specific */}
          <fieldset className="w-full flex flex-col gap-gutter-sm">
            <legend className="font-label text-label-sm text-light-secondary mb-gutter-xs">
              目的地「{destPlace.name}」加帶物品
            </legend>

            {destItems.length === 0 ? (
              <div className="p-gutter-lg rounded-lg bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface-variant">
                此目的地無額外物品。
              </div>
            ) : (
              destItems.map((name) => {
                const isChecked = Boolean(destCheckedMap[name]);
                return (
                  <label
                    key={name}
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
                        onChange={() => onToggleItem(destContextKey, name)}
                        className="carry-checkbox w-5 h-5 rounded-sm border-light-outline text-light-primary focus:ring-light-primary cursor-pointer"
                      />
                      <span
                        className={`font-body text-body-lg truncate ${
                          isChecked
                            ? 'text-light-on-surface-variant line-through'
                            : 'text-light-on-surface'
                        }`}
                      >
                        {name}
                      </span>
                    </div>
                    <span
                      className="material-symbols-outlined text-light-on-surface-variant text-title-md shrink-0"
                      aria-hidden="true"
                    >
                      {getItemIcon(name)}
                    </span>
                  </label>
                );
              })
            )}
          </fieldset>
        </div>
      </main>

      {/* Sticky Action Footer (Fixed on Mobile, Inline Card Footer on Desktop) */}
      <footer className="fixed lg:static bottom-0 left-0 right-0 max-w-md lg:max-w-none mx-auto bg-light-surface-container-lowest border-t lg:border lg:rounded-lg border-light-outline-variant px-page-margin py-gutter-lg z-20 flex flex-col sm:flex-row lg:flex-row gap-gutter-sm">
        <button
          id="confirm-depart-btn"
          type="button"
          onClick={() => onConfirmDeparture(destPlace.name)}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md min-h-[48px] rounded-md bg-light-primary text-light-on-primary font-label hover:bg-light-primary-container active:scale-[0.98] transition-all duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
        >
          <span className="text-label-lg whitespace-nowrap">確認已帶齊，安心出發</span>
        </button>

        <button
          type="button"
          onClick={onSnooze}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md min-h-[48px] rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label hover:bg-light-surface-container active:scale-[0.98] transition-all duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
        >
          <span className="text-label-lg whitespace-nowrap">10 分鐘後再提醒</span>
        </button>
      </footer>
    </div>
  );
}
