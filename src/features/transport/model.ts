export type Company = { id: string; name: string; manager: string; email: string; phone: string; username: string; address: string; tax: string; creditLimit: number; active: boolean; payment: 'both' | 'instant' | 'deferred' };
export type Booking = { id: string; companyId: string; trip: string; bus: string; seats: number[]; total: number; paid: number; status: 'pending' | 'confirmed' | 'rejected' | 'cancelled'; method: 'instant' | 'deferred'; due: string; date: string };
export const companies: Company[] = [
 { id:'c1',name:'الأفق للسياحة',manager:'محمد أحمد',email:'',phone:'',username:'alofok',address:'القاهرة',tax:'',creditLimit:50000,active:true,payment:'both' },
 { id:'c2',name:'بلو سكاي للسياحة',manager:'أحمد حسن',email:'',phone:'',username:'bluesky',address:'الجيزة',tax:'',creditLimit:35000,active:true,payment:'both' },
 { id:'c3',name:'الرحاب للسياحة',manager:'محمود علي',email:'',phone:'',username:'alrehab',address:'الإسكندرية',tax:'',creditLimit:25000,active:true,payment:'deferred' },
 { id:'c4',name:'ترافل بلس',manager:'سارة محمد',email:'',phone:'',username:'travelplus',address:'القاهرة',tax:'',creditLimit:20000,active:true,payment:'instant' },
 { id:'c5',name:'النيل للسياحة',manager:'عمرو خالد',email:'',phone:'',username:'nile',address:'المنصورة',tax:'',creditLimit:30000,active:false,payment:'both' },
];
export const bookings: Booking[] = [
{id:'BK-1048',companyId:'c1',trip:'القاهرة ← الغردقة',bus:'مرسيدس • 102',seats:[5,6,9,10,13,14],total:7200,paid:0,status:'pending',method:'deferred',due:'2026-12-10',date:'2026-12-02'},
{id:'BK-1047',companyId:'c2',trip:'القاهرة ← شرم الشيخ',bus:'مرسيدس • 105',seats:[1,2,5,6],total:5600,paid:0,status:'pending',method:'deferred',due:'2026-12-08',date:'2026-12-02'},
{id:'BK-1046',companyId:'c3',trip:'الإسكندرية ← القاهرة',bus:'فولفو • 108',seats:[17,18,21],total:1800,paid:0,status:'pending',method:'deferred',due:'2026-12-12',date:'2026-12-02'},
{id:'BK-1045',companyId:'c4',trip:'القاهرة ← الغردقة',bus:'مرسيدس • 102',seats:[25,26,29,30],total:4800,paid:4800,status:'confirmed',method:'instant',due:'',date:'2026-12-02'},
{id:'BK-1044',companyId:'c1',trip:'القاهرة ← شرم الشيخ',bus:'مرسيدس • 105',seats:[9,10,13,14,17,18,21,22],total:11200,paid:4000,status:'confirmed',method:'deferred',due:'2026-12-01',date:'2026-12-01'},
{id:'BK-1043',companyId:'c2',trip:'الإسكندرية ← القاهرة',bus:'فولفو • 108',seats:[1,2,5,6],total:2400,paid:2400,status:'confirmed',method:'instant',due:'',date:'2026-12-01'},
];
export const money = (n: number) => new Intl.NumberFormat('en-US').format(n);
export const debtFor = (companyId: string, rows: Booking[]) => rows.filter(b=>b.companyId===companyId && b.status==='confirmed').reduce((s,b)=>s+b.total-b.paid,0);
export function canDefer(company: Company, rows: Booking[], amount: number) { return company.active && company.payment!=='instant' && amount>0 && debtFor(company.id,rows)+amount<=company.creditLimit; }
export function decideBooking(row: Booking, decision: 'confirmed'|'rejected', company: Company, rows: Booking[]): Booking {
 if(row.status!=='pending') throw new Error('تم اتخاذ قرار بشأن هذا الطلب بالفعل');
 if(decision==='confirmed' && row.method==='deferred' && !canDefer(company,rows,row.total)) throw new Error('لا يمكن تأكيد الحجز: الحساب موقوف أو حد الائتمان غير كافٍ');
 if(decision==='confirmed' && rows.some(b=>b.id!==row.id && b.bus===row.bus && b.trip===row.trip && b.status==='confirmed' && b.seats.some(s=>row.seats.includes(s)))) throw new Error('أحد المقاعد محجوز بالفعل');
 return {...row,status:decision};
}
export function paymentLabel(b: Booking) { if(b.paid===b.total) return 'مدفوع بالكامل'; if(b.paid>0) return 'مدفوع جزئياً'; if(b.method==='deferred'&&b.status==='confirmed')return 'دفع مؤجل'; return 'لم يتم الدفع'; }
