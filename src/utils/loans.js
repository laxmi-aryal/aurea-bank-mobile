import { FUNDING_SOURCES, LOAN_PRODUCTS } from "../mocks/loans.js";
import { formatCurrency } from "./format.js";

export { FUNDING_SOURCES, LOAN_PRODUCTS };

const round = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

export const rateLabel = (rate) => `${(rate * 100).toFixed(2).replace(".", ",")}%`;
export const loanProduct = (id) => LOAN_PRODUCTS.find((p) => p.id === id);

export function loanQuote(product, principal, term) {
  if (
    !product ||
    !Number.isFinite(principal) ||
    principal < product.min ||
    principal > product.max ||
    !product.terms.includes(term)
  ) {
    return null;
  }

  const monthlyRate = product.rate / 12;
  const instalment = round(
    monthlyRate
      ? (principal * monthlyRate) / (1 - (1 + monthlyRate) ** -term)
      : principal / term
  );

  let remaining = principal;
  const schedule = [];

  for (let month = 1; month <= term; month++) {
    const interest = round(remaining * monthlyRate);
    const payment =
      month === term
        ? round(remaining + interest)
        : Math.min(instalment, round(remaining + interest));
    const capital = round(payment - interest);
    remaining = Math.max(0, round(remaining - capital));
    schedule.push({ month, payment, interest, capital, remaining });
  }

  const total = round(schedule.reduce((sum, item) => sum + item.payment, 0));

  return {
    monthly: instalment,
    total,
    interest: round(total - principal),
    effectiveRate: (1 + monthlyRate) ** 12 - 1,
    schedule,
  };
}

export function validateLoanApplication(op, bank) {
  const product = loanProduct(op.productId);
  const quote = loanQuote(product, op.amount, op.months);

  if (!quote) return "Choose an eligible amount and repayment term.";
  if (!FUNDING_SOURCES.some((source) => source.id === op.funding)) {
    return "Choose how you will fund your repayments.";
  }
  if (
    !Number.isFinite(op.income) ||
    !Number.isFinite(op.expenses) ||
    op.income <= 0 ||
    op.expenses < 0 ||
    op.expenses >= op.income
  ) {
    return "Enter your monthly available income and expenses.";
  }

  const existing = Math.min(bank.loan.installment, bank.loan.remaining);
  if (quote.monthly + existing > op.income - op.expenses) {
    return "The repayments exceed your available monthly funds. Adjust the amount or term.";
  }

  if (
    typeof op.purposeNote !== "string" ||
    op.purposeNote.trim().length < 10 ||
    op.purposeNote.length > 300
  ) {
    return "Describe your academic funding need in at least 10 characters.";
  }

  const isValidDocument = (doc) =>
    typeof doc?.name === "string" &&
    /\.(pdf|jpg|jpeg|png)$/i.test(doc.name) &&
    typeof doc.uri === "string" &&
    doc.uri.length > 0 &&
    Number.isFinite(doc.size) &&
    doc.size > 0 &&
    doc.size <= 10 * 1024 * 1024;

  if (
    (!bank.affiliationOnFile && !isValidDocument(op.documents?.enrollment)) ||
    !isValidDocument(op.documents?.funding)
  ) {
    return bank.affiliationOnFile
      ? "Attach evidence of your repayment source."
      : "Attach proof of university affiliation and evidence of your repayment source.";
  }

  if (!op.agreed) return "Confirm the application declaration.";
  return null;
}

export function loanApplicationDetails(op, bank) {
  const product = loanProduct(op.productId);
  const quote = loanQuote(product, op.amount, op.months);

  return {
    title: "Academic loan application",
    subject: product?.title || "Academic financing",
    amount: op.amount,
    category: "Student loan",
    direction: 0,
    status: "Submitted",
    success: "Application submitted",
    rows: [
      ["Product", product?.title || ""],
      ["Term", `${op.months} months`],
      ["Estimated monthly", quote ? formatCurrency(quote.monthly) : "—"],
      ["Total repayment", quote ? formatCurrency(quote.total) : "—"],
      ["Fixed annual interest", product ? rateLabel(product.rate) : "—"],
      ["Estimated interest", quote ? formatCurrency(quote.interest) : "—"],
      [
        "Repayment source",
        FUNDING_SOURCES.find((s) => s.id === op.funding)?.title || "",
      ],
      ["Monthly funds", formatCurrency(op.income)],
      ["Monthly expenses", formatCurrency(op.expenses)],
      ["Purpose", op.purposeNote || ""],
      [
        "Academic affiliation",
        bank?.affiliationOnFile
          ? "Already on file"
          : op.documents?.enrollment
            ? "Attached"
            : "Required",
      ],
      ["Repayment evidence", op.documents?.funding ? "Attached" : "Required"],
    ],
  };
}
