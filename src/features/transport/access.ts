export function canAccessWorkspace(admin: boolean, companyRole: boolean, companies: { active: boolean }[]) {
  return admin || (companyRole && companies.some(company => company.active));
}

export function assertCompanyEmailUnchanged(current: string, requested: string) {
  if (current.toLowerCase() !== requested.toLowerCase()) {
    throw new Error('لا يمكن تغيير بريد تسجيل الدخول من بيانات الشركة');
  }
}