import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { vehicleSchema } from './fleet-model';

export const saveVehicle = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(vehicleSchema)
  .handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
    if (roleError || !admin) throw new Error('إدارة المركبات متاحة للمدير فقط');
    const row = { name: data.name, plate: data.plate, type: data.type, model: data.model, year: data.year, owner: data.owner, capacity: data.capacity, layout: data.layout, disabled_seats: data.disabledSeats, ac: data.ac, wifi: data.wifi, active: data.active };
    const result = data.id
      ? await context.supabase.from('transport_vehicles').update(row).eq('id', data.id).select('id').single()
      : await context.supabase.from('transport_vehicles').insert(row).select('id').single();
    if (result.error) throw new Error(result.error.code === '23505' ? 'رقم اللوحة مسجل لمركبة أخرى' : 'تعذر حفظ المركبة؛ حاول مرة أخرى');
    return result.data;
  });