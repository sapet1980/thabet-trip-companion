export function canAccessWorkspace(admin: boolean, companyRole: boolean, companies: { active: boolean }[]) {
  return admin || (companyRole && companies.some(company => company.active));
}

import { normalizeCompanyPhone } from './company-contact';

export function assertCompanyEmailUnchanged(current: string, requested: string) {
  if (current.toLowerCase() !== requested.toLowerCase()) {
    throw new Error('لا يمكن تغيير بريد تسجيل الدخول من بيانات الشركة');
  }
}

export function assertCompanyPhoneUnchanged(current: string, requested: string) {
  if (!current && !requested) return;
  if (!current || !requested || normalizeCompanyPhone(current) !== normalizeCompanyPhone(requested)) {
    throw new Error('لا يمكن تغيير موبايل تسجيل الدخول من بيانات الشركة');
  }
}
