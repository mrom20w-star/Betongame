import {useEffect, useState} from 'react';
import {Check, Copy, LoaderCircle, Play, RotateCcw} from 'lucide-react';
import {AppHeader} from '../components/AppHeader';
import {AppleTileGraphic} from '../components/AppleTileGraphic';
import {BrandName} from '../components/BrandName';
import {LatestWins} from '../components/LatestWins';
import {useToast} from '../components/ToastProvider';
import {APPLE_ICON_URL} from '../lib/platform';
import {getSession} from '../lib/session';
import {
  fetchM11Predictions,
  generateM11Predictions,
  isSafeAppleCell,
  publishM11Predictions,
  type M11Predictions,
} from '../lib/storage';

interface ApplePageProps {
  onNavigate: (to: string) => void;
}

const TARGET_ROWS = [
  {mult: 'x349.68', row: 9},
  {mult: 'x69.93', row: 8},
  {mult: 'x27.92', row: 7},
  {mult: 'x11.18', row: 6},
  {mult: 'x6.71', row: 5},
  {mult: 'x4.02', row: 4},
  {mult: 'x2.41', row: 3},
  {mult: 'x1.93', row: 2},
  {mult: 'x1.54', row: 1},
  {mult: 'x1.23', row: 0},
] as const;

export function ApplePage({onNavigate}: ApplePageProps) {
  const toast = useToast();
  const [ready, setReady] = useState(false);
  const [activeCode, setActiveCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [predictions, setPredictions] = useState<M11Predictions | null>(null);
  const [hasRevealed, setHasRevealed] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const session = getSession();
    if (!session) {
      onNavigate('/');
      return;
    }
    setActiveCode(session.code);
    setReady(true);
  }, [onNavigate]);

  const handleCopyCode = async () => {
    if (!activeCode) return;
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopiedCode(true);
      toast.success('تم نسخ كود التفعيل');
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      toast.error('تعذّر نسخ الكود');
    }
  };

  const handleStart = async () => {
    setLoading(true);
    try {
      const data = await fetchM11Predictions();
      setPredictions(data);
      setHasRevealed(true);
    } catch {
      toast.error('تعذّر تحميل التوقعات');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setHasRevealed(false);
    setPredictions(null);
    setLoading(true);
    try {
      const nextBoard = generateM11Predictions();
      await publishM11Predictions(nextBoard);
      toast.success('تم تحديث التوقعات في السيرفر');
    } catch {
      toast.error('تعذّر تحديث التوقعات');
    } finally {
      setLoading(false);
    }
  };

  if (!ready) return null;

  return (
    <div className="min-h-screen">
      <AppHeader backTo="/terms" usersOnline={5127} onNavigate={onNavigate} />

      <main className="mx-auto w-full max-w-xl px-5 pb-16">
        <section className="mt-6 flex flex-col items-center">
          <img
            src={APPLE_ICON_URL}
            alt="شعار لعبة التفاحة"
            width={768}
            height={768}
            referrerPolicy="no-referrer"
            className="size-28 rounded-3xl object-cover drop-shadow-[0_0_25px_rgba(229,57,53,0.45)]"
          />
          <BrandName className="mt-3 text-lg" />
          <p className="mt-1 font-display text-[10px] tracking-[0.4em] text-primary">
            APPLE OF FORTUNE
          </p>

          {activeCode ? (
            <button
              type="button"
              onClick={() => void handleCopyCode()}
              className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3 py-1.5 font-display text-xs font-bold text-foreground transition-colors hover:bg-primary/15"
            >
              <span className="text-[10px] text-muted-foreground">كود التفعيل:</span>
              <span className="tracking-wider text-primary">{activeCode}</span>
              {copiedCode ? (
                <Check className="size-3.5 text-primary" />
              ) : (
                <Copy className="size-3.5 text-muted-foreground" />
              )}
            </button>
          ) : null}
        </section>

        <section className="surface-card relative mt-5 overflow-hidden rounded-3xl p-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-12 top-1/3 size-44 rounded-full bg-primary/10 blur-3xl"
          />

          <div dir="ltr" className="relative flex flex-col gap-2">
            {TARGET_ROWS.map((rowInfo) => (
              <div
                key={`${rowInfo.mult}-${hasRevealed ? 's' : 'e'}`}
                className={`flex items-center gap-3 rounded-2xl px-1.5 py-1 ${
                  hasRevealed ? 'cell-pop' : ''
                }`}
                style={hasRevealed ? {animationDelay: `${rowInfo.row * 90}ms`} : undefined}
              >
                <span className="w-16 shrink-0 rounded-lg border border-primary/25 bg-primary/10 py-1 text-center font-mono text-xs font-bold tabular-nums text-primary">
                  {rowInfo.mult}
                </span>

                <div className="grid flex-1 grid-cols-5 gap-2">
                  {Array.from({length: 5}).map((_, cIdx) => {
                    const isSafe = isSafeAppleCell(predictions, rowInfo.row, cIdx);
                    return (
                      <div
                        key={cIdx}
                        className={`flex aspect-square items-center justify-center rounded-lg border transition-all ${
                          hasRevealed && isSafe
                            ? 'border-green-500/40 bg-green-500/10 shadow-[0_0_12px_rgba(57,255,20,0.3)]'
                            : 'border-white/5 bg-white/[0.02]'
                        }`}
                      >
                        {hasRevealed ? (
                          <AppleTileGraphic state={isSafe ? 'good' : 'bad'} />
                        ) : (
                          <AppleTileGraphic state="closed" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => void handleStart()}
            disabled={loading}
            className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[15px] bg-foreground font-display text-sm font-extrabold text-background shadow-lg transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Play className="size-4" />
            )}
            <span>بدأ</span>
          </button>

          <button
            type="button"
            onClick={() => void handleReset()}
            disabled={loading}
            className="bg-gold flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[15px] font-display text-sm font-extrabold text-primary-foreground transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            <RotateCcw className="size-4" />
            <span>اعاده بدأ</span>
          </button>
        </div>

        <LatestWins />
      </main>
    </div>
  );
}
