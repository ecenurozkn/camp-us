import crypto from 'node:crypto';

// SHA-256(username + ":" + password) — env overrides supported in production
const DEFAULT_ADMIN_CREDENTIAL_HASH =
  'f87e87324a880ed82e991d4ae090bec612505bd181bf28dfc698ec052aa174b8';

function sha256Hex(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

export function verifyServerAdminCredentials(username, password) {
  if (typeof username !== 'string' || typeof password !== 'string') {
    return false;
  }
  const cleanUser = username.trim();
  if (!cleanUser || !password || cleanUser.length > 64 || password.length > 128) {
    return false;
  }

  const expectedHash =
    process.env.ABU_ADMIN_USERNAME && process.env.ABU_ADMIN_PASSWORD
      ? sha256Hex(
          `${process.env.ABU_ADMIN_USERNAME.trim()}:${process.env.ABU_ADMIN_PASSWORD}`
        )
      : process.env.ABU_ADMIN_HASH || DEFAULT_ADMIN_CREDENTIAL_HASH;

  const candidateHash = sha256Hex(`${cleanUser}:${password}`);

  const a = Buffer.from(candidateHash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  try {
    const body =
      typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const ok = verifyServerAdminCredentials(body.username, body.password);
    if (!ok) {
      return res.status(401).json({ ok: false });
    }
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(400).json({ ok: false });
  }
}
