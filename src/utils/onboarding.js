import { ACADEMIC_ROLES, MOCK_DIRECTORY, SCHOOLS } from "../mocks/accounts.js";
import {
  normalizeAcademicIdentifier,
  validateAcademicEmail,
} from "./validation.js";

export { ACADEMIC_ROLES, SCHOOLS };

export function lookupAcademicRecord(email, role, consent) {
  if (!consent || validateAcademicEmail(email, role)) return null;
  const record = MOCK_DIRECTORY.find(
    (item) =>
      item.email === normalizeAcademicIdentifier(email) && item.role === role
  );
  return record ? { ...record } : null;
}

export const validDocument = (doc) =>
  typeof doc?.name === "string" &&
  /\.(pdf|jpg|jpeg|png)$/i.test(doc.name) &&
  typeof doc.uri === "string" &&
  doc.uri.length > 0 &&
  Number.isFinite(doc.size) &&
  doc.size > 0 &&
  doc.size <= 10 * 1024 * 1024;

export function requiredDocuments(role, recordReused) {
  const identity = {
    id: "identity",
    title: "Identity document",
    detail: "Citizen Card, passport or equivalent document.",
  };

  if (recordReused) return [identity];

  return [
    identity,
    role === "Student"
      ? {
          id: "affiliation",
          title: "Proof of enrolment",
          detail: "Current enrolment certificate from Academic Services.",
        }
      : {
          id: "affiliation",
          title: "Proof of affiliation",
          detail: "Appointment, employment or research affiliation statement.",
        },
  ];
}

export function documentsReady(draft) {
  const record = lookupAcademicRecord(
    draft?.email,
    draft?.role,
    draft?.academicConsent
  );
  const reused = !!record && draft?.recordReused === true;
  return (
    ACADEMIC_ROLES.includes(draft?.role) &&
    requiredDocuments(draft.role, reused).every((item) =>
      validDocument(draft?.documents?.[item.id])
    )
  );
}

export const signatureMatches = (signature, fullName) => {
  const normalize = (value) =>
    String(value || "")
      .trim()
      .replace(/\s+/g, " ")
      .toLocaleLowerCase("en-GB");

  return (
    normalize(signature).length > 0 &&
    normalize(signature) === normalize(fullName)
  );
};

export function declarationReady(draft, declaration) {
  return !!(
    declaration?.responsibleUse &&
    declaration?.privacy &&
    declaration?.accuracy &&
    signatureMatches(declaration.signedName, draft?.fullName)
  );
}
