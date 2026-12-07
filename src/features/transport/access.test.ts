import { describe, expect, it } from 'vitest';
import { assertCompanyEmailUnchanged, assertCompanyPhoneUnchanged, canAccessWorkspace } from './access';
import { isTrustedOrigin } from './identity';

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
    expect(isTrustedOrigin('https://route-reserve-ops.lovable.app')).toBe(true);
  });
  it('rejects external activation destinations', () => {
    expect(isTrustedOrigin('https://route-reserve-ops.lovable.app.attacker.example')).toBe(false);
  });
  it('rejects insecure production activation destinations', () => {
    expect(isTrustedOrigin('http://route-reserve-ops.lovable.app')).toBe(false);
  });
});