export const APP_NAME = 'Thabet Comfort Trip';
export const OWNER_EMAIL = 'sapet1980@gmail.com';

export function isTrustedOrigin(value: string) {
  try {
    const url = new URL(value);
    return url.origin === value && (
      (url.hostname === 'localhost' && url.protocol === 'http:') ||
      (url.protocol === 'https:' && [
        'thabet-trip-companion.lovable.app',
        'id-preview--931480bd-47df-4153-a5fe-19047e2a149f.lovable.app',
        '931480bd-47df-4153-a5fe-19047e2a149f.lovable.app',
        'project--931480bd-47df-4153-a5fe-19047e2a149f.lovable.app',
        'project--931480bd-47df-4153-a5fe-19047e2a149f-dev.lovable.app',
      ].includes(url.hostname))
    );
  } catch {
    return false;
  }
}