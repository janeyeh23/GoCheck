import { useState } from 'react';
import { WEEK_LABELS, WEEK_NAMES } from '../data/defaults';
import { DateFilter, PlaceRule } from '../types/carrycheck';

interface CalendarViewProps {
  places: Record<string, PlaceRule>;
  onOpenDateSettings: (filter: DateFilter) => void;
}

function getPillStyle(placeId: string): string {
  if (placeId === 'school') {
    return 'bg-light-secondary-container text-light-on-secondary-container';
  }
  if (placeId === 'gym') {
    return 'bg-light-tertiary-container text-light-on-tertiary-container';
  }
  return 'bg-light-surface-container-high text-light-on-surface';
}

function normalizeDateStr(val?: string): string {
  if (!val) return '';
  const m = String(val).match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (!m) return '';
  const mm = m[2].length === 1 ? `0${m[2]}` : m[2];
  const dd = m[3].length === 1 ? `0${m[3]}` : m[3];
  return `${m[1]}-${mm}-${dd}`;
}

function toUtcDay(iso: string): number | null {
  if (!iso) return null;
  const p = iso.split('-');
  if (p.length !== 3) return null;
  return Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
}

export function CalendarView({ places, onOpenDateSettings }: CalendarViewProps) {
  // Default to 2026-12 matching Stitch design & current date (2026-12-10)
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // 0-indexed (11 = December)
  const [selectedIsoDate, setSelectedIsoDate] = useState<string | null>(null);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const startOffset = new Date(viewYear, viewMonth, 1).getDay();

  const todayIso = '2026-12-10';

  const getPlacesForDay = (dow: number, isoDate: string): PlaceRule[] => {
    const targetDay = toUtcDay(normalizeDateStr(isoDate));
    return Object.values(places).filter((p) => {
      if (!p || p.enabled === false) return false;
      const untilDay = toUtcDay(normalizeDateStr(p.repeatUntil));
      if (untilDay !== null && targetDay !== null && targetDay > untilDay) {
        return false;
      }
      const days = Array.isArray(p.repeatDays) ? p.repeatDays : [];
      return days.includes(dow);
    });
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedDayInfo = (() => {
    if (!selectedIsoDate) return null;
    const [yStr, mStr, dStr] = selectedIsoDate.split('-');
    const dt = new Date(Number(yStr), Number(mStr) - 1, Number(dStr));
    const dow = dt.getDay();
    const dateLabel = `${mStr}/${dStr}（${WEEK_LABELS[dow]}）`;
    const dayPlaces = getPlacesForDay(dow, selectedIsoDate);
    return {
      isoDate: selectedIsoDate,
      dow,
      dateLabel,
      dayPlaces,
    };
  })();

  return (
    <div className="flex flex-col">
      {/* Top App Header */}
      <header className="px-page-margin lg:px-0 pt-gutter-xl lg:pt-0 pb-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant lg:hidden">隨行備忘</span>
          <h1 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface text-balance">
            行事曆與每日物品表
          </h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin lg:px-0 pb-24 lg:pb-8 flex flex-col lg:grid lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Interactive Month Calendar */}
        <section
          className="w-full lg:col-span-7"
          aria-label={`${viewYear}年${viewMonth + 1}月行事曆`}
        >
          <article className="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-sm flex flex-col gap-gutter-sm">
            <header className="px-gutter-xs pt-gutter-xs flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-xs">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="上個月"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
                <h2 className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {viewYear} 年 {viewMonth + 1} 月
                </h2>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="下個月"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              </div>
              <span className="font-label text-label-sm text-light-secondary">
                點選日期查看當日物品
              </span>
            </header>

            {/* Weekday Headers */}
            <div className="grid grid-cols-7 text-center border-b border-light-outline-variant pb-gutter-xs">
              {WEEK_NAMES.map((label) => (
                <span
                  key={label}
                  className="font-label text-label-sm text-light-on-surface-variant py-gutter-xs"
                >
                  {label}
                </span>
              ))}
            </div>

            {/* Calendar Dates Grid */}
            <div className="grid grid-cols-7">
              {Array.from({ length: startOffset }).map((_, idx) => (
                <div
                  key={`empty-${idx}`}
                  className="min-h-[68px] border-b border-light-outline-variant/40"
                />
              ))}

              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const dow = (startOffset + day - 1) % 7;
                const mm = String(viewMonth + 1).padStart(2, '0');
                const dd = String(day).padStart(2, '0');
                const isoDate = `${viewYear}-${mm}-${dd}`;
                const dayPlaces = getPlacesForDay(dow, isoDate).filter((p) => p.id !== 'home');
                const isToday = isoDate === todayIso;
                const isSelected = isoDate === selectedIsoDate;

                return (
                  <button
                    key={isoDate}
                    type="button"
                    onClick={() => setSelectedIsoDate(isoDate)}
                    className={`min-h-[68px] px-0.5 py-1.5 flex flex-col items-center justify-start gap-1 border-b border-light-outline-variant/40 rounded-sm transition-colors duration-state-change ease-state-change cursor-pointer ${
                      isSelected
                        ? 'bg-light-surface-container-high ring-1 ring-light-primary'
                        : 'hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-mono-sm tabular-nums ${
                        isToday
                          ? 'bg-light-primary text-light-on-primary'
                          : dow === 0 || dow === 6
                          ? 'text-light-on-surface-variant'
                          : 'text-light-on-surface'
                      }`}
                    >
                      {day}
                    </span>

                    <div className="w-full flex flex-col items-center gap-0.5">
                      {dayPlaces.slice(0, 2).map((p) => (
                        <span
                          key={p.id}
                          className={`px-1 py-0.5 rounded-sm font-label text-[10px] leading-none max-w-full truncate ${getPillStyle(
                            p.id
                          )}`}
                        >
                          {p.name.replace('（每日必帶）', '')}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </article>
        </section>

        {/* Daily Packing Schedule Table (Shown after clicking a date; desktop shows helpful prompt before click) */}
        {selectedDayInfo ? (
          <section
            className="w-full lg:col-span-5 flex flex-col gap-gutter-md"
            aria-labelledby="weekly-table-heading"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col gap-0.5">
                <h2 id="weekly-table-heading" className="font-title text-title-md text-light-on-surface">
                  每日攜帶物品總表
                </h2>
                <span className="font-label text-label-sm text-light-secondary">
                  {selectedDayInfo.dateLabel} ・ 共 {selectedDayInfo.dayPlaces.length} 個地點
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenDateSettings({
                    dateLabel: selectedDayInfo.dateLabel,
                    dayOfWeek: selectedDayInfo.dow,
                    isoDate: selectedDayInfo.isoDate,
                  })
                }
                className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container transition-colors duration-state-change ease-state-change whitespace-nowrap cursor-pointer"
              >
                <span>編輯當日規則</span>
                <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>

            <div className="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <th
                      scope="col"
                      className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant"
                    >
                      地點
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant"
                    >
                      當日攜帶物品
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {selectedDayInfo.dayPlaces.length === 0 ? (
                    <tr>
                      <td
                        colSpan={2}
                        className="px-gutter-md py-gutter-lg text-center font-body text-body-md text-light-on-surface-variant"
                      >
                        當日尚無排程地點
                      </td>
                    </tr>
                  ) : (
                    selectedDayInfo.dayPlaces.map((p) => {
                      const cleanName = p.name.replace('（每日必帶）', '');
                      const itemsText =
                        p.items && p.items.length > 0 ? p.items.join('、') : '尚無物品';
                      return (
                        <tr key={p.id}>
                          <td className="px-gutter-md py-gutter-md align-top whitespace-nowrap">
                            <span className="font-label text-label-sm text-light-on-surface">
                              {cleanName}
                            </span>
                          </td>
                          <td className="px-gutter-md py-gutter-md align-top">
                            <span className="font-body text-body-md text-light-on-surface-variant">
                              {itemsText}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <aside className="hidden lg:flex lg:col-span-5 rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-xl flex-col items-center justify-center text-center gap-gutter-sm min-h-[240px]">
            <span className="material-symbols-outlined text-[32px] text-light-secondary" aria-hidden="true">
              calendar_today
            </span>
            <h2 className="font-title text-title-md text-light-on-surface">選擇日期查看物品表</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              點擊左側行事曆的任一日期，即可預覽該日需攜帶的所有地點物品總表。
            </p>
          </aside>
        )}
      </main>
    </div>
  );
}
