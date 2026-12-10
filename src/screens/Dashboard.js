import * as React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import BankTabs from "../components/BankTabs";
import { ActionGrid, SectionHeading } from "../components/BankingScreen";
import BrandLockup from "../components/BrandLockup";
import Logo from "../components/Logo";
import ProfileAvatar from "../components/ProfileAvatar";
import TransactionList from "../components/TransactionList";
import { useBank } from "../context/BankContext";
import {
  Colors,
  Fonts,
  Gradients,
  MAX_CONTENT_WIDTH,
  Radius,
  Spacing,
} from "../theme";
import {
  formatCurrency,
  formatIban,
  getGreeting,
  maskIban,
} from "../utils/format";
import { shareText } from "../utils/shareText";

const INITIAL_VISIBLE = 4;

export default function Dashboard({ navigation }) {
  const { user, balance, transactions, unreadCount, bank } = useBank();
  const [hideBalance, setHideBalance] = React.useState(false);
  const [showFullIban, setShowFullIban] = React.useState(false);

  const visibleTransactions = transactions.slice(0, INITIAL_VISIBLE);
  const card =
    bank.cards.find((c) => c.status === "Active") ||
    bank.cards.find((c) => c.status !== "Cancelled");

  const handleShareIban = async () => {
    try {
      await shareText(
        `Aurea Bank · ${user.fullName}\nIBAN: ${formatIban(user.iban)}`
      );
    } catch {
      navigation.navigate("AccountSettings", { revealIban: true });
    }
  };

  const quickActions = [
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
      accessibilityLabel: "QR Transfer",
      icon: "qr-code-outline",
      onPress: () => navigation.navigate("QRTransfer"),
    },
    {
      label: "QuickPay",
      icon: "phone-portrait-outline",
      onPress: () => navigation.navigate("QuickPay"),
    },
  ];

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <SafeAreaView edges={["top"]} style={styles.top}>
        <View style={styles.topInner}>
          <BrandLockup size={36} />
          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              hitSlop={4}
              onPress={() => navigation.navigate("Notifications")}
              style={({ pressed }) => [
                styles.iconBtn,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="notifications-outline"
                size={23}
                color={Colors.text}
              />
              {unreadCount ? <View style={styles.unreadDot} /> : null}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              hitSlop={4}
              onPress={() => navigation.navigate("Profile")}
            >
              <ProfileAvatar user={user} size={40} />
            </Pressable>
          </View>
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.body}>
          <View style={styles.greeting}>
            <Text style={styles.eyebrow}>{getGreeting()}</Text>
            <Text style={styles.name} numberOfLines={2}>
              {user.fullName}
            </Text>
            <Text style={styles.academic}>
              {user.role} · {user.school}
            </Text>
          </View>

          <LinearGradient
            colors={Gradients.card}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.account}
          >
            <View pointerEvents="none" style={styles.orbit} />
            <View pointerEvents="none" style={styles.orbitInner} />
            <View style={styles.accountTop}>
              <Text style={styles.accountType}>{user.accountType}</Text>
              <View style={styles.currency}>
                <Text style={styles.currencyText}>EUR</Text>
              </View>
            </View>
            <Text style={styles.balanceLabel}>Available Balance</Text>
            <View style={styles.balanceRow}>
              <Text
                style={styles.balance}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.65}
              >
                {hideBalance ? "€ ••••••" : formatCurrency(balance)}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  hideBalance ? "Show balance" : "Hide balance"
                }
                hitSlop={6}
                onPress={() => setHideBalance((v) => !v)}
                style={styles.balanceControl}
              >
                <Ionicons
                  name={hideBalance ? "eye-off-outline" : "eye-outline"}
                  size={19}
                  color="white"
                />
              </Pressable>
            </View>
            <View style={styles.accountBottom}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  showFullIban ? "Mask IBAN" : "Reveal IBAN"
                }
                style={styles.accountId}
                onPress={() => setShowFullIban((v) => !v)}
              >
                <Text style={styles.ibanLabel}>IBAN</Text>
                <Text
                  style={styles.iban}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.68}
                >
                  {showFullIban ? formatIban(user.iban) : maskIban(user.iban)}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Share IBAN"
                hitSlop={6}
                style={styles.share}
                onPress={handleShareIban}
              >
                <Ionicons name="copy-outline" size={18} color="white" />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Account details"
                hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                style={styles.details}
                onPress={() => navigation.navigate("AccountSettings")}
              >
                <Text style={styles.detailsText}>Details</Text>
                <Ionicons
                  name="chevron-forward"
                  size={13}
                  color={Colors.primaryDark}
                />
              </Pressable>
            </View>
          </LinearGradient>

          <ActionGrid actions={quickActions} />

          <SectionHeading
            title="Recent transactions"
            action={transactions.length ? "See all" : undefined}
            onAction={() => navigation.navigate("TransactionHistory")}
          />
          <TransactionList
            transactions={visibleTransactions}
            onSelect={(id) =>
              navigation.navigate(
                bank.receipts.some((r) => r.id === id)
                  ? "Receipt"
                  : "TransactionDetail",
                { id }
              )
            }
          />

          <SectionHeading title="Your banking" />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="My cards"
            onPress={() => navigation.navigate("Cards")}
            style={({ pressed }) => [
              styles.service,
              pressed && styles.servicePressed,
            ]}
          >
            <LinearGradient colors={Gradients.card} style={styles.miniCard}>
              <Logo size={22} />
              <View style={styles.miniChip} />
              <Text style={styles.miniDigits}>
                {card ? `••${card.last4}` : "AU"}
              </Text>
            </LinearGradient>
            <View style={styles.serviceText}>
              <Text style={styles.txName}>My cards</Text>
              <Text style={styles.txMeta}>
                {card
                  ? `${card.status} · Manage your cards`
                  : "Get a debit card"}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              color={Colors.textSubtle}
              size={18}
            />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Academic financing"
            onPress={() => navigation.navigate("Loans")}
            style={({ pressed }) => [
              styles.service,
              pressed && styles.servicePressed,
            ]}
          >
            <View style={styles.serviceIcon}>
              <Ionicons
                name="school-outline"
                size={24}
                color={Colors.primary}
              />
            </View>
            <View style={styles.serviceText}>
              <Text style={styles.txName}>Academic financing</Text>
              <Text style={styles.txMeta}>
                {bank.loan.remaining > 0
                  ? `Outstanding ${formatCurrency(bank.loan.remaining)}`
                  : "Explore student financing"}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              color={Colors.textSubtle}
              size={18}
            />
          </Pressable>
        </View>
      </ScrollView>

      <BankTabs navigation={navigation} active="Dashboard" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  top: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  topInner: {
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
    paddingHorizontal: Spacing.xl,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.65,
  },
  servicePressed: {
    opacity: 0.75,
  },
  unreadDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 6,
    backgroundColor: Colors.danger,
    borderWidth: 1,
    borderColor: Colors.surface,
  },
  scroll: {
    paddingBottom: Spacing.xxl,
  },
  body: {
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
    paddingTop: 14,
  },
  greeting: {
    gap: 3,
    marginBottom: 4,
  },
  eyebrow: {
    fontFamily: Fonts.regular,
    color: Colors.textMuted,
    fontSize: 13,
  },
  name: {
    fontFamily: Fonts.bold,
    fontSize: 28,
    letterSpacing: -1,
    color: Colors.primaryDark,
  },
  academic: {
    fontFamily: Fonts.regular,
    color: Colors.textSubtle,
    fontSize: 12,
  },
  account: {
    padding: Spacing.xl,
    borderRadius: Radius.xl,
    gap: 7,
    overflow: "hidden",
  },
  orbit: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 140,
    borderColor: "rgba(238,197,106,0.16)",
    borderWidth: 1,
    right: -105,
    top: -108,
  },
  orbitInner: {
    position: "absolute",
    width: 225,
    height: 225,
    borderRadius: 130,
    borderColor: "rgba(255,255,255,0.075)",
    borderWidth: 22,
    right: -85,
    top: -88,
  },
  accountTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
    gap: 12,
  },
  accountType: {
    fontFamily: Fonts.bold,
    color: Colors.textOnDark,
    fontSize: 12,
  },
  currency: {
    borderRadius: Radius.pill,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  currencyText: {
    fontSize: 11,
    fontFamily: Fonts.bold,
    color: Colors.textOnDark,
  },
  balanceLabel: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    color: Colors.textOnDarkMuted,
  },
  balanceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  balance: {
    fontSize: 37,
    fontFamily: Fonts.bold,
    letterSpacing: -1.8,
    fontVariant: ["tabular-nums"],
    color: "white",
    flexShrink: 1,
  },
  balanceControl: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.11)",
    alignItems: "center",
    justifyContent: "center",
  },
  accountBottom: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderTopWidth: 1,
    borderColor: "rgba(255,255,255,0.17)",
    paddingTop: 12,
  },
  accountId: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  ibanLabel: {
    fontFamily: Fonts.regular,
    color: Colors.textOnDarkMuted,
    fontSize: 11,
  },
  iban: {
    fontFamily: Fonts.bold,
    color: "white",
    fontSize: 12,
    letterSpacing: 0.25,
  },
  share: {
    height: 36,
    width: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  details: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: Colors.accent,
    borderRadius: Radius.pill,
  },
  detailsText: {
    fontFamily: Fonts.bold,
    color: Colors.primaryDark,
    fontSize: 11,
  },
  txName: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.text,
    lineHeight: 18,
  },
  txMeta: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.textMuted,
    lineHeight: 15,
  },
  service: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    flexDirection: "row",
    alignItems: "center",
    padding: 13,
    gap: 12,
  },
  serviceIcon: {
    width: 50,
    height: 50,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  serviceText: {
    flex: 1,
    gap: 4,
  },
  miniCard: {
    width: 74,
    height: 48,
    borderRadius: 8,
    padding: 6,
    justifyContent: "space-between",
  },
  miniChip: {
    width: 12,
    height: 8,
    borderRadius: 2,
    backgroundColor: Colors.gold,
    marginLeft: 4,
  },
  miniDigits: {
    position: "absolute",
    right: 8,
    bottom: 7,
    fontSize: 9,
    fontFamily: Fonts.bold,
    color: "white",
  },
});
