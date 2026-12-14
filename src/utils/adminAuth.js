// Client-side SKS Admin authentication helper.
// Calls Vercel Serverless /api/admin-auth first, and uses SHA-256 digest fallback
// so no plaintext password is ever bundled into the browser JavaScript.

const EXPECTED_CREDENTIAL_SHA256 =
  'f87e87324a880ed82e991d4ae090bec612505bd181bf28dfc698ec052aa174b8';

async function sha256BrowserHex(text) {
  const encoded = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyAdminCredentials(username, password) {
  if (typeof username !== 'string' || typeof password !== 'string') {
    return false;
  }
  const cleanUser = username.trim();
  if (!cleanUser || !password || cleanUser.length > 64 || password.length > 128) {
    return false;
  }

  // 1. Try server-side verification endpoint (/api/admin-auth) when running in browser
  if (typeof fetch === 'function' && typeof window !== 'undefined') {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUser, password }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.status === 200) return true;
      if (res.status === 401) return false;
    } catch {
      // Fallback to Web Crypto SHA-256 verification when API endpoint is unavailable (e.g. static preview)
    }
  }

  // 2. Offline / static fallback using SHA-256 digest (zero plaintext password in bundle)
  try {
    const candidateHash = await sha256BrowserHex(`${cleanUser}:${password}`);
    return candidateHash === EXPECTED_CREDENTIAL_SHA256;
  } catch {
    return false;
  }
}
