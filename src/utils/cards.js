import {
  CARD_ACTIONS,
  CARD_LIMITS,
  CARD_OPTIONS,
  CARD_PREFERENCES,
} from "../mocks/cards.js";
import { INITIAL_CARD_SEQUENCE } from "../mocks/accounts.js";
import { formatCurrency } from "./format.js";

export { CARD_ACTIONS, CARD_LIMITS, CARD_OPTIONS };

const cardName = (card) =>
  card.type === "virtual" ? "Virtual Debit" : "Campus Debit";

export const maskedCardNumber = (card) => `••••  ••••  ••••  ${card.last4}`;
export const cardLabel = (card) => `${cardName(card)} · ••${card.last4}`;
export const canUseCard = (card) => card?.status === "Active";

function createCardRecord(id, type, sequence, status = "Active") {
  const sequenceText = String(sequence).padStart(12, "0").slice(-12);
  const pan = `0000${sequenceText}`;
  const expiry = new Date();
  expiry.setFullYear(expiry.getFullYear() + 4);

  return {
    id,
    type,
    status,
    number: pan.match(/.{4}/g).join(" "),
    last4: pan.slice(-4),
    expiry: `${String(expiry.getMonth() + 1).padStart(2, "0")}/${String(
      expiry.getFullYear()
    ).slice(-2)}`,
    securityCode: String((sequence * 137) % 1000).padStart(3, "0"),
    dailyLimit: type === "virtual" ? 250 : 500,
    online: true,
    contactless: type === "physical",
    international: false,
  };
}

export function initialCards(newAccount) {
  return newAccount
    ? []
    : [createCardRecord("campus-debit", "physical", INITIAL_CARD_SEQUENCE)];
}

export function cardDetails(op, bank) {
  const card = bank.cards.find((item) => item.id === op.cardId);
  const title = CARD_ACTIONS[op.action];
  if (!title) return null;

  const isCreation = ["virtual", "physical"].includes(op.action);
  const subject = isCreation
    ? CARD_OPTIONS.find((x) => x.id === op.action)?.title
    : card
      ? cardLabel(card)
      : "Card";

  const rows = [["Card", subject]];

  if (op.action === "limit") {
    rows.push(["Daily limit", formatCurrency(op.limit)]);
  }
  if (op.action === "preferences") {
    rows.push([
      CARD_PREFERENCES[op.preference] || "Control",
      op.enabled ? "Enabled" : "Disabled",
    ]);
  }
  if (op.action === "replace") {
    const reasons = {
      damaged: "Damaged card",
      lost: "Lost card",
      stolen: "Stolen card",
    };
    rows.push(["Replacement reason", reasons[op.reason] || ""]);
  }
  if (["physical", "replace"].includes(op.action)) {
    rows.push(["Delivery address", op.address || ""]);
  }

  const submitted = ["physical", "replace"].includes(op.action);
  const successMessages = {
    freeze: "Card frozen",
    unfreeze: "Card unfrozen",
    close: "Card cancelled",
    replace: "Replacement requested",
    preferences: "Card controls updated",
    limit: "Card limit updated",
    virtual: "Virtual card created",
    physical: "Card application submitted",
  };

  return {
    title,
    subject,
    rows,
    category: "Card management",
    direction: 0,
    amount: null,
    status: submitted ? "Submitted" : "Completed",
    success: successMessages[op.action],
  };
}

export function validateCardOperation(op, bank) {
  const card = bank.cards.find((item) => item.id === op.cardId);

  if (op.action === "virtual") {
    const activeVirtualCount = bank.cards.filter(
      (item) => item.type === "virtual" && item.status !== "Cancelled"
    ).length;
    if (activeVirtualCount >= 3) {
      return "You can have up to three active or frozen virtual cards.";
    }
    return null;
  }

  if (op.action === "physical") {
    if (
      bank.cards.some(
        (item) => item.type === "physical" && item.status !== "Cancelled"
      )
    ) {
      return "You already have a physical card or an active request. Use replacement if needed.";
    }
    if (
      typeof op.address !== "string" ||
      op.address.trim().length < 12 ||
      op.address.length > 220
    ) {
      return "Enter a complete delivery address.";
    }
    return null;
  }

  if (!card || card.status === "Cancelled") return "This card is unavailable.";
  if (op.action === "freeze" && card.status !== "Active") {
    return "Only active cards can be frozen.";
  }
  if (op.action === "unfreeze" && card.status !== "Frozen") {
    return "This card is not frozen.";
  }
  if (
    op.action === "replace" &&
    (!["damaged", "lost", "stolen"].includes(op.reason) ||
      card.type !== "physical" ||
      !["Active", "Frozen"].includes(card.status) ||
      typeof op.address !== "string" ||
      op.address.trim().length < 12 ||
      op.address.length > 220)
  ) {
    return "Choose an existing physical card and enter a complete delivery address.";
  }
  if (
    ["preferences", "limit"].includes(op.action) &&
    !["Active", "Frozen"].includes(card.status)
  ) {
    return "Card controls are available after the card has been issued.";
  }
  if (op.action === "limit" && !CARD_LIMITS.includes(op.limit)) {
    return "Choose a valid daily card limit.";
  }
  if (
    op.action === "preferences" &&
    (!(op.preference in CARD_PREFERENCES) ||
      typeof op.enabled !== "boolean" ||
      (card.type === "virtual" && op.preference === "contactless"))
  ) {
    return "Choose a supported card control.";
  }

  return null;
}

export function applyCardOperation(op, bank) {
  let cards = bank.cards;
  let quickPay = bank.quickPay;

  if (["virtual", "physical", "replace"].includes(op.action)) {
    const type = op.action === "virtual" ? "virtual" : "physical";
    const sequence = (bank.cardSequence || INITIAL_CARD_SEQUENCE) + 1;
    const card = createCardRecord(
      op.id,
      type,
      sequence,
      type === "physical" ? "Requested" : "Active"
    );

    if (type === "physical") card.address = op.address;
    if (op.action === "replace") {
      cards = cards.map((item) =>
        item.id === op.cardId ? { ...item, status: "Cancelled" } : item
      );
    }
    cards = [...cards, card];
    if (op.action === "replace" && quickPay.cardId === op.cardId) {
      quickPay = { cardId: null, phone: null, dailyLimit: 250 };
    }

    return { ...bank, cards, quickPay, cardSequence: sequence };
  }

  cards = cards.map((item) => {
    if (item.id !== op.cardId) return item;
    switch (op.action) {
      case "freeze":
        return { ...item, status: "Frozen" };
      case "unfreeze":
        return { ...item, status: "Active" };
      case "close":
        return { ...item, status: "Cancelled" };
      case "limit":
        return { ...item, dailyLimit: op.limit };
      case "preferences":
        return { ...item, [op.preference]: op.enabled };
      default:
        return item;
    }
  });

  if (op.action === "close" && quickPay.cardId === op.cardId) {
    quickPay = { cardId: null, phone: null, dailyLimit: 250 };
  }

  return { ...bank, cards, quickPay };
}
