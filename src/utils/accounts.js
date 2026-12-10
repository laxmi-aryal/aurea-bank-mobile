import { ACCOUNT_BIC, DEFAULT_BRANCH } from "../mocks/accounts.js";

export { ACCOUNT_BIC };

export function accountIdentifiers(iban) {
  const compact = iban.replace(/\s/g, "");
  return {
    accountNumber: compact.slice(12, 23),
    nib: compact.slice(4),
    bic: ACCOUNT_BIC,
    branch: DEFAULT_BRANCH,
  };
}
