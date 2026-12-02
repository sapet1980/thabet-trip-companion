import { createFileRoute } from '@tanstack/react-router';
import { LivePage, workspaceQuery } from '@/features/transport/live-page';
import { pageHead } from '@/features/transport/dashboard';
export const Route = createFileRoute('/_authenticated/manage/bookings')({head:()=>pageHead('bookings'),loader:({context})=>context.queryClient.ensureQueryData(workspaceQuery),component:()=> <LivePage view="bookings"/>});
