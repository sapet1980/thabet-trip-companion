import { createFileRoute } from "@tanstack/react-router";
import { SignInPage } from "@/features/transport/sign-in-page";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: 'Thabet Comfort Trip | مساحة العمل' },
    { name: 'description', content: 'الوصول إلى منصة Thabet Comfort Trip لإدارة النقل وشركات السياحة والحجوزات.' },
    { property: 'og:title', content: 'Thabet Comfort Trip' },
    { property: 'og:description', content: 'مساحة العمل الآمنة لإدارة النقل السياحي وحسابات الشركات.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: SignInPage,
});
