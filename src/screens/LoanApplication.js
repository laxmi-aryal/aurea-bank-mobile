import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import AppButton from "../components/AppButton";
import {
  BankingScreen,
  ChoiceList,
  DetailRows,
  SectionHeading,
  bankStyles,
} from "../components/BankingScreen";
import Card from "../components/Card";
import Checkbox from "../components/Checkbox";
import InfoBox from "../components/InfoBox";
import LoanCalculator from "../components/LoanCalculator";
import TextField from "../components/TextField";
import { useBank } from "../context/BankContext";
import { Colors, Radius, Spacing } from "../theme";
import { newOperation, parseAmount, validateOperation } from "../utils/banking";
import { formatCurrency } from "../utils/format";
import { FUNDING_SOURCES, loanProduct, loanQuote } from "../utils/loans";
import { pickLoanDocument } from "../utils/pickLoanDocument";

const STEPS = ["1. Estimate", "2. Finances", "3. Documents"];

export default function LoanApplication({ navigation, route }) {
  const { bank, user } = useBank();
  const [step, setStep] = React.useState(0);
  const [productId, setProductId] = React.useState(
    route.params?.productId || "tuition"
  );
  const [amount, setAmount] = React.useState(route.params?.amount || "500");
  const [months, setMonths] = React.useState(route.params?.months || 12);
  const [funding, setFunding] = React.useState("");
  const [income, setIncome] = React.useState("");
  const [expenses, setExpenses] = React.useState("");
  const [purposeNote, setPurposeNote] = React.useState("");
  const [documents, setDocuments] = React.useState({});
  const [picking, setPicking] = React.useState(null);
  const [agreed, setAgreed] = React.useState(false);
  const [error, setError] = React.useState("");

  const quote = loanQuote(loanProduct(productId), parseAmount(amount), months);
  const monthlyIncome = parseAmount(income);
  const monthlyExpenses = /^0([.,]0{1,2})?$/.test(expenses.trim())
    ? 0
    : parseAmount(expenses);
  const existing = Math.min(bank.loan.remaining, bank.loan.installment);

  const handlePickDocument = async (key) => {
    if (picking) return;
    setPicking(key);
    setError("");
    try {
      const doc = await pickLoanDocument();
      if (doc) setDocuments((prev) => ({ ...prev, [key]: doc }));
    } catch (err) {
      setError(err.message || "Could not open this document.");
    } finally {
      setPicking(null);
    }
  };

  const handleProceed = () => {
    setError("");
    if (!quote) return setError("Enter an eligible loan amount and term.");
    if (step === 0) return setStep(1);

    if (
      !funding ||
      monthlyIncome == null ||
      monthlyExpenses == null ||
      monthlyIncome <= monthlyExpenses
    ) {
      return setError(
        "Choose your repayment source and enter valid monthly income and expenses."
      );
    }
    if (quote.monthly + existing > monthlyIncome - monthlyExpenses) {
      return setError(
        "The estimated repayments exceed your available funds. Adjust your amount or payment term."
      );
    }
    if (purposeNote.trim().length < 10) {
      return setError(
        "Describe your academic funding need in at least 10 characters."
      );
    }
    if (step === 1) return setStep(2);

    const operation = newOperation({
      kind: "loan",
      productId,
      purpose: loanProduct(productId).purpose,
      amount: parseAmount(amount),
      months,
      funding,
      income: monthlyIncome,
      expenses: monthlyExpenses,
      purposeNote: purposeNote.trim(),
      documents,
      agreed,
    });

    const failure = validateOperation(operation, bank);
    if (failure) return setError(failure);
    navigation.navigate("OperationReview", { operation });
  };

  const requiredDocs = [
    ...(!bank.affiliationOnFile
      ? [
          [
            "enrollment",
            user.role === "Student"
              ? "Proof of enrolment (AU)"
              : "Proof of AU affiliation",
            user.role === "Student"
              ? "Current enrolment certificate from Academic Services."
              : "Current staff or research appointment statement.",
          ],
        ]
      : []),
    [
      "funding",
      "Evidence of repayment source",
      "Scholarship award, payslip, grant or guarantor support evidence.",
    ],
  ];

  return (
    <BankingScreen
      key={step}
      title="Loan application"
      footer={
        <AppButton
          title={step === 2 ? "Review application" : "Continue"}
          onPress={handleProceed}
          disabled={!!picking}
          iconRight="arrow-forward"
        />
      }
    >
      <View style={styles.steps}>
        {STEPS.map((label, index) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            disabled={index > step}
            onPress={() => {
              setStep(index);
              setError("");
            }}
            style={[styles.stepChip, step === index && styles.chosen]}
          >
            <Text style={step === index ? bankStyles.link : bankStyles.body}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      {step === 0 ? (
        <LoanCalculator
          productId={productId}
          setProductId={setProductId}
          amount={amount}
          setAmount={setAmount}
          months={months}
          setMonths={setMonths}
          quote={quote}
        />
      ) : step === 1 ? (
        <>
          <SectionHeading title="Applicant information" />
          <Card>
            <DetailRows
              rows={[
                ["Applicant", user.fullName],
                ["AU ID", user.memberId],
                ["Academic role", user.role],
                ["School", user.school],
              ]}
            />
          </Card>

          <SectionHeading
            title="Repayment source"
            subtitle="Include regular funding available to repay the loan."
          />
          <ChoiceList
            selected={funding}
            onSelect={setFunding}
            options={FUNDING_SOURCES}
          />

          <Card style={bankStyles.group}>
            <TextField
              label="Monthly income or regular support (€)"
              placeholder="0,00"
              keyboardType="decimal-pad"
              value={income}
              onChangeText={setIncome}
            />
            <TextField
              label="Monthly living expenses (€)"
              placeholder="0,00"
              keyboardType="decimal-pad"
              value={expenses}
              onChangeText={setExpenses}
            />
            <DetailRows
              rows={[
                ["Existing monthly instalment", formatCurrency(existing)],
                ["New instalment", formatCurrency(quote?.monthly)],
                [
                  "Funds after repayment",
                  monthlyIncome != null && monthlyExpenses != null && quote
                    ? formatCurrency(
                        monthlyIncome -
                          monthlyExpenses -
                          existing -
                          quote.monthly
                      )
                    : "—",
                ],
              ]}
            />
            <TextField
              label="Funding need"
              placeholder="What will the loan fund?"
              value={purposeNote}
              onChangeText={setPurposeNote}
              maxLength={300}
              multiline
            />
          </Card>
        </>
      ) : (
        <>
          <SectionHeading
            title="Supporting documents"
            subtitle="Attach PDF, JPG or PNG files up to 10 MB each."
          />
          {bank.affiliationOnFile ? (
            <InfoBox
              tone="success"
              title="Academic affiliation on file"
              text="Your existing academic information will be reused for this application."
            />
          ) : null}

          {requiredDocs.map(([key, label, description]) => (
            <Card style={bankStyles.group} key={key}>
              <SectionHeading title={label} subtitle={description} />
              {documents[key] ? (
                <Text style={bankStyles.link} numberOfLines={2}>
                  {documents[key].name}
                </Text>
              ) : null}
              <AppButton
                title={documents[key] ? "Replace document" : "Attach document"}
                accessibilityLabel={`Attach ${label}`}
                icon="attach-outline"
                variant="outline"
                loading={picking === key}
                disabled={!!picking && picking !== key}
                onPress={() => handlePickDocument(key)}
              />
              {documents[key] ? (
                <AppButton
                  title="Remove document"
                  variant="ghost"
                  onPress={() =>
                    setDocuments((prev) => ({ ...prev, [key]: null }))
                  }
                />
              ) : null}
            </Card>
          ))}

          <Card style={bankStyles.group}>
            <DetailRows
              rows={[
                ["Requested amount", formatCurrency(parseAmount(amount))],
                ["Estimated monthly", formatCurrency(quote?.monthly)],
                ["Term", `${months} months`],
              ]}
            />
            <Checkbox
              checked={agreed}
              onChange={setAgreed}
              label="I confirm these details are accurate and understand that the application is subject to eligibility review."
            />
          </Card>

          <InfoBox text="Submitting records an application for review; it does not approve the loan or credit funds to your account." />
        </>
      )}

      {error ? <InfoBox tone="warning" text={error} /> : null}

      {step > 0 ? (
        <AppButton
          title="Previous step"
          variant="ghost"
          onPress={() => {
            setStep((s) => s - 1);
            setError("");
          }}
        />
      ) : null}
    </BankingScreen>
  );
}

const styles = StyleSheet.create({
  steps: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  stepChip: {
    flexGrow: 1,
    alignItems: "center",
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
  },
  chosen: {
    backgroundColor: Colors.primaryTint,
    borderColor: Colors.primary,
  },
});
