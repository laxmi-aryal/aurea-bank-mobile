import * as React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BankingScreen, DetailRows, bankStyles } from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import { useBank } from "../context/BankContext";
import { Colors, Fonts, Spacing } from "../theme";
import { formatCurrency, formatDateTime } from "../utils/format";

export default function TransactionDetail({ route }) {
  const { bank, user } = useBank();
  const transaction = bank.transactions.find(
    (item) => item.id === route.params?.id
  );

  if (!transaction) {
    return (
      <BankingScreen title="Transaction details">
        <InfoBox text="This transaction is unavailable." />
      </BankingScreen>
    );
  }

  return (
    <BankingScreen title="Transaction details">
      <View style={styles.hero}>
        <Ionicons
          name={
            transaction.amount > 0
              ? "arrow-down-circle-outline"
              : "arrow-up-circle-outline"
          }
          size={48}
          color={transaction.amount > 0 ? Colors.success : Colors.primary}
        />
        <Text style={bankStyles.title}>{transaction.title}</Text>
        <Text
          style={styles.amount}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          {formatCurrency(transaction.amount, { signed: true })}
        </Text>
      </View>

      <Card>
        <DetailRows
          rows={[
            ["Account", user.fullName],
            ["Category", transaction.category],
            ["Date", formatDateTime(transaction.date)],
            ["Status", "Recorded"],
            ["Reference", transaction.id.toUpperCase()],
          ]}
        />
      </Card>
    </BankingScreen>
  );
}

const styles = StyleSheet.create({
  amount: {
    fontFamily: Fonts.bold,
    fontSize: 37,
    color: Colors.text,
    letterSpacing: -1.2,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  hero: {
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
  },
});
