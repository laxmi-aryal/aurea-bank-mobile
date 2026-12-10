import * as React from "react";
import { StyleSheet, Text, View } from "react-native";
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
import { Colors, Fonts, Radius } from "../theme";
import {
  newOperation,
  parseAmount,
  repaymentSchedule,
  validateOperation,
} from "../utils/banking";
import { formatCurrency, formatDate } from "../utils/format";

export default function Loans({ navigation }) {
  const { bank } = useBank();
  const [mode, setMode] = React.useState(null);
  const [error, setError] = React.useState("");
  const [showSchedule, setShowSchedule] = React.useState(false);
  const [repaymentAmount, setRepaymentAmount] = React.useState("");

  const loan = bank.loan;
  const installment = Math.min(loan.installment, loan.remaining);

  const handleReview = (details) => {
    const operation = newOperation(details);
    const problem = validateOperation(operation, bank);
    setError(problem || "");
    if (!problem) navigation.navigate("OperationReview", { operation });
  };

  return (
    <BankingScreen navigation={navigation} title="Academic loans" tab="Loans">
      <BalanceBanner
        prominent
        label="Outstanding loan balance"
        amount={loan.remaining}
        subtitle={
          loan.original ? "Academic support loan" : "Your academic financing"
        }
      />

      {loan.original > 0 ? (
        <Card style={bankStyles.group}>
          <SectionHeading
            title={loan.remaining ? "Your repayment plan" : "Loan fully repaid"}
          />
          <View style={styles.progress}>
            <View
              style={[
                styles.fill,
                { width: `${Math.min(100, (loan.paid / loan.original) * 100)}%` },
              ]}
            />
          </View>
          <View style={styles.repayStats}>
            <View style={styles.stat}>
              <Text style={bankStyles.body}>Next instalment</Text>
              <Text style={styles.statValue}>
                {formatCurrency(installment)}
              </Text>
              <Text style={bankStyles.body}>
                {loan.remaining ? `Due ${formatDate(loan.due)}` : "Paid"}
              </Text>
            </View>
            <View style={styles.stat}>
              <Text style={bankStyles.body}>Total repaid</Text>
              <Text style={styles.statValue}>{formatCurrency(loan.paid)}</Text>
              <Text style={bankStyles.body}>
                of {formatCurrency(loan.original)}
              </Text>
            </View>
          </View>

          {loan.remaining > 0 ? (
            <>
              <AppButton
                title={
                  showSchedule
                    ? "Hide repayment schedule"
                    : "View repayment schedule"
                }
                variant="ghost"
                icon="calendar-outline"
                onPress={() => setShowSchedule((v) => !v)}
              />
              {showSchedule ? (
                <DetailRows
                  rows={[
                    [
                      "Remaining instalments",
                      String(Math.ceil(loan.remaining / loan.installment)),
                    ],
                    ...repaymentSchedule(loan).map((item) => [
                      formatDate(item.date),
                      formatCurrency(item.amount),
                    ]),
                  ]}
                />
              ) : null}
            </>
          ) : null}

          <AppButton
            title="Pay next instalment"
            disabled={!installment}
            onPress={() =>
              handleReview({
                kind: "repayment",
                amount: installment,
                paymentType: "Monthly instalment",
              })
            }
          />
          <AppButton
            title="Make extra repayment"
            variant="ghost"
            size="md"
            disabled={!installment}
            onPress={() => {
              setMode("repayment");
              setRepaymentAmount(String(installment));
              setError("");
            }}
          />
        </Card>
      ) : (
        <InfoBox
          title="No active loans"
          text="Explore financing for tuition, housing and other academic expenses below."
        />
      )}

      {mode === "repayment" ? (
        <Card style={bankStyles.group}>
          <SectionHeading title="Extra repayment" />
          <AmountField
            label="Repayment amount (€)"
            value={repaymentAmount}
            onChange={setRepaymentAmount}
            presets={[]}
          />
          <AppButton
            title="Review repayment"
            onPress={() =>
              handleReview({
                kind: "repayment",
                amount: parseAmount(repaymentAmount),
                paymentType: "Extra repayment",
              })
            }
          />
          <AppButton
            title="Cancel repayment"
            variant="ghost"
            onPress={() => setMode(null)}
          />
        </Card>
      ) : null}

      <SectionHeading
        title="Finance your studies"
        subtitle="Financing designed around academic life."
      />
      <ChoiceList
        options={[
          {
            id: "loan",
            title: "Loan calculator",
            subtitle: "Compare academic products and monthly repayments",
            icon: "calculator-outline",
          },
          {
            id: "apply",
            title: "Apply for academic loan",
            subtitle: "Choose a product and submit your application",
            icon: "document-text-outline",
          },
        ]}
        onSelect={(id) => {
          setMode(null);
          setError("");
          navigation.navigate(
            id === "apply" ? "LoanApplication" : "LoanCalculator"
          );
        }}
      />

      {error ? <InfoBox tone="warning" text={error} /> : null}

      <SectionHeading
        title="Loan activity"
        subtitle="Track applications and repayments."
      />
      <ActivityList
        items={bank.receipts.filter((r) =>
          ["loan", "repayment"].includes(r.kind)
        )}
        empty="Applications and repayments will appear here."
        onSelect={(id) => navigation.navigate("Receipt", { id })}
      />
    </BankingScreen>
  );
}

const styles = StyleSheet.create({
  repayStats: {
    flexDirection: "row",
    gap: 12,
  },
  stat: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  statValue: {
    fontFamily: Fonts.bold,
    fontSize: 21,
    color: Colors.text,
    letterSpacing: -0.55,
    fontVariant: ["tabular-nums"],
  },
  progress: {
    height: 9,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primaryLight,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: Colors.primary,
  },
});
