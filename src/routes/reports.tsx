import { createFileRoute } from '@tanstack/react-router';
import { Dashboard, pageHead } from '@/features/transport/dashboard';
export const Route = createFileRoute('/reports')({ head: () => pageHead('reports'), component: () => <Dashboard view="reports" /> });
