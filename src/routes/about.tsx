import { createFileRoute } from '@tanstack/react-router';
import { PublicPage } from '@/features/transport/public-page';

export const Route = createFileRoute('/about')({
  head: () => ({
    meta: [
      { title: 'Thabet Comfort Trip | إدارة النقل والسياحة للشركات' },
      { name: 'description', content: 'منصة عربية لشركات السياحة والنقل لإدارة الحجوزات وطلبات الموافقة والمدفوعات والتقارير. اطلب عرضًا تجريبيًا لشركتك.' },
      { property: 'og:title', content: 'Thabet Comfort Trip لشركات السياحة والنقل' },
      { property: 'og:description', content: 'مساحة عمل موحدة للحجوزات والحسابات والتقارير، مع بيانات مستقلة لكل شركة. اطلب عرضًا تجريبيًا.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: PublicPage,
});
