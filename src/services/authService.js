import { DEFAULT_USER, SEED_PASSWORD } from "../mocks/accounts.js";
import { createInitialNotifications } from "../mocks/notifications.js";
import { createInitialTransactions } from "../mocks/transactions.js";
import { initialBank } from "../utils/banking.js";
import { formatIban } from "../utils/format.js";
import { completeIdentityCapture } from "../utils/identity.js";
import {
  createVerifier,
  matchesVerifier,
  verificationError,
} from "../utils/localCredentials.js";
import { normalizeMobile } from "../utils/quickpay.js";
import { declarationReady, documentsReady } from "../utils/onboarding.js";
import {
  normalizeAcademicIdentifier,
  validateAcademicEmail,
  validateContactEmail,
  validateNif,
  validatePassword,
  validatePhone,
  validatePin,
  validatePostalCode,
} from "../utils/validation.js";

const DEFAULT_DELAY_MS = 380;

const delay = (ms = DEFAULT_DELAY_MS) =>
  ms > 0 ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();

const normalize = (value) => String(value || "").trim().toLowerCase();

let accountCounter = 100;

export const nextEntityId = (prefix) => `${prefix}${++accountCounter}`;

export function createNotificationRecord(data) {
  return { id: nextEntityId("n"), date: Date.now(), read: false, ...data };
}

function createAccountRecord(
  user,
  bank,
  password,
  pin = null,
  notifications = []
) {
  return {
    user,
    bank,
    notifications,
    password,
    pin,
    biometricEnabled: false,
    preferences: { transactions: true, support: true },
  };
}

export function createSeedAccount(now = Date.now()) {
  return createAccountRecord(
    DEFAULT_USER,
    initialBank(createInitialTransactions(now)),
    createVerifier(SEED_PASSWORD),
    null,
    createInitialNotifications(now)
  );
}

export function createAuthStore(now = Date.now()) {
  const seed = createSeedAccount(now);
  return new Map([[normalize(DEFAULT_USER.username), seed]]);
}

export function findAccountInStore(store, identifier) {
  const value = normalizeAcademicIdentifier(identifier);
  if (!value) return null;
  return (
    [...store.values()].find(({ user }) =>
      [user.username, user.memberId, user.email].some(
        (item) => normalizeAcademicIdentifier(item) === value
      )
    ) || null
  );
}

export function accountExistsInStore(store, username, email, nif) {
  return (
    !!findAccountInStore(store, username) ||
    !!findAccountInStore(store, email) ||
    !!findAccountInStore(store, email.split("@")[0]) ||
    [...store.values()].some(({ user }) => user.nif === nif)
  );
}

export function verifyRecoveryContactInStore(store, identifier, contact) {
  const found = findAccountInStore(store, identifier);
  return (
    !!found &&
    [found.user.email, found.user.contactEmail].some(
      (email) =>
        normalizeAcademicIdentifier(email) ===
        normalizeAcademicIdentifier(contact)
    )
  );
}

export async function signInRequest(
  store,
  identifier,
  password,
  { delayMs = DEFAULT_DELAY_MS } = {}
) {
  await delay(delayMs);
  const found = findAccountInStore(store, identifier);
  if (!found || !matchesVerifier(found.password, password)) {
    return { error: "Incorrect student/staff ID or password." };
  }
  return { account: found };
}

export async function registerAccountRequest(
  store,
  signupDraft,
  declaration,
  { delayMs = 420 } = {}
) {
  await delay(delayMs);

  if (!completeIdentityCapture(signupDraft.identityCapture)) {
    return { error: "Complete the live identity recording first." };
  }
  if (!documentsReady(signupDraft)) {
    return { error: "Attach the required supporting documents first." };
  }
  if (!declarationReady(signupDraft, declaration)) {
    return { error: "Sign the account-opening declaration first." };
  }
  if (
    validateAcademicEmail(signupDraft.email, signupDraft.role) ||
    validateNif(signupDraft.nif) ||
    validatePhone(signupDraft.phone) ||
    !signupDraft.fullName?.trim() ||
    !signupDraft.school
  ) {
    return { error: "Complete the academic and personal information first." };
  }
  if (
    !signupDraft.password ||
    !signupDraft.pin ||
    !signupDraft.username ||
    !signupDraft.email ||
    !signupDraft.nif
  ) {
    return { error: "Complete the personal and security information first." };
  }
  if (
    accountExistsInStore(
      store,
      signupDraft.username,
      signupDraft.email,
      signupDraft.nif
    )
  ) {
    return { error: "An account already exists for these details." };
  }

  const user = {
    ...DEFAULT_USER,
    fullName: signupDraft.fullName.trim(),
    username: signupDraft.username.trim(),
    memberId: signupDraft.email.split("@")[0],
    email: signupDraft.email.trim(),
    contactEmail: signupDraft.email.trim(),
    nif: signupDraft.nif,
    role: signupDraft.role,
    school: signupDraft.school || DEFAULT_USER.school,
    phone: signupDraft.phone,
    accountType: `${signupDraft.role} Account`,
    iban: formatIban("PT500000" + String(++accountCounter).padStart(17, "0")),
    city: "",
    address: "",
    postalCode: "",
    photo: null,
    academicRecordSource: signupDraft.recordReused
      ? "Local academic record"
      : "Applicant documents",
    applicationSignedAt: Date.now(),
    verificationStatus: "Pending verification",
  };

  const created = createAccountRecord(
    user,
    initialBank([], {
      newAccount: true,
      cardSequence: accountCounter * 1000,
      affiliationOnFile: true,
    }),
    signupDraft.password,
    signupDraft.pin,
    [
      createNotificationRecord({
        type: "info",
        title: "Account verification pending",
        message:
          "Aurea Bank is reviewing your application. You can explore your dashboard while verification is in progress.",
      }),
    ]
  );

  store.set(normalize(user.username), created);
  return { account: created };
}

export async function recoverPasswordRequest(
  store,
  identifier,
  contact,
  password,
  verification,
  code,
  { delayMs = DEFAULT_DELAY_MS } = {}
) {
  await delay(delayMs);

  if (!verifyRecoveryContactInStore(store, identifier, contact)) {
    return { error: "The account details do not match." };
  }
  if (
    verification?.identifier !== normalize(identifier) ||
    verification?.contact !== normalize(contact)
  ) {
    return { error: "Request a new verification code." };
  }
  const codeError = verificationError(verification, code);
  if (codeError) return { error: codeError };

  const passwordError = validatePassword(password);
  if (passwordError) return { error: passwordError };

  const found = findAccountInStore(store, identifier);
  const updated = {
    ...found,
    password: createVerifier(password),
    biometricEnabled: false,
    notifications: [
      createNotificationRecord({
        type: "security",
        title: "Password reset",
        message: "Your account password has been reset.",
      }),
      ...found.notifications,
    ],
  };

  store.set(normalize(found.user.username), updated);
  return { account: updated };
}

export async function changePasswordRequest(
  account,
  currentPassword,
  newPassword,
  { delayMs = 320 } = {}
) {
  await delay(delayMs);

  if (!matchesVerifier(account?.password, currentPassword)) {
    return { error: "Incorrect current password." };
  }
  const error = validatePassword(newPassword);
  if (error) return { error };
  if (newPassword === currentPassword) {
    return { error: "Choose a different password." };
  }

  return {
    account: {
      ...account,
      password: createVerifier(newPassword),
      notifications: [
        createNotificationRecord({
          type: "security",
          title: "Password changed",
          message: "Your account password has been updated.",
        }),
        ...account.notifications,
      ],
    },
  };
}

export async function changePinRequest(
  account,
  currentSecret,
  newPin,
  reset = false,
  { delayMs = 320 } = {}
) {
  await delay(delayMs);

  const usePassword = reset || !account?.pin;
  const validCurrent = usePassword
    ? matchesVerifier(account?.password, currentSecret)
    : matchesVerifier(account?.pin, currentSecret);

  if (!validCurrent) {
    return {
      error: usePassword
        ? "Incorrect account password."
        : "Incorrect current PIN.",
    };
  }
  const error = validatePin(newPin);
  if (error) return { error };
  if (matchesVerifier(account?.pin, newPin)) {
    return { error: "Choose a different PIN." };
  }

  return {
    account: {
      ...account,
      pin: createVerifier(newPin),
      biometricEnabled: false,
      notifications: [
        createNotificationRecord({
          type: "security",
          title: "Banking PIN updated",
          message: "Your banking PIN has been updated.",
        }),
        ...account.notifications,
      ],
    },
  };
}

export async function updateContactDetailsRequest(
  account,
  details,
  password,
  verification,
  code,
  { delayMs = 350 } = {}
) {
  await delay(delayMs);

  if (!matchesVerifier(account?.password, password)) {
    return { error: "Incorrect account password." };
  }

  const { contactEmail, phone, address, postalCode, city } = details;
  const error =
    validateContactEmail(contactEmail) ||
    validatePhone(phone) ||
    validatePostalCode(postalCode);
  if (error) return { error };

  if (
    contactEmail !== account.user.contactEmail ||
    phone !== account.user.phone
  ) {
    if (
      verification?.contactEmail !== contactEmail ||
      verification?.phone !== phone
    ) {
      return {
        error: "Request a verification code for your updated contact details.",
      };
    }
    const codeError = verificationError(verification, code);
    if (codeError) return { error: codeError };
  }

  return {
    account: {
      ...account,
      user: {
        ...account.user,
        contactEmail,
        phone,
        address,
        postalCode,
        city,
      },
      bank:
        normalizeMobile(phone) !== normalizeMobile(account.user.phone)
          ? {
              ...account.bank,
              quickPay: { cardId: null, phone: null, dailyLimit: 250 },
            }
          : account.bank,
      notifications: [
        createNotificationRecord({
          type: "security",
          title: "Contact details updated",
          message: "Your account contact information has been updated.",
        }),
        ...account.notifications,
      ],
    },
  };
}
