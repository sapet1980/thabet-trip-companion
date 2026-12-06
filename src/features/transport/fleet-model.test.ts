import { describe, it, expect } from 'vitest';
import { demoVehicles, seatRows, vehicleSchema } from './fleet-model';

const vehicle = demoVehicles[0];
if (!vehicle) throw new Error('Missing fixture');
const { id: _id, ...fields } = vehicle;
describe('Vehicle seat layouts', () => {
  it('keeps 40 distinct passenger seats without counting the driver', () => {
    const seats = seatRows(40, '2+2').flat().map(s => s.number).filter(n => n !== null);
    expect(seats).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
  });
  it('places the aisle between the two and one seat groups', () => {
    expect(seatRows(5, '2+1')).toEqual([
      [{ number: 1, column: 1 }, { number: 2, column: 2 }, { number: 3, column: 4 }],
      [{ number: 4, column: 1 }, { number: 5, column: 2 }, { number: null, column: 4 }],
    ]);
  });
  it('does not create extra seats in an incomplete last row', () => {
    expect(seatRows(5, '1+1').flat().filter(s => s.number !== null)).toHaveLength(5);
  });
  it('rejects an out-of-range unavailable seat', () => {
    expect(vehicleSchema.safeParse({ ...fields, disabledSeats: [41] }).success).toBe(false);
  });
  it('rejects duplicate unavailable seat numbers', () => {
    expect(vehicleSchema.safeParse({ ...fields, disabledSeats: [2, 2] }).success).toBe(false);
  });
  it('supports each vehicle type', () => {
    for (const type of ['bus', 'minibus', 'van', 'car'])
      expect(vehicleSchema.safeParse({ ...fields, type }).success).toBe(true);
  });
});