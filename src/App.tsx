import { useCallback, useEffect, useState } from 'react';
import { DesktopSideRail, MobileBottomNav } from './components/BottomNav';
import { CalendarView } from './components/CalendarView';
import { DepartureAlert } from './components/DepartureAlert';
import { HomeChecklist } from './components/HomeChecklist';
import { PlaceEditor } from './components/PlaceEditor';
import { PlaceSettings } from './components/PlaceSettings';
import { SplashScreen } from './components/SplashScreen';
import {
  DEFAULT_CHECKED_STATE,
  loadPersistedState,
  savePersistedState,
} from './data/defaults';
import {
  AppView,
  CheckedStateMap,
  DateFilter,
  PersistedCarryCheckState,
  PlaceRule,
} from './types/carrycheck';

export default function App() {
  const [persisted, setPersisted] = useState<PersistedCarryCheckState>(() =>
    loadPersistedState()
  );
  const [view, setView] = useState<AppView>('splash');
  const [editingPlaceId, setEditingPlaceId] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<DateFilter | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    savePersistedState(persisted);
  }, [persisted]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const handleSplashComplete = useCallback(() => {
    setView('home');
  }, []);

  const handleSelectHomePlace = useCallback((placeId: string) => {
    setPersisted((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      activeHomePlaceId: placeId,
    }));
  }, []);

  const handleToggleChecklistItem = useCallback((contextKey: string, itemName: string) => {
    setPersisted((prev) => {
      const currentContext =
        prev.checkedState[contextKey] || DEFAULT_CHECKED_STATE[contextKey] || {};
      const nextValue = !currentContext[itemName];
      return {
        ...prev,
        updatedAt: Date.now(),
        checkedState: {
          ...prev.checkedState,
          [contextKey]: {
            ...currentContext,
            [itemName]: nextValue,
          },
        },
      };
    });
  }, []);

  const handleToggleAlertDestItem = useCallback(
    (contextKey: string, itemName: string) => {
      setPersisted((prev) => {
        const baseContext =
          prev.checkedState[contextKey] ?? prev.checkedState.alert_dest ?? {};
        const nextValue = !baseContext[itemName];
        return {
          ...prev,
          updatedAt: Date.now(),
          checkedState: {
            ...prev.checkedState,
            [contextKey]: {
              ...baseContext,
              [itemName]: nextValue,
            },
          },
        };
      });
    },
    []
  );

  const handleTogglePlaceEnabled = useCallback((placeId: string) => {
    setPersisted((prev) => {
      const target = prev.places[placeId];
      if (!target) return prev;
      return {
        ...prev,
        updatedAt: Date.now(),
        places: {
          ...prev.places,
          [placeId]: {
            ...target,
            enabled: target.enabled === false,
          },
        },
      };
    });
  }, []);

  const handleRemovePlaceItem = useCallback((placeId: string, itemIndex: number) => {
    setPersisted((prev) => {
      const target = prev.places[placeId];
      if (!target) return prev;
      const nextItems = target.items.filter((_, idx) => idx !== itemIndex);
      return {
        ...prev,
        updatedAt: Date.now(),
        places: {
          ...prev.places,
          [placeId]: {
            ...target,
            items: nextItems,
          },
        },
      };
    });
  }, []);

  const handleEditPlace = useCallback((placeId: string) => {
    setEditingPlaceId(placeId);
    setView('editor');
  }, []);

  const handleAddNewPlace = useCallback(() => {
    setEditingPlaceId(null);
    setView('editor');
  }, []);

  const handleSavePlace = useCallback(
    (savedPlace: PlaceRule) => {
      setPersisted((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        places: {
          ...prev.places,
          [savedPlace.id]: savedPlace,
        },
      }));
      setEditingPlaceId(null);
      setView('places');
      showToast(`已儲存「${savedPlace.name}」的物品清單`);
    },
    [showToast]
  );

  const handleCancelEdit = useCallback(() => {
    setEditingPlaceId(null);
    setView('places');
  }, []);

  const handleOpenDateSettings = useCallback((filter: DateFilter) => {
    setDateFilter(filter);
    setView('places');
  }, []);

  const handleConfirmDeparture = useCallback(
    (destName: string) => {
      showToast(`已確認帶齊前往「${destName}」的物品，祝您出門順利`);
      setView('home');
    },
    [showToast]
  );

  const handleSnoozeDeparture = useCallback(() => {
    showToast('已設定 10 分鐘後再次提醒您確認物品');
    setView('home');
  }, [showToast]);

  const handleNavigate = useCallback((nextView: AppView) => {
    if (nextView !== 'editor') {
      setEditingPlaceId(null);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (view === 'splash') {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  const showMobileBottomNav = view === 'home' || view === 'places' || view === 'calendar';

  const editorInitialPlace: PlaceRule | null =
    editingPlaceId && persisted.places[editingPlaceId]
      ? persisted.places[editingPlaceId]
      : null;

  const combinedCheckedState: CheckedStateMap = {
    ...DEFAULT_CHECKED_STATE,
    ...persisted.checkedState,
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface font-body">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-sm w-[calc(100%-32px)] px-gutter-lg py-gutter-md rounded-md bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-sm flex items-center justify-between gap-gutter-sm shadow-sm"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="關閉提示"
            className="text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      )}

      {/* Responsive Container: Mobile matches Stitch max-w-md; Desktop expands to side-rail + spacious content */}
      <div className="min-h-screen max-w-md lg:max-w-6xl mx-auto bg-light-surface lg:px-8 lg:py-8 lg:flex lg:gap-gutter-xl">
        <DesktopSideRail activeView={view} onNavigate={handleNavigate} />

        <div className="flex-1 min-w-0 flex flex-col">
          {view === 'home' && (
            <HomeChecklist
              places={persisted.places}
              activePlaceId={persisted.activeHomePlaceId}
              onSelectPlace={handleSelectHomePlace}
              checkedState={combinedCheckedState}
              onToggleItem={handleToggleChecklistItem}
              onNotify={showToast}
            />
          )}

          {view === 'places' && (
            <PlaceSettings
              places={persisted.places}
              dateFilter={dateFilter}
              onClearDateFilter={() => setDateFilter(null)}
              onTogglePlaceEnabled={handleTogglePlaceEnabled}
              onRemovePlaceItem={handleRemovePlaceItem}
              onEditPlace={handleEditPlace}
              onAddNewPlace={handleAddNewPlace}
            />
          )}

          {view === 'editor' && (
            <PlaceEditor
              key={editingPlaceId || '__NEW__'}
              initialPlace={editorInitialPlace}
              onSave={handleSavePlace}
              onCancel={handleCancelEdit}
            />
          )}

          {view === 'calendar' && (
            <CalendarView
              places={persisted.places}
              onOpenDateSettings={handleOpenDateSettings}
            />
          )}

          {view === 'alert' && (
            <DepartureAlert
              places={persisted.places}
              activePlaceId={persisted.activeHomePlaceId}
              checkedState={combinedCheckedState}
              onToggleItem={handleToggleAlertDestItem}
              onBack={() => handleNavigate('home')}
              onConfirmDeparture={handleConfirmDeparture}
              onSnooze={handleSnoozeDeparture}
            />
          )}
        </div>

        {showMobileBottomNav && (
          <MobileBottomNav activeView={view} onNavigate={handleNavigate} />
        )}
      </div>
    </div>
  );
}
