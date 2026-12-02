import {describe,it,expect} from 'vitest';
import {bookings,companies,canDefer,decideBooking,paymentLabel} from './model';
const company=companies[0]; const pending=bookings[0];
if(!company||!pending) throw new Error('Missing test data');
describe('Booking and payment rules',()=>{
 it('deferred request remains pending before approval',()=>expect(pending.status).toBe('pending'));
 it('admin confirmation does not mark deferred booking paid',()=>{const result=decideBooking(pending,'confirmed',company,bookings);expect(result.status).toBe('confirmed');expect(result.paid).toBe(0);expect(paymentLabel(result)).toBe('دفع مؤجل');});
 it('blocks deferred booking above company credit limit',()=>expect(canDefer({...company,creditLimit:7200},bookings,7200)).toBe(false));
 it('blocks suspended company deferred booking',()=>expect(canDefer({...company,active:false},[],7200)).toBe(false));
 it('blocks instant-only company deferred booking',()=>expect(canDefer({...company,payment:'instant'},[],7200)).toBe(false));
 it('prevents duplicate occupied seats',()=>expect(()=>decideBooking(pending,'confirmed',company,[{...pending,id:'other',status:'confirmed'}])).toThrow('أحد المقاعد محجوز بالفعل'));
 it('prevents repeated decision',()=>expect(()=>decideBooking({...pending,status:'confirmed'},'confirmed',company,bookings)).toThrow('تم اتخاذ قرار'));
 it('partial payment is not full payment',()=>expect(paymentLabel({...pending,paid:1000})).toBe('مدفوع جزئياً'));
});
