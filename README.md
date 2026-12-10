# Aurea Bank

Mobile banking frontend built with React Native and Expo for a fictional university (**Aurea University**). All accounts, balances, and transactions run locally in memory through a mock async service layer, with no backend or live payment network connected.

Started as a university mobile UI project, then refactored and expanded into a standalone interactive frontend demo.

## Demo

<table>
  <tr>
    <td width="270" align="center">
      <img src="docs/demo.gif" width="250" alt="Aurea Bank app demo" />
    </td>
    <td valign="top">
      <h3>What's included</h3>
      <ul>
        <li>Sign-in with demo autofill, password recovery, and a 5-step signup flow (documents + front-camera check)</li>
        <li>Dashboard with privacy balance toggle, masked IBAN sharing, and searchable transaction history</li>
        <li>Internal, IBAN, QR, and QuickPay transfers with PIN or biometric confirmation</li>
        <li>Physical and virtual debit cards with freeze controls, daily limits, and PIN-gated card details</li>
        <li>Loan calculator with amortization schedule and application flow</li>
      </ul>
    </td>
  </tr>
</table>

## Screenshots

<table>
  <tr>
    <td align="center">
      <strong>Home</strong><br />
      <img src="docs/screenshots/home.png" width="220" alt="Home screen" />
    </td>
    <td align="center">
      <strong>Payments</strong><br />
      <img src="docs/screenshots/payments.png" width="220" alt="Payments screen" />
    </td>
    <td align="center">
      <strong>Cards</strong><br />
      <img src="docs/screenshots/cards.png" width="220" alt="Cards screen" />
    </td>
  </tr>
  <tr>
    <td align="center">
      <strong>Loans</strong><br />
      <img src="docs/screenshots/loans.png" width="220" alt="Loans screen" />
    </td>
    <td align="center">
      <strong>Loan Calculator</strong><br />
      <img src="docs/screenshots/calculator.png" width="220" alt="Loan calculator screen" />
    </td>
    <td align="center">
      <strong>Profile</strong><br />
      <img src="docs/screenshots/profile.png" width="220" alt="Profile screen" />
    </td>
  </tr>
</table>

## Architecture & Notes

State lives in a single React Context (`src/context/BankContext.js`) and resets when the app reloads. Screens do not mutate mock data directly. Instead, they call simulated async functions in `src/services/` (`authService.js` and `bankService.js`) backed by pure helpers in `src/utils/`. That boundary makes it straightforward to swap in a real REST API later without rewriting screen components.

A few deliberate scope trade-offs:
- `src/utils/localCredentials.js` handles salted client-side checks only to avoid storing plaintext passwords in memory during local testing. Real hashing and auth belong on a server.
- Keeping everything in one Context was simpler for this scope. In production, auth, accounts, and cards would be split or backed by a server-state cache.
- Verification codes are generated locally in the app rather than sent over SMS or email.

## Stack

- React Native, Expo, React Navigation
- React Context + simulated async mock services
- `expo-camera`, `expo-local-authentication`, `expo-file-system`, `expo-image`, `expo-linear-gradient`
- `react-native-svg`, `toqr`, `@expo/vector-icons`

## Project Layout

```text
.
├── .github/workflows/ci.yml
├── assets/
├── docs/
├── tests/
└── src/
    ├── components/   # Shared UI (buttons, inputs, cards, tabs, QR, loan calculator)
    ├── context/      # Global state (BankContext)
    ├── hooks/        # Camera access and card review hooks
    ├── mocks/        # Seed accounts, transactions, cards, loans, FAQs
    ├── navigation/   # RootNavigator
    ├── screens/      # App screens
    ├── services/     # Simulated async auth and banking services
    ├── theme/        # Colors, spacing, typography
    └── utils/        # Validation, formatting, ledger and loan math
```

## Running Locally

Requires Node.js 22+.

```bash
npm install
npx expo start
```

Scan the QR code in Expo Go, or press `a` (Android emulator) / `i` (iOS simulator on macOS). QR scanning and biometric prompts require a physical device.

**Demo credentials** (or tap **Fill** on the login screen):
- **ID:** `a00000` (or `mariana.costa`)
- **Password:** `AureaBank2026`

## Tests

```bash
npm test
```