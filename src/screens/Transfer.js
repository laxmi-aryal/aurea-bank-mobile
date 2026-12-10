import * as React from "react";
import { Text } from "react-native";
import AppButton from "../components/AppButton";
import {
  AmountField,
  BalanceBanner,
  BankingScreen,
  ChoiceList,
  SectionHeading,
  bankStyles,
} from "../components/BankingScreen";
import Card from "../components/Card";
import TextField from "../components/TextField";
import { useBank } from "../context/BankContext";
import {
  newOperation,
  normalizeIban,
  parseAmount,
  validateOperation,
} from "../utils/banking";

const TRANSFER_METHODS = [
  {
    id: "Campus directory",
    title: "Campus directory",
    subtitle: "Student or staff username",
    icon: "people-outline",
  },
  {
    id: "IBAN",
    title: "Bank account",
    subtitle: "IBAN transfer",
    icon: "business-outline",
  },
  {
    id: "Mobile",
    title: "Mobile transfer",
    subtitle: "Mobile phone number",
    icon: "phone-portrait-outline",
  },
];

export default function Transfer({ navigation, route }) {
  const { bank } = useBank();
  const scanned = route.params?.scanned;
  const [channel, setChannel] = React.useState(
    scanned?.channel || "Campus directory"
  );
  const [recipient, setRecipient] = React.useState(scanned?.recipient || "");
  const [amount, setAmount] = React.useState(
    scanned?.amount ? String(scanned.amount) : ""
  );
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState("");

  const methods =
    scanned?.channel === "Aurea QR"
      ? [
          {
            id: "Aurea QR",
            title: "Scanned Aurea QR",
            subtitle: "Confirm the requested recipient and amount",
            icon: "qr-code-outline",
          },
          ...TRANSFER_METHODS,
        ]
      : TRANSFER_METHODS;

  const handleReview = () => {
    const value = parseAmount(amount);
    const operation = newOperation({
      kind: "transfer",
      channel,
      recipient:
        channel === "IBAN" ? normalizeIban(recipient) : recipient.trim(),
      amount: value,
      note: note.trim(),
    });
    const problem = validateOperation(operation, bank);
    setError(problem || "");
    if (!problem) navigation.navigate("OperationReview", { operation });
  };

  const isAmountError =
    error.toLowerCase().includes("amount") ||
    error.toLowerCase().includes("balance");
  const isRecipientError =
    error.toLowerCase().includes("recipient") ||
    error.toLowerCase().includes("iban") ||
    error.toLowerCase().includes("mobile");

  return (
    <BankingScreen
      title="Send money"
      footer={
        <AppButton
          title="Review transfer"
          iconRight="arrow-forward"
          onPress={handleReview}
        />
      }
    >
      <BalanceBanner amount={bank.balance} />
      <SectionHeading title="Transfer method" />
      <ChoiceList
        options={methods}
        selected={channel}
        onSelect={(value) => {
          if (value !== channel) setRecipient("");
          setChannel(value);
          setError("");
        }}
      />

      <Card style={bankStyles.group}>
        <TextField
          label={
            channel === "IBAN"
              ? "Recipient IBAN"
              : channel === "Mobile"
                ? "Mobile number"
                : "Recipient"
          }
          icon="person-outline"
          placeholder={
            channel === "IBAN"
              ? "PT50..."
              : channel === "Mobile"
                ? "e.g. 912 345 678"
                : "Campus username or name"
          }
          value={recipient}
          onChangeText={(value) => {
            setRecipient(value);
            if (error) setError("");
          }}
          maxLength={100}
          autoCapitalize="none"
          keyboardType={channel === "Mobile" ? "phone-pad" : "default"}
          error={isRecipientError ? error : undefined}
        />
        <AmountField
          value={amount}
          onChange={(value) => {
            setAmount(value);
            if (error) setError("");
          }}
          error={isAmountError ? error : undefined}
        />
        <TextField
          label="Description (optional)"
          placeholder="e.g. Lunch or study materials"
          value={note}
          onChangeText={setNote}
          maxLength={80}
        />
        {error && !isAmountError && !isRecipientError ? (
          <Text accessibilityLiveRegion="polite" style={bankStyles.error}>
            {error}
          </Text>
        ) : null}
      </Card>

      <AppButton
        title="Send with QuickPay"
        variant="outline"
        icon="phone-portrait-outline"
        onPress={() => navigation.navigate("QuickPay")}
      />
      <AppButton
        title="Scan a QR code"
        variant="outline"
        icon="qr-code-outline"
        onPress={() => navigation.navigate("QRTransfer")}
      />
    </BankingScreen>
  );
}
