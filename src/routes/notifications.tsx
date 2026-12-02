import { createFileRoute } from '@tanstack/react-router';
import { Dashboard, pageHead } from '@/features/transport/dashboard';
export const Route = createFileRoute('/notifications')({ head: () => pageHead('notifications'), component: () => <Dashboard view="notifications" /> });
