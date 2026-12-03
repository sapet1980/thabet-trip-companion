import { createFileRoute } from '@tanstack/react-router';
import { SignInPage } from '@/features/transport/sign-in-page';
export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [
    { title: 'تسجيل الدخول | Thabet Comfort Trip' },
    { name: 'description', content: 'تسجيل الدخول الآمن لحساب الشركة أو المدير في Thabet Comfort Trip.' },
    { property: 'og:title', content: 'تسجيل الدخول إلى Thabet Comfort Trip' },
    { property: 'og:description', content: 'حسابات مستقلة لشركات السياحة والإدارة.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: SignInPage,
});
