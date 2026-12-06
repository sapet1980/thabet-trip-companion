import { useState, type FormEvent } from 'react';
import { useRouter } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Armchair, Bus, Car, Pencil, Save, LoaderCircle, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useWorkspace } from './workspace';
import { vehicleTypes, vehicleSchema, demoVehicles, type Vehicle, type VehicleInput } from './fleet-model';
import { saveVehicle } from './fleet.functions';
import { SeatMap } from './seat-map';

const emptyVehicle: VehicleInput = { name: '', plate: '', type: 'bus', model: '', year: 2026, owner: '', capacity: 40, layout: '2+2', disabledSeats: [], ac: true, wifi: false, active: true };
export function FleetPanel({ adding, onClose }: { adding: boolean; onClose: () => void }) {
  const ws = useWorkspace();
  const [samples, setSamples] = useState(demoVehicles);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [preview, setPreview] = useState<Vehicle | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const save = useServerFn(saveVehicle);
  const queryClient = useQueryClient();
  const router = useRouter();
  const vehicles = ws.demo ? samples : ws.vehicles;
  const rows = vehicles.filter(v => `${v.name} ${v.plate} ${v.owner}`.toLowerCase().includes(search.toLowerCase()) && (filter === 'all' || v.type === filter));
  async function persist(data: VehicleInput) {
    if (ws.demo) {
      const next = { ...data, id: data.id ?? `demo-${crypto.randomUUID()}` };
      setSamples(prev => data.id ? prev.map(v => v.id === data.id ? next : v) : [next, ...prev]);
    } else {
      await save({ data });
      await queryClient.invalidateQueries({ queryKey: ['transport-workspace'] });
      await router.invalidate();
    }
    toast.success(ws.demo ? 'تم حفظ المركبة في التجربة فقط' : 'تم حفظ المركبة ومخطط المقاعد');
    setEditing(null); onClose();
  }
  return <>
    <div className="fleet-toolbar"><label className="fleet-search"><Search size={17}/><input className="filter-input" aria-label="بحث في المركبات" placeholder="اسم المركبة أو رقم اللوحة" value={search} onChange={e => setSearch(e.target.value)}/></label><select className="filter-input" aria-label="نوع المركبة" value={filter} onChange={e => setFilter(e.target.value)}><option value="all">جميع الأنواع</option>{Object.entries(vehicleTypes).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select><span>{vehicles.length} مركبات</span></div>
    {!ws.admin ? <div className="empty-state">إدارة الأسطول متاحة للمدير الرئيسي</div> : !rows.length ? <div className="empty-state"><Bus className="mx-auto mb-3" size={36}/>{vehicles.length ? 'لا توجد مركبات مطابقة' : 'لم تتم إضافة مركبات بعد'}</div> : <div className="fleet-grid">{rows.map(v => <article className="fleet-item" key={v.id}>
      <div className="fleet-vehicle-visual">{v.type === 'car' ? <Car size={72} strokeWidth={1.2}/> : <Bus size={72} strokeWidth={1.2}/>}<span dir="ltr">{v.plate}</span></div>
      <div className="fleet-item-body"><div className="flex justify-between gap-2 mb-3"><span className={`status-pill ${v.active ? 'success' : 'warning'}`}>{v.active ? 'في الخدمة' : 'خارج الخدمة'}</span><span className="text-xs text-muted-foreground">{vehicleTypes[v.type]}</span></div><h3>{v.name}</h3><p className="text-xs text-muted-foreground">{v.model || '—'} • {v.year}{v.owner ? ` • ${v.owner}` : ''}</p><div className="fleet-specs"><span>{v.capacity} مقعد ركاب</span><span dir="ltr">{v.layout}</span>{v.ac && <span>تكييف</span>}{v.wifi && <span>Wi-Fi</span>}<span>{v.disabledSeats.length} خارج الخدمة</span></div><div className="fleet-card-actions"><Button variant="outline" onClick={() => { setPreview(v); setSelected([]); }}><Armchair/>مخطط المقاعد 2D</Button><Button variant="ghost" size="icon" aria-label={`تعديل ${v.name}`} title="تعديل المركبة" onClick={() => setEditing(v)}><Pencil/></Button></div></div>
    </article>)}</div>}
    {(adding || editing) && ws.admin && <VehicleForm key={editing?.id ?? 'new'} value={editing} onClose={() => { setEditing(null); onClose(); }} onSave={persist}/>}
    <Dialog open={Boolean(preview)} onOpenChange={o => { if (!o) setPreview(null); }}><DialogContent className="fleet-preview-dialog" dir="rtl"><DialogTitle>{preview?.name} — مخطط المقاعد 2D</DialogTitle><DialogDescription>{preview?.plate} • معاينة توزيع مقاعد المركبة، وليست حجزًا لرحلة</DialogDescription>{preview && <><SeatMap capacity={preview.capacity} layout={preview.layout} disabledSeats={preview.disabledSeats} selected={selected} onSeat={n => setSelected(prev => prev.includes(n) ? prev.filter(x => x !== n) : [...prev, n])}/><div className="fleet-selected" aria-live="polite">المقاعد المحددة ({selected.length}): {selected.length ? [...selected].sort((a,b) => a-b).join('، ') : '—'}</div><Button variant="outline" disabled={!selected.length} onClick={() => setSelected([])}>مسح التحديد</Button></>}</DialogContent></Dialog>
  </>;
}

function VehicleForm({ value, onClose, onSave }: { value: Vehicle | null; onClose: () => void; onSave: (v: VehicleInput) => Promise<void> }) {
  const [draft, setDraft] = useState<VehicleInput>(value ?? emptyVehicle);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  function change<K extends keyof VehicleInput>(key: K, val: VehicleInput[K]) { setDraft(prev => ({ ...prev, [key]: val })); }
  async function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = vehicleSchema.safeParse(draft);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'راجع بيانات المركبة'); return; }
    setBusy(true); setError('');
    try { await onSave(parsed.data); } catch (e) { setError(e instanceof Error ? e.message : 'تعذر الحفظ'); } finally { setBusy(false); }
  }
  return <Dialog open onOpenChange={o => { if (!o && !busy) onClose(); }}><DialogContent className="vehicle-form-dialog" dir="rtl"><DialogTitle>{value ? 'تعديل المركبة' : 'إضافة مركبة'}</DialogTitle><DialogDescription>بيانات المركبة وتوزيع مقاعد الركاب</DialogDescription><form onSubmit={submit}><fieldset disabled={busy} className="vehicle-form-layout"><div className="space-y-5"><div className="form-grid">
    <label className="form-field">اسم المركبة<input className="filter-input" required minLength={2} maxLength={100} value={draft.name} onChange={e => change('name', e.target.value)}/></label>
    <label className="form-field">نوع المركبة<select className="filter-input" aria-label="نوع المركبة" value={draft.type} onChange={e => { const type = e.target.value as VehicleInput['type']; setDraft(prev => ({ ...prev, type, capacity: type === 'car' ? 4 : type === 'van' ? 14 : type === 'minibus' ? 24 : 40, disabledSeats: [] })); }}>{Object.entries(vehicleTypes).map(([key,label]) => <option key={key} value={key}>{label}</option>)}</select></label>
    <label className="form-field">رقم اللوحة<input className="filter-input" required minLength={2} maxLength={30} value={draft.plate} onChange={e => change('plate', e.target.value)}/></label>
    <label className="form-field">الموديل<input className="filter-input" maxLength={100} value={draft.model} onChange={e => change('model', e.target.value)}/></label>
    <label className="form-field">سنة الصنع<input className="filter-input" type="number" required min={1980} max={2100} value={draft.year} onChange={e => change('year', Number(e.target.value))}/></label>
    <label className="form-field">المالك / الشركة<input className="filter-input" maxLength={100} value={draft.owner} onChange={e => change('owner', e.target.value)}/></label>
    <label className="form-field">عدد مقاعد الركاب<input className="filter-input" type="number" required min={1} max={80} value={draft.capacity} onChange={e => { const capacity = Number(e.target.value); setDraft(prev => ({ ...prev, capacity, disabledSeats: prev.disabledSeats.filter(n => n <= capacity) })); }}/></label>
    <label className="form-field">توزيع المقاعد<select className="filter-input" aria-label="توزيع المقاعد" value={draft.layout} onChange={e => change('layout', e.target.value as VehicleInput['layout'])}><option value="2+2">2 + 2</option><option value="2+1">2 + 1 — VIP</option><option value="1+1">1 + 1</option></select></label>
  </div><div className="vehicle-checks">{(['ac', 'wifi', 'active'] as const).map(key => <label key={key}><input type="checkbox" checked={draft[key]} onChange={e => change(key, e.target.checked)}/>{key === 'ac' ? 'تكييف' : key === 'wifi' ? 'Wi-Fi' : 'المركبة في الخدمة'}</label>)}</div><div className="fleet-selected">المقاعد خارج الخدمة: {draft.disabledSeats.length ? [...draft.disabledSeats].sort((a,b) => a-b).join('، ') : 'لا يوجد'}</div>{error && <p className="auth-error" role="alert">{error}</p>}<div className="dialog-actions"><Button type="button" variant="outline" onClick={onClose}>إلغاء</Button><Button type="submit">{busy ? <LoaderCircle className="animate-spin"/> : <Save/>}{busy ? 'جارٍ الحفظ' : 'حفظ المركبة'}</Button></div></div><div><h3 className="text-sm font-semibold text-center mb-3">مخطط المقاعد 2D</h3><SeatMap editing capacity={Math.max(1, Math.min(80, draft.capacity || 1))} layout={draft.layout} disabledSeats={draft.disabledSeats} onSeat={n => change('disabledSeats', draft.disabledSeats.includes(n) ? draft.disabledSeats.filter(s => s !== n) : [...draft.disabledSeats, n])}/></div></fieldset></form></DialogContent></Dialog>;
}