import { Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Bus, ArrowLeft, ShieldCheck, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { login, claimOwner, inviteOwner } from './server.functions';
import { APP_NAME, OWNER_EMAIL } from './identity';

export function SignInPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [forgot, setForgot] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const navigate = useNavigate();
  const signIn = useServerFn(login);
  const claim = useServerFn(claimOwner);
  const invite = useServerFn(inviteOwner);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => setSignedIn(Boolean(data.user)));
  }, []);

  const openWorkspace = async () => {
    const { data, error: accountError } = await supabase.auth.getUser();
    if (accountError || !data.user) throw new Error('سجّل الدخول أولاً');
    if (data.user.email?.toLowerCase() === OWNER_EMAIL) await claim();
    await navigate({ to: '/dashboard' });
  };
  const run = async (action: () => Promise<void>) => {
    setBusy(true); setError(''); setNotice('');
    try { await action(); }
    catch (e) { setError(e instanceof Error ? e.message : 'تعذر تنفيذ العملية'); }
    finally { setBusy(false); }
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await run(async () => {
      if (forgot) {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(String(form.get('email')), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) throw resetError;
        setNotice('إذا كان البريد مسجلاً، ستصلك رسالة لاستعادة كلمة المرور.');
        return;
      }
      const result = await signIn({ data: { identifier: String(form.get('identifier')), password: String(form.get('password')) } });
      const { error: sessionError } = await supabase.auth.setSession(result);
      if (sessionError) throw sessionError;
      await openWorkspace();
    });
  };
  const social = (provider: 'google' | 'lovable') => run(async () => {
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (result.error) throw result.error;
    if ('redirected' in result && result.redirected) return;
    await openWorkspace();
  });

  return <main className="auth-container"><section className="auth-box">
    <Link to="/" className="brand"><span className="brand-symbol"><Bus size={25} /></span><div><h1 dir="ltr">{APP_NAME}</h1><p>إدارة النقل والسياحة</p></div></Link>
    <h2>{forgot ? 'استعادة كلمة المرور' : 'تسجيل الدخول'}</h2>
    <p>{forgot ? 'أدخل بريد الحساب المسجل.' : 'مرحباً بك في مساحة عملك.'}</p>
    {signedIn && !forgot && <Button className="w-full mb-5" disabled={busy} onClick={() => run(openWorkspace)}><LogIn />فتح مساحة العمل</Button>}
    <form onSubmit={submit}>
      {forgot ? <label className="form-field">البريد الإلكتروني<input className="filter-input" name="email" type="email" required maxLength={255} autoComplete="email" dir="ltr" /></label> : <>
        <label className="form-field">الموبايل أو البريد الإلكتروني أو اسم المستخدم<input className="filter-input" name="identifier" required maxLength={255} autoComplete="username" dir="ltr" /></label>
        <label className="form-field">كلمة المرور<input className="filter-input" name="password" type="password" required maxLength={128} autoComplete="current-password" dir="ltr" /></label>
      </>}
      {error && <div role="alert" className="auth-error">{error}</div>}
      {notice && <div role="status" className="text-xs text-success mb-4">{notice}</div>}
      <Button className="w-full" disabled={busy} type="submit">{busy ? 'جارٍ التنفيذ...' : forgot ? 'إرسال رابط الاستعادة' : 'تسجيل الدخول'}<ArrowLeft /></Button>
    </form>
    <Button className="w-full mt-3" variant="ghost" onClick={() => { setForgot(!forgot); setError(''); setNotice(''); }}>{forgot ? 'العودة لتسجيل الدخول' : 'نسيت كلمة المرور؟'}</Button>
    {!forgot && <><div className="auth-divider">أو</div><div className="auth-social">
      <Button variant="outline" disabled={busy} onClick={() => social('google')}><LogIn />Google</Button>
      <Button variant="outline" disabled={busy} onClick={() => social('lovable')}><LogIn />Lovable</Button>
    </div></>}
    {!forgot && <Button asChild className="w-full mt-3" variant="secondary"><Link to="/fleet"><Bus />دخول تجريبي سريع</Link></Button>}
    <div className="border-t border-border pt-5 mt-6"><Button className="w-full" variant="outline" disabled={busy} onClick={() => run(async () => {
      await invite({ data: { origin: window.location.origin } });
      setNotice('أُرسلت دعوة التفعيل إلى البريد المخصص للمدير الرئيسي.');
    })}><ShieldCheck />تفعيل حساب المدير لأول مرة</Button></div>
  </section></main>;
}