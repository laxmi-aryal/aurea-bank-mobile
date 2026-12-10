// Standalone in-memory prototype credential verifier only; not production cryptography.

function randomSalt() {
  if (globalThis.crypto?.getRandomValues) {
    const bytes = new Uint8Array(16);
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function digest(input) {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 0x01000193);
    h2 = Math.imul(h2 ^ (code + i), 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0)
    .toString(16)
    .padStart(8, "0")}`;
}

export const createVerifier = (value) => {
  const salt = randomSalt();
  return { salt, hash: digest(`${salt}:${value}`) };
};

export const matchesVerifier = (verifier, candidate) =>
  !!verifier &&
  typeof candidate === "string" &&
  candidate.length > 0 &&
  digest(`${verifier.salt}:${candidate}`) === verifier.hash;

export { createVerificationCode, verificationError } from "./verification.js";
