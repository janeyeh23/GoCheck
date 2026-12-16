import { AppView } from '../types/carrycheck';

interface NavItem {
  view: Exclude<AppView, 'splash' | 'editor'>;
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { view: 'home', label: '今日清單', icon: 'checklist' },
  { view: 'places', label: '地點規則', icon: 'add_location_alt' },
  { view: 'calendar', label: '行事曆', icon: 'calendar_month' },
  { view: 'alert', label: '出發確認', icon: 'notifications_active' },
];

interface AppNavigationProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  showMobileBar?: boolean;
}

export function DesktopSideRail({ activeView, onNavigate }: Omit<AppNavigationProps, 'showMobileBar'>) {
  const effectiveActive = activeView === 'editor' ? 'places' : activeView;

  return (
    <aside
      aria-label="桌面導覽列"
      className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-8 lg:self-start gap-gutter-xl"
    >
      {/* Brand Header */}
      <div className="flex items-center gap-gutter-md px-gutter-sm">
        <div className="w-11 h-11 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined material-symbols-filled text-[22px]" aria-hidden="true">
            backpack
          </span>
        </div>
        <div className="flex flex-col">
          <span className="font-headline text-headline-md text-light-on-surface leading-tight">隨行備忘</span>
          <span className="font-body text-label-sm text-light-on-surface-variant">出門不再忘東忘西</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav aria-label="主要導覽" className="flex flex-col gap-gutter-xs">
        {NAV_ITEMS.map((item) => {
          const isCurrent = effectiveActive === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onNavigate(item.view)}
              aria-current={isCurrent ? 'page' : undefined}
              className={`w-full flex items-center gap-gutter-md px-gutter-lg py-gutter-md rounded-md font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer ${
                isCurrent
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-headline-md ${
                  isCurrent ? 'material-symbols-filled' : ''
                }`}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export function MobileBottomNav({ activeView, onNavigate }: Omit<AppNavigationProps, 'showMobileBar'>) {
  const effectiveActive = activeView === 'editor' ? 'places' : activeView;

  return (
    <nav
      aria-label="主要導覽"
      className="lg:hidden fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-light-surface-container-lowest border-t border-light-outline-variant px-page-margin py-gutter-sm z-20"
    >
      <div className="grid grid-cols-4 gap-gutter-xs">
        {NAV_ITEMS.map((item) => {
          const isCurrent = effectiveActive === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onNavigate(item.view)}
              aria-current={isCurrent ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer ${
                isCurrent
                  ? 'text-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-headline-md ${
                  isCurrent ? 'material-symbols-filled' : ''
                }`}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span className="font-label text-label-sm whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
