import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let exitTimer: number | undefined;
    const holdTimer = window.setTimeout(() => {
      setExiting(true);
      exitTimer = window.setTimeout(() => {
        onComplete();
      }, 400);
    }, 1800);

    return () => {
      window.clearTimeout(holdTimer);
      if (exitTimer) window.clearTimeout(exitTimer);
    };
  }, [onComplete]);

  const handleEnterNow = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => {
      onComplete();
    }, 260);
  };

  return (
    <main
      className={`min-h-screen w-full max-w-md lg:max-w-lg mx-auto bg-light-surface flex flex-col items-center justify-between px-page-margin py-gutter-xl relative overflow-hidden ${
        exiting ? 'splash-exit' : ''
      }`}
    >
      {/* Top Spacer */}
      <div className="h-10" aria-hidden="true" />

      {/* Center Brand Mark, Name & Subtitle */}
      <section className="flex flex-col items-center text-center gap-gutter-lg relative z-10" aria-label="應用程式啟動畫面">
        {/* Ambient Earth-Tone Halo */}
        <div className="splash-enter relative flex items-center justify-center">
          <div className="w-36 h-36 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 flex items-center justify-center">
            <div className="w-24 h-24 rounded-xl bg-light-primary text-light-on-primary flex items-center justify-center relative">
              <span className="material-symbols-outlined material-symbols-filled text-[44px]" aria-hidden="true">
                backpack
              </span>
              <span className="w-8 h-8 rounded-full bg-light-secondary-container text-light-on-secondary-container border-2 border-light-surface flex items-center justify-center absolute -bottom-1.5 -right-1.5">
                <span className="material-symbols-outlined material-symbols-filled text-title-md" aria-hidden="true">
                  location_on
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-gutter-xs">
          <h1 className="splash-enter font-headline text-headline-md text-light-on-surface tracking-wide">
            隨行備忘
          </h1>
          <p className="splash-subtitle-enter font-body text-body-lg text-light-on-surface-variant">
            出門不再忘東忘西
          </p>
        </div>
      </section>

      {/* Bottom Subtle Skip / Enter Action */}
      <footer className="splash-subtitle-enter flex flex-col items-center gap-gutter-sm pb-gutter-md relative z-10">
        <button
          type="button"
          onClick={handleEnterNow}
          className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs min-h-[44px] rounded-full text-light-on-surface-variant font-label text-label-sm hover:text-light-on-surface transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
        >
          <span>正在為您載入今日清單</span>
          <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </footer>
    </main>
  );
}
