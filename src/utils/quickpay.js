import { QUICKPAY_LIMITS } from "../mocks/cards.js";
import { canUseCard, cardLabel } from "./cards.js";
import { formatCurrency } from "./format.js";
import { verificationError } from "./verification.js";

export { QUICKPAY_LIMITS };

export const normalizeMobile = (value) =>
  String(value || "")
    .replace(/[^\d]/g, "")
    .replace(/^00(?=9\d{8}$)/, "");

export const isMobile = (value) => /^9\d{8}$/.test(normalizeMobile(value));

export const initialQuickPay = () => ({
  cardId: null,
  phone: null,
  dailyLimit: 250,
});

export function quickPayDetails(op, bank) {
  const card = bank.cards.find(
    (c) => c.id === (op.cardId || bank.quickPay.cardId)
  );
  const rows = [];

  const subject = op.recipient
    ? `+00 ${normalizeMobile(op.recipient)}`
    : card
      ? cardLabel(card)
      : "QuickPay";

  const hasSingleAmount = ["send", "request"].includes(op.action);

  if (op.action === "link") {
    rows.push(
      ["Mobile", `+00 ${normalizeMobile(op.phone)}`],
      ["Linked card", subject]
    );
  }
  if (hasSingleAmount) {
    rows.push(
      [op.action === "send" ? "Recipient" : "Request from", subject],
      ["Method", "QuickPay"],
      ...(op.note ? [["Description", op.note]] : [])
    );
  }
  if (op.action === "limit") {
    rows.push(["Daily send limit", formatCurrency(op.limit)]);
  }

  const actionMeta = {
    link: ["Link mobile number", "QuickPay linked"],
    unlink: ["Unlink QuickPay", "QuickPay unlinked"],
    send: ["Send with QuickPay", "Money sent"],
    request: ["Request money", "Money request created"],
    limit: ["Update QuickPay limit", "QuickPay limit updated"],
    cancelRequest: ["Cancel money request", "Money request cancelled"],
  }[op.action];

  if (!actionMeta) return null;
  if (op.action === "cancelRequest") {
    rows.push(["Request reference", op.requestId]);
  }

  return {
    title: actionMeta[0],
    success: actionMeta[1],
    subject,
    amount: hasSingleAmount ? op.amount : null,
    rows,
    direction: op.action === "send" ? -1 : 0,
    category: "QuickPay",
    status: op.action === "request" ? "Pending" : "Completed",
  };
}

export function validateQuickPay(op, bank, now = Date.now()) {
  const setup = bank.quickPay;

  if (op.action === "link") {
    if (!canUseCard(bank.cards.find((c) => c.id === op.cardId))) {
      return "Choose an active card.";
    }
    if (!isMobile(op.phone)) {
      return "Enter a valid mobile number.";
    }
    if (
      op.verification?.phone !== normalizeMobile(op.phone) ||
      op.verification?.cardId !== op.cardId
    ) {
      return "Request a verification code for this mobile number and card.";
    }
    return verificationError(op.verification, op.code);
  }

  if (op.action === "cancelRequest") {
    const isPending = bank.receipts.some(
      (r) =>
        r.id === op.requestId &&
        r.kind === "quickpay" &&
        r.action === "request" &&
        r.status === "Pending"
    );
    return isPending ? null : "This request is no longer pending.";
  }

  if (!setup.cardId) return "Link an active card to QuickPay first.";
  if (op.action === "unlink") return null;
  if (op.action === "limit") {
    return QUICKPAY_LIMITS.includes(op.limit)
      ? null
      : "Choose a valid QuickPay limit.";
  }

  const card = bank.cards.find((c) => c.id === setup.cardId);
  if (!canUseCard(card)) {
    return "Your linked card is unavailable. Unfreeze it or link another card.";
  }

  if (!isMobile(op.recipient) || normalizeMobile(op.recipient) === setup.phone) {
    return "Enter a different mobile number.";
  }
  if (op.action === "request") {
    return op.amount <= 500 ? null : "The maximum request is €500.";
  }
  if (op.action === "send") {
    const day = new Date(now).toDateString();
    const spent = bank.receipts
      .filter(
        (r) =>
          r.kind === "quickpay" &&
          r.action === "send" &&
          new Date(r.date).toDateString() === day
      )
      .reduce((sum, r) => sum + r.amount, 0);

    const effectiveLimit = Math.min(setup.dailyLimit, card.dailyLimit);
    return Math.round((spent + op.amount) * 100) > effectiveLimit * 100
      ? "This payment exceeds your remaining daily QuickPay limit."
      : null;
  }

  return "Choose a supported action.";
}

export function applyQuickPay(op, bank) {
  if (op.action === "link") {
    return {
      ...bank,
      quickPay: {
        ...bank.quickPay,
        cardId: op.cardId,
        phone: normalizeMobile(op.phone),
      },
    };
  }
  if (op.action === "unlink") return { ...bank, quickPay: initialQuickPay() };
  if (op.action === "limit") {
    return { ...bank, quickPay: { ...bank.quickPay, dailyLimit: op.limit } };
  }
  if (op.action === "cancelRequest") {
    return {
      ...bank,
      receipts: bank.receipts.map((r) =>
        r.id === op.requestId ? { ...r, status: "Cancelled" } : r
      ),
    };
  }
  return bank;
}
