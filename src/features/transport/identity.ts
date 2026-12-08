export const APP_NAME = 'Thabet Comfort Trip';
export const OWNER_EMAIL = 'sapet1980@gmail.com';

const PROJECT_ID = '931480bd-47df-4153-a5fe-19047e2a149f';
export const PUBLISHED_ORIGIN = 'https://thabet-trip-companion.lovable.app';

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
      ].includes(url.hostname)) ||
      (url.protocol === 'https:' && (url.hostname.endsWith('.lovable.app') || url.hostname.endsWith('.lovableproject.com')) && (url.hostname.split('.')[0] ?? '').includes(PROJECT_ID))
    );
  } catch {
    return false;
  }
}
/** Where the owner's activation link returns: the caller's own address when it belongs to this project, otherwise the published app. */
export function ownerActivationOrigin(value: string) {
  return isTrustedOrigin(value) ? new URL(value).origin : PUBLISHED_ORIGIN;
}
