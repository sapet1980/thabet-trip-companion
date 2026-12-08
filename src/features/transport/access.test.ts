import { describe, expect, it } from 'vitest';
import { assertCompanyEmailUnchanged, assertCompanyPhoneUnchanged, canAccessWorkspace } from './access';
import { isTrustedOrigin, ownerActivationOrigin } from './identity';

describe('Account access', () => {
  it('allows administrator access without a company', () => {
    expect(canAccessWorkspace(true, false, [])).toBe(true);
  });
  it('allows an active company with its assigned role', () => {
    expect(canAccessWorkspace(false, true, [{ active: true }])).toBe(true);
  });
  it('denies suspended companies with an existing session', () => {
    expect(canAccessWorkspace(false, true, [{ active: false }])).toBe(false);
  });
  it('does not give an unassigned account company access', () => {
    expect(canAccessWorkspace(false, false, [{ active: true }])).toBe(false);
  });
  it('prevents editing contact email from breaking login identity', () => {
    expect(() => assertCompanyEmailUnchanged('company@example.com', 'other@example.com')).toThrow();
  });
  it('prevents editing a login phone while accepting equivalent formatting', () => {
    expect(() => assertCompanyPhoneUnchanged('+201012345678', '01012345678')).not.toThrow();
    expect(() => assertCompanyPhoneUnchanged('+201012345678', '+201011111111')).toThrow();
  });
  it('accepts the published app for activation links', () => {
    expect(isTrustedOrigin('https://thabet-trip-companion.lovable.app')).toBe(true);
  });
  it('accepts this project preview for activation links', () => {
    expect(isTrustedOrigin('https://id-preview--931480bd-47df-4153-a5fe-19047e2a149f.lovable.app')).toBe(true);
  });
  it('accepts the editor preview of this project', () => {
    expect(isTrustedOrigin('https://931480bd-47df-4153-a5fe-19047e2a149f.lovableproject.com')).toBe(true);
  });
  it('rejects the old remixed-from project', () => {
    expect(isTrustedOrigin('https://route-reserve-ops.lovable.app')).toBe(false);
  });
  it('rejects external activation destinations', () => {
    expect(isTrustedOrigin('https://thabet-trip-companion.lovable.app.attacker.example')).toBe(false);
  });
  it('rejects insecure production activation destinations', () => {
    expect(isTrustedOrigin('http://thabet-trip-companion.lovable.app')).toBe(false);
  });
});
describe('Owner activation link', () => {
  it('returns to the editor preview when activation starts there', () => {
    expect(ownerActivationOrigin('https://id-preview--931480bd-47df-4153-a5fe-19047e2a149f.lovable.app')).toBe('https://id-preview--931480bd-47df-4153-a5fe-19047e2a149f.lovable.app');
  });
  it('sends unknown addresses to the published app instead of trusting them', () => {
    expect(ownerActivationOrigin('https://evil.example.com')).toBe('https://thabet-trip-companion.lovable.app');
  });
});
