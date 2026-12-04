import {FileCheck2, ShieldCheck} from 'lucide-react';

interface BottomBarProps {
  currentRoute: '/terms' | '/steps';
  onNavigate: (to: string) => void;
}

export function BottomBar({currentRoute, onNavigate}: BottomBarProps) {
  return (
    <nav
      aria-label="التنقل السفلي"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/90 backdrop-blur-xl"
    >
      <div className="mx-auto grid h-16 w-full max-w-xl grid-cols-2 gap-2 px-3 py-2">
        <button
          type="button"
          onClick={() => onNavigate('/terms')}
          className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl px-3 font-display text-xs font-bold transition-colors whitespace-nowrap ${
            currentRoute === '/terms'
              ? 'bg-primary/15 text-primary border border-primary/40'
              : 'text-muted-foreground hover:text-foreground border border-transparent'
          }`}
        >
          <ShieldCheck className="size-4 shrink-0" />
          <span className="truncate">شروط التفعيل</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/steps')}
          className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl px-3 font-display text-xs font-bold transition-colors whitespace-nowrap ${
            currentRoute === '/steps'
              ? 'bg-gold text-primary-foreground shadow-md'
              : 'border border-primary/35 bg-primary/10 text-primary hover:bg-primary/20'
          }`}
        >
          <FileCheck2 className="size-4 shrink-0" />
          <span className="truncate">خد الكود عن طريق الخطوات</span>
        </button>
      </div>
    </nav>
  );
}
