import * as React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import { BankingScreen, DetailRows, bankStyles } from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import { useBank } from "../context/BankContext";
import { Colors, Fonts, Spacing } from "../theme";
import { formatCurrency, formatDateTime } from "../utils/format";
import { shareText } from "../utils/shareText";

export default function Receipt({ navigation, route }) {
  const { bank } = useBank();
  const [shareMessage, setShareMessage] = React.useState("");
  const receipt = bank.receipts.find((item) => item.id === route.params?.id);

  if (!receipt) {
    return (
      <BankingScreen title="Receipt">
        <InfoBox text="This activity record is no longer available." />
      </BankingScreen>
    );
  }

  const rows = [
    ...receipt.rows,
    ["Status", receipt.status],
    ["Date", formatDateTime(receipt.date)],
    ["Receipt ID", receipt.id],
    ["Fee", "€0,00"],
  ];

  const handleShare = async () => {
    const text = [
      "Aurea Bank · Activity receipt",
      receipt.success,
      receipt.amount == null ? receipt.subject : formatCurrency(receipt.amount),
      ...rows.map(([key, value]) => `${key}: ${value}`),
    ].join("\n");

    try {
      setShareMessage((await shareText(text)) || "");
    } catch {
      setShareMessage("You can select and copy the receipt details above.");
    }
  };

  const handleDone = () => {
    if (receipt.kind === "card" || receipt.kind === "quickpay") {
      navigation.reset({
        index: 1,
        routes: [
          { name: "Dashboard" },
          {
            name: receipt.kind === "card" ? "Cards" : "QuickPay",
            params:
              receipt.kind === "card"
                ? {
                    cardId: ["virtual", "physical", "replace"].includes(
                      receipt.action
                    )
                      ? receipt.id
                      : receipt.cardId,
                  }
                : undefined,
          },
        ],
      });
    } else {
      navigation.popToTop();
    }
  };

  const isPending = ["Submitted", "Pending"].includes(receipt.status);
  const isCancelled = receipt.status === "Cancelled";

  return (
    <BankingScreen
      title="Receipt"
      footer={
        <AppButton
          title={
            receipt.kind === "card"
              ? "Back to cards"
              : receipt.kind === "quickpay"
                ? "Back to QuickPay"
                : "Back to home"
          }
          icon="home-outline"
          onPress={handleDone}
        />
      }
    >
      <View style={styles.hero}>
        <Ionicons
          name={
            isCancelled
              ? "close-circle-outline"
              : isPending
                ? "document-text-outline"
                : "checkmark-circle"
          }
          size={50}
          color={isPending || isCancelled ? Colors.primary : Colors.success}
        />
        <Text style={bankStyles.title}>{receipt.success}</Text>
        {receipt.amount != null ? (
          <Text
            style={styles.amount}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {formatCurrency(receipt.amount)}
          </Text>
        ) : null}
        <Text style={bankStyles.body}>{receipt.subject}</Text>
      </View>

      <Card>
        <DetailRows rows={rows} />
      </Card>

      <AppButton
        title="Share receipt"
        variant="outline"
        icon="share-outline"
        onPress={handleShare}
      />
      {shareMessage ? (
        <Text accessibilityLiveRegion="polite" style={bankStyles.body}>
          {shareMessage}
        </Text>
      ) : null}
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
