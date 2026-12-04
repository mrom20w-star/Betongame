import {useState, type ReactNode} from 'react';
import {Check, Copy, FileCheck2, KeyRound, LoaderCircle, Ticket, UserRound} from 'lucide-react';
import {AppHeader} from '../components/AppHeader';
import {BottomBar} from '../components/BottomBar';
import {BrandName} from '../components/BrandName';
import {useToast} from '../components/ToastProvider';
import {
  BRAND_LOGO_URL,
  DEPOSIT_AMOUNTS,
  PLATFORM_NAME,
  PROMO_CODE,
  REGISTER_URL,
} from '../lib/platform';
import {ADMIN_PASSCODE, grantAdminAccess, saveSession} from '../lib/session';
import {findValidLocalAccessCode, verifyAccessCode} from '../lib/storage';

interface TermsPageProps {
  onNavigate: (to: string) => void;
}

interface StepCardProps {
  index: number;
  badge: string;
  title: string;
  description: string;
  children?: ReactNode;
}

function StepCard({index, badge, title, description, children}: StepCardProps) {
  return (
    <li className="animate-rise surface-card relative rounded-3xl p-4">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl border border-primary/40 bg-primary/10 font-display text-sm font-extrabold tabular-nums text-primary">
          {String(index).padStart(2, '0')}
        </span>
        <div className="min-w-0 flex-1" dir="rtl">
          <span className="font-display text-[9px] font-bold tracking-[0.3em] text-primary">
            {badge}
          </span>
          <h2 className="mt-0.5 font-display text-[15px] font-extrabold text-foreground">
            {title}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{description}</p>
        </div>
      </div>
      {children ? <div className="mt-4">{children}</div> : null}
    </li>
  );
}

export function TermsPage({onNavigate}: TermsPageProps) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const [activationCode, setActivationCode] = useState('');
  const [checking, setChecking] = useState(false);

  const isLocalValid = findValidLocalAccessCode(activationCode) !== null;

  const handleCopyPromo = async () => {
    try {
      await navigator.clipboard.writeText(PROMO_CODE);
      setCopied(true);
      toast.success('تم نسخ البروموكود');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('تعذّر نسخ الكود');
    }
  };

  const handleEnter = async () => {
    if (!activationCode.trim()) {
      toast.error('أدخل كود التفعيل أو احصل عليه من الخطوات بالأسفل');
      return;
    }

    setChecking(true);
    try {
      const verified = await verifyAccessCode(activationCode);
      if (!verified) {
        toast.error('كود التفعيل غير صالح أو منتهي الصلاحية');
        return;
      }
      saveSession({
        code: verified.code,
        expiresAt: verified.expiresAt,
      });
      onNavigate('/apple');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen">
      <AppHeader backTo="/" onNavigate={onNavigate} />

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
            ACCOUNT ACTIVATION
          </span>
          <h1
            dir="rtl"
            className="mt-3 font-display text-2xl font-extrabold leading-tight text-foreground"
          >
            أكمل الشروط لتفعيل عضويتك
          </h1>
          <p dir="rtl" className="mt-2 text-xs text-muted-foreground">
            أكمل الخطوات ثم احصل على كود التفعيل للدخول لاسكربت التفاحة
          </p>
        </section>

        <ol className="mt-8 space-y-4">
          <StepCard
            index={1}
            badge="REGISTER"
            title="التسجيل في المنصة"
            description={`أنشئ حسابك في ${PLATFORM_NAME} من الرابط الرسمي أولاً.`}
          >
            <a
              href={REGISTER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gold flex h-12 w-full items-center justify-center gap-2 rounded-xl font-display text-sm font-bold text-primary-foreground transition-transform active:scale-[0.98]"
            >
              <UserRound className="size-4" />
              <span>التسجيل في {PLATFORM_NAME}</span>
            </a>
          </StepCard>

          <StepCard
            index={2}
            badge="PROMO CODE"
            title="استخدام البروموكود"
            description="انسخ البروموكود واستخدمه أثناء إنشاء الحساب لربطه بالتطبيق."
          >
            <div className="flex h-14 w-full items-center gap-3 rounded-xl border border-dashed border-primary/40 bg-primary/5 px-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card">
                <Ticket className="size-4 text-primary" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[9px] font-bold tracking-[0.25em] text-muted-foreground">
                  PROMOCODE
                </p>
                <p className="font-cairo text-base font-extrabold tracking-[0.2em] text-foreground">
                  {PROMO_CODE}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyPromo()}
                aria-label="نسخ البرومو كود"
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 font-display text-[10px] font-bold tracking-[0.15em] text-muted-foreground transition-colors hover:text-primary"
              >
                <span>{copied ? 'COPIED' : 'COPY'}</span>
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              </button>
            </div>
          </StepCard>

          <StepCard
            index={3}
            badge="DEPOSIT"
            title="إيداع التفعيل"
            description="الحد الأدنى للإيداع لتنشيط المحفظة (الأموال تبقى في رصيدك)."
          >
            <div className="grid grid-cols-2 gap-3">
              {DEPOSIT_AMOUNTS.map((item) => (
                <div
                  key={item.unit}
                  className="rounded-xl border border-primary/25 bg-gradient-to-b from-primary/10 to-transparent p-3 text-center"
                >
                  <span className="mx-auto flex size-8 items-center justify-center rounded-full border border-primary/40 bg-primary/15 font-display text-xs font-extrabold text-primary">
                    {item.symbol}
                  </span>
                  <p className="mt-2 font-display text-2xl font-extrabold leading-none tabular-nums text-foreground">
                    {item.value}
                  </p>
                  <p className="mt-1.5 font-display text-[9px] font-bold tracking-[0.25em] text-primary/80">
                    {item.unit}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{item.note}</p>
                </div>
              ))}
            </div>
          </StepCard>

          <StepCard
            index={4}
            badge="ACCESS CODE"
            title="الدخول بكود التفعيل"
            description="أدخل كود التفعيل الخاص بك، أو اضغط على (خد الكود عن طريق الخطوات) لاستلام كودك فوراً."
          >
            <div className="flex items-center gap-3 rounded-xl border border-input bg-secondary/40 px-4 focus-within:border-primary focus-within:ring-2 focus-within:ring-ring">
              <KeyRound className="size-4 shrink-0 text-primary" />
              <input
                value={activationCode}
                onChange={(e) => {
                  const val = e.target.value;
                  setActivationCode(val.toUpperCase());
                  if (val.trim() === ADMIN_PASSCODE) {
                    grantAdminAccess();
                    toast.success('مرحبًا بك في لوحة التحكم');
                    onNavigate('/admin');
                  }
                }}
                placeholder="أدخل كود التفعيل (مثال: BG-XXXX-XXXX)"
                dir="rtl"
                className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              {isLocalValid ? <Check className="size-4 shrink-0 text-primary" /> : null}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/steps')}
              className="mt-3 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/10 font-display text-xs font-bold text-primary transition-colors hover:bg-primary/20"
            >
              <FileCheck2 className="size-4" />
              <span>خد الكود عن طريق الخطوات</span>
            </button>
          </StepCard>
        </ol>

        <button
          type="button"
          onClick={() => void handleEnter()}
          disabled={checking}
          className="bg-gold mt-8 flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-xl font-display text-base font-extrabold text-primary-foreground shadow-lg transition-transform active:scale-[0.98] disabled:opacity-60"
        >
          {checking ? <LoaderCircle className="size-5 animate-spin" /> : null}
          <span>الدخول لاسكربت التفاحة</span>
        </button>

        <p dir="rtl" className="mt-5 text-center text-[11px] leading-relaxed text-muted-foreground">
          يتم تفعيل العضوية بعد التحقق من إكمال جميع الشروط.
        </p>
      </main>

      <BottomBar currentRoute="/terms" onNavigate={onNavigate} />
    </div>
  );
}
