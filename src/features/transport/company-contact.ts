export type CompanyContactMethod = 'email' | 'phone';

/** Accept Egyptian local mobile numbers and international E.164 numbers. */
export function normalizeCompanyPhone(raw: string) {
  const value = raw.trim().replace(/[\s().-]/g, '');
  if (/^01[0125]\d{8}$/.test(value)) return `+20${value.slice(1)}`;
  if (/^\+[1-9]\d{7,14}$/.test(value)) return value;
  throw new Error('اكتب رقم موبايل صحيح، مثل 01012345678 أو +201012345678');
}

export function isPhoneIdentifier(raw: string) {
  return /^\+?[\d\s().-]+$/.test(raw.trim()) && raw.replace(/\D/g, '').length >= 8;
}

export function companyUsername(userId: string) {
  return `company_${userId.replaceAll('-', '').slice(0, 20)}`;
}
