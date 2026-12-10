import * as React from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import AppButton from "../components/AppButton";
import {
  BankingScreen,
  DetailRows,
  SectionHeading,
  bankStyles,
} from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import { useBank } from "../context/BankContext";
import { Colors, Fonts, Spacing } from "../theme";
import { accountIdentifiers } from "../utils/accounts";
import { formatIban, maskIban } from "../utils/format";
import { shareText } from "../utils/shareText";

const NOTIFICATION_PREFERENCES = [
  [
    "transactions",
    "Banking activity",
    "Deposits, transfers, payments and loan activity",
  ],
  ["support", "Support requests", "Updates to your support requests"],
];

export default function AccountSettings({ route }) {
  const { user, preferences, setNotificationPreference } = useBank();
  const statusLabel =
    user.verificationStatus === "Pending verification"
      ? "Pending verification"
      : "Account active";
  const identifiers = accountIdentifiers(user.iban);
  const maskValue = (value) => `•••• ${value.slice(-4)}`;
  const [showIban, setShowIban] = React.useState(!!route.params?.revealIban);
  const [shareMessage, setShareMessage] = React.useState("");

  const handleShare = async () => {
    setShareMessage("");
    try {
      const result = await shareText(
        [
          `Aurea Bank — ${user.fullName}`,
          `IBAN: ${formatIban(user.iban)}`,
          `Account number: ${identifiers.accountNumber}`,
          `Routing Number: ${identifiers.nib}`,
          `BIC/SWIFT: ${identifiers.bic} (academic identifier)`,
          `Branch: ${identifiers.branch}`,
        ].join("\n")
      );
      if (result) setShareMessage(`${result}.`);
    } catch {
      setShowIban(true);
      setShareMessage("Select and copy the account information below.");
    }
  };

  return (
    <BankingScreen title="Account settings">
      <SectionHeading
        title="Current account"
        subtitle="Account and bank identifiers"
      />
      <Card style={bankStyles.group}>
        <DetailRows
          rows={[
            ["Account holder", user.fullName],
            ["Account type", user.accountType],
            ["Currency", "EUR (€)"],
            ["Status", statusLabel],
          ]}
        />
        <Text style={bankStyles.body}>IBAN</Text>
        <Text style={bankStyles.value} selectable>
          {showIban ? formatIban(user.iban) : maskIban(user.iban)}
        </Text>
        <DetailRows
          rows={[
            [
              "Account number",
              showIban
                ? identifiers.accountNumber
                : maskValue(identifiers.accountNumber),
            ],
            [
              "Routing Number",
              showIban ? identifiers.nib : maskValue(identifiers.nib),
            ],
            ["BIC / SWIFT", identifiers.bic],
            ["Branch", identifiers.branch],
          ]}
        />
        <AppButton
          title={showIban ? "Hide account numbers" : "Show account numbers"}
          accessibilityLabel={showIban ? "Hide IBAN" : "Show IBAN"}
          variant="outline"
          icon={showIban ? "eye-off-outline" : "eye-outline"}
          onPress={() => setShowIban((value) => !value)}
        />
        <AppButton
          title="Share account details"
          variant="ghost"
          icon="share-social-outline"
          onPress={handleShare}
        />
        {shareMessage ? (
          <Text style={bankStyles.body}>{shareMessage}</Text>
        ) : null}
      </Card>

      <SectionHeading
        title="Notifications"
        subtitle="Choose the activity alerts you want to see."
      />
      <Card style={bankStyles.group}>
        {NOTIFICATION_PREFERENCES.map(([key, label, description]) => (
          <View key={key} style={styles.row}>
            <View style={styles.flex}>
              <Text style={styles.label}>{label}</Text>
              <Text style={bankStyles.body}>{description}</Text>
            </View>
            <Switch
              accessibilityLabel={label}
              value={preferences[key]}
              onValueChange={(value) => setNotificationPreference(key, value)}
              trackColor={{ true: Colors.primary, false: Colors.borderStrong }}
              thumbColor={Colors.surface}
            />
          </View>
        ))}
      </Card>

      <InfoBox
        icon="shield-checkmark-outline"
        title="Security alerts"
        text="Password, PIN and contact-information changes always appear in your notifications."
      />
    </BankingScreen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: Spacing.md,
    alignItems: "center",
  },
  flex: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  label: {
    color: Colors.text,
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
});
