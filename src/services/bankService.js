import { applyOperation } from "../utils/banking.js";
import { formatCurrency } from "../utils/format.js";
import { normalizeMobile } from "../utils/quickpay.js";
import { createNotificationRecord, nextEntityId } from "./authService.js";

const DEFAULT_DELAY_MS = 380;

const delay = (ms = DEFAULT_DELAY_MS) =>
  ms > 0 ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();

export async function executeOperationRequest(
  account,
  operation,
  { delayMs = DEFAULT_DELAY_MS, now = Date.now() } = {}
) {
  await delay(delayMs);

  if (!account) return { error: "Sign in to continue." };

  if (
    operation?.kind === "quickpay" &&
    operation.action === "link" &&
    normalizeMobile(operation.phone) !== normalizeMobile(account.user.phone)
  ) {
    return {
      error:
        "Link your registered mobile number or update your contact information first.",
    };
  }

  const result = applyOperation(operation, account.bank, now);
  if (result.error) return result;

  if (result.alreadyCompleted) {
    return { account, receipt: result.receipt, alreadyCompleted: true };
  }

  const shouldNotify =
    account.preferences.transactions ||
    operation.kind === "card" ||
    (operation.kind === "quickpay" && result.receipt.amount === null);

  const notifications = shouldNotify
    ? [
        createNotificationRecord({
          type: operation.kind === "card" ? "security" : "success",
          title: result.receipt.success,
          message:
            result.receipt.amount == null
              ? result.receipt.subject
              : `${result.receipt.subject} · ${formatCurrency(
                  result.receipt.amount
                )}`,
        }),
        ...account.notifications,
      ]
    : account.notifications;

  return {
    account: {
      ...account,
      bank: result.bank,
      notifications,
    },
    receipt: result.receipt,
  };
}

export async function submitSupportTicketRequest(
  account,
  { topic, message },
  { delayMs = 320 } = {}
) {
  await delay(delayMs);

  const ticket = {
    id: nextEntityId("AUR-S"),
    topic,
    message,
    date: Date.now(),
    status: "Open",
  };

  const updatedAccount = {
    ...account,
    bank: {
      ...account.bank,
      tickets: [ticket, ...account.bank.tickets],
    },
    notifications: account.preferences.support
      ? [
          createNotificationRecord({
            type: "success",
            title: "Support request received",
            message: `Request ${ticket.id} · ${topic}`,
          }),
          ...account.notifications,
        ]
      : account.notifications,
  };

  return { account: updatedAccount, ticket };
}
