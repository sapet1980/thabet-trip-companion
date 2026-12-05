import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { demoRequestSchema } from './demo-request';

export const submitDemoRequest = createServerFn({ method: 'POST' })
  .inputValidator(demoRequestSchema)
  .handler(async ({ data }) => {
    // Silently accept honeypot submissions without creating a lead.
    if (data.website) return { ok: true as const, id: null };

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: inserted, error } = await supabaseAdmin.from('demo_requests').insert({
      company_name: data.companyName,
      contact_name: data.contactName,
      email: data.email.toLowerCase(),
      phone: data.phone,
      fleet_size: data.fleetSize,
      message: data.message,
    }).select('id').single();

    if (error) throw new Error('تعذر إرسال الطلب الآن. حاول مرة أخرى.');
    return { ok: true as const, id: inserted.id };
  });

export const getDemoRequests = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc('has_role', {
      _user_id: context.userId,
      _role: 'admin',
    });
    if (roleError || !admin) throw new Error('غير مصرح بعرض طلبات العروض التجريبية');

    const { data, error } = await context.supabase.from('demo_requests')
      .select('id, company_name, contact_name, email, phone, fleet_size, message, created_at')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw new Error('تعذر تحميل طلبات العروض التجريبية');

    return (data ?? []).map((row) => ({
      id: row.id,
      companyName: row.company_name,
      contactName: row.contact_name,
      email: row.email,
      phone: row.phone,
      fleetSize: row.fleet_size,
      message: row.message,
      createdAt: row.created_at,
    }));
  });
