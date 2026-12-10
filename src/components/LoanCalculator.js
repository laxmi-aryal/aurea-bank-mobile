import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Fonts, Radius, Spacing } from "../theme";
import { parseAmount } from "../utils/banking";
import { formatCurrency } from "../utils/format";
import { LOAN_PRODUCTS, loanProduct, rateLabel } from "../utils/loans";
import AppButton from "./AppButton";
import { AmountField, DetailRows, SectionHeading, bankStyles } from "./BankingScreen";
import Card from "./Card";
import InfoBox from "./InfoBox";

function TermPicker({ terms, months, onChange }) {
  return (
    <View style={styles.terms}>
      {terms.map((term) => (
        <Pressable
          key={term}
          accessibilityRole="radio"
          accessibilityLabel={`${term} months`}
          accessibilityState={{ checked: term === months }}
          onPress={() => onChange(term)}
          style={[styles.term, term === months && styles.chosen]}
        >
          <Text style={bankStyles.link}>{term} mo.</Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function LoanCalculator({
  productId,
  setProductId,
  amount,
  setAmount,
  months,
  setMonths,
  quote,
}) {
  const product = loanProduct(productId);
  const [showSchedule, setShowSchedule] = React.useState(false);

  return (
    <>
      <SectionHeading
        title="Choose a loan type"
        subtitle="Estimate the amount and repayment term."
      />
      <View style={styles.productGrid}>
        {LOAN_PRODUCTS.map((p) => (
          <Pressable
            key={p.id}
            accessibilityRole="radio"
            accessibilityLabel={p.title}
            accessibilityState={{ checked: productId === p.id }}
            onPress={() => {
              setProductId(p.id);
              if (!p.terms.includes(months)) setMonths(12);
            }}
            style={[styles.productTile, productId === p.id && styles.chosen]}
          >
            <Ionicons name={p.icon} size={20} color={Colors.primary} />
            <Text style={styles.productName}>{p.title}</Text>
            {productId === p.id ? (
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={Colors.primary}
              />
            ) : null}
          </Pressable>
        ))}
      </View>

      <Card style={bankStyles.group}>
        <SectionHeading
          title={product.title}
          subtitle={`${product.subtitle} · ${formatCurrency(product.min)} – ${formatCurrency(product.max)}`}
        />
        <AmountField
          label="Requested amount (€)"
          value={amount}
          onChange={setAmount}
          presets={[250, 500, 1000, 2500].filter(
            (n) => n >= product.min && n <= product.max
          )}
        />
        <Text style={bankStyles.body}>Repayment term</Text>
        <TermPicker
          terms={product.terms}
          months={months}
          onChange={setMonths}
        />

        {quote ? (
          <>
            <View style={styles.estimate}>
              <Text style={styles.estimateLabel}>
                Estimated monthly instalment
              </Text>
              <Text style={styles.estimateAmount}>
                {formatCurrency(quote.monthly)}
              </Text>
              <Text style={styles.estimateLabel}>Over {months} months</Text>
            </View>
            <DetailRows
              rows={[
                ["Loan amount", formatCurrency(parseAmount(amount))],
                ["Interest cost", formatCurrency(quote.interest)],
                ["Total repayment", formatCurrency(quote.total)],
                ["Fixed annual interest", rateLabel(product.rate)],
                ["Estimated effective rate", rateLabel(quote.effectiveRate)],
                ["Application fee", "€0,00"],
              ]}
            />
            <AppButton
              title={
                showSchedule
                  ? "Hide estimate schedule"
                  : "View estimate schedule"
              }
              variant="outline"
              size="md"
              icon="calendar-outline"
              onPress={() => setShowSchedule((v) => !v)}
            />
            {showSchedule ? (
              <View style={styles.schedule}>
                <View style={styles.scheduleHead}>
                  <Text style={styles.scheduleMonth}>Month</Text>
                  <Text style={styles.scheduleCell}>Payment</Text>
                  <Text style={styles.scheduleCell}>Balance</Text>
                </View>
                {quote.schedule.map((row) => (
                  <View style={styles.scheduleRow} key={row.month}>
                    <Text style={styles.scheduleMonth}>{row.month}</Text>
                    <Text style={styles.scheduleCell}>
                      {formatCurrency(row.payment)}
                    </Text>
                    <Text style={styles.scheduleCell}>
                      {formatCurrency(row.remaining)}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </>
        ) : (
          <InfoBox
            tone="warning"
            text="Enter an amount within this product's range to calculate repayments."
          />
        )}
      </Card>

      <InfoBox
        title="About the estimate"
        text="Illustrative academic financing terms. The estimate excludes taxes, insurance and external charges; final eligibility and terms require assessment."
      />
    </>
  );
}

const styles = StyleSheet.create({
  terms: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  term: {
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
  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  productTile: {
    flexBasis: "46%",
    flexGrow: 1,
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
  },
  productName: {
    flex: 1,
    minWidth: 0,
    fontFamily: Fonts.bold,
    color: Colors.text,
    fontSize: 13,
  },
  estimate: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.brandBorder,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    gap: 6,
  },
  estimateLabel: {
    color: Colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 14,
  },
  estimateAmount: {
    color: Colors.primaryDark,
    fontFamily: Fonts.bold,
    fontSize: 30,
  },
  schedule: {
    gap: 4,
  },
  scheduleHead: {
    backgroundColor: Colors.primaryLight,
    flexDirection: "row",
    padding: 8,
    borderRadius: 8,
  },
  scheduleRow: {
    flexDirection: "row",
    padding: 8,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  scheduleMonth: {
    flex: 0.7,
    fontFamily: Fonts.regular,
    color: Colors.text,
    fontSize: 13,
  },
  scheduleCell: {
    flex: 1,
    textAlign: "right",
    fontFamily: Fonts.bold,
    color: Colors.text,
    fontSize: 13,
  },
});
