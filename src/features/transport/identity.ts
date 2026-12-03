export const APP_NAME = 'Thabet Comfort Trip';
export const OWNER_EMAIL = 'sapet1980@gmail.com';

export function isTrustedOrigin(value: string) {
  try {
    const url = new URL(value);
    return url.origin === value && (
      (url.hostname === 'localhost' && url.protocol === 'http:') ||
      (url.protocol === 'https:' && [
        'route-reserve-ops.lovable.app',
        'id-preview--0acde872-e90c-47aa-ab61-81f222d7e839.lovable.app',
        '0acde872-e90c-47aa-ab61-81f222d7e839.lovable.app',
        'project--0acde872-e90c-47aa-ab61-81f222d7e839.lovable.app',
        'project--0acde872-e90c-47aa-ab61-81f222d7e839-dev.lovable.app',
      ].includes(url.hostname))
    );
  } catch {
    return false;
  }
}