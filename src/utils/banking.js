import {
  DEPOSIT_METHODS,
  INITIAL_BALANCE,
  INITIAL_CARD_SEQUENCE,
  INITIAL_MEAL_BALANCE,
  createInitialBills,
  createInitialLoan,
} from "../mocks/accounts.js";
import { LOAN_PURPOSES, LOAN_TERMS } from "../mocks/loans.js";
import { formatCurrency } from "./format.js";
import {
  applyCardOperation,
  canUseCard,
  cardDetails,
  cardLabel,
  initialCards,
  validateCardOperation,
} from "./cards.js";
import {
  applyQuickPay,
  initialQuickPay,
  quickPayDetails,
  validateQuickPay,
} from "./quickpay.js";
import { loanApplicationDetails, validateLoanApplication } from "./loans.js";

export { DEPOSIT_METHODS, LOAN_PURPOSES, LOAN_TERMS };

let operationSequence = 0;

export const newOperation = (details) => ({
  ...details,
  id: `AUR-${Date.now().toString(36)}-${++operationSequence}`.toUpperCase(),
});

export const initialBank = (
  transactions,
  {
    newAccount = false,
    cardSequence = INITIAL_CARD_SEQUENCE,
    affiliationOnFile = !newAccount,
  } = {}
) => ({
  balance: newAccount ? 0 : INITIAL_BALANCE,
  transactions,
  receipts: [],
  cards: initialCards(newAccount),
  cardSequence,
  affiliationOnFile,
  quickPay: initialQuickPay(),
  bills: createInitialBills(),
  loan: createInitialLoan(newAccount),
  mealBalance: newAccount ? 0 : INITIAL_MEAL_BALANCE,
  tickets: [],
});

const round = (value) => Math.round(value * 100) / 100;

export const MAX_AMOUNT = 100000;

export function nextDueDate(timestamp) {
  const date = new Date(timestamp);
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + 1);
  const lastDay = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0
  ).getDate();
  date.setDate(Math.min(day, lastDay));
  return date.getTime();
}

export function repaymentSchedule(loan) {
  let remaining = loan.remaining;
  let date = loan.due;
  const schedule = [];

  while (remaining > 0) {
    const amount = Math.min(loan.installment, remaining);
    schedule.push({ date, amount });
    remaining = round(remaining - amount);
    date = nextDueDate(date);
  }

  return schedule;
}

export function parseAmount(text) {
  const value = String(text).trim().replace(/\s/g, "");
  const normalized = /^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(value)
    ? value.replace(/\./g, "").replace(",", ".")
    : value.replace(",", ".");

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const amount = Number(normalized);
  return Number.isFinite(amount) && amount >= 0.01 && amount <= MAX_AMOUNT
    ? amount
    : null;
}

export const validAmount = (amount) =>
  Number.isFinite(amount) &&
  amount > 0 &&
  amount <= MAX_AMOUNT &&
  round(amount) === amount;

export const normalizeIban = (value) => value.replace(/\s/g, "").toUpperCase();
export const validIban = (value) => /^PT50\d{21}$/.test(normalizeIban(value));
export const validMobile = (value) =>
  /^(?:\+00)?9\d{8}$/.test(value.replace(/\s/g, ""));

const QR_PREFIX = "aureabank:transfer:";

export function makeTransferCode(recipient, amount) {
  return (
    QR_PREFIX + JSON.stringify({ recipient, ...(amount ? { amount } : {}) })
  );
}

export function parseTransferCode(value) {
  if (typeof value !== "string" || value.length > 1024) return null;
  const text = value.trim();
  if (validIban(text)) {
    return { recipient: normalizeIban(text), channel: "IBAN" };
  }

  if (!text.startsWith(QR_PREFIX)) return null;

  try {
    const data = JSON.parse(text.slice(QR_PREFIX.length));
    if (
      typeof data?.recipient !== "string" ||
      !data.recipient.trim() ||
      data.recipient.length > 100
    ) {
      return null;
    }
    if (data.amount !== undefined && !validAmount(data.amount)) return null;
    return {
      recipient: data.recipient.trim(),
      amount: data.amount,
      channel: "Aurea QR",
    };
  } catch {
    return null;
  }
}

export function operationDetails(op, bank) {
  if (!op) return null;
  const amount = op.amount;

  switch (op.kind) {
    case "deposit": {
      const method = DEPOSIT_METHODS.find((m) => m.id === op.method);
      const isCash = op.method === "cash";
      const activeCard = bank?.cards?.find(canUseCard);
      const sourceLabel = isCash
        ? method?.title || "Campus cash deposit"
        : activeCard
          ? cardLabel(activeCard)
          : method?.title || "Linked debit card";
      return {
        title: isCash ? "Cash deposit request" : "Card top-up",
        subject: sourceLabel,
        amount,
        category: "Deposit",
        direction: isCash ? 0 : 1,
        rows: [
          ["Source", sourceLabel],
          ...(isCash
            ? [
                [
                  "Next step",
                  "Present cash and this reference at the designated service counter",
                ],
              ]
            : []),
        ],
        status: isCash ? "Pending" : "Completed",
        success: isCash ? "Deposit reference created" : "Top-up completed",
      };
    }
    case "transfer":
      return {
        title: "Transfer",
        subject: op.recipient,
        amount,
        category: "Transfer",
        direction: -1,
        rows: [
          ["Recipient", op.recipient],
          ["Method", op.channel],
          ...(op.note ? [["Description", op.note]] : []),
        ],
        success: "Transfer completed",
      };
    case "bill": {
      const bill = bank.bills.find((item) => item.id === op.billId);
      return {
        title: "Campus payment",
        subject: bill?.title || "Campus bill",
        amount: bill?.amount,
        category: "Education",
        direction: -1,
        rows: [
          ["Payment", bill?.title || ""],
          ["Provider", bill?.subtitle || ""],
        ],
        success: "Payment completed",
      };
    }
    case "meal":
      return {
        title: "Meal wallet top-up",
        subject: "Campus canteen & cafeteria",
        amount,
        category: "Food",
        direction: -1,
        rows: [["Destination", "Meal wallet"]],
        success: "Meal wallet topped up",
      };
    case "service":
      return {
        title: "Service payment",
        subject: `Entity ${op.entity}`,
        amount,
        category: "Payment",
        direction: -1,
        rows: [
          ["Entity", op.entity],
          ["Reference", op.reference],
        ],
        success: "Payment completed",
      };
    case "repayment":
      return {
        title: "Loan repayment",
        subject: "Academic loan",
        amount,
        category: "Student loan",
        direction: -1,
        rows: [
          ["Loan", "Academic loan"],
          ["Payment type", op.paymentType || "Repayment"],
        ],
        success: "Repayment completed",
      };
    case "loan":
      return loanApplicationDetails(op, bank);
    case "card":
      return cardDetails(op, bank);
    case "quickpay":
      return quickPayDetails(op, bank);
    default:
      return null;
  }
}

export function validateOperation(op, bank) {
  if (!op?.id || !operationDetails(op, bank)) {
    return "This operation is unavailable.";
  }
  if (bank.receipts.some((receipt) => receipt.id === op.id)) {
    return "This operation was already completed.";
  }

  const details = operationDetails(op, bank);
  const requiresAmount =
    op.kind !== "card" &&
    !(op.kind === "quickpay" && !["send", "request"].includes(op.action));

  if (requiresAmount && !validAmount(details.amount)) {
    return "Enter an amount between €0,01 and €100.000,00.";
  }

  switch (op.kind) {
    case "deposit":
      if (!DEPOSIT_METHODS.some((method) => method.id === op.method)) {
        return "Choose a deposit source.";
      }
      if (op.method === "card" && !bank.cards.some(canUseCard)) {
        return "Add or activate a debit card before using card top-up.";
      }
      break;
    case "transfer":
      if (
        typeof op.recipient !== "string" ||
        !op.recipient.trim() ||
        op.recipient.length > 100
      ) {
        return "Enter a recipient.";
      }
      if (op.channel === "IBAN" && !validIban(op.recipient)) {
        return "Enter a valid IBAN (25 characters).";
      }
      if (op.channel === "Mobile" && !validMobile(op.recipient)) {
        return "Enter a valid mobile number.";
      }
      if (
        !["Campus directory", "IBAN", "Mobile", "Aurea QR"].includes(op.channel)
      ) {
        return "Choose a transfer method.";
      }
      break;
    case "bill":
      if (bank.bills.find((bill) => bill.id === op.billId)?.paidAt) {
        return "This bill has already been paid.";
      }
      break;
    case "service":
      if (!/^\d{5}$/.test(op.entity) || !/^\d{9}$/.test(op.reference)) {
        return "Enter a 5-digit entity and 9-digit reference.";
      }
      if (
        bank.receipts.some(
          (r) =>
            r.kind === "service" &&
            r.entity === op.entity &&
            r.reference === op.reference
        )
      ) {
        return "This reference has already been paid.";
      }
      break;
    case "repayment":
      if (details.amount > bank.loan.remaining) {
        return "Amount exceeds the remaining loan balance.";
      }
      if (
        op.paymentType === "Monthly instalment" &&
        details.amount !== Math.min(bank.loan.installment, bank.loan.remaining)
      ) {
        return "The instalment amount has changed. Review the current repayment plan.";
      }
      break;
    case "loan": {
      const issue = validateLoanApplication(op, bank);
      if (issue) return issue;
      break;
    }
    case "card": {
      const issue = validateCardOperation(op, bank);
      if (issue) return issue;
      break;
    }
    case "quickpay": {
      const issue = validateQuickPay(op, bank);
      if (issue) return issue;
      break;
    }
  }

  if (details.direction < 0 && details.amount > bank.balance) {
    return "Insufficient available balance.";
  }

  return null;
}

export function applyOperation(op, bank, now = Date.now()) {
  const existing = bank.receipts.find((r) => r.id === op?.id);
  if (existing) return { bank, receipt: existing, alreadyCompleted: true };

  const error = validateOperation(op, bank);
  if (error) return { error };

  const details = operationDetails(op, bank);
  const { verification: _verification, code: _code, ...record } = op;

  if (op.kind === "quickpay" && ["send", "request"].includes(op.action)) {
    record.cardId = bank.quickPay.cardId;
  }

  const receipt = {
    ...record,
    ...details,
    date: now,
    status: details.status || "Completed",
    rows: [...details.rows],
  };

  let next = { ...bank, receipts: [receipt, ...bank.receipts] };

  if (details.direction) {
    const amount = details.direction * details.amount;
    next.balance = round(bank.balance + amount);
    receipt.rows.push(["Balance after", formatCurrency(next.balance)]);
    next.transactions = [
      {
        id: op.id,
        title:
          op.kind === "transfer"
            ? `TRF ${details.subject.toUpperCase()}`
            : `${details.title} · ${details.subject}`,
        category: details.category,
        amount,
        date: now,
      },
      ...bank.transactions,
    ];
  }

  if (op.kind === "bill") {
    next.bills = bank.bills.map((bill) =>
      bill.id === op.billId ? { ...bill, paidAt: now } : bill
    );
  }

  if (op.kind === "meal") {
    next.mealBalance = round(bank.mealBalance + details.amount);
    receipt.rows.push(["Meal wallet balance", formatCurrency(next.mealBalance)]);
  }

  if (op.kind === "repayment") {
    const remaining = round(bank.loan.remaining - details.amount);
    next.loan = {
      ...bank.loan,
      remaining,
      paid: round(bank.loan.paid + details.amount),
      due:
        op.paymentType === "Monthly instalment"
          ? nextDueDate(bank.loan.due)
          : bank.loan.due,
    };
    receipt.rows.push(["Loan balance after", formatCurrency(remaining)]);
  }

  if (op.kind === "card") next = applyCardOperation(op, next);
  if (op.kind === "quickpay") next = applyQuickPay(op, next);

  return { bank: next, receipt };
}
