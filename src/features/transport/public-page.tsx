import { useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import {
  ArrowLeft,
  Armchair,
  BarChart3,
  Building2,
  Bus,
  Check,
  CheckCircle2,
  FileSpreadsheet,
  LogIn,
  Mail,
  MapPinned,
  Phone,
  ShieldCheck,
  Sparkles,
  UsersRound,
  WalletCards,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import busAsset from '@/assets/tourism-coach.asset.json';
import { APP_NAME } from './identity';
import { demoRequestSchema } from './demo-request';
import { submitDemoRequest } from './demo-request.functions';

const features = [
  { icon: Building2, title: 'حساب مستقل لكل شركة', text: 'امنح كل شركة سياحة مساحة عمل خاصة، مع فصل بياناتها وحجوزاتها وحساباتها عن باقي الشركات.' },
  { icon: Armchair, title: 'حجوزات ومقاعد أوضح', text: 'تابع حالة كل حجز ومقاعده وقيمته، وراجع طلبات الدفع المؤجل قبل اعتمادها.' },
  { icon: WalletCards, title: 'الحجز والدفع منفصلان', text: 'اعرف حالة الحجز وحالة السداد والمبلغ المتبقي بوضوح، دون خلط بين التأكيد والتحصيل.' },
  { icon: FileSpreadsheet, title: 'تقارير قابلة للتصدير', text: 'استخرج كشوف الحجوزات والمدفوعات والمديونيات لمشاركتها مع فريق الحسابات.' },
];

const steps = [
  { number: '01', title: 'جهّز حساب الشركة', text: 'بيانات الشركة والمسؤول وصلاحية التعامل الفوري أو الآجل في ملف واحد.' },
  { number: '02', title: 'نظّم العمل اليومي', text: 'اجمع الحجوزات وطلبات الموافقة وبيانات الرحلات في مساحة عمل عربية واضحة.' },
  { number: '03', title: 'راجع الأداء والحسابات', text: 'تابع المدفوع والمتبقي وحدود الائتمان، وصدّر الكشوف عند الحاجة.' },
];

export function PublicPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const sendRequest = useServerFn(submitDemoRequest);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const parsed = demoRequestSchema.safeParse({
      companyName: String(values.get('companyName') ?? ''),
      contactName: String(values.get('contactName') ?? ''),
      email: String(values.get('email') ?? ''),
      phone: String(values.get('phone') ?? ''),
      fleetSize: String(values.get('fleetSize') ?? ''),
      message: String(values.get('message') ?? ''),
      website: String(values.get('website') ?? ''),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'راجع بيانات الطلب');
      return;
    }

    setBusy(true);
    setError('');
    try {
      await sendRequest({ data: parsed.data });
      form.reset();
      setSubmitted(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذر إرسال الطلب الآن. حاول مرة أخرى.');
    } finally {
      setBusy(false);
    }
  };

  return <main className="marketing-page">
    <div className="marketing-top">
      <header className="marketing-header marketing-container">
        <Link to="/about" className="marketing-brand" aria-label={`${APP_NAME} — الصفحة التعريفية`}>
          <span className="marketing-brand-mark"><Bus aria-hidden="true" /></span>
          <span><strong dir="ltr">{APP_NAME}</strong><small>إدارة النقل والسياحة</small></span>
        </Link>
        <div className="marketing-header-actions">
          <Link to="/auth" className="marketing-login"><LogIn aria-hidden="true" />دخول الشركات</Link>
          <a href="#demo-request" className="marketing-button marketing-button-accent">اطلب عرضًا تجريبيًا<ArrowLeft aria-hidden="true" /></a>
        </div>
      </header>

      <section className="marketing-hero marketing-container">
        <div className="marketing-hero-copy">
          <span className="marketing-kicker"><Sparkles aria-hidden="true" />منظومة عربية لإدارة أعمال النقل السياحي</span>
          <h1>كل رحلة أوضح.<br />وكل حساب تحت السيطرة.</h1>
          <p>صُممت {APP_NAME} لشركات السياحة والنقل لتجمع الحجوزات وطلبات الموافقة والمدفوعات والتقارير في مساحة عمل واحدة، مع خصوصية كاملة لبيانات كل شركة.</p>
          <div className="marketing-hero-actions">
            <a href="#demo-request" className="marketing-button marketing-button-accent marketing-button-large">شاهد كيف تخدم شركتك<ArrowLeft aria-hidden="true" /></a>
            <Link to="/auth" className="marketing-text-link">لديك حساب بالفعل؟ سجّل الدخول</Link>
          </div>
          <ul className="marketing-assurances">
            <li><ShieldCheck aria-hidden="true" />عزل بيانات الشركات</li>
            <li><CheckCircle2 aria-hidden="true" />صلاحيات ومراجعة للطلبات</li>
            <li><BarChart3 aria-hidden="true" />كشوف حساب واضحة</li>
          </ul>
        </div>
        <div className="marketing-hero-visual">
          <img src={busAsset.url} alt="حافلة سياحية حديثة تمثل رحلات شركات النقل" />
          <div className="marketing-visual-card">
            <span className="marketing-visual-icon"><MapPinned aria-hidden="true" /></span>
            <div><strong>صورة واحدة لأعمالك</strong><span>الحجوزات • الشركات • الحسابات</span></div>
            <Check aria-hidden="true" />
          </div>
        </div>
      </section>
    </div>

    <section className="marketing-section marketing-container" aria-labelledby="capabilities-title">
      <div className="marketing-section-heading">
        <span className="marketing-section-label">مصممة حول عملك</span>
        <h2 id="capabilities-title">أقل وقت في المتابعة اليدوية.<br />وقت أكثر لخدمة عملائك.</h2>
        <p>بدلًا من تشتت المعلومات بين الجداول والرسائل، امنح فريقك مرجعًا مشتركًا للعمليات والحسابات.</p>
      </div>
      <div className="marketing-feature-grid">
        {features.map((feature) => <article className="marketing-feature" key={feature.title}>
          <span className="marketing-feature-icon"><feature.icon aria-hidden="true" /></span>
          <h3>{feature.title}</h3>
          <p>{feature.text}</p>
        </article>)}
      </div>
    </section>

    <section className="marketing-workflow">
      <div className="marketing-container marketing-workflow-layout">
        <div className="marketing-workflow-copy">
          <span className="marketing-section-label">بداية عملية</span>
          <h2>من إعداد الشركة إلى مراجعة الحساب</h2>
          <p>مسار واضح يساعد الإدارة وفريق الحجوزات والحسابات على قراءة المعلومات نفسها واتخاذ القرار بثقة.</p>
          <div className="marketing-audience"><UsersRound aria-hidden="true" /><span>لشركات السياحة ومشغلي الرحلات وفرق الحجوزات والحسابات.</span></div>
        </div>
        <ol className="marketing-steps">
          {steps.map((step) => <li key={step.number}>
            <span>{step.number}</span>
            <div><h3>{step.title}</h3><p>{step.text}</p></div>
          </li>)}
        </ol>
      </div>
    </section>

    <section id="demo-request" className="marketing-demo marketing-container" aria-labelledby="demo-title">
      <div className="marketing-demo-copy">
        <span className="marketing-section-label">جولة مخصصة لشركتك</span>
        <h2 id="demo-title">اكتشف كيف تتناسب المنصة مع طريقة عملك.</h2>
        <p>أرسل بياناتك ليراجع فريق الإدارة طلبك والتواصل معك بشأن العرض التجريبي. أخبرنا عن شركتك وما تريد متابعته أولًا.</p>
        <ul>
          <li><CheckCircle2 aria-hidden="true" />عرض موجّه لشركات السياحة والنقل</li>
          <li><CheckCircle2 aria-hidden="true" />مراجعة لمسار الحجوزات والحسابات</li>
          <li><CheckCircle2 aria-hidden="true" />لا يلزم إنشاء حساب لإرسال الطلب</li>
        </ul>
        <div className="marketing-privacy"><ShieldCheck aria-hidden="true" /><span>تُستخدم بياناتك للتواصل بشأن العرض التجريبي فقط، ولا تظهر لأي شركة أخرى.</span></div>
      </div>

      <div className="marketing-form-card">
        {submitted ? <div className="marketing-success" role="status">
          <span><CheckCircle2 aria-hidden="true" /></span>
          <h3>تم استلام طلبك</h3>
          <p>سُجّل طلب العرض التجريبي لدى الإدارة. شكرًا لاهتمامك بـ {APP_NAME}.</p>
          <Button type="button" variant="outline" onClick={() => setSubmitted(false)}>إرسال طلب لشركة أخرى</Button>
        </div> : <form onSubmit={submit} noValidate>
          <div className="marketing-form-heading"><div><h3>اطلب عرضًا تجريبيًا</h3><p>الحقول المعلّمة مطلوبة.</p></div><Mail aria-hidden="true" /></div>
          <div className="marketing-form-grid">
            <label className="marketing-field">اسم الشركة <span>*</span><input className="marketing-input" name="companyName" required minLength={2} maxLength={120} autoComplete="organization" placeholder="مثال: شركة الرحلات السياحية" /></label>
            <label className="marketing-field">اسم مسؤول التواصل <span>*</span><input className="marketing-input" name="contactName" required minLength={2} maxLength={100} autoComplete="name" placeholder="الاسم الكامل" /></label>
            <label className="marketing-field">البريد الإلكتروني <span>*</span><input className="marketing-input" name="email" type="email" required maxLength={255} autoComplete="email" dir="ltr" placeholder="name@company.com" /></label>
            <label className="marketing-field">رقم الهاتف<input className="marketing-input" name="phone" type="tel" maxLength={30} autoComplete="tel" dir="ltr" placeholder="+20 100 000 0000" /></label>
            <label className="marketing-field marketing-field-wide">حجم الأسطول<select className="marketing-input" name="fleetSize" defaultValue=""><option value="">اختر عدد المركبات (اختياري)</option><option value="1-5">1–5 مركبات</option><option value="6-20">6–20 مركبة</option><option value="21-50">21–50 مركبة</option><option value="51+">أكثر من 50 مركبة</option></select></label>
            <label className="marketing-field marketing-field-wide">ما الذي تريد تحسينه أولًا؟<textarea className="marketing-input marketing-textarea" name="message" maxLength={1000} rows={4} placeholder="مثال: متابعة حجوزات الشركات والمديونيات (اختياري)" /></label>
          </div>
          <div className="marketing-honeypot" aria-hidden="true"><label>الموقع الإلكتروني<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          {error && <div className="marketing-form-error" role="alert">{error}</div>}
          <Button className="marketing-submit" type="submit" disabled={busy}>{busy ? 'جارٍ إرسال الطلب...' : 'إرسال طلب العرض'}<ArrowLeft aria-hidden="true" /></Button>
          <p className="marketing-form-note">بإرسال الطلب، أنت توافق على استخدام هذه البيانات للتواصل بشأن العرض التجريبي.</p>
        </form>}
      </div>
    </section>

    <footer className="marketing-footer">
      <div className="marketing-container marketing-footer-inner">
        <div className="marketing-brand"><span className="marketing-brand-mark"><Bus aria-hidden="true" /></span><span><strong dir="ltr">{APP_NAME}</strong><small>إدارة النقل والسياحة</small></span></div>
        <p>© ٢٠٢٦ {APP_NAME}. منصة موجهة لشركات السياحة والنقل.</p>
        <Link to="/auth" className="marketing-text-link">تسجيل الدخول<LogIn aria-hidden="true" /></Link>
      </div>
    </footer>
  </main>;
}
