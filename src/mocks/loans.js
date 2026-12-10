export const LOAN_PURPOSES = [
  "Tuition",
  "Accommodation",
  "Study equipment",
  "Living expenses",
  "Research & mobility",
];

export const LOAN_TERMS = [6, 12, 24, 36];

export const LOAN_PRODUCTS = [
  {
    id: "tuition",
    title: "Tuition & fees",
    purpose: "Tuition",
    subtitle: "Registration fees and tuition instalments",
    icon: "school-outline",
    min: 100,
    max: 5000,
    rate: 0.025,
    terms: [6, 12, 24, 36],
  },
  {
    id: "housing",
    title: "Student living",
    purpose: "Accommodation",
    subtitle: "Rent, residence and living expenses",
    icon: "bed-outline",
    min: 250,
    max: 4000,
    rate: 0.035,
    terms: [6, 12, 24, 36],
  },
  {
    id: "equipment",
    title: "Study equipment",
    purpose: "Study equipment",
    subtitle: "Laptop, books and lab materials",
    icon: "laptop-outline",
    min: 100,
    max: 2500,
    rate: 0.029,
    terms: [6, 12, 24],
  },
  {
    id: "mobility",
    title: "Research & mobility",
    purpose: "Research & mobility",
    subtitle: "Exchange, fieldwork and travel",
    icon: "globe-outline",
    min: 250,
    max: 5000,
    rate: 0.032,
    terms: [6, 12, 24, 36],
  },
];

export const FUNDING_SOURCES = [
  { id: "scholarship", title: "Scholarship / grant", icon: "school-outline" },
  { id: "employment", title: "Employment income", icon: "briefcase-outline" },
  {
    id: "family",
    title: "Family or guarantor support",
    icon: "people-outline",
  },
  { id: "research", title: "Research funding", icon: "flask-outline" },
];
