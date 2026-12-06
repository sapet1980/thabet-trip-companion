import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import QRCode from 'qrcode';
import { Armchair, CalendarDays, Printer, Save, Ticket, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useWorkspace, type LiveBooking } from './workspace';
import { SeatMap } from './seat-map';
import { tripSchema, isFinished, manifestTotals, takenSeats, ticketPayload, type Trip, type TripInput } from './trips-model';
import { saveTrip, bookSeats, recordPayment } from './trips.functions';

const money = (n: number) => n.toLocaleString('ar-EG');
const today = () => new Date().toISOString().slice(0, 10);
const statusLabel: Record<string, string> = { pending: 'بانتظار الموافقة', confirmed: 'مؤكد', rejected: 'مرفوض', cancelled: 'ملغي' };

export function TripsPanel({ adding, onClose }: { adding: boolean; onClose: () => void }) {
  const ws = useWorkspace();
  const [open, setOpen] = useState<Trip | null>(null);
  const trips = ws.trips ?? [];
  return <>
    {trips.length ? <div className="fleet-grid">{trips.map(t => {
      const v = ws.vehicles.find(x => x.id === t.vehicleId);
      const bs = ws.bookings.filter(b => b.tripId === t.id);
      const done = isFinished(t.travelDate, today());
      const free = v ? v.capacity - v.disabledSeats.length - takenSeats(bs).length : 0;
      return <article className="fleet-item" key={t.id}><div className="fleet-item-body">
        <div className="flex justify-between mb-3"><span className={`status-pill ${done ? 'warning' : ''}`}>{done ? 'رحلة منتهية' : t.active ? 'متاح للحجز' : 'موقوفة'}</span><span className="text-[10px] text-muted-foreground">{v?.plate}</span></div>
        <h3>{t.route}</h3>
        <p className="text-xs text-muted-foreground"><CalendarDays className="inline ml-1" size={11}/>{t.travelDate} • {t.departTime}</p>
        <div className="fleet-specs"><span>{v?.name ?? '—'}</span><span><Armchair size={12} className="inline ml-1"/>{free} مقعد متاح</span><span>{bs.length} حجز</span></div>
        <div className="flex justify-between items-center"><p className="text-primary font-semibold">{money(t.price)} <small className="font-normal text-[10px] text-muted-foreground">ج.م / مقعد</small></p><Button variant="outline" size="sm" onClick={() => setOpen(t)}>{done ? 'كشف الحساب' : 'فتح الرحلة'}</Button></div>
      </div></article>;
    })}</div> : <section className="panel"><div className="empty-state">{ws.vehicles.length ? 'لا توجد رحلات بعد — أضف أول رحلة' : 'أضف مركبة من صفحة الأسطول أولاً، ثم أنشئ الرحلات'}</div></section>}
    {adding && <TripForm onClose={onClose}/>}
    {open && <TripDetail trip={trips.find(t => t.id === open.id) ?? open} onClose={() => setOpen(null)}/>}
  </>;
}

function useRefresh() {
  const qc = useQueryClient(); const router = useRouter();
  return async () => { await qc.invalidateQueries({ queryKey: ['transport-workspace'] }); await router.invalidate(); };
}

function TripForm({ onClose }: { onClose: () => void }) {
  const ws = useWorkspace(); const save = useServerFn(saveTrip); const refresh = useRefresh();
  const [f, setF] = useState<TripInput>({ route: '', travelDate: today(), departTime: '07:00', vehicleId: ws.vehicles.find(v => v.active)?.id ?? '', price: 0, active: true });
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault(); const p = tripSchema.safeParse(f);
    if (!p.success) { toast.error(p.error.issues[0]?.message ?? 'بيانات غير صالحة'); return; }
    setBusy(true);
    try { await save({ data: p.data }); await refresh(); toast.success('تم حفظ الرحلة'); onClose(); } catch (err) { toast.error(err instanceof Error ? err.message : 'تعذر الحفظ'); } finally { setBusy(false); }
  }
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}><DialogContent dir="rtl" className="max-w-lg">
    <DialogTitle className="text-right">رحلة جديدة</DialogTitle><DialogDescription className="text-right">لكل رحلة تاريخها ومركبتها الخاصة.</DialogDescription>
    <form className="space-y-3" onSubmit={submit}>
      <label className="form-field">خط السير<input className="filter-input" value={f.route} placeholder="القاهرة ← الغردقة" onChange={e => setF({ ...f, route: e.target.value })}/></label>
      <div className="grid grid-cols-2 gap-3"><label className="form-field">تاريخ الرحلة<input type="date" className="filter-input" value={f.travelDate} onChange={e => setF({ ...f, travelDate: e.target.value })}/></label>
      <label className="form-field">موعد التحرك<input type="time" className="filter-input" value={f.departTime} onChange={e => setF({ ...f, departTime: e.target.value })}/></label></div>
      <label className="form-field">المركبة<select className="filter-input" value={f.vehicleId} onChange={e => setF({ ...f, vehicleId: e.target.value })}>{ws.vehicles.filter(v => v.active).map(v => <option key={v.id} value={v.id}>{v.name} • {v.plate} ({v.capacity} مقعد)</option>)}</select></label>
      <label className="form-field">سعر المقعد (ج.م)<input type="number" min={0} className="filter-input" value={f.price} onChange={e => setF({ ...f, price: Number(e.target.value) })}/></label>
      <Button className="w-full" disabled={busy}><Save/>حفظ الرحلة</Button>
    </form>
  </DialogContent></Dialog>;
}

function TripDetail({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  const ws = useWorkspace(); const refresh = useRefresh();
  const book = useServerFn(bookSeats); const pay = useServerFn(recordPayment);
  const v = ws.vehicles.find(x => x.id === trip.vehicleId);
  const bs = ws.bookings.filter(b => b.tripId === trip.id);
  const done = isFinished(trip.travelDate, today());
  const m = manifestTotals(bs);
  const [seats, setSeats] = useState<number[]>([]);
  const [companyId, setCompanyId] = useState(ws.companies.find(c => c.active)?.id ?? '');
  const [passenger, setPassenger] = useState('');
  const [method, setMethod] = useState<'instant' | 'deferred'>('deferred');
  const [ticket, setTicket] = useState<LiveBooking | null>(null);
  const [busy, setBusy] = useState(false);
  const company = (id: string) => ws.companies.find(c => c.id === id)?.name ?? '—';
  async function submit() {
    setBusy(true);
    try { await book({ data: { tripId: trip.id, companyId, seats, passenger, method } }); await refresh(); setSeats([]); setPassenger(''); toast.success(ws.admin ? 'تم الحجز وإصدار التذكرة' : 'تم إرسال طلب الحجز للموافقة'); }
    catch (e) { toast.error(e instanceof Error ? e.message : 'تعذر الحجز'); } finally { setBusy(false); }
  }
  async function addPayment(b: LiveBooking) {
    const left = b.total - b.paid; const raw = window.prompt(`المبلغ المدفوع (المتبقي ${money(left)} ج.م)`, String(left));
    const amount = Number(raw); if (!raw || !(amount > 0) || !b.dbId) return;
    try { await pay({ data: { id: b.dbId, amount } }); await refresh(); toast.success('تم تسجيل الدفعة'); } catch (e) { toast.error(e instanceof Error ? e.message : 'تعذر التسجيل'); }
  }
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}><DialogContent dir="rtl" className="max-w-4xl max-h-[92dvh] overflow-y-auto">
    <DialogTitle className="text-right">{trip.route}</DialogTitle>
    <DialogDescription className="text-right">{trip.travelDate} • {trip.departTime} • {v?.name} {v?.plate}{done ? ' • رحلة منتهية' : ''}</DialogDescription>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
      <div className="panel p-2">الإجمالي<br/><strong>{money(m.total)} ج.م</strong></div>
      <div className="panel p-2">المدفوع<br/><strong className="text-primary">{money(m.paid)} ج.م</strong></div>
      <div className="panel p-2">المتبقي على الشركات<br/><strong className="text-destructive">{money(m.owed)} ج.م</strong></div>
      <div className="panel p-2">دفعوا / عليهم<br/><strong>{m.paidCount} / {m.owingCount}</strong></div>
    </div>
    {!done && trip.active && v && <div className="booking-form-layout">
      <div className="space-y-3">
        <label className="form-field">شركة السياحة<select className="filter-input" value={companyId} onChange={e => setCompanyId(e.target.value)}>{ws.companies.filter(c => c.active).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="form-field">اسم المسافر / المجموعة<input className="filter-input" value={passenger} onChange={e => setPassenger(e.target.value)}/></label>
        <div className="form-field">نوع الدفع<div className="flex gap-2"><Button type="button" className="flex-1" variant={method === 'deferred' ? 'default' : 'outline'} onClick={() => setMethod('deferred')}>آجل</Button><Button type="button" className="flex-1" variant={method === 'instant' ? 'default' : 'outline'} onClick={() => setMethod('instant')}>نقدي</Button></div></div>
        <div className="booking-summary"><p>المقاعد: {seats.length ? seats.join('، ') : '—'}</p><div className="flex justify-between"><span>الإجمالي</span><strong className="text-primary">{money(seats.length * trip.price)} ج.م</strong></div></div>
        <Button className="w-full" disabled={!seats.length || !companyId || busy} onClick={submit}><Ticket/>حجز {seats.length || ''} مقعد</Button>
      </div>
      <SeatMap capacity={v.capacity} layout={v.layout} disabledSeats={v.disabledSeats} booked={takenSeats(bs)} selected={seats} onSeat={n => setSeats(s => s.includes(n) ? s.filter(x => x !== n) : [...s, n])}/>
    </div>}
    <h3 className="font-semibold mt-2">{done ? 'كشف الرحلة: من دفع ومن عليه فلوس' : 'حجوزات الرحلة'}</h3>
    {bs.length ? <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr className="text-muted-foreground"><th className="text-right p-2">الحجز</th><th className="text-right">الشركة / المسافر</th><th className="text-right">المقاعد</th><th className="text-right">الحالة</th><th className="text-right">الإجمالي</th><th className="text-right">المدفوع</th><th className="text-right">المتبقي</th><th/></tr></thead>
      <tbody>{bs.map(b => { const owes = b.total - b.paid; return <tr key={b.id} className="border-t">
        <td className="p-2">{b.id}</td><td>{company(b.companyId)}{b.passenger ? ` — ${b.passenger}` : ''}</td><td>{b.seats.join('، ')}</td>
        <td>{statusLabel[b.status] ?? b.status}</td><td>{money(b.total)}</td><td>{money(b.paid)}</td>
        <td className={b.status === 'confirmed' && owes > 0 ? 'text-destructive font-semibold' : 'text-primary'}>{b.status !== 'confirmed' ? '—' : owes > 0 ? `${money(owes)} عليه` : 'دفع بالكامل'}</td>
        <td className="flex gap-1 p-1">{b.status === 'confirmed' && <Button size="sm" variant="outline" onClick={() => setTicket(b)}><Ticket/>التذكرة</Button>}{ws.admin && b.status === 'confirmed' && owes > 0 && <Button size="sm" variant="outline" onClick={() => addPayment(b)}><Wallet/>دفعة</Button>}</td>
      </tr>; })}</tbody></table></div> : <div className="empty-state">لا توجد حجوزات على هذه الرحلة</div>}
    {ticket && <TicketDialog b={ticket} trip={trip} companyName={company(ticket.companyId)} vehicle={v ? `${v.name} • ${v.plate}` : ''} onClose={() => setTicket(null)}/>}
  </DialogContent></Dialog>;
}

function TicketDialog({ b, trip, companyName, vehicle, onClose }: { b: LiveBooking; trip: Trip; companyName: string; vehicle: string; onClose: () => void }) {
  const [qr, setQr] = useState('');
  useEffect(() => { void QRCode.toDataURL(ticketPayload({ ticketCode: b.ticketCode ?? b.id, code: b.id, seats: b.seats, trip: trip.route, date: trip.travelDate }), { width: 220, margin: 1 }).then(setQr); }, [b, trip]);
  function print() {
    const w = window.open('', '_blank', 'width=420,height=640'); if (!w) return;
    w.document.write(`<html dir="rtl"><head><title>${b.id}</title><style>body{font-family:sans-serif;text-align:center;padding:16px}h2{margin:4px}p{margin:4px}.seats{font-size:22px;font-weight:bold}</style></head><body><h2>Thabet Comfort Trip</h2><p>${trip.route}</p><p>${trip.travelDate} • ${trip.departTime}</p><p>${vehicle}</p><img src="${qr}" width="200"/><p class="seats">عدد المقاعد: ${b.seats.length} — أرقام: ${b.seats.join('، ')}</p><p>${companyName}${b.passenger ? ' — ' + b.passenger : ''}</p><p>رقم الحجز ${b.id} • ${b.ticketCode ?? ''}</p><script>onload=()=>print()</script></body></html>`);
    w.document.close();
  }
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}><DialogContent dir="rtl" className="max-w-sm text-center">
    <DialogTitle className="text-center">تذكرة {b.id}</DialogTitle><DialogDescription className="text-center">{trip.route} • {trip.travelDate} • {trip.departTime}</DialogDescription>
    {qr && <img src={qr} alt={`رمز QR للحجز ${b.id}`} className="mx-auto" width={200} height={200}/>}
    <p className="text-lg font-bold">عدد المقاعد: {b.seats.length} — أرقام: {b.seats.join('، ')}</p>
    <p className="text-xs text-muted-foreground">{companyName}{b.passenger ? ` — ${b.passenger}` : ''} • {vehicle}</p>
    <Button onClick={print}><Printer/>طباعة التذكرة</Button>
  </DialogContent></Dialog>;
}
