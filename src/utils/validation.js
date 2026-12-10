import { ACADEMIC_ROLES } from "../mocks/accounts.js";

export const required = (value, label = "This field") =>
  value && String(value).trim() ? null : `${label} is required`;

export const validateEmail = (value) => {
  if (!value?.trim()) return "Email is required";
  if (!/^[^\s@]+@([a-z0-9-]+\.)*aurea\.edu$/i.test(value.trim())) {
    return "Use your Aurea University email (e.g. name@students.aurea.edu)";
  }
  return null;
};

export const academicDomain = (role) =>
  role === "Student" ? "students.aurea.edu" : "aurea.edu";

export const validateAcademicEmail = (value, role) => {
  if (!ACADEMIC_ROLES.includes(role)) {
    return "Choose your role at Aurea University first.";
  }
  const email = String(value || "").trim().toLowerCase();
  const [name, domain, extra] = email.split("@");
  return name &&
    !/\s/.test(name) &&
    domain === academicDomain(role) &&
    extra === undefined
    ? null
    : `Use your @${academicDomain(role)} email address.`;
};

export const normalizeAcademicIdentifier = (value) =>
  String(value || "").trim().toLowerCase();

export const validateNif = (value) => {
  if (!value?.trim()) return "Tax ID is required";
  if (!/^\d{9}$/.test(value.trim())) return "Tax ID must have exactly 9 digits";
  return null;
};

export const validatePhone = (value) => {
  const digits = (value || "").replace(/\D/g, "");
  if (!digits) return "Mobile number is required";
  if (!/^9\d{8}$/.test(digits)) {
    return "Enter a valid 9-digit mobile number (e.g. 900 000 000)";
  }
  return null;
};

export const validatePassword = (value) => {
  if (!value) return "Password is required";
  if (value.length < 8) return "Use at least 8 characters";
  if (!/\d/.test(value) || !/[a-zA-Z]/.test(value)) {
    return "Include both letters and numbers";
  }
  return null;
};

export const validatePin = (value) => {
  if (!value) return "PIN is required";
  if (!/^\d{4}$/.test(value)) return "PIN must be exactly 4 digits";
  return null;
};

export const validateContactEmail = (value) => {
  if (!value?.trim()) return "Contact email is required.";
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value.trim())) {
    return "Enter a valid email address.";
  }
  return null;
};

export const validatePostalCode = (value) =>
  !value?.trim() || /^\d{4}-\d{3}$/.test(value.trim())
    ? null
    : "Enter a postal code like 1000-000.";

export const runValidators = (rules) =>
  Object.entries(rules).reduce((errors, [field, check]) => {
    const error = check();
    if (error) errors[field] = error;
    return errors;
  }, {});
