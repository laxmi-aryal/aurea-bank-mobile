export const createVerificationCode = () => ({
  code: String(Math.floor(100000 + Math.random() * 900000)),
  expiresAt: Date.now() + 5 * 60 * 1000,
});

export function verificationError(verification, entered) {
  if (!verification) return "Request a verification code first.";
  if (Date.now() >= verification.expiresAt) {
    return "This code has expired. Request a new code.";
  }
  return entered === verification.code
    ? null
    : "Enter the correct six-digit code.";
}
