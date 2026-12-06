import { z } from 'zod';
export const tripSchema = z.object({
  id: z.string().uuid().optional(),
  route: z.string().trim().min(3, 'خط السير مطلوب').max(120),
  travelDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'تاريخ الرحلة مطلوب'),
  departTime: z.string().regex(/^\d{2}:\d{2}$/),
  vehicleId: z.string().uuid('اختر المركبة'),
  price: z.number().min(0).max(1000000),
  active: z.boolean(),
});
export type TripInput = z.infer<typeof tripSchema>;
export type Trip = Omit<TripInput, 'id'> & { id: string };
export const bookSchema = z.object({ tripId: z.string().uuid(), companyId: z.string().uuid(), seats: z.array(z.number().int().min(1).max(80)).min(1).max(80), passenger: z.string().trim().max(100), method: z.enum(['instant', 'deferred']) });
export type ManifestBooking = { status: string; total: number; paid: number };
/** A trip is finished once its travel date is before today (dates as YYYY-MM-DD). */
export function isFinished(travelDate: string, today: string) { return travelDate < today; }
/** Money manifest: only confirmed bookings count; paid and owed are kept separate from booking status. */
export function manifestTotals(bookings: ManifestBooking[]) {
  const live = bookings.filter(b => b.status === 'confirmed');
  const total = live.reduce((s, b) => s + b.total, 0), paid = live.reduce((s, b) => s + b.paid, 0);
  return { total, paid, owed: total - paid, paidCount: live.filter(b => b.paid >= b.total).length, owingCount: live.filter(b => b.paid < b.total).length };
}
export function takenSeats(bookings: { status: string; seats: number[] }[]) {
  return bookings.filter(b => b.status === 'pending' || b.status === 'confirmed').flatMap(b => b.seats);
}
export function ticketPayload(t: { ticketCode: string; code: string; seats: number[]; trip: string; date: string }) {
  return `TCT|${t.ticketCode}|${t.code}|${t.date}|${t.trip}|SEATS:${t.seats.join(',')}`;
}
