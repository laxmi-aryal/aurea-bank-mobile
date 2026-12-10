import * as React from "react";
import { Text } from "react-native";
import AppButton from "../components/AppButton";
import {
  ActionGrid,
  ActivityList,
  AmountField,
  BalanceBanner,
  BankingScreen,
  ChoiceList,
  SectionHeading,
  SegmentControl,
  bankStyles,
} from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import TextField from "../components/TextField";
import { useBank } from "../context/BankContext";
import { newOperation, parseAmount, validateOperation } from "../utils/banking";
import { formatCurrency } from "../utils/format";

export default function Payments({ navigation }) {
  const { bank } = useBank();
  const [mode, setMode] = React.useState("campus");
  const [amount, setAmount] = React.useState("");
  const [entity, setEntity] = React.useState("");
  const [reference, setReference] = React.useState("");
  const [error, setError] = React.useState("");

  const modes = [
    {
      id: "campus",
      title: "Campus bills",
      subtitle: "Tuition, residence and library",
      icon: "school-outline",
    },
    {
      id: "meal",
      title: "Meal wallet",
      subtitle: `Available for meals: ${formatCurrency(bank.mealBalance)}`,
      icon: "restaurant-outline",
    },
    {
      id: "service",
      title: "Pay by reference",
      subtitle: "Entity and payment reference",
      icon: "barcode-outline",
    },
  ];

  const handleReview = (details) => {
    const operation = newOperation(details);
    const problem = validateOperation(operation, bank);
    setError(problem || "");
    if (!problem) navigation.navigate("OperationReview", { operation });
  };

  return (
    <BankingScreen navigation={navigation} title="Payments" tab="Payments">
      <BalanceBanner amount={bank.balance} />
      <ActionGrid
        actions={[
          {
            label: "Transfer",
            icon: "arrow-up-outline",
            onPress: () => navigation.navigate("Transfer"),
          },
          {
            label: "Add money",
            accessibilityLabel: "Add money",
            icon: "add-outline",
            highlight: true,
            onPress: () => navigation.navigate("Deposit"),
          },
          {
            label: "Scan QR",
            accessibilityLabel: "Pay with QR",
            icon: "qr-code-outline",
            onPress: () => navigation.navigate("QRTransfer"),
          },
          {
            label: "QuickPay",
            icon: "phone-portrait-outline",
            onPress: () => navigation.navigate("QuickPay"),
          },
        ]}
      />

      <SectionHeading title="Pay a bill" />
      <SegmentControl
        value={mode}
        options={modes.map((m) => ({
          ...m,
          label: m.id === "service" ? "Reference" : m.title,
          accessibilityLabel: m.title,
        }))}
        onChange={(value) => {
          setMode(value);
          setError("");
          setAmount("");
        }}
      />

      {mode === "campus" ? (
        <>
          <SectionHeading
            title="Campus bills"
            subtitle="Select an outstanding bill to review and pay it."
          />
          <ChoiceList
            options={bank.bills.map((bill) => ({
              ...bill,
              subtitle: bill.paidAt
                ? "Paid"
                : `${bill.subtitle} · ${bill.due}`,
              trailing: formatCurrency(bill.amount),
              disabled: !!bill.paidAt,
            }))}
            onSelect={(billId) => handleReview({ kind: "bill", billId })}
          />
        </>
      ) : (
        <Card style={bankStyles.group}>
          <SectionHeading
            title={
              mode === "meal" ? "Top up your meal wallet" : "Payment details"
            }
            subtitle={
              mode === "meal"
                ? `Meal balance: ${formatCurrency(bank.mealBalance)}`
                : "Enter the entity and payment reference."
            }
          />
          {mode === "service" ? (
            <>
              <TextField
                label="Entity"
                placeholder="5 digits"
                keyboardType="number-pad"
                maxLength={5}
                value={entity}
                onChangeText={setEntity}
              />
              <TextField
                label="Reference"
                placeholder="9 digits"
                keyboardType="number-pad"
                maxLength={9}
                value={reference}
                onChangeText={setReference}
              />
            </>
          ) : (
            <Text style={bankStyles.body}>
              Transfer money from your current account to the campus meal
              wallet.
            </Text>
          )}
          <AmountField
            value={amount}
            onChange={setAmount}
            presets={mode === "meal" ? [5, 10, 20, 30] : []}
          />
          <AppButton
            title="Review payment"
            iconRight="arrow-forward"
            onPress={() =>
              handleReview(
                mode === "meal"
                  ? { kind: "meal", amount: parseAmount(amount) }
                  : {
                      kind: "service",
                      amount: parseAmount(amount),
                      entity,
                      reference,
                    }
              )
            }
          />
        </Card>
      )}

      {error ? <InfoBox tone="warning" text={error} /> : null}

      <SectionHeading title="Payment history" />
      <ActivityList
        items={bank.receipts.filter((r) =>
          ["bill", "meal", "service"].includes(r.kind)
        )}
        empty="Your completed campus and service payments appear here."
        onSelect={(id) => navigation.navigate("Receipt", { id })}
      />
    </BankingScreen>
  );
}
