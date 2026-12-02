import { createFileRoute } from '@tanstack/react-router';
import { Dashboard, pageHead } from '@/features/transport/dashboard';
export const Route = createFileRoute('/companies')({ head: () => pageHead('companies'), component: () => <Dashboard view="companies" /> });
