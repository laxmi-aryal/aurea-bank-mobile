import * as React from "react";
import { DEFAULT_USER } from "../mocks/accounts";
import {
  accountExistsInStore,
  changePasswordRequest,
  changePinRequest,
  createAuthStore,
  createNotificationRecord,
  recoverPasswordRequest,
  registerAccountRequest,
  signInRequest,
  updateContactDetailsRequest,
  verifyRecoveryContactInStore,
} from "../services/authService";
import {
  executeOperationRequest,
  submitSupportTicketRequest,
} from "../services/bankService";
import { createVerifier, matchesVerifier } from "../utils/localCredentials";
import { discardIdentityRecording } from "../utils/recordIdentity";
import { validatePin } from "../utils/validation";

const BankContext = React.createContext(null);

const normalize = (value) => String(value || "").trim().toLowerCase();

export function BankProvider({ children }) {
  const accounts = React.useRef(null);
  if (!accounts.current) {
    accounts.current = createAuthStore();
  }

  const active = React.useRef(null);
  const [account, setAccount] = React.useState(null);
  const [signupDraft, setSignupDraft] = React.useState({});
  const [rememberedId, setRememberedId] = React.useState("");
  const [showVerificationNotice, setShowVerificationNotice] =
    React.useState(false);

  const persistAccount = (updated) => {
    accounts.current.set(normalize(updated.user.username), updated);
    active.current = updated;
    setAccount(updated);
    return updated;
  };

  const updateAccount = (change) => {
    if (!active.current) return null;
    return persistAccount(change(active.current));
  };

  const addNotification = (notification) => {
    updateAccount((current) => ({
      ...current,
      notifications: [
        createNotificationRecord(notification),
        ...current.notifications,
      ],
    }));
  };

  const signIn = async (identifier, password, remember = false) => {
    const result = await signInRequest(accounts.current, identifier, password);
    if (result.error) return result.error;
    active.current = result.account;
    setAccount(result.account);
    setShowVerificationNotice(false);
    setRememberedId(remember ? identifier.trim() : "");
    setSignupDraft({});
    return null;
  };

  const signOut = () => {
    active.current = null;
    setAccount(null);
    setShowVerificationNotice(false);
    setSignupDraft({});
  };

  const updateSignupDraft = (values) =>
    setSignupDraft((draft) => {
      if (
        Object.hasOwn(values, "identityCapture") &&
        draft.identityCapture?.uri !== values.identityCapture?.uri
      ) {
        discardIdentityRecording(draft.identityCapture?.uri);
      }
      return { ...draft, ...values };
    });

  const setSignupCredentials = (password, pin) =>
    updateSignupDraft({
      password: createVerifier(password),
      pin: createVerifier(pin),
      identityCapture: null,
    });

  const accountExists = (username, email, nif) =>
    accountExistsInStore(accounts.current, username, email, nif);

  const completeSignup = async (declaration) => {
    const result = await registerAccountRequest(
      accounts.current,
      signupDraft,
      declaration
    );
    if (result.error) return result.error;

    active.current = result.account;
    setAccount(result.account);
    setShowVerificationNotice(true);
    discardIdentityRecording(signupDraft.identityCapture?.uri);
    setSignupDraft({});
    return null;
  };

  const dismissVerificationNotice = () => setShowVerificationNotice(false);

  const verifyPassword = (password) =>
    matchesVerifier(active.current?.password, password);

  const verifyPin = (pin) => matchesVerifier(active.current?.pin, pin);

  const setInitialPin = (pin) => {
    if (!active.current || active.current.pin || validatePin(pin)) return false;
    updateAccount((current) => ({ ...current, pin: createVerifier(pin) }));
    return true;
  };

  const changePassword = async (currentPassword, newPassword) => {
    const result = await changePasswordRequest(
      active.current,
      currentPassword,
      newPassword
    );
    if (result.error) return result.error;
    persistAccount(result.account);
    return null;
  };

  const changePin = async (currentSecret, newPin, reset = false) => {
    const result = await changePinRequest(
      active.current,
      currentSecret,
      newPin,
      reset
    );
    if (result.error) return result.error;
    persistAccount(result.account);
    return null;
  };

  const verifyRecoveryContact = (identifier, contact) =>
    verifyRecoveryContactInStore(accounts.current, identifier, contact);

  const recoverPassword = async (
    identifier,
    contact,
    password,
    verification,
    code
  ) => {
    const result = await recoverPasswordRequest(
      accounts.current,
      identifier,
      contact,
      password,
      verification,
      code
    );
    return result.error || null;
  };

  const updateContactDetails = async (details, password, verification, code) => {
    const result = await updateContactDetailsRequest(
      active.current,
      details,
      password,
      verification,
      code
    );
    if (result.error) return result.error;
    persistAccount(result.account);
    return null;
  };

  const updateProfilePhoto = (photo) =>
    updateAccount((current) => ({
      ...current,
      user: { ...current.user, photo },
    }));

  const setBiometricEnabled = (enabled) => {
    if (enabled && !active.current?.pin) return false;
    updateAccount((current) => ({ ...current, biometricEnabled: enabled }));
    addNotification({
      type: "security",
      title: "Security preferences updated",
      message: `Biometric confirmations ${enabled ? "enabled" : "disabled"}.`,
    });
    return true;
  };

  const setNotificationPreference = (key, value) => {
    if (["transactions", "support"].includes(key)) {
      updateAccount((current) => ({
        ...current,
        preferences: { ...current.preferences, [key]: value },
      }));
    }
  };

  const completeOperation = async (operation) => {
    const result = await executeOperationRequest(active.current, operation);
    if (result.error) return result;
    if (!result.alreadyCompleted) {
      persistAccount(result.account);
    }
    return { receipt: result.receipt };
  };

  const submitTicket = async ({ topic, message }) => {
    const result = await submitSupportTicketRequest(active.current, {
      topic,
      message,
    });
    persistAccount(result.account);
    return result.ticket;
  };

  const updateNotifications = (change) =>
    updateAccount((current) => ({
      ...current,
      notifications: change(current.notifications),
    }));

  const markNotificationRead = (id) =>
    updateNotifications((list) =>
      list.map((item) => (item.id === id ? { ...item, read: true } : item))
    );

  const markAllNotificationsRead = () =>
    updateNotifications((list) =>
      list.map((item) => ({ ...item, read: true }))
    );

  const removeNotification = (id) =>
    updateNotifications((list) => list.filter((item) => item.id !== id));

  const clearNotifications = () => updateNotifications(() => []);

  const current =
    account || accounts.current.get(normalize(DEFAULT_USER.username));

  const value = {
    user: current.user,
    bank: current.bank,
    balance: current.bank.balance,
    transactions: current.bank.transactions,
    notifications: current.notifications,
    unreadCount: current.notifications.filter((item) => !item.read).length,
    isSignedIn: !!account,
    showVerificationNotice,
    dismissVerificationNotice,
    signupDraft,
    rememberedId,
    hasPin: !!account?.pin,
    biometricEnabled: account?.biometricEnabled || false,
    preferences: current.preferences,
    signIn,
    signOut,
    updateSignupDraft,
    setSignupCredentials,
    accountExists,
    completeSignup,
    verifyPassword,
    verifyPin,
    setInitialPin,
    changePassword,
    changePin,
    verifyRecoveryContact,
    recoverPassword,
    updateContactDetails,
    updateProfilePhoto,
    setBiometricEnabled,
    setNotificationPreference,
    completeOperation,
    submitTicket,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    removeNotification,
    clearNotifications,
  };

  return <BankContext.Provider value={value}>{children}</BankContext.Provider>;
}

export function useBank() {
  const context = React.useContext(BankContext);
  if (!context) throw new Error("useBank must be used inside <BankProvider>");
  return context;
}
