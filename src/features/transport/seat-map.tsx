import { Fragment } from 'react';
import { Armchair, CircleGauge, DoorOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { seatRows, type VehicleInput } from './fleet-model';

export function SeatMap({ capacity, layout, disabledSeats, selected = [], booked = [], editing = false, onSeat }: {
  capacity: number; layout: VehicleInput['layout']; disabledSeats: number[];
  selected?: number[]; booked?: number[]; editing?: boolean; onSeat: (n: number) => void;
}) {
  return <div className="seat-map-wrap">
    <div className={`vehicle-plan layout-${layout.replace('+', '-')}`} dir="ltr" aria-label="مخطط المركبة ثنائي الأبعاد">
      <svg className="vehicle-windscreen" viewBox="0 0 280 52" role="img" aria-label="مقدمة المركبة والزجاج الأمامي"><path d="M14 42 Q20 6 140 6 Q260 6 266 42 Z"/><path d="M140 10 V40"/></svg>
      <div className="vehicle-cockpit"><span><CircleGauge size={26}/><small>السائق</small></span><span><DoorOpen size={22}/><small>الباب الأمامي</small></span></div>
      <div className="vehicle-seat-grid">
        {seatRows(capacity, layout).map((row, i) => <Fragment key={i}>{row.map((s, col) => {
          const n = s.number;
          if (n === null) return <span className={`seat-column-${s.column}`} key={col}/>;
          const unavailable = disabledSeats.includes(n) || booked.includes(n);
          return <Button key={col} type="button" variant="outline" className={`plan-seat seat-column-${s.column} ${unavailable ? 'unavailable' : selected.includes(n) ? 'chosen' : ''}`} disabled={!editing && unavailable} aria-label={`مقعد ${n}${booked.includes(n) ? ' محجوز' : disabledSeats.includes(n) ? ' خارج الخدمة' : ''}`} aria-pressed={editing ? unavailable : selected.includes(n)} title={`مقعد ${n}`} onClick={() => onSeat(n)}><Armchair aria-hidden="true"/><span>{n}</span></Button>;
        })}</Fragment>)}
      </div>
      <div className="vehicle-rear">خلف المركبة</div>
    </div>
    <div className="seat-map-legend"><span><i/>صالح للاستخدام</span><span><i className="unavailable"/>خارج الخدمة</span>{!editing && <span><i className="chosen"/>محدد</span>}{booked.length > 0 && <span>محجوز: {booked.length}</span>}</div>
    <p className="seat-map-count">{capacity} مقعد ركاب • {capacity - disabledSeats.length} صالح • {disabledSeats.length} خارج الخدمة</p>
  </div>;
}