import assert from "node:assert/strict";
import test from "node:test";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatIban,
  formatShortDate,
  getGreeting,
  getInitials,
  maskIban,
  timeAgo,
} from "../src/utils/format.js";

test("formatCurrency formats Euro amounts with optional sign", () => {
  assert.equal(formatCurrency(1287.45), "€1.287,45");
  assert.equal(formatCurrency(-3.5), "-€3,50");
  assert.equal(formatCurrency(25, { signed: true }), "+€25,00");
  assert.equal(formatCurrency(0), "€0,00");
  assert.equal(formatCurrency(1000000), "€1.000.000,00");
});

test("formatIban and maskIban format 25-char IBAN strings consistently", () => {
  const raw = "PT50000000000000000012345";
  assert.equal(formatIban(raw), "PT50 0000 0000 0000 0000 1234 5");
  assert.equal(maskIban(raw), "PT50 0000 •••• •••• 2345");
});

test("getInitials and getGreeting handle names and hours cleanly", () => {
  assert.equal(getInitials("Mariana Costa"), "MC");
  assert.equal(getInitials("  Tiago  "), "T");
  assert.equal(getInitials(""), "");

  assert.equal(getGreeting(new Date("2026-01-01T09:00:00")), "Good Morning");
  assert.equal(getGreeting(new Date("2026-01-01T15:00:00")), "Good Afternoon");
  assert.equal(getGreeting(new Date("2026-01-01T20:00:00")), "Good Evening");
});

test("timeAgo and formatShortDate return readable labels", () => {
  const now = 1_700_000_000_000;
  assert.equal(timeAgo(now - 20_000, now), "Just now");
  assert.equal(timeAgo(now - 5 * 60_000, now), "5 min ago");
  assert.equal(timeAgo(now - 2 * 3_600_000, now), "2 hours ago");
  assert.equal(timeAgo(now - 3 * 86_400_000, now), "3 days ago");
  assert.equal(formatShortDate(new Date(2026, 11, 2).getTime()), "02 Dec");
  assert.equal(formatDate(new Date(2026, 11, 2).getTime()), "02/12/2026");
  assert.ok(formatDateTime(new Date(2026, 11, 2, 14, 30).getTime()).includes("02/12/2026"));
});
