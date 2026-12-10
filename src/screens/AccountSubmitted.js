import * as React from "react";
import { StyleSheet, Text, View } from "react-native";
import AppButton from "../components/AppButton";
import { DetailRows } from "../components/BankingScreen";
import BrandLockup from "../components/BrandLockup";
import Card from "../components/Card";
import IconCircle from "../components/IconCircle";
import InfoBox from "../components/InfoBox";
import Screen from "../components/Screen";
import { useBank } from "../context/BankContext";
import { Colors, Fonts, FontSize, Spacing } from "../theme";

export default function AccountSubmitted() {
  const { user, dismissVerificationNotice } = useBank();

  return (
    <Screen
      contentStyle={styles.content}
      footer={
        <AppButton
          title="Go to Dashboard"
          iconRight="arrow-forward"
          onPress={dismissVerificationNotice}
        />
      }
    >
      <BrandLockup size={38} />

      <View style={styles.hero}>
        <IconCircle
          name="time-outline"
          size={72}
          rounded
          color={Colors.primary}
          background={Colors.primaryTint}
        />
        <Text accessibilityRole="header" style={styles.title}>
          Application submitted
        </Text>
        <Text style={styles.subtitle}>
          Aurea Bank will review and verify your details. It will take some time
          to verify your data and activate your account.
        </Text>
      </View>

      <Card style={styles.card}>
        <DetailRows
          rows={[
            ["Applicant", user.fullName],
            ["Institutional email", user.email],
            ["Role", user.role],
            ["School / unit", user.school],
            ["Account status", "Pending verification"],
          ]}
        />
      </Card>

      <InfoBox
        icon="information-circle-outline"
        title="While we verify your account"
        text="Meanwhile, you can go to your dashboard with limited functionality until Aurea University completes verification and activates your account."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  hero: {
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: Spacing.md,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.xxl,
    letterSpacing: -0.7,
    color: Colors.text,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: FontSize.md,
    lineHeight: 22,
    color: Colors.textMuted,
    textAlign: "center",
    maxWidth: 360,
  },
  card: {
    paddingVertical: Spacing.sm,
  },
});
