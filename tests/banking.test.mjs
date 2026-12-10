import assert from "node:assert/strict";
import test from "node:test";
import { accountIdentifiers } from "../src/utils/accounts.js";
import {
  applyOperation,
  initialBank,
  makeTransferCode,
  newOperation,
  parseAmount,
  parseTransferCode,
} from "../src/utils/banking.js";
import { completeIdentityCapture, identityPrompt } from "../src/utils/identity.js";
import { loanProduct, loanQuote } from "../src/utils/loans.js";
import {
  declarationReady,
  documentsReady,
  lookupAcademicRecord,
} from "../src/utils/onboarding.js";

const action = (bank, details) => {
  const result = applyOperation(newOperation(details), bank);
  assert.equal(result.error, undefined, result.error);
  return result;
};

const blocked = (bank, details, message) =>
  assert.match(applyOperation(newOperation(details), bank).error, message);

test("parseAmount accepts comma/dot decimals and rejects invalid amounts", () => {
  assert.equal(parseAmount("25"), 25);
  assert.equal(parseAmount("12,50"), 12.5);
  assert.equal(parseAmount("1.250,75"), 1250.75);
  assert.equal(parseAmount("0"), null);
  assert.equal(parseAmount("-10"), null);
  assert.equal(parseAmount("abc"), null);
  assert.equal(parseAmount("100001"), null);
});

test("transfers validate amount, recipient, and balance, and update ledger", () => {
  const bank = initialBank([]);
  const startBalance = bank.balance;

  blocked(
    bank,
    { kind: "transfer", channel: "Campus directory", recipient: "", amount: 10 },
    /recipient/
  );
  blocked(
    bank,
    { kind: "transfer", channel: "Campus directory", recipient: "joana", amount: 0 },
    /amount/
  );
  blocked(
    bank,
    {
      kind: "transfer",
      channel: "Campus directory",
      recipient: "joana",
      amount: startBalance + 1,
    },
    /Insufficient/
  );
  blocked(
    bank,
    { kind: "transfer", channel: "IBAN", recipient: "PT50123", amount: 10 },
    /IBAN/
  );

  const result = action(bank, {
    kind: "transfer",
    channel: "Campus directory",
    recipient: "joana.martins",
    amount: 45.5,
    note: "Dinner",
  });

  assert.equal(result.bank.balance, Math.round((startBalance - 45.5) * 100) / 100);
  assert.equal(result.bank.transactions.length, 1);
  assert.equal(result.bank.transactions[0].amount, -45.5);
  assert.equal(result.receipt.status, "Completed");
});

test("identity registration requires one complete continuous video", () => {
  assert.equal(
    completeIdentityCapture({ kind: "video", uri: "file://a", duration: 3 }),
    false
  );
  assert.equal(
    completeIdentityCapture({ kind: "video", uri: "file://a", duration: 10 }),
    true
  );
  assert.equal(
    completeIdentityCapture({
      front: "file://a",
      left: "file://b",
      right: "file://c",
    }),
    false
  );
  assert.equal(identityPrompt(3).title, "Slowly turn left");
  assert.equal(identityPrompt(6).title, "Slowly turn right");
});

test("academic record reuse, documents and signed application are required", () => {
  const doc = { name: "identity.pdf", uri: "file://identity.pdf", size: 1000 };
  const record = lookupAcademicRecord("a00001@students.aurea.edu", "Student", true);
  assert.ok(record);
  assert.equal(lookupAcademicRecord(record.email, "Student", false), null);

  const draft = {
    ...record,
    academicConsent: true,
    recordReused: true,
    documents: { identity: doc },
  };
  assert.equal(documentsReady(draft), true);
  assert.equal(
    documentsReady({ ...draft, email: "a99999@students.aurea.edu" }),
    false
  );
  assert.equal(
    documentsReady({
      ...draft,
      recordReused: false,
      documents: { identity: doc, affiliation: doc },
    }),
    true
  );
  assert.equal(
    documentsReady({ ...draft, documents: { identity: { ...doc, size: 0 } } }),
    false
  );

  const declaration = {
    responsibleUse: true,
    privacy: true,
    accuracy: true,
    signedName: record.fullName,
  };
  assert.equal(declarationReady(draft, declaration), true);
  assert.equal(
    declarationReady(draft, { ...declaration, signedName: "Other name" }),
    false
  );
  assert.equal(
    declarationReady(draft, { ...declaration, accuracy: false }),
    false
  );
});

test("cash deposit creates a pending reference without crediting the balance", () => {
  const bank = initialBank([]);
  const initial = bank.balance;
  const cash = action(bank, { kind: "deposit", method: "cash", amount: 100 });
  assert.equal(cash.receipt.status, "Pending");
  assert.equal(cash.bank.balance, initial);
  assert.equal(cash.bank.transactions.length, 0);

  const card = action(cash.bank, {
    kind: "deposit",
    method: "card",
    amount: 50,
  });
  assert.equal(card.bank.balance, initial + 50);

  const freshBank = initialBank([], { newAccount: true });
  blocked(
    freshBank,
    { kind: "deposit", method: "card", amount: 50 },
    /debit card/
  );
});

test("account identifiers derive from the same account", () => {
  const details = accountIdentifiers("PT50 0000 0000 0000 0000 1234 5");
  assert.equal(details.accountNumber.length, 11);
  assert.equal(details.nib.length, 21);
  assert.equal(details.bic.length, 11);
});

test("loan quote reconciles principal and interest; submitting does not approve or disburse", () => {
  const product = loanProduct("tuition");
  const quote = loanQuote(product, 2000, 24);
  assert.equal(quote.schedule.length, 24);
  assert.equal(quote.schedule.at(-1).remaining, 0);
  assert.ok(quote.interest > 0);
  assert.equal(
    Math.round(quote.total * 100),
    Math.round((2000 + quote.interest) * 100)
  );

  const bank = initialBank([]);
  const doc = { name: "proof.pdf", uri: "file://proof.pdf", size: 500 };
  const op = {
    kind: "loan",
    productId: "tuition",
    amount: 2000,
    months: 24,
    funding: "scholarship",
    income: 600,
    expenses: 200,
    purposeNote: "Tuition and course fees",
    documents: { enrollment: doc, funding: doc },
    agreed: true,
  };

  blocked(bank, { ...op, documents: {} }, /Attach/);
  blocked(bank, { ...op, income: 300, expenses: 200 }, /repayments exceed/);

  const result = action(bank, op);
  assert.equal(result.receipt.status, "Submitted");
  assert.equal(result.bank.balance, bank.balance);
  assert.equal(result.bank.loan, bank.loan);
  assert.equal(
    action(bank, { ...op, documents: { funding: doc } }).receipt.status,
    "Submitted"
  );
  blocked(
    initialBank([], { newAccount: true }),
    { ...op, documents: { funding: doc } },
    /Attach proof/
  );
});

test("virtual card lifecycle, controls, replacement and pending physical issuance", () => {
  let bank = initialBank([], { newAccount: true });
  let result = action(bank, { kind: "card", action: "virtual" });
  bank = result.bank;
  const id = result.receipt.id;
  assert.equal(bank.cards[0].status, "Active");

  bank = action(bank, { kind: "card", action: "freeze", cardId: id }).bank;
  assert.equal(bank.cards[0].status, "Frozen");
  blocked(bank, { kind: "card", action: "freeze", cardId: id }, /Only active/);

  bank = action(bank, { kind: "card", action: "unfreeze", cardId: id }).bank;
  bank = action(bank, {
    kind: "card",
    action: "preferences",
    cardId: id,
    preference: "online",
    enabled: false,
  }).bank;
  bank = action(bank, {
    kind: "card",
    action: "limit",
    cardId: id,
    limit: 100,
  }).bank;
  assert.equal(bank.cards[0].online, false);
  assert.equal(bank.cards[0].dailyLimit, 100);
  assert.equal(bank.balance, 0);

  result = action(bank, {
    kind: "card",
    action: "physical",
    address: "10 Campus Way, 1000-001 Aurea City",
  });
  assert.equal(result.bank.cards.at(-1).status, "Requested");
  assert.equal(result.receipt.status, "Submitted");
  blocked(
    result.bank,
    {
      kind: "card",
      action: "physical",
      address: "10 Campus Way, 1000-001 Aurea City",
    },
    /already have/
  );
  assert.equal(
    action(result.bank, { kind: "card", action: "close", cardId: id }).bank
      .cards[0].status,
    "Cancelled"
  );

  const original = initialBank([]);
  const oldId = original.cards[0].id;
  blocked(
    original,
    {
      kind: "card",
      action: "replace",
      cardId: oldId,
      address: "10 Campus Way, 1000-001 Aurea City",
    },
    /Choose an existing/
  );

  const replacement = action(original, {
    kind: "card",
    action: "replace",
    cardId: oldId,
    reason: "lost",
    address: "10 Campus Way, 1000-001 Aurea City",
  });
  assert.equal(replacement.bank.cards[0].status, "Cancelled");
  assert.equal(replacement.bank.cards[1].status, "Requested");
});

test("QuickPay requires verification, limits sends, supports requests and suspends frozen cards", () => {
  let bank = initialBank([]);
  const cardId = bank.cards[0].id;
  const link = {
    kind: "quickpay",
    action: "link",
    cardId,
    phone: "900000000",
    verification: {
      phone: "900000000",
      cardId,
      code: "123456",
      expiresAt: Date.now() + 300000,
    },
    code: "123456",
  };
  blocked(bank, { ...link, code: "999999" }, /correct six-digit/);

  let result = action(bank, link);
  bank = result.bank;
  assert.equal(result.receipt.code, undefined);
  assert.equal(bank.quickPay.cardId, cardId);
  blocked(
    bank,
    { kind: "quickpay", action: "send", recipient: "911111111", amount: null },
    /amount/
  );

  const original = bank.balance;
  bank = action(bank, {
    kind: "quickpay",
    action: "send",
    recipient: "911111111",
    amount: 50,
  }).bank;
  assert.equal(bank.balance, original - 50);
  blocked(
    bank,
    { kind: "quickpay", action: "send", recipient: "911111111", amount: 201 },
    /daily/
  );
  blocked(
    bank,
    { kind: "quickpay", action: "send", recipient: "900000000", amount: 5 },
    /different/
  );

  result = action(bank, {
    kind: "quickpay",
    action: "request",
    recipient: "911111111",
    amount: 20,
  });
  assert.equal(result.receipt.status, "Pending");
  assert.equal(result.bank.balance, bank.balance);

  bank = action(result.bank, { kind: "card", action: "freeze", cardId }).bank;
  blocked(
    bank,
    { kind: "quickpay", action: "send", recipient: "911111111", amount: 5 },
    /unavailable/
  );

  bank = action(bank, {
    kind: "quickpay",
    action: "cancelRequest",
    requestId: result.receipt.id,
  }).bank;
  assert.equal(
    bank.receipts.find((r) => r.id === result.receipt.id).status,
    "Cancelled"
  );

  bank = action(bank, { kind: "card", action: "close", cardId }).bank;
  assert.equal(bank.quickPay.cardId, null);
});

test("Aurea QR codes encode and parse recipient and amount", () => {
  const code = makeTransferCode("Campus Canteen", 3.5);
  assert.ok(code.startsWith("aureabank:transfer:"));
  assert.deepEqual(parseTransferCode(code), {
    recipient: "Campus Canteen",
    amount: 3.5,
    channel: "Aurea QR",
  });
});
