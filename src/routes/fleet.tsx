import { createFileRoute } from '@tanstack/react-router';
import { Dashboard, pageHead } from '@/features/transport/dashboard';
export const Route = createFileRoute('/fleet')({ head: () => pageHead('fleet'), component: () => <Dashboard view="fleet" /> });
