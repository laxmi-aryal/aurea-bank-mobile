import * as React from "react";
import { Text } from "react-native";
import AppButton from "../components/AppButton";
import {
  ActivityList,
  AmountField,
  BalanceBanner,
  BankingScreen,
  ChoiceList,
  DetailRows,
  SectionHeading,
  bankStyles,
} from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import { useBank } from "../context/BankContext";
import { accountIdentifiers } from "../utils/accounts";
import { DEPOSIT_METHODS, newOperation, parseAmount } from "../utils/banking";
import { canUseCard, cardLabel } from "../utils/cards";
import { formatIban } from "../utils/format";
import { shareText } from "../utils/shareText";

export default function Deposit({ navigation }) {
  const { bank, user } = useBank();
  const activeCard = bank.cards.find(canUseCard);
  const availableMethods = activeCard
    ? DEPOSIT_METHODS.map((item) =>
        item.id === "card"
          ? { ...item, subtitle: cardLabel(activeCard) }
          : item
      )
    : DEPOSIT_METHODS.filter((item) => item.id !== "card");

  const [method, setMethod] = React.useState(activeCard ? "card" : "cash");
  const [amount, setAmount] = React.useState("");
  const [error, setError] = React.useState("");
  const [shareMessage, setShareMessage] = React.useState("");

  React.useEffect(() => {
    if (!activeCard && method === "card") {
      setMethod("cash");
    }
  }, [activeCard, method]);

  const handleReview = () => {
    const value = parseAmount(amount);
    if (value === null) {
      setError("Enter an amount between €0,01 and €100.000,00.");
      return;
    }
    navigation.navigate("OperationReview", {
      operation: newOperation({ kind: "deposit", method, amount: value }),
    });
  };

  const identifiers = accountIdentifiers(user.iban);

  const handleShare = async () => {
    try {
      const result = await shareText(
        `Aurea Bank — Academic account details\nAccount holder: ${user.fullName}\nIBAN: ${formatIban(user.iban)}\nBIC: ${identifiers.bic}`
      );
      setShareMessage(result || "");
    } catch {
      setShareMessage("Select and copy your IBAN above.");
    }
  };

  return (
    <BankingScreen
      navigation={navigation}
      title="Add money"
      footer={
        <AppButton
          title={
            method === "cash" ? "Review cash deposit request" : "Review top-up"
          }
          iconRight="arrow-forward"
          onPress={handleReview}
        />
      }
    >
      <BalanceBanner amount={bank.balance} subtitle="Aurea current account" />
      <SectionHeading
        title="Add money"
        subtitle="Choose how you want to top up your academic account."
      />
      <ChoiceList
        options={availableMethods}
        selected={method}
        onSelect={setMethod}
      />

      {!activeCard ? (
        <InfoBox
          icon="card-outline"
          title="No debit card linked yet"
          text="You can top up with a campus cash deposit now, or create a debit card in the Cards tab to enable card top-ups."
        />
      ) : null}

      <Card style={bankStyles.group}>
        <AmountField
          value={amount}
          onChange={(value) => {
            setAmount(value);
            setError("");
          }}
          error={error}
          presets={[20, 50, 100, 200]}
        />
        {method === "cash" ? (
          <InfoBox
            title="Cash deposit"
            text="Create a deposit reference first. Your account is not credited until the cash is received and confirmed by the service counter."
          />
        ) : null}
      </Card>

      <SectionHeading
        title="Receive money"
        subtitle="Share your account details with another member."
      />
      <Card style={bankStyles.group}>
        <DetailRows
          rows={[
            ["Account holder", user.fullName],
            ["IBAN", formatIban(user.iban)],
            ["Account number", identifiers.accountNumber],
            ["BIC / SWIFT", identifiers.bic],
          ]}
        />
        <AppButton
          title="Share account details"
          variant="outline"
          icon="share-outline"
          onPress={handleShare}
        />
        {shareMessage ? (
          <Text style={bankStyles.body}>{shareMessage}</Text>
        ) : null}
        <AppButton
          title="Show my QR"
          variant="ghost"
          icon="qr-code-outline"
          onPress={() => navigation.navigate("QRTransfer", { mode: "receive" })}
        />
      </Card>

      <SectionHeading title="Deposit history" />
      <ActivityList
        items={bank.receipts.filter((r) => r.kind === "deposit")}
        empty="Your completed deposits will appear here."
        onSelect={(id) => navigation.navigate("Receipt", { id })}
      />
      <InfoBox text="Review your funding source and amount before confirming with your banking PIN." />
    </BankingScreen>
  );
}
