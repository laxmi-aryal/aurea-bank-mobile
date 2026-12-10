export const SEED_PASSWORD = "AureaBank2026";
export const ACCOUNT_BIC = "AUREA000XXX";
export const DEFAULT_BRANCH = "Main Campus · Aurea University";

export const DEFAULT_USER = {
  fullName: "Mariana Costa",
  username: "mariana.costa",
  memberId: "a00000",
  nif: "999999990",
  email: "a00000@students.aurea.edu",
  role: "Student",
  school: "School of Engineering (ENG)",
  phone: "900 000 000",
  contactEmail: "a00000@students.aurea.edu",
  address: "",
  postalCode: "",
  city: "Aurea City",
  photo: null,
  accountType: "Student Account",
  iban: "PT50 0000 0000 0000 0000 1234 5",
};

export const ACADEMIC_ROLES = ["Student", "Professor", "Staff", "Researcher"];

export const SCHOOLS = [
  "School of Engineering (ENG)",
  "School of Business (BUS)",
  "School of Sciences (SCI)",
  "School of Humanities (HUM)",
  "School of Health (HLT)",
  "Other university unit",
];

export const MOCK_DIRECTORY = [
  {
    email: "a00001@students.aurea.edu",
    role: "Student",
    fullName: "Tiago Almeida",
    nif: "999999981",
    phone: "900000001",
    school: "School of Engineering (ENG)",
  },
  {
    email: "ines.silva@aurea.edu",
    role: "Professor",
    fullName: "Inês Silva",
    nif: "999999982",
    phone: "900000002",
    school: "School of Humanities (HUM)",
  },
  {
    email: "rita.lopes@aurea.edu",
    role: "Staff",
    fullName: "Rita Lopes",
    nif: "999999983",
    phone: "900000003",
    school: "School of Business (BUS)",
  },
  {
    email: "joao.reis@aurea.edu",
    role: "Researcher",
    fullName: "João Reis",
    nif: "999999984",
    phone: "900000004",
    school: "School of Sciences (SCI)",
  },
];

export const DEPOSIT_METHODS = [
  {
    id: "card",
    title: "Linked debit card",
    subtitle: "Campus Debit · ••4242",
    icon: "card-outline",
  },
  {
    id: "cash",
    title: "Campus cash deposit",
    subtitle: "Aurea campus service counter",
    icon: "cash-outline",
  },
];

export const INITIAL_BALANCE = 1287.45;
export const INITIAL_MEAL_BALANCE = 12.5;
export const INITIAL_CARD_SEQUENCE = 20264242;

export const createInitialBills = () => [
  {
    id: "tuition",
    title: "Tuition",
    subtitle: "Academic services · Monthly instalment",
    amount: 69.7,
    due: "Current instalment",
    icon: "school-outline",
  },
  {
    id: "residence",
    title: "Student residence",
    subtitle: "Campus Housing Services · Accommodation",
    amount: 82.5,
    due: "Current instalment",
    icon: "bed-outline",
  },
  {
    id: "library",
    title: "Library services",
    subtitle: "Printing and outstanding charges",
    amount: 4.2,
    due: "Outstanding",
    icon: "book-outline",
  },
];

export const createInitialLoan = (newAccount = false) => ({
  original: newAccount ? 0 : 1440,
  remaining: newAccount ? 0 : 1200,
  installment: 120,
  paid: newAccount ? 0 : 240,
  due: Date.now() + 7 * 86400000,
});
