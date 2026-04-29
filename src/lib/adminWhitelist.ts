// ─── Admin Email Whitelist ────────────────────────────────────────────────
// Only emails listed here can authenticate as Admin.
// These emails are BLOCKED from being used as normal user accounts.

export const ADMIN_EMAILS: string[] = [
  'admin1@nyayasetu.in',
  'admin2@nyayasetu.in',
  'admin@nyayasetu.in',
  'superadmin@nyayasetu.in',
];

export function isAdminEmail(email: string): boolean {
  return ADMIN_EMAILS.includes(email.toLowerCase().trim());
}
