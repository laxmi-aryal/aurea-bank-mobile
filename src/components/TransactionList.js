import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Fonts, Radius } from "../theme";
import { formatCurrency, formatShortDate } from "../utils/format";
import Card from "./Card";

function iconFor(tx) {
  const category = tx.category.toLowerCase();
  if (category.includes("food")) return "restaurant-outline";
  if (category.includes("education")) return "school-outline";
  if (category.includes("housing") || category.includes("residence")) {
    return "home-outline";
  }
  if (category.includes("loan")) return "wallet-outline";
  if (category.includes("quickpay")) return "phone-portrait-outline";
  return tx.amount >= 0 ? "arrow-down-outline" : "arrow-up-outline";
}

export default function TransactionList({
  transactions,
  onSelect,
  emptyTitle = "Your account is ready",
  emptyMessage = "Your first transaction will appear here.",
}) {
  return (
    <Card padded={false} style={styles.activity}>
      {!transactions.length ? (
        <View style={styles.empty}>
          <View style={styles.icon}>
            <Ionicons name="receipt-outline" size={21} color={Colors.primary} />
          </View>
          <View style={styles.body}>
            <Text style={styles.name}>{emptyTitle}</Text>
            <Text style={styles.meta}>{emptyMessage}</Text>
          </View>
        </View>
      ) : (
        transactions.map((tx, index) => (
          <Pressable
            key={tx.id}
            accessibilityRole="button"
            onPress={() => onSelect(tx.id)}
            style={({ pressed }) => [
              styles.row,
              index > 0 && styles.divider,
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.icon, tx.amount > 0 && styles.creditIcon]}>
              <Ionicons
                name={iconFor(tx)}
                size={20}
                color={tx.amount > 0 ? Colors.success : Colors.primary}
              />
            </View>
            <View style={styles.body}>
              <Text style={styles.name} numberOfLines={2}>
                {tx.title}
              </Text>
              <Text style={styles.meta}>
                {tx.category} · {formatShortDate(tx.date)}
              </Text>
            </View>
            <Text style={[styles.amount, tx.amount > 0 && styles.credit]}>
              {formatCurrency(tx.amount, { signed: true })}
            </Text>
          </Pressable>
        ))
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  activity: {
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 13,
    gap: 11,
    minHeight: 65,
  },
  pressed: {
    backgroundColor: Colors.primaryLight,
  },
  divider: {
    borderTopWidth: 1,
    borderColor: Colors.border,
  },
  icon: {
    height: 38,
    width: 38,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  creditIcon: {
    backgroundColor: Colors.successBg,
  },
  body: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },
  name: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.text,
    lineHeight: 18,
  },
  meta: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.textMuted,
    lineHeight: 15,
  },
  amount: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    letterSpacing: -0.4,
    color: Colors.text,
    fontVariant: ["tabular-nums"],
  },
  credit: {
    color: Colors.success,
  },
  empty: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
});
