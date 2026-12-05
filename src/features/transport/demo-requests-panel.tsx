import { useQuery } from '@tanstack/react-query';
import { Mail, Phone, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getDemoRequests } from './demo-request.functions';
import { useWorkspace } from './workspace';

const fleetLabels: Record<string, string> = {
  '': 'غير محدد',
  '1-5': '1–5 مركبات',
  '6-20': '6–20 مركبة',
  '21-50': '21–50 مركبة',
  '51+': 'أكثر من 50 مركبة',
};

export function DemoRequestsPanel() {
  const workspace = useWorkspace();
  const enabled = workspace.admin && !workspace.demo;
  const { data = [], isPending, error, refetch, isFetching } = useQuery({
    queryKey: ['demo-requests'],
    queryFn: () => getDemoRequests(),
    enabled,
    staleTime: 10000,
  });

  if (!enabled) return null;

  return <section className="panel demo-requests-panel">
    <div className="panel-header">
      <div><h3>طلبات العروض التجريبية</h3><p>أحدث الطلبات الواردة من الصفحة التعريفية العامة</p></div>
      <Button variant="ghost" size="icon" title="تحديث الطلبات" disabled={isFetching} onClick={() => void refetch()}><RefreshCw /></Button>
    </div>
    {isPending ? <div className="empty-state">جارٍ تحميل طلبات العروض التجريبية</div> : error ? <div className="empty-state">
      <p>{error instanceof Error ? error.message : 'تعذر تحميل الطلبات'}</p>
      <Button className="mt-4" variant="outline" onClick={() => void refetch()}>إعادة المحاولة</Button>
    </div> : <>
      <div className="table-scroll"><table className="data-table"><thead><tr>{['الشركة', 'مسؤول التواصل', 'بيانات التواصل', 'حجم الأسطول', 'الرسالة', 'تاريخ الطلب'].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead>
        <tbody>{data.map((request) => <tr key={request.id}>
          <td className="font-medium">{request.companyName}</td>
          <td>{request.contactName}</td>
          <td><div className="demo-request-contact"><a className="panel-link" href={`mailto:${encodeURIComponent(request.email)}`}><Mail />{request.email}</a>{request.phone && <a className="panel-link" href={`tel:${request.phone.replace(/[^+0-9]/g, '')}`}><Phone /><span dir="ltr">{request.phone}</span></a>}</div></td>
          <td>{fleetLabels[request.fleetSize] ?? request.fleetSize}</td>
          <td className="demo-request-message">{request.message || '—'}</td>
          <td>{new Intl.DateTimeFormat('ar', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(request.createdAt))}</td>
        </tr>)}</tbody>
      </table></div>
      {!data.length && <div className="empty-state">لم تصل طلبات عروض تجريبية بعد</div>}
      <div className="table-footer"><span>{data.length} طلبات</span><span>الأحدث أولًا</span></div>
    </>}
  </section>;
}
