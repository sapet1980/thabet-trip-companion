import { createFileRoute } from '@tanstack/react-router';
import { Dashboard, pageHead } from '@/features/transport/dashboard';
export const Route = createFileRoute('/trips')({ head: () => pageHead('trips'), component: () => <Dashboard view="trips" /> });
