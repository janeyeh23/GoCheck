import { useState } from 'react';
import {
  PLACE_ICON_OPTIONS,
  QUICK_SUGGESTIONS,
  WEEK_NAMES,
} from '../data/defaults';
import { PlaceRule, TriggerMode } from '../types/carrycheck';

interface PlaceEditorProps {
  initialPlace: PlaceRule | null; // null when creating a brand new place
  onSave: (place: PlaceRule) => void;
  onCancel: () => void;
}

type RepeatPreset = 'daily' | 'weekdays' | 'weekends' | 'custom';

function detectRepeatPreset(days: number[]): RepeatPreset {
  const sorted = [...days].sort((a, b) => a - b).join(',');
  if (sorted === '0,1,2,3,4,5,6') return 'daily';
  if (sorted === '1,2,3,4,5') return 'weekdays';
  if (sorted === '0,6') return 'weekends';
  return 'custom';
}

export function PlaceEditor({ initialPlace, onSave, onCancel }: PlaceEditorProps) {
  const isNew = initialPlace === null;

  const [placeId] = useState<string>(() =>
    initialPlace ? initialPlace.id : `place_${Date.now()}`
  );
  const [name, setName] = useState<string>(() =>
    initialPlace ? initialPlace.name : ''
  );
  const [icon, setIcon] = useState<string>(() =>
    initialPlace ? initialPlace.icon || 'school' : 'school'
  );
  const [radius, setRadius] = useState<string>(() =>
    initialPlace ? initialPlace.radius || '150' : '150'
  );
  const [trigger, setTrigger] = useState<TriggerMode>(() =>
    initialPlace ? initialPlace.trigger || 'both' : 'both'
  );
  const [repeatDays, setRepeatDays] = useState<number[]>(() =>
    initialPlace && Array.isArray(initialPlace.repeatDays)
      ? initialPlace.repeatDays
      : [0, 1, 2, 3, 4, 5, 6]
  );
  const [repeatUntil, setRepeatUntil] = useState<string>(() =>
    initialPlace?.repeatUntil || ''
  );
  const [showEndDatePanel, setShowEndDatePanel] = useState<boolean>(() =>
    Boolean(initialPlace?.repeatUntil)
  );
  const [items, setItems] = useState<string[]>(() =>
    initialPlace && Array.isArray(initialPlace.items) ? [...initialPlace.items] : []
  );
  const [newItemText, setNewItemText] = useState('');

  const coords = initialPlace?.coords || '25.0173° N, 121.5397° E';
  const activePreset = detectRepeatPreset(repeatDays);

  const ringScale =
    radius === '80'
      ? 'scale-[0.8]'
      : radius === '300'
      ? 'scale-[1.2]'
      : radius === '120'
      ? 'scale-[0.92]'
      : 'scale-100';

  const handlePresetClick = (preset: RepeatPreset) => {
    if (preset === 'daily') setRepeatDays([0, 1, 2, 3, 4, 5, 6]);
    else if (preset === 'weekdays') setRepeatDays([1, 2, 3, 4, 5]);
    else if (preset === 'weekends') setRepeatDays([0, 6]);
  };

  const handleToggleDow = (dow: number) => {
    setRepeatDays((prev) =>
      prev.includes(dow) ? prev.filter((d) => d !== dow) : [...prev, dow].sort((a, b) => a - b)
    );
  };

  const handleAddItem = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (!items.includes(trimmed)) {
      setItems((prev) => [...prev, trimmed]);
    }
  };

  const handleRemoveItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleToggleEndDatePanel = () => {
    if (!showEndDatePanel) {
      setShowEndDatePanel(true);
      if (!repeatUntil) {
        setRepeatUntil('2026-12-18');
      }
    } else if (!repeatUntil) {
      setShowEndDatePanel(false);
    } else {
      setShowEndDatePanel(false);
    }
  };

  const handleSubmit = () => {
    const pending = newItemText.trim();
    const finalItems =
      pending && !items.includes(pending) ? [...items, pending] : items;

    onSave({
      id: placeId,
      name: name.trim() || '未命名地點',
      icon,
      radius,
      trigger,
      repeatDays: [...repeatDays].sort((a, b) => a - b),
      repeatUntil,
      enabled: initialPlace ? initialPlace.enabled !== false : true,
      items: finalItems,
      coords,
    });
  };

  const formattedEndDateShort = (() => {
    if (!repeatUntil) return '';
    const parts = repeatUntil.split('-');
    return parts.length === 3 ? `${parts[1]}/${parts[2]}` : repeatUntil;
  })();

  return (
    <div className="flex flex-col min-h-screen lg:min-h-0">
      {/* Contextual Task Header */}
      <header className="px-page-margin lg:px-0 pt-gutter-xl lg:pt-0 pb-gutter-md flex items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={onCancel}
          aria-label="返回地點規則管理"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <h1 className="font-title text-title-md lg:text-headline-md text-light-on-surface">
          {isNew ? '新增／編輯地點清單' : '新增／編輯地點清單'}
        </h1>
        <span className="w-11" aria-hidden="true" />
      </header>

      {/* Main Form Content */}
      <main className="flex-1 px-page-margin lg:px-0 pb-40 lg:pb-8 flex flex-col lg:grid lg:grid-cols-2 gap-gutter-xl items-start">
        {/* Left Column: Place Name, Icon, GPS Geofence */}
        <div className="w-full flex flex-col gap-gutter-xl">
          {/* Section 1: Place Name & Icon */}
          <section className="flex flex-col gap-gutter-md" aria-labelledby="place-name-heading">
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="place-name-input"
                id="place-name-heading"
                className="font-label text-label-lg text-light-on-surface"
              >
                地點名稱
              </label>
              <input
                id="place-name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：學校、健身房、公司"
                className="w-full px-gutter-lg py-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-lg focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-light-on-surface-variant">選擇地點圖示</span>
              <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="地點圖示選擇">
                {PLACE_ICON_OPTIONS.map((opt) => {
                  const active = icon === opt.icon;
                  return (
                    <button
                      key={opt.icon}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setIcon(opt.icon)}
                      className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full font-label transition-colors duration-state-change ease-state-change cursor-pointer ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                        {opt.icon}
                      </span>
                      <span className="text-label-sm whitespace-nowrap">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Section 2: GPS Location & Geofence Radius */}
          <section className="flex flex-col gap-gutter-md" aria-labelledby="gps-geofence-heading">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 id="gps-geofence-heading" className="font-label text-label-lg text-light-on-surface">
                GPS 地理圍籬範圍
              </h2>
              <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                半徑 {radius}m
              </span>
            </div>

            <article className="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              {/* Stylized Geofence Preview */}
              <div className="w-full h-36 rounded-md bg-light-surface-container-low border border-light-outline-variant relative flex items-center justify-center overflow-hidden">
                <div
                  className={`w-24 h-24 rounded-full bg-light-secondary-container border border-light-secondary flex items-center justify-center transition-transform duration-surface-enter ease-surface-enter ${ringScale}`}
                >
                  <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
                    <span className="material-symbols-outlined material-symbols-filled text-label-lg" aria-hidden="true">
                      {icon}
                    </span>
                  </div>
                </div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums absolute bottom-gutter-sm left-gutter-md">
                  {coords}
                </span>
              </div>

              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-md text-light-on-surface-variant">偵測半徑</span>
                <div className="flex items-center gap-gutter-xs" role="group" aria-label="設定偵測半徑">
                  {['80', '150', '300'].map((r) => {
                    const active = radius === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRadius(r)}
                        className={`px-gutter-sm py-gutter-xs rounded-sm font-mono text-mono-sm tabular-nums transition-colors cursor-pointer ${
                          active
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                        }`}
                      >
                        {r}m
                      </button>
                    );
                  })}
                </div>
              </div>
            </article>
          </section>
        </div>

        {/* Right Column: Trigger Timing, Repeat Schedule, Packing Items */}
        <div className="w-full flex flex-col gap-gutter-xl">
          {/* Section 3: Trigger Timing */}
          <section className="flex flex-col gap-gutter-sm" aria-labelledby="trigger-timing-heading">
            <h2 id="trigger-timing-heading" className="font-label text-label-lg text-light-on-surface">
              提醒觸發時機
            </h2>
            <div className="flex flex-col gap-gutter-sm">
              {(
                [
                  { value: 'both', label: '離開與抵達皆提醒', recommended: true },
                  { value: 'leave', label: '僅離開此地點時提醒', recommended: false },
                  { value: 'arrive', label: '僅抵達此地點時提醒', recommended: false },
                ] as const
              ).map((option) => (
                <label
                  key={option.value}
                  className="flex items-center justify-between gap-gutter-md p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant cursor-pointer hover:bg-light-surface-container-low transition-colors"
                >
                  <div className="flex items-center gap-gutter-md">
                    <input
                      type="radio"
                      name="trigger-mode"
                      value={option.value}
                      checked={trigger === option.value}
                      onChange={() => setTrigger(option.value)}
                      className="carry-radio w-4 h-4 text-light-primary border-light-outline focus:ring-light-primary cursor-pointer"
                    />
                    <span className="font-body text-body-md text-light-on-surface">{option.label}</span>
                  </div>
                  {option.recommended && (
                    <span className="font-label text-label-sm text-light-secondary">推薦</span>
                  )}
                </label>
              ))}
            </div>
          </section>

          {/* Section 3.5: Repeat Schedule */}
          <section className="flex flex-col gap-gutter-md" aria-labelledby="repeat-schedule-heading">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 id="repeat-schedule-heading" className="font-label text-label-lg text-light-on-surface">
                提醒重複頻率
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {repeatUntil ? `重複至 ${repeatUntil.replace(/-/g, '/')}` : '永久重複'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="重複週期預設">
              {(
                [
                  { id: 'daily', label: '每日' },
                  { id: 'weekdays', label: '平日' },
                  { id: 'weekends', label: '假日' },
                  { id: 'custom', label: '自訂每週' },
                ] as const
              ).map((preset) => {
                const active = activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset.id)}
                    className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}

              <button
                type="button"
                aria-expanded={showEndDatePanel}
                onClick={handleToggleEndDatePanel}
                className={`inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change ease-state-change cursor-pointer ${
                  repeatUntil
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                  event
                </span>
                <span>{repeatUntil ? `直到 ${formattedEndDateShort}` : '設定結束日期'}</span>
              </button>
            </div>

            <div className="grid grid-cols-7 gap-gutter-xs" role="group" aria-label="選擇每週重複星期">
              {WEEK_NAMES.map((dayLabel, dow) => {
                const active = repeatDays.includes(dow);
                return (
                  <button
                    key={dow}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleToggleDow(dow)}
                    className={`py-gutter-sm rounded-md font-label text-label-sm transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                    }`}
                  >
                    {dayLabel}
                  </button>
                );
              })}
            </div>

            {/* Repeat Until Date Picker Panel */}
            {showEndDatePanel && (
              <div className="flex items-center justify-between gap-gutter-sm p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
                <label
                  htmlFor="repeat-end-date"
                  className="font-label text-label-sm text-light-on-surface whitespace-nowrap"
                >
                  重複直到
                </label>
                <input
                  id="repeat-end-date"
                  type="date"
                  min="2026-12-01"
                  value={repeatUntil}
                  onChange={(e) => setRepeatUntil(e.target.value)}
                  className="flex-1 px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-mono text-mono-sm focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
                <button
                  type="button"
                  onClick={() => {
                    setRepeatUntil('');
                    setShowEndDatePanel(false);
                  }}
                  className="px-gutter-sm py-gutter-xs rounded-sm text-light-secondary font-label text-label-sm hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
                >
                  清除
                </button>
              </div>
            )}
          </section>

          {/* Section 4: Packing Items for This Place */}
          <section className="flex flex-col gap-gutter-md" aria-labelledby="place-items-heading">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 id="place-items-heading" className="font-label text-label-lg text-light-on-surface">
                需攜帶物品清單
              </h2>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {items.length} 項
              </span>
            </div>

            {/* Add Item Input Row */}
            <div className="flex items-center gap-gutter-sm">
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddItem(newItemText);
                    setNewItemText('');
                  }
                }}
                placeholder="輸入物品名稱（如：計算機）"
                className="flex-1 px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              <button
                type="button"
                onClick={() => {
                  handleAddItem(newItemText);
                  setNewItemText('');
                }}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-secondary-container text-light-on-secondary-container font-label hover:opacity-90 transition-opacity duration-state-change ease-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  add
                </span>
                <span className="text-label-sm whitespace-nowrap">加入</span>
              </button>
            </div>

            {/* Active Item Chips */}
            <div className="flex flex-wrap items-center gap-gutter-sm">
              {items.map((itemName, idx) => (
                <span
                  key={`${itemName}-${idx}`}
                  className="inline-flex items-center gap-gutter-xs pl-gutter-md pr-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant"
                >
                  <span className="text-label-sm font-label">{itemName}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    aria-label={`移除${itemName}`}
                    className="inline-flex items-center justify-center w-5 h-5 rounded-full text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                      close
                    </span>
                  </button>
                </span>
              ))}
            </div>

            {/* Quick Suggestions */}
            <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                快速加入常用物品
              </span>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {QUICK_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => handleAddItem(suggestion)}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label hover:bg-light-surface-container-low transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                      add
                    </span>
                    <span className="text-label-sm whitespace-nowrap">{suggestion}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Sticky Form Footer */}
      <footer className="fixed lg:static bottom-0 left-0 right-0 max-w-md lg:max-w-none mx-auto bg-light-surface-container-lowest border-t lg:border lg:rounded-lg border-light-outline-variant px-page-margin py-gutter-lg z-20 flex flex-col sm:flex-row lg:flex-row gap-gutter-sm">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md min-h-[48px] rounded-md bg-light-primary text-light-on-primary font-label hover:bg-light-primary-container transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
        >
          <span className="text-label-lg whitespace-nowrap">儲存地點與物品清單</span>
        </button>

        <button
          type="button"
          onClick={onCancel}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md min-h-[48px] rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label hover:bg-light-surface-container transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
        >
          <span className="text-label-lg whitespace-nowrap">取消變更</span>
        </button>
      </footer>
    </div>
  );
}
