// Serverless client-side 6-digit ABÜ e-mail OTP simulator.
// Uses Web Crypto (crypto.getRandomValues) for unbiased 6-digit code generation,
// enforces 120-second expiry, and invalidates codes after 3 failed attempts.

export const OTP_TTL_SECONDS = 120;
export const OTP_MAX_ATTEMPTS = 3;

export function generateSixDigitOtp() {
  const buf = new Uint32Array(1);
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(buf);
  } else {
    buf[0] = Math.floor(Math.random() * 1_000_000);
  }
  const num = buf[0] % 1_000_000;
  return String(num).padStart(6, '0');
}

export function createOtpChallenge(email, nowMs = Date.now()) {
  return {
    email: String(email || '').trim().toLowerCase(),
    code: generateSixDigitOtp(),
    createdAt: nowMs,
    expiresAt: nowMs + OTP_TTL_SECONDS * 1000,
    attempts: 0,
    invalidated: false,
  };
}

/**
 * Verifies a 6-digit OTP challenge.
 * Returns { ok, reason, nextChallenge }.
 */
export function verifyOtpChallenge(challenge, inputCode, nowMs = Date.now()) {
  if (!challenge || challenge.invalidated) {
    return {
      ok: false,
      reason: 'invalidated',
      message: 'Doğrulama kodu iptal edildi. Lütfen yeni kod isteyin.',
      nextChallenge: challenge,
    };
  }

  if (nowMs > challenge.expiresAt) {
    return {
      ok: false,
      reason: 'expired',
      message: 'Doğrulama kodunun süresi (120 sn) doldu. Lütfen yeni kod gönderin.',
      nextChallenge: { ...challenge, invalidated: true },
    };
  }

  const cleaned = String(inputCode || '').replace(/\D/g, '');
  if (cleaned.length !== 6) {
    return {
      ok: false,
      reason: 'incomplete',
      message: 'Lütfen 6 haneli doğrulama kodunun tamamını girin.',
      nextChallenge: challenge,
    };
  }

  if (cleaned === challenge.code) {
    return {
      ok: true,
      reason: 'verified',
      message: 'ABÜ e-posta doğrulaması başarılı!',
      nextChallenge: { ...challenge, invalidated: true },
    };
  }

  const nextAttempts = challenge.attempts + 1;
  const isNowInvalidated = nextAttempts >= OTP_MAX_ATTEMPTS;

  return {
    ok: false,
    reason: isNowInvalidated ? 'max_attempts' : 'mismatch',
    message: isNowInvalidated
      ? '3 kez hatalı kod girildi. Güvenlik için bu kod iptal edildi; yeni kod isteyin.'
      : `Hatalı doğrulama kodu (${OTP_MAX_ATTEMPTS - nextAttempts} deneme hakkı kaldı).`,
    nextChallenge: {
      ...challenge,
      attempts: nextAttempts,
      invalidated: isNowInvalidated,
    },
  };
}
