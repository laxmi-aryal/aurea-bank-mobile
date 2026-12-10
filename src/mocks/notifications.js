const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function createInitialNotifications(now = Date.now()) {
  return [
    {
      id: "n1",
      type: "success",
      title: "Payment Received",
      message: "You received €25,00 from Joana Martins",
      date: now - 5 * MINUTE,
      read: false,
    },
    {
      id: "n2",
      type: "security",
      title: "New Device Login",
      message: "A recent sign-in was recorded on your account.",
      date: now - 1 * HOUR,
      read: false,
    },
    {
      id: "n3",
      type: "warning",
      title: "Loan Payment Due",
      message: `Your student loan payment of €120,00 is due on ${new Date(
        now + 7 * DAY
      ).toLocaleDateString("en-GB")}`,
      date: now - 1 * DAY,
      read: false,
    },
  ];
}
