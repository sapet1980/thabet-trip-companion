import { createFileRoute } from '@tanstack/react-router';
import { Dashboard, pageHead } from '@/features/transport/dashboard';
export const Route = createFileRoute('/settings')({ head: () => pageHead('settings'), component: () => <Dashboard view="settings" /> });
