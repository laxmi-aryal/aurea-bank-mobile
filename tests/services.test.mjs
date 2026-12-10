import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_USER, SEED_PASSWORD } from "../src/mocks/accounts.js";
import {
  changePasswordRequest,
  createAuthStore,
  recoverPasswordRequest,
  signInRequest,
} from "../src/services/authService.js";
import {
  executeOperationRequest,
  submitSupportTicketRequest,
} from "../src/services/bankService.js";
import { newOperation } from "../src/utils/banking.js";

test("authService signs in with demo credentials and rejects invalid passwords", async () => {
  const store = createAuthStore();

  const failed = await signInRequest(store, DEFAULT_USER.memberId, "WrongPass1", {
    delayMs: 0,
  });
  assert.match(failed.error, /Incorrect/);

  const success = await signInRequest(
    store,
    DEFAULT_USER.memberId,
    SEED_PASSWORD,
    { delayMs: 0 }
  );
  assert.equal(success.error, undefined);
  assert.equal(success.account.user.username, DEFAULT_USER.username);
});

test("authService supports password change and recovery flows", async () => {
  const store = createAuthStore();
  const { account } = await signInRequest(
    store,
    DEFAULT_USER.memberId,
    SEED_PASSWORD,
    { delayMs: 0 }
  );

  const changed = await changePasswordRequest(
    account,
    SEED_PASSWORD,
    "NewPass2026",
    { delayMs: 0 }
  );
  assert.equal(changed.error, undefined);
  store.set(DEFAULT_USER.username, changed.account);

  const verification = {
    identifier: DEFAULT_USER.memberId,
    contact: DEFAULT_USER.email,
    code: "654321",
    expiresAt: Date.now() + 60_000,
  };
  const recovered = await recoverPasswordRequest(
    store,
    DEFAULT_USER.memberId,
    DEFAULT_USER.email,
    "Recovered2026",
    verification,
    "654321",
    { delayMs: 0 }
  );
  assert.equal(recovered.error, undefined);

  const loginAfterReset = await signInRequest(
    store,
    DEFAULT_USER.memberId,
    "Recovered2026",
    { delayMs: 0 }
  );
  assert.equal(loginAfterReset.error, undefined);
});

test("bankService executes transfers and records support tickets", async () => {
  const store = createAuthStore();
  const { account } = await signInRequest(
    store,
    DEFAULT_USER.memberId,
    SEED_PASSWORD,
    { delayMs: 0 }
  );
  const startBalance = account.bank.balance;

  const op = newOperation({
    kind: "transfer",
    channel: "Campus directory",
    recipient: "tiago.almeida",
    amount: 30,
    note: "Books",
  });

  const transferResult = await executeOperationRequest(account, op, {
    delayMs: 0,
  });
  assert.equal(transferResult.error, undefined);
  assert.equal(
    transferResult.account.bank.balance,
    Math.round((startBalance - 30) * 100) / 100
  );
  assert.equal(
    transferResult.account.bank.transactions.length,
    account.bank.transactions.length + 1
  );

  const ticketResult = await submitSupportTicketRequest(
    transferResult.account,
    { topic: "Account & access", message: "Testing support request flow." },
    { delayMs: 0 }
  );
  assert.equal(ticketResult.ticket.status, "Open");
  assert.equal(ticketResult.account.bank.tickets.length, 1);
});
