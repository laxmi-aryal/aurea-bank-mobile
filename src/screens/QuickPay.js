import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AppButton from "../components/AppButton";
import {
  ActionGrid,
  ActivityList,
  AmountField,
  BankingScreen,
  ChoiceList,
  DetailRows,
  SectionHeading,
  bankStyles,
} from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import QuickPayMark from "../components/QuickPayMark";
import TextField from "../components/TextField";
import { useBank } from "../context/BankContext";
import { Colors, Fonts, Gradients, Radius, Spacing } from "../theme";
import { newOperation, parseAmount, validateOperation } from "../utils/banking";
import { canUseCard, cardLabel } from "../utils/cards";
import { formatCurrency, formatDate } from "../utils/format";
import { createVerificationCode } from "../utils/localCredentials";
import { QUICKPAY_LIMITS, isMobile, normalizeMobile } from "../utils/quickpay";

export default function QuickPay({ navigation }) {
  const { bank, user } = useBank();
  const setup = bank.quickPay;
  const card = bank.cards.find((c) => c.id === setup.cardId);
  const availableCards = bank.cards.filter(canUseCard);
  const active = canUseCard(card);
  const linked = !!setup.cardId;

  const [mode, setMode] = React.useState(null);
  const [phone, setPhone] = React.useState(
    normalizeMobile(setup.phone || user.phone)
  );
  const [selectedCard, setSelectedCard] = React.useState(
    active ? card.id : availableCards[0]?.id
  );
  const [recipient, setRecipient] = React.useState("");
  const [amount, setAmount] = React.useState("");
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState("");
  const [verification, setVerification] = React.useState(null);
  const [code, setCode] = React.useState("");

  const openMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setRecipient("");
    setAmount("");
    setNote("");
    setVerification(null);
    setCode("");
  };

  const handleReview = (details) => {
    const operation = newOperation({ kind: "quickpay", ...details });
    const failure = validateOperation(operation, bank);
    setError(failure || "");
    if (!failure) navigation.navigate("OperationReview", { operation });
  };

  const handleRequestCode = () => {
    const normalized = normalizeMobile(phone);
    if (!isMobile(normalized)) {
      return setError("Enter a valid mobile number.");
    }
    if (normalized !== normalizeMobile(user.phone)) {
      return setError(
        "Use the mobile number registered in your personal information. Update it in your profile if needed."
      );
    }
    if (!availableCards.some((c) => c.id === selectedCard)) {
      return setError("Choose an active debit card.");
    }
    setError("");
    setCode("");
    setVerification({
      ...createVerificationCode(),
      phone: normalized,
      cardId: selectedCard,
    });
  };

  const requests = bank.receipts.filter(
    (r) =>
      r.kind === "quickpay" && r.action === "request" && r.status === "Pending"
  );
  const today = new Date().toDateString();
  const sentToday = bank.receipts
    .filter(
      (r) =>
        r.kind === "quickpay" &&
        r.action === "send" &&
        new Date(r.date).toDateString() === today
    )
    .reduce((sum, r) => sum + r.amount, 0);
  const availableLimit = Math.max(
    0,
    Math.min(setup.dailyLimit, card?.dailyLimit || setup.dailyLimit) - sentToday
  );

  return (
    <BankingScreen title="QuickPay">
      <LinearGradient
        colors={Gradients.soft}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View style={styles.heroTop}>
          <View style={styles.logoPlate}>
            <QuickPayMark size={44} />
          </View>
          <Text style={styles.brand}>QuickPay</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {linked ? (active ? "Linked" : "Suspended") : "Not linked"}
            </Text>
          </View>
        </View>
        <Text style={styles.headline}>
          {linked ? `+00 ${setup.phone}` : "Instant mobile payments"}
        </Text>
        <Text style={styles.subtitle}>
          {linked
            ? "Send and request money instantly using your mobile number."
            : "Link a debit card and your mobile number to get started."}
        </Text>
      </LinearGradient>

      {linked ? (
        <>
          <ActionGrid
            actions={[
              {
                label: "Send money",
                icon: "arrow-up-outline",
                highlight: true,
                onPress: () => {
                  if (!active) {
                    setError(
                      "Choose an active linked card before making a payment."
                    );
                    return;
                  }
                  openMode("send");
                },
              },
              {
                label: "Request money",
                icon: "arrow-down-outline",
                onPress: () => {
                  if (!active) {
                    setError(
                      "Choose an active linked card before making a payment."
                    );
                    return;
                  }
                  openMode("request");
                },
              },
            ]}
          />

          <Card style={bankStyles.group}>
            <DetailRows
              rows={[
                ["Linked card", card ? cardLabel(card) : "Unavailable"],
                ["Card status", card?.status || "Unavailable"],
                ["Daily send limit", formatCurrency(setup.dailyLimit)],
                ["Remaining today", formatCurrency(availableLimit)],
                ["Available account balance", formatCurrency(bank.balance)],
              ]}
            />
            {!active ? (
              <InfoBox
                tone="warning"
                text="Payments are suspended because your linked card is not active. Unfreeze it or choose another card."
              />
            ) : null}
          </Card>

          {["send", "request"].includes(mode) ? (
            <Card style={bankStyles.group}>
              <SectionHeading
                title={mode === "send" ? "Send money" : "Request money"}
              />
              <TextField
                label="Recipient mobile number (+00)"
                placeholder="e.g. 912 345 678"
                keyboardType="phone-pad"
                value={recipient}
                maxLength={15}
                onChangeText={setRecipient}
              />
              <AmountField
                value={amount}
                onChange={setAmount}
                presets={[5, 10, 20, 50]}
              />
              <TextField
                label="Description (optional)"
                placeholder="e.g. Lunch on campus"
                value={note}
                onChangeText={setNote}
                maxLength={80}
              />
              <AppButton
                title={mode === "send" ? "Review payment" : "Review request"}
                iconRight="arrow-forward"
                onPress={() =>
                  handleReview({
                    action: mode,
                    recipient: normalizeMobile(recipient),
                    amount: parseAmount(amount),
                    note: note.trim(),
                  })
                }
              />
              <AppButton
                title="Cancel"
                variant="ghost"
                onPress={() => openMode(null)}
              />
            </Card>
          ) : null}

          <SectionHeading title="Manage QuickPay" />
          <ChoiceList
            options={[
              {
                id: "link",
                title: "Change linked card or mobile",
                icon: "link-outline",
              },
              {
                id: "limit",
                title: "Payment limit",
                icon: "options-outline",
                trailing: formatCurrency(setup.dailyLimit),
              },
              {
                id: "unlink",
                title: "Unlink QuickPay",
                icon: "unlink-outline",
              },
            ]}
            onSelect={openMode}
          />

          {mode === "limit" ? (
            <Card style={bankStyles.group}>
              <SectionHeading title="Daily send limit" />
              <View style={styles.chips}>
                {QUICKPAY_LIMITS.map((limit) => (
                  <Pressable
                    key={limit}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: setup.dailyLimit === limit }}
                    onPress={() => {
                      if (limit !== setup.dailyLimit) {
                        handleReview({ action: "limit", limit });
                      }
                    }}
                    style={[
                      styles.chip,
                      setup.dailyLimit === limit && styles.chosen,
                    ]}
                  >
                    <Text style={bankStyles.link}>{formatCurrency(limit)}</Text>
                  </Pressable>
                ))}
              </View>
            </Card>
          ) : null}

          {mode === "unlink" ? (
            <Card style={bankStyles.group}>
              <SectionHeading
                title="Unlink QuickPay?"
                subtitle="You can link it again later. Existing activity remains in your history."
              />
              <AppButton
                title="Review unlink"
                variant="danger"
                onPress={() => handleReview({ action: "unlink" })}
              />
              <AppButton
                title="Keep linked"
                variant="ghost"
                onPress={() => openMode(null)}
              />
            </Card>
          ) : null}
        </>
      ) : null}

      {!linked || mode === "link" ? (
        <>
          <SectionHeading
            title={linked ? "Change linked card" : "Activate QuickPay"}
            subtitle="Choose an active debit card and confirm your mobile number."
          />
          {availableCards.length ? (
            <Card style={bankStyles.group}>
              <TextField
                label="Your mobile number (+00)"
                placeholder="e.g. 912 345 678"
                keyboardType="phone-pad"
                maxLength={15}
                value={phone}
                onChangeText={(value) => {
                  setPhone(value);
                  setVerification(null);
                  setCode("");
                }}
              />
              <ChoiceList
                options={availableCards.map((c) => ({
                  id: c.id,
                  title: cardLabel(c),
                  subtitle: "Active debit card",
                  icon: "card-outline",
                }))}
                selected={selectedCard}
                onSelect={(id) => {
                  setSelectedCard(id);
                  setVerification(null);
                  setCode("");
                }}
              />
              <AppButton
                title={
                  verification ? "Get new code" : "Get verification code"
                }
                variant="outline"
                icon="keypad-outline"
                onPress={handleRequestCode}
              />
              {verification ? (
                <>
                  <InfoBox
                    title="One-time code"
                    text={`${verification.code} · Valid for five minutes`}
                  />
                  <TextField
                    label="Verification code"
                    placeholder="6-digit code"
                    keyboardType="number-pad"
                    maxLength={6}
                    value={code}
                    onChangeText={(value) => setCode(value.replace(/\D/g, ""))}
                  />
                </>
              ) : null}
              <AppButton
                title={linked ? "Review changes" : "Review activation"}
                iconRight="arrow-forward"
                disabled={!verification || code.length !== 6}
                onPress={() =>
                  handleReview({
                    action: "link",
                    cardId: selectedCard,
                    phone: normalizeMobile(phone),
                    verification,
                    code,
                  })
                }
              />
            </Card>
          ) : (
            <Card style={bankStyles.group}>
              <Text style={bankStyles.body}>
                An active debit card is required to link QuickPay.
              </Text>
              <AppButton
                title="Manage cards"
                icon="card-outline"
                onPress={() => navigation.navigate("Cards")}
              />
            </Card>
          )}
        </>
      ) : null}

      {error ? <InfoBox tone="warning" text={error} /> : null}

      {requests.length ? (
        <>
          <SectionHeading
            title="Pending money requests"
            subtitle="Requests remain pending until payment is received."
          />
          {requests.map((item) => (
            <Card key={item.id} style={bankStyles.group}>
              <DetailRows
                rows={[
                  ["From", item.subject],
                  ["Amount", formatCurrency(item.amount)],
                  ["Status", item.status],
                  ["Created", formatDate(item.date)],
                ]}
              />
              <AppButton
                title="Cancel request"
                variant="outline"
                onPress={() =>
                  handleReview({ action: "cancelRequest", requestId: item.id })
                }
              />
              <AppButton
                title="View request"
                variant="ghost"
                onPress={() => navigation.navigate("Receipt", { id: item.id })}
              />
            </Card>
          ))}
        </>
      ) : null}

      <SectionHeading title="QuickPay activity" />
      <ActivityList
        items={bank.receipts.filter((r) => r.kind === "quickpay")}
        empty="Your mobile payment activity will appear here."
        onSelect={(id) => navigation.navigate("Receipt", { id })}
      />
    </BankingScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.brandBorder,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoPlate: {
    backgroundColor: "white",
    borderRadius: Radius.md,
    width: 52,
    height: 52,
    justifyContent: "center",
    alignItems: "center",
  },
  brand: {
    color: Colors.primaryDark,
    fontFamily: Fonts.bold,
    fontSize: 20,
    letterSpacing: 0.3,
  },
  badge: {
    marginLeft: "auto",
    backgroundColor: Colors.primaryTint,
    padding: 6,
    borderRadius: 20,
  },
  badgeText: {
    color: Colors.primaryDark,
    fontFamily: Fonts.bold,
    fontSize: 11,
  },
  headline: {
    color: Colors.primaryDark,
    fontFamily: Fonts.bold,
    fontSize: 25,
  },
  subtitle: {
    color: Colors.textMuted,
    fontFamily: Fonts.regular,
    lineHeight: 20,
    fontSize: 14,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  chip: {
    flexGrow: 1,
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chosen: {
    backgroundColor: Colors.primaryTint,
    borderColor: Colors.primary,
  },
});
