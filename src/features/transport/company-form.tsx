import { useState, type FormEvent } from 'react';
import { Check, Mail, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { Company } from './model';
import { useWorkspace } from './workspace';
import type { CompanyContactMethod } from './company-contact';

export function CompanyForm({ value, onClose }: { value: Company | null | false; onClose: () => void }) {
  const ws = useWorkspace();
  const current = value === false ? null : value;
  const [busy, setBusy] = useState(false);
  const [method, setMethod] = useState<CompanyContactMethod>(current?.phone && !current.email ? 'phone' : 'email');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const str = (key: string) => String(f.get(key) ?? '').trim();
    const company: Company = {
      id: current ? current.id : `new-${crypto.randomUUID()}`,
      name: str('name'),
      manager: str('manager'),
      username: current?.username ?? '',
      email: current ? current.email : method === 'email' ? str('email') : '',
      phone: current ? current.phone : method === 'phone' ? str('phone') : '',
      address: str('address'),
      tax: str('tax'),
      creditLimit: Number(f.get('creditLimit') ?? 0),
      active: str('active') !== 'false',
      payment: (str('payment') || 'both') as Company['payment'],
    };
    setBusy(true);
    try {
      const password = str('password');
      await ws.updateCompany(company, { contactMethod: method, ...(password ? { password } : {}) });
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'تعذر الحفظ');
    } finally {
      setBusy(false);
    }
  }

  return <Dialog open={value !== false} onOpenChange={open => { if (!open && !busy) onClose(); }}>
    <DialogContent className="max-h-[90dvh] max-w-xl overflow-y-auto" dir="rtl">
      <DialogTitle className="text-right">{current ? 'تعديل شركة السياحة' : 'إضافة شركة سياحة'}</DialogTitle>
      <DialogDescription className="text-right">
        {current ? 'بيانات الشركة وإعدادات التعامل.' : method === 'email' ? 'اسم الشركة والإيميل فقط، وستصلها دعوة لتعيين كلمة المرور.' : 'اسم الشركة ورقم الموبايل وكلمة سر للدخول المباشر.'}
      </DialogDescription>
      <form key={current?.id ?? 'new'} onSubmit={submit} className="space-y-4">
        <label className="form-field">اسم الشركة<input className="filter-input" name="name" required minLength={2} maxLength={100} defaultValue={current?.name ?? ''} autoFocus /></label>
        <div className="form-field">طريقة إنشاء الحساب
          <div className="flex gap-2">
            <Button type="button" className="flex-1" variant={method === 'email' ? 'default' : 'outline'} disabled={Boolean(current)} onClick={() => setMethod('email')}><Mail />بالإيميل</Button>
            <Button type="button" className="flex-1" variant={method === 'phone' ? 'default' : 'outline'} disabled={Boolean(current)} onClick={() => setMethod('phone')}><Phone />بالموبايل</Button>
          </div>
        </div>
        {method === 'email' ? <label className="form-field">البريد الإلكتروني<input className="filter-input" name="email" type="email" required maxLength={255} defaultValue={current?.email ?? ''} readOnly={Boolean(current) && !ws.demo} autoComplete="email" dir="ltr" /></label> : <>
          <label className="form-field">رقم الموبايل<input className="filter-input" name="phone" type="tel" required maxLength={30} defaultValue={current?.phone ?? ''} readOnly={Boolean(current) && !ws.demo} placeholder="01012345678" autoComplete="tel" dir="ltr" /></label>
          {!current && <label className="form-field">كلمة سر مؤقتة<input className="filter-input" name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" dir="ltr" /><small className="text-xs text-muted-foreground">سلّمها للشركة مع رقم الموبايل لتسجيل الدخول.</small></label>}
        </>}
        <details className="panel p-3">
          <summary className="cursor-pointer text-sm font-medium">بيانات وإعدادات إضافية (اختياري)</summary>
          <div className="form-grid mt-4">
            <label className="form-field">اسم المسؤول<input className="filter-input" name="manager" maxLength={100} defaultValue={current?.manager ?? ''} /></label>
            <label className="form-field">حد الائتمان (ج.م)<input className="filter-input" name="creditLimit" type="number" min={0} max={10000000} defaultValue={current?.creditLimit ?? 0} /></label>
            <label className="form-field">العنوان<input className="filter-input" name="address" maxLength={250} defaultValue={current?.address ?? ''} /></label>
            <label className="form-field">الرقم الضريبي<input className="filter-input" name="tax" maxLength={50} defaultValue={current?.tax ?? ''} /></label>
            <label className="form-field">نوع التعامل<select name="payment" className="filter-input" defaultValue={current?.payment ?? 'both'}><option value="both">دفع فوري وآجل</option><option value="instant">دفع فوري فقط</option><option value="deferred">دفع آجل فقط</option></select></label>
            <label className="form-field">حالة الحساب<select name="active" className="filter-input" defaultValue={String(current?.active ?? true)}><option value="true">نشط</option><option value="false">موقوف</option></select></label>
          </div>
        </details>
        <div className="dialog-actions"><Button type="button" variant="outline" onClick={onClose} disabled={busy}>إلغاء</Button><Button disabled={busy} type="submit"><Check />{busy ? 'جارٍ الحفظ...' : current ? 'حفظ التعديلات' : 'إنشاء الحساب'}</Button></div>
      </form>
    </DialogContent>
  </Dialog>;
}
