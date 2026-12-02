import { createFileRoute } from '@tanstack/react-router';
import { Dashboard, pageHead } from '@/features/transport/dashboard';
export const Route = createFileRoute('/accounts')({ head: () => pageHead('accounts'), component: () => <Dashboard view="accounts" /> });
