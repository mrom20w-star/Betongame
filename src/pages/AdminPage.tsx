import {useCallback, useEffect, useState} from 'react';
import {Copy, KeyRound, LoaderCircle, RefreshCw, Shuffle, Sparkles, Trash2} from 'lucide-react';
import {AppHeader} from '../components/AppHeader';
import {useToast} from '../components/ToastProvider';
import {PLATFORM_NAME} from '../lib/platform';
import {formatRemaining, hasAdminAccess} from '../lib/session';
import {
  fetchAccessCodes,
  generateActivationCode,
  generateM11Predictions,
  persistAccessCode,
  publishM11Predictions,
  removeAccessCode,
  type AccessCodeRecord,
} from '../lib/storage';

interface AdminPageProps {
  onNavigate: (to: string) => void;
}

const DURATION_OPTIONS = [
  {label: '30 دقيقة', ms: 1_800_000},
  {label: 'ساعة واحدة', ms: 3_600_000},
  {label: '12 ساعة', ms: 43_200_000},
  {label: '24 ساعة', ms: 86_400_000},
  {label: '7 أيام', ms: 604_800_000},
  {label: 'مدى الحياة', ms: null},
] as const;

export function AdminPage({onNavigate}: AdminPageProps) {
  const toast = useToast();
  const [authorized, setAuthorized] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [durationIdx, setDurationIdx] = useState(0);
  const [codes, setCodes] = useState<AccessCodeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingM11, setUpdatingM11] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!hasAdminAccess()) {
      onNavigate('/');
      return;
    }
    setAuthorized(true);
  }, [onNavigate]);

  const refreshCodes = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAccessCodes();
      setCodes(list);
    } catch {
      toast.error('تعذّر تحميل الأكواد');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (!authorized) return;
    void refreshCodes();
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [authorized, refreshCodes]);

  if (!authorized) return null;

  const handleSaveCode = async () => {
    const normalized = codeInput.trim().toUpperCase();
    if (!normalized) {
      toast.error('أدخل نص الكود أولاً');
      return;
    }
    const chosen = DURATION_OPTIONS[durationIdx];
    setSaving(true);
    try {
      const next = await persistAccessCode({
        code: normalized,
        createdAt: Date.now(),
        expiresAt: chosen.ms === null ? null : Date.now() + chosen.ms,
        durationLabel: chosen.label,
      });
      setCodes(next);
      setCodeInput('');
      toast.success('تم حفظ وتفعيل الكود في الفايربيز');
    } catch {
      toast.error('تعذّر حفظ الكود');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (code: string) => {
    const next = await removeAccessCode(code);
    setCodes(next);
    toast.success('تم حذف الكود');
  };

  const handleGenerateM11 = async () => {
    setUpdatingM11(true);
    try {
      await publishM11Predictions(generateM11Predictions());
      toast.success('تم توليد وحفظ توقعات m11 في الفايربيز');
    } catch {
      toast.error('تعذّر حفظ توقعات m11 في الفايربيز');
    } finally {
      setUpdatingM11(false);
    }
  };

  return (
    <div className="min-h-screen">
      <AppHeader backTo="/" usersOnline={2481} onNavigate={onNavigate} />

      <main className="mx-auto w-full max-w-xl px-5 pb-16 pt-6">
        <header className="text-center">
          <p className="font-display text-[10px] tracking-[0.45em] text-primary">
            {PLATFORM_NAME} PANEL
          </p>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-foreground">
            لوحة تحكم الأكواد
          </h1>
        </header>

        <section className="surface-card animate-rise mt-6 rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-extrabold text-foreground">
              إنشاء مفتاح مرور جديد
            </h2>
            <span className="rounded-full border border-primary/50 bg-primary/15 px-2.5 py-0.5 font-display text-[10px] font-bold tracking-[0.18em] text-primary">
              GENERATOR
            </span>
          </div>

          <p className="mt-4 text-xs text-muted-foreground" dir="rtl">
            أدخل نص كود المرور
          </p>

          <div className="mt-2 grid grid-cols-[1fr_auto] gap-3">
            <div className="flex items-center gap-3 rounded-[15px] border border-input bg-secondary/40 px-4 focus-within:border-primary">
              <KeyRound className="size-4 shrink-0 text-primary" />
              <input
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="مثال : BG-7738-VIP"
                className="h-12 w-full bg-transparent font-display text-sm tracking-[0.1em] outline-none placeholder:text-muted-foreground"
              />
            </div>

            <button
              type="button"
              onClick={() => setCodeInput(generateActivationCode('BG'))}
              className="flex h-12 cursor-pointer items-center gap-2 rounded-[15px] border border-primary/40 bg-primary/10 px-4 font-display text-xs font-bold text-primary transition-colors hover:bg-primary/20"
            >
              <Shuffle className="size-4" />
              <span>توليد</span>
            </button>
          </div>

          <p className="mt-4 text-xs text-muted-foreground" dir="rtl">
            اختر مدة صلاحية الكود
          </p>

          <div className="mt-2 grid grid-cols-3 gap-2">
            {DURATION_OPTIONS.map((opt, idx) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setDurationIdx(idx)}
                className={`h-11 cursor-pointer rounded-[15px] border text-xs font-semibold transition-colors ${
                  idx === durationIdx
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'border-border bg-secondary/30 text-muted-foreground hover:border-primary/40'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void handleSaveCode()}
            disabled={saving}
            className="mt-5 flex h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-[15px] bg-foreground font-display text-sm font-extrabold text-background transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            {saving ? <LoaderCircle className="size-4 animate-spin" /> : null}
            <span>حفظ وتفعيل الكود بالسيرفر</span>
          </button>
        </section>

        <section className="surface-card animate-rise mt-5 rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-extrabold text-foreground">
              توقعات التفاحة (m11)
            </h2>
            <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-primary">
              RTDB /m11
            </span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground" dir="rtl">
            توليد مصفوفة جديدة من m1 إلى m50 ورفعها مباشرة إلى Firebase Realtime Database.
          </p>
          <button
            type="button"
            onClick={() => void handleGenerateM11()}
            disabled={updatingM11}
            className="bg-gold mt-4 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[15px] font-display text-sm font-extrabold text-primary-foreground transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            {updatingM11 ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}
            <span>توليد وحفظ توقعات m11 بالفايربيز</span>
          </button>
        </section>

        <section className="surface-card animate-rise mt-5 rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-extrabold text-foreground">
              الأكواد الفعالة
            </h2>
            <button
              type="button"
              onClick={() => void refreshCodes()}
              aria-label="تحديث"
              className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-border text-primary transition-colors hover:bg-secondary"
            >
              <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <ul className="mt-4 space-y-3">
            {codes.length === 0 && !loading ? (
              <li className="text-center text-xs text-muted-foreground">لا توجد أكواد بعد</li>
            ) : null}

            {codes.map((item) => {
              const expired = item.expiresAt !== null && item.expiresAt <= now;
              return (
                <li
                  key={item.code}
                  className={`flex items-center justify-between gap-3 rounded-[15px] border px-3 py-3 ${
                    expired
                      ? 'border-destructive/40 bg-destructive/5'
                      : 'border-primary/30 bg-primary/5'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-extrabold tracking-[0.1em] text-foreground">
                      {item.code}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      {item.durationLabel} ·{' '}
                      <span className={expired ? 'text-destructive' : 'text-primary'}>
                        {expired
                          ? 'منتهي'
                          : item.expiresAt === null
                            ? 'نشط'
                            : formatRemaining(item.expiresAt - now)}
                      </span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard.writeText(item.code);
                        toast.success('تم نسخ الكود');
                      }}
                      aria-label="نسخ"
                      className="flex size-9 cursor-pointer items-center justify-center rounded-[12px] border border-border text-foreground transition-colors hover:border-primary/50"
                    >
                      <Copy className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(item.code)}
                      aria-label="حذف"
                      className="flex size-9 cursor-pointer items-center justify-center rounded-[12px] border border-destructive/50 text-destructive transition-colors hover:bg-destructive/10"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}
