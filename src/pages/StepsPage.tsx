import {useEffect, useState, type ChangeEvent} from 'react';
import {
  BadgeCheck,
  Check,
  ImagePlus,
  LoaderCircle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {AppHeader} from '../components/AppHeader';
import {BottomBar} from '../components/BottomBar';
import {BrandName} from '../components/BrandName';
import {useToast} from '../components/ToastProvider';
import {BRAND_LOGO_URL, PLATFORM_NAME, PROMO_CODE} from '../lib/platform';
import {saveSession} from '../lib/session';
import {generateActivationCode, persistAccessCode} from '../lib/storage';

interface StepsPageProps {
  onNavigate: (to: string) => void;
}

interface UploadedScreenshot {
  name: string;
  previewUrl: string;
}

export function StepsPage({onNavigate}: StepsPageProps) {
  const toast = useToast();
  const [depositShot, setDepositShot] = useState<UploadedScreenshot | null>(null);
  const [promoShot, setPromoShot] = useState<UploadedScreenshot | null>(null);
  const [accountId, setAccountId] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    return () => {
      if (depositShot?.previewUrl) URL.revokeObjectURL(depositShot.previewUrl);
      if (promoShot?.previewUrl) URL.revokeObjectURL(promoShot.previewUrl);
    };
  }, [depositShot, promoShot]);

  const handleFileChange = (
    e: ChangeEvent<HTMLInputElement>,
    setter: (val: UploadedScreenshot | null) => void,
    current: UploadedScreenshot | null,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('يرجى اختيار صورة صالحة');
      return;
    }
    if (current?.previewUrl) {
      URL.revokeObjectURL(current.previewUrl);
    }
    const previewUrl = URL.createObjectURL(file);
    setter({name: file.name, previewUrl});
  };

  const digitsOnly = accountId.replace(/\D/g, '');
  const isIdValid = digitsOnly.length >= 8 && digitsOnly.length <= 14;

  const handleSubmit = () => {
    if (!depositShot) {
      toast.error('يرجى رفع سكرين شوت الإيداع أولاً');
      return;
    }
    if (!promoShot) {
      toast.error('يرجى رفع سكرين شوت البروموكود أولاً');
      return;
    }
    if (!isIdValid) {
      toast.error('الـ ID يجب أن يكون من 8 إلى 14 رقم');
      return;
    }

    setVerifying(true);
    setProgress(0);

    const start = Date.now();
    const duration = 2000;
    const newCode = generateActivationCode('BG');
    const expiresAt = Date.now() + 86_400_000;

    const persistPromise = persistAccessCode({
      code: newCode,
      createdAt: Date.now(),
      expiresAt,
      durationLabel: '24 ساعة',
      accountId: digitsOnly,
    });

    const progressTimer = window.setInterval(() => {
      const elapsed = Date.now() - start;
      setProgress(Math.min(100, Math.round((elapsed / duration) * 100)));
    }, 30);

    window.setTimeout(() => {
      void persistPromise.finally(() => {
        window.clearInterval(progressTimer);
        setProgress(100);

        saveSession({
          code: newCode,
          expiresAt,
        });

        toast.success(`تم التفعيل! كودك هو: ${newCode}`);
        setVerifying(false);
        onNavigate('/apple');
      });
    }, duration);
  };

  return (
    <div className="min-h-screen">
      <AppHeader backTo="/terms" onNavigate={onNavigate} />

      <main className="mx-auto w-full max-w-xl px-5 pb-28">
        <section className="mt-7 flex flex-col items-center text-center">
          <img
            src={BRAND_LOGO_URL}
            alt={`شعار ${PLATFORM_NAME}`}
            width={96}
            height={96}
            referrerPolicy="no-referrer"
            className="size-16 rounded-2xl border border-primary/30 object-cover p-1"
          />
          <BrandName className="mt-3 text-xl" />
          <span className="mt-3 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 font-display text-[9px] font-bold tracking-[0.3em] text-primary">
            VERIFICATION STEPS
          </span>
          <h1
            dir="rtl"
            className="mt-3 font-display text-2xl font-extrabold leading-tight text-foreground"
          >
            خد الكود عن طريق الخطوات
          </h1>
          <p dir="rtl" className="mt-2 text-xs text-muted-foreground">
            ارفع إثبات الإيداع والبروموكود واكتب الـ ID لاستلام كود التفعيل فوراً
          </p>
        </section>

        <div className="mt-7 space-y-4">
          <section className="surface-card animate-rise rounded-3xl p-4" dir="rtl">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="font-display text-[9px] font-bold tracking-[0.25em] text-primary">
                  STEP 01 · DEPOSIT PROOF
                </span>
                <h2 className="mt-0.5 font-display text-[15px] font-extrabold text-foreground">
                  سكرين شوت الإيداع (300 جنيه أو 6 دولار)
                </h2>
              </div>
              {depositShot ? <Check className="size-5 shrink-0 text-primary" /> : null}
            </div>

            {depositShot ? (
              <div className="mt-3 overflow-hidden rounded-2xl border border-primary/40 bg-secondary/40">
                <img
                  src={depositShot.previewUrl}
                  alt="معاينة سكرين الإيداع"
                  className="h-40 w-full object-cover"
                />
                <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                  <span className="truncate text-xs text-foreground">{depositShot.name}</span>
                  <button
                    type="button"
                    onClick={() => setDepositShot(null)}
                    aria-label="حذف صورة الإيداع"
                    className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-destructive/40 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ) : (
              <label className="mt-3 flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary/40 bg-primary/5 px-4 text-center transition-colors hover:bg-primary/10">
                <ImagePlus className="size-6 text-primary" />
                <span className="font-display text-xs font-bold text-foreground">
                  اضغط لرفع سكرين شوت الإيداع
                </span>
                <span className="text-[11px] text-muted-foreground">PNG, JPG أو WEBP</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => handleFileChange(e, setDepositShot, depositShot)}
                />
              </label>
            )}
          </section>

          <section className="surface-card animate-rise rounded-3xl p-4" dir="rtl">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="font-display text-[9px] font-bold tracking-[0.25em] text-primary">
                  STEP 02 · PROMO PROOF
                </span>
                <h2 className="mt-0.5 font-display text-[15px] font-extrabold text-foreground">
                  سكرين شوت البروموكود ({PROMO_CODE})
                </h2>
              </div>
              {promoShot ? <Check className="size-5 shrink-0 text-primary" /> : null}
            </div>

            {promoShot ? (
              <div className="mt-3 overflow-hidden rounded-2xl border border-primary/40 bg-secondary/40">
                <img
                  src={promoShot.previewUrl}
                  alt="معاينة سكرين البروموكود"
                  className="h-40 w-full object-cover"
                />
                <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                  <span className="truncate text-xs text-foreground">{promoShot.name}</span>
                  <button
                    type="button"
                    onClick={() => setPromoShot(null)}
                    aria-label="حذف صورة البروموكود"
                    className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-destructive/40 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ) : (
              <label className="mt-3 flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary/40 bg-primary/5 px-4 text-center transition-colors hover:bg-primary/10">
                <ImagePlus className="size-6 text-primary" />
                <span className="font-display text-xs font-bold text-foreground">
                  اضغط لرفع سكرين شوت البروموكود
                </span>
                <span className="text-[11px] text-muted-foreground">PNG, JPG أو WEBP</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => handleFileChange(e, setPromoShot, promoShot)}
                />
              </label>
            )}
          </section>

          <section className="surface-card animate-rise rounded-3xl p-4" dir="rtl">
            <span className="font-display text-[9px] font-bold tracking-[0.25em] text-primary">
              STEP 03 · ACCOUNT ID
            </span>
            <h2 className="mt-0.5 font-display text-[15px] font-extrabold text-foreground">
              كتابة الـ ID الخاص بحسابك
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              أدخل رقم حسابك في {PLATFORM_NAME} (من 8 إلى 14 رقم).
            </p>

            <div className="mt-3 flex items-center gap-3 rounded-xl border border-input bg-secondary/40 px-4 focus-within:border-primary focus-within:ring-2 focus-within:ring-ring">
              <BadgeCheck className="size-4 shrink-0 text-primary" />
              <input
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                placeholder="اكتب ID الحساب"
                inputMode="numeric"
                className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              {isIdValid ? <Check className="size-4 shrink-0 text-primary" /> : null}
            </div>
          </section>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={verifying}
          className="bg-gold mt-6 flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-xl font-display text-base font-extrabold text-primary-foreground shadow-lg transition-transform active:scale-[0.98] disabled:opacity-60"
        >
          {verifying ? (
            <>
              <LoaderCircle className="size-5 animate-spin" />
              <span>جاري التحقق...</span>
            </>
          ) : (
            <>
              <Sparkles className="size-4" />
              <span>تم</span>
            </>
          )}
        </button>
      </main>

      {verifying ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="جاري استخراج كود التفعيل"
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 px-6 backdrop-blur-xl"
        >
          <div className="surface-card flex w-full max-w-sm flex-col items-center rounded-3xl p-7 text-center">
            <div className="relative flex size-20 items-center justify-center">
              <span className="absolute inset-0 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
              <img
                src={BRAND_LOGO_URL}
                alt={PLATFORM_NAME}
                className="size-12 rounded-full object-cover"
              />
            </div>

            <h2 dir="rtl" className="mt-5 font-display text-lg font-extrabold text-foreground">
              جاري استخراج كود التفعيل
            </h2>
            <p dir="rtl" className="mt-1.5 text-xs text-muted-foreground">
              يتم مراجعة السكرين شوت وربط الـ ID بحسابك...
            </p>

            <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="bg-gold shine h-full rounded-full transition-[width] duration-75 ease-linear"
                style={{width: `${progress}%`}}
              />
            </div>
            <p className="mt-2 font-display text-xs font-bold tabular-nums text-primary">
              {progress}%
            </p>
          </div>
        </div>
      ) : null}

      <BottomBar currentRoute="/steps" onNavigate={onNavigate} />
    </div>
  );
}
