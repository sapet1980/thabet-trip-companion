import { describe, expect, it } from 'vitest';
import { demoRequestSchema } from './demo-request';

const validRequest = {
  companyName: 'شركة النيل للسياحة',
  contactName: 'أحمد محمد',
  email: 'AHMED@EXAMPLE.COM',
  phone: '+20 100 000 0000',
  fleetSize: '6-20',
  message: 'نريد متابعة الحجوزات والحسابات.',
  website: '',
};

describe('demo request validation', () => {
  it('accepts and trims a complete company enquiry', () => {
    const result = demoRequestSchema.parse({ ...validRequest, companyName: '  شركة النيل للسياحة  ' });
    expect(result.companyName).toBe('شركة النيل للسياحة');
    expect(result.fleetSize).toBe('6-20');
  });

  it('rejects an invalid contact email', () => {
    expect(demoRequestSchema.safeParse({ ...validRequest, email: 'not-an-email' }).success).toBe(false);
  });

  it('rejects messages longer than 1000 characters', () => {
    expect(demoRequestSchema.safeParse({ ...validRequest, message: 'أ'.repeat(1001) }).success).toBe(false);
  });

  it('allows an empty optional phone number', () => {
    expect(demoRequestSchema.safeParse({ ...validRequest, phone: '' }).success).toBe(true);
  });
});
