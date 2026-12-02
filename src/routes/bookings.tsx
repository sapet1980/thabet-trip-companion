import { createFileRoute } from '@tanstack/react-router';
import { Dashboard, pageHead } from '@/features/transport/dashboard';
export const Route = createFileRoute('/bookings')({ head: () => pageHead('bookings'), component: () => <Dashboard view="bookings" /> });
