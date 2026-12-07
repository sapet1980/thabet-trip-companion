import { describe, expect, it } from 'vitest';
import { companyUsername, isPhoneIdentifier, normalizeCompanyPhone } from './company-contact';

describe('Company contact access', () => {
  it('turns an Egyptian local mobile into an international login number', () => {
    expect(normalizeCompanyPhone('01012345678')).toBe('+201012345678');
  });
  it('accepts an international mobile and removes spaces', () => {
    expect(normalizeCompanyPhone('+20 101 234 5678')).toBe('+201012345678');
  });
  it('rejects a malformed mobile number', () => {
    expect(() => normalizeCompanyPhone('123')).toThrow('رقم موبايل صحيح');
  });
  it('distinguishes a phone login from an email or username', () => {
    expect(isPhoneIdentifier('01012345678')).toBe(true);
    expect(isPhoneIdentifier('company@example.com')).toBe(false);
    expect(isPhoneIdentifier('company_user')).toBe(false);
  });
  it('generates a valid unique username without asking the administrator for one', () => {
    expect(companyUsername('123e4567-e89b-42d3-a456-426614174000')).toBe('company_123e4567e89b42d3a456');
  });
});
