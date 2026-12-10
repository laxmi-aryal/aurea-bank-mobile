export const formatCurrency = (value, { signed = false } = {}) => {
  const abs = Math.abs(Number(value) || 0);
  const [intPart, decPart] = abs.toFixed(2).split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const sign = value < 0 ? "-" : signed && value > 0 ? "+" : "";
  return `${sign}€${grouped},${decPart}`;
};

export const maskIban = (iban) => {
  const compact = iban.replace(/\s/g, "");
  return `${compact.slice(0, 4)} ${compact.slice(4, 8)} •••• •••• ${compact.slice(-4)}`;
};

export const formatIban = (iban) =>
  iban
    .replace(/\s/g, "")
    .replace(/(.{4})/g, "$1 ")
    .trim();

export const getGreeting = (date = new Date()) => {
  const hour = date.getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
};

export const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

export const timeAgo = (timestamp, now = Date.now()) => {
  const diff = Math.max(0, now - timestamp);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export const formatShortDate = (timestamp) => {
  const date = new Date(timestamp);
  return `${String(date.getDate()).padStart(2, "0")} ${MONTHS[date.getMonth()]}`;
};

export const formatDate = (timestamp) =>
  new Date(timestamp).toLocaleDateString("en-GB");

export const formatDateTime = (timestamp) =>
  new Date(timestamp).toLocaleString("en-GB");
