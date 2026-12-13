export function isAuthorizedEmail(email?: string | null): boolean {
  const allowed = process.env.ALLOWED_USER_EMAIL?.trim().toLowerCase();
  if (!allowed) return true;
  return Boolean(email && email.toLowerCase() === allowed);
}
