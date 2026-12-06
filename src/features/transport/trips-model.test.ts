import { describe, it, expect } from 'vitest';
import { isFinished, manifestTotals, takenSeats, ticketPayload } from './trips-model';
describe('trips', () => {
  it('a trip whose date has passed is finished', () => { expect(isFinished('2026-12-01', '2026-12-06')).toBe(true); expect(isFinished('2026-12-06', '2026-12-06')).toBe(false); });
  it('manifest separates who paid from who owes, ignoring unconfirmed bookings', () => {
    const m = manifestTotals([{ status: 'confirmed', total: 1000, paid: 1000 }, { status: 'confirmed', total: 800, paid: 300 }, { status: 'pending', total: 500, paid: 0 }]);
    expect(m).toEqual({ total: 1800, paid: 1300, owed: 500, paidCount: 1, owingCount: 1 });
  });
  it('pending and confirmed bookings hold their seats, rejected do not', () => { expect(takenSeats([{ status: 'pending', seats: [1] }, { status: 'confirmed', seats: [2, 3] }, { status: 'rejected', seats: [4] }])).toEqual([1, 2, 3]); });
  it('ticket QR carries the booked seat numbers', () => { expect(ticketPayload({ ticketCode: 'ABC', code: 'BK-1', seats: [5, 6], trip: 'x', date: '2026-12-10' })).toContain('SEATS:5,6'); });
});
