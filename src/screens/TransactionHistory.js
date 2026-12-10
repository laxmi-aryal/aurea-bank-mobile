import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import {
  BankingScreen,
  SegmentControl,
  bankStyles,
} from "../components/BankingScreen";
import Card from "../components/Card";
import TextField from "../components/TextField";
import TransactionList from "../components/TransactionList";
import { useBank } from "../context/BankContext";
import { Colors, Fonts } from "../theme";
import { formatCurrency } from "../utils/format";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "income", label: "Income" },
  { id: "expense", label: "Expense" },
];

function formatDateLabel(time) {
  const date = new Date(time);
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (date.toDateString() === now.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

export default function TransactionHistory({ navigation }) {
  const { transactions, bank } = useBank();
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState("all");

  const visible = React.useMemo(
    () =>
      transactions.filter((tx) => {
        const match = `${tx.title} ${tx.category} ${formatCurrency(tx.amount)}`
          .toLowerCase()
          .includes(query.trim().toLowerCase());
        return (
          match &&
          (filter === "all" ||
            (filter === "income" ? tx.amount > 0 : tx.amount < 0))
        );
      }),
    [transactions, query, filter]
  );

  const groups = React.useMemo(() => {
    const result = [];
    for (const tx of [...visible].sort((a, b) => b.date - a.date)) {
      const day = new Date(tx.date).toDateString();
      if (result.at(-1)?.day !== day) {
        result.push({ day, label: formatDateLabel(tx.date), items: [] });
      }
      result.at(-1).items.push(tx);
    }
    return result;
  }, [visible]);

  const income = visible.reduce((sum, tx) => sum + Math.max(tx.amount, 0), 0);
  const expense = visible.reduce(
    (sum, tx) => sum + Math.abs(Math.min(tx.amount, 0)),
    0
  );

  const hasActiveFilter = query.trim().length > 0 || filter !== "all";

  const handleSelect = (id) =>
    navigation.navigate(
      bank.receipts.some((r) => r.id === id) ? "Receipt" : "TransactionDetail",
      { id }
    );

  const handleResetFilters = () => {
    setQuery("");
    setFilter("all");
  };

  return (
    <BankingScreen title="Transactions">
      <TextField
        value={query}
        onChangeText={setQuery}
        placeholder="Search by title, category, or amount"
        icon="search-outline"
        returnKeyType="search"
        right={
          query ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={8}
              onPress={() => setQuery("")}
            >
              <Ionicons
                name="close-circle"
                size={18}
                color={Colors.textSubtle}
              />
            </Pressable>
          ) : null
        }
      />
      <SegmentControl options={FILTERS} value={filter} onChange={setFilter} />

      <Card style={styles.stats}>
        <View style={styles.stat}>
          <Text style={bankStyles.body}>Income</Text>
          <Text
            style={[styles.total, styles.income]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            {formatCurrency(income)}
          </Text>
        </View>
        <View style={styles.separator} />
        <View style={styles.stat}>
          <Text style={bankStyles.body}>Expense</Text>
          <Text
            style={styles.total}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            {formatCurrency(expense)}
          </Text>
        </View>
      </Card>

      <Text style={bankStyles.body}>
        {visible.length} transaction{visible.length === 1 ? "" : "s"}
      </Text>

      {groups.length ? (
        groups.map((group) => (
          <View style={styles.group} key={group.day}>
            <Text style={styles.date}>{group.label}</Text>
            <TransactionList transactions={group.items} onSelect={handleSelect} />
          </View>
        ))
      ) : (
        <>
          <TransactionList
            transactions={[]}
            onSelect={handleSelect}
            emptyTitle="No matching transactions"
            emptyMessage="Try a different search term or reset your active filters."
          />
          {hasActiveFilter ? (
            <AppButton
              title="Reset search & filter"
              variant="outline"
              size="md"
              onPress={handleResetFilters}
            />
          ) : null}
        </>
      )}
    </BankingScreen>
  );
}

const styles = StyleSheet.create({
  stats: {
    flexDirection: "row",
    gap: 14,
  },
  stat: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  total: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    color: Colors.text,
    letterSpacing: -0.5,
    fontVariant: ["tabular-nums"],
  },
  income: {
    color: Colors.success,
  },
  separator: {
    width: 1,
    backgroundColor: Colors.border,
  },
  group: {
    gap: 8,
  },
  date: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.textMuted,
  },
});
