export const ADMIN_CREDENTIALS = {
  username: 'abuyonetim',
  password: 'abucampus2026',
};

/**
 * Validates ABÜ SKS / Management Panel login credentials.
 * Trims surrounding whitespace on username; password is case-sensitive.
 */
export function verifyAdminCredentials(username, password) {
  if (typeof username !== 'string' || typeof password !== 'string') {
    return false;
  }
  return (
    username.trim() === ADMIN_CREDENTIALS.username &&
    password === ADMIN_CREDENTIALS.password
  );
}
