import { z } from 'zod';

export const vehicleTypes = { bus: 'أوتوبيس سياحي', minibus: 'ميني باص', van: 'ميكروباص', car: 'سيارة' } as const;
export const layouts = { '2+2': [2, 2], '2+1': [2, 1], '1+1': [1, 1] } as const;
export const vehicleSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, 'اسم المركبة مطلوب').max(100),
  plate: z.string().trim().min(2, 'رقم اللوحة مطلوب').max(30),
  type: z.enum(['bus', 'minibus', 'van', 'car']),
  model: z.string().trim().max(100),
  year: z.number().int().min(1980).max(2100),
  owner: z.string().trim().max(100),
  capacity: z.number().int().min(1).max(80),
  layout: z.enum(['2+2', '2+1', '1+1']),
  disabledSeats: z.array(z.number().int().min(1)).max(80),
  ac: z.boolean(), wifi: z.boolean(), active: z.boolean(),
}).superRefine((v, ctx) => {
  if (v.disabledSeats.some(n => n > v.capacity) || new Set(v.disabledSeats).size !== v.disabledSeats.length)
    ctx.addIssue({ code: 'custom', message: 'أرقام المقاعد غير صالحة', path: ['disabledSeats'] });
});
export type VehicleInput = z.infer<typeof vehicleSchema>;
export type Vehicle = Omit<VehicleInput, 'id'> & { id: string };
export function seatRows(capacity: number, layout: VehicleInput['layout']) {
  const [left, right] = layouts[layout];
  const width = left + right;
  return Array.from({ length: Math.ceil(capacity / width) }, (_, row) =>
    Array.from({ length: width }, (_, col) => {
      const number = row * width + col + 1;
      return { number: number <= capacity ? number : null, column: col < left ? col + 1 : col + 2 };
    }));
}
export const demoVehicles: Vehicle[] = [{ id: 'demo-bus', name: 'مرسيدس تورزمو', plate: 'تجربة 102', type: 'bus', model: 'Tourismo', year: 2025, owner: 'أسطول تجريبي', capacity: 40, layout: '2+2', disabledSeats: [], ac: true, wifi: true, active: true }];