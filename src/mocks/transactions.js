const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function createInitialTransactions(now = Date.now()) {
  return [
    {
      id: "t1",
      title: "Transfer · Joana Martins",
      category: "Transfer",
      amount: 25,
      date: now - 5 * MINUTE,
    },
    {
      id: "t2",
      title: "Campus Canteen",
      category: "Food",
      amount: -3.5,
      date: now - 2 * HOUR,
    },
    {
      id: "t3",
      title: "Campus bookshop",
      category: "Study materials",
      amount: -14.95,
      date: now - 1 * DAY,
    },
    {
      id: "t4",
      title: "Campus Cafeteria",
      category: "Food",
      amount: -1.2,
      date: now - 1 * DAY - 3 * HOUR,
    },
    {
      id: "t5",
      title: "University Library",
      category: "Education",
      amount: -2.4,
      date: now - 2 * DAY,
    },
    {
      id: "t6",
      title: "Tuition · Previous instalment",
      category: "Education",
      amount: -69.7,
      date: now - 3 * DAY,
    },
    {
      id: "t7",
      title: "Aurea Merit Scholarship",
      category: "Scholarship",
      amount: 460,
      date: now - 5 * DAY,
    },
    {
      id: "t8",
      title: "Student residence · Rent",
      category: "Accommodation",
      amount: -82.5,
      date: now - 7 * DAY,
    },
  ];
}
