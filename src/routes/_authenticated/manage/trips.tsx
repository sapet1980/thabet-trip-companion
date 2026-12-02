import { createFileRoute } from '@tanstack/react-router';
import { LivePage, workspaceQuery } from '@/features/transport/live-page';
import { pageHead } from '@/features/transport/dashboard';
export const Route = createFileRoute('/_authenticated/manage/trips')({head:()=>pageHead('trips'),loader:({context})=>context.queryClient.ensureQueryData(workspaceQuery),component:()=> <LivePage view="trips"/>});
