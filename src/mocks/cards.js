export const CARD_OPTIONS = [
  {
    id: "physical",
    title: "Campus Debit",
    subtitle: "Physical debit card for daily spending",
    icon: "card-outline",
  },
  {
    id: "virtual",
    title: "Virtual Debit",
    subtitle: "Digital card for online purchases",
    icon: "phone-portrait-outline",
  },
];

export const CARD_LIMITS = [50, 100, 250, 500, 1000];

export const CARD_ACTIONS = {
  freeze: "Freeze card",
  unfreeze: "Unfreeze card",
  close: "Cancel card",
  replace: "Request replacement",
  preferences: "Update card controls",
  limit: "Update daily card limit",
  virtual: "Create virtual card",
  physical: "Request physical card",
};

export const CARD_PREFERENCES = {
  online: "Online payments",
  contactless: "Contactless payments",
  international: "International payments",
};

export const QUICKPAY_LIMITS = [50, 100, 250, 500];
