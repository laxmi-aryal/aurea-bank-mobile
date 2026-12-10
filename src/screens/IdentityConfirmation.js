import * as React from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AppButton from "../components/AppButton";
import IconCircle from "../components/IconCircle";
import InfoBox from "../components/InfoBox";
import Screen from "../components/Screen";
import ScreenHeader from "../components/ScreenHeader";
import StepIndicator from "../components/StepIndicator";
import {
  Colors,
  Fonts,
  FontSize,
  Gradients,
  Radius,
  Shadow,
  Spacing,
} from "../theme";

const TIPS = [
  "Position your face in the center of the frame",
  "Ensure good lighting on your face",
  "Remove glasses, hats, or face coverings",
  "Keep a neutral expression",
];

export default function IdentityConfirmation({ navigation }) {
  return (
    <Screen
      header={
        <>
          <ScreenHeader title="Create account" />
          <StepIndicator step={4} />
        </>
      }
      footer={
        <AppButton
          title="Open camera"
          icon="camera-outline"
          onPress={() => navigation.navigate("IdentityCapture")}
        />
      }
    >
      <Text style={styles.title}>Verify your identity</Text>
      <Text style={styles.subtitle}>
        Record a short, continuous selfie using the front camera.
      </Text>

      <LinearGradient colors={Gradients.soft} style={styles.card}>
        <View style={styles.cardHero}>
          <IconCircle name="scan-outline" size={68} rounded />
          <Text style={styles.cardTitle}>Before you begin</Text>
          <Text style={styles.cardSubtitle}>
            Keep your face inside the oval and follow the prompts to look ahead,
            left and right. The camera stays live throughout.
          </Text>
        </View>

        <View style={styles.tips}>
          {TIPS.map((tip, index) => (
            <View key={tip} style={styles.tipRow}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{index + 1}</Text>
              </View>
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <InfoBox
        icon="lock-closed-outline"
        title="Your privacy"
        text="Your recording stays on this device and has no audio. A complete recording is required before continuing."
        style={styles.privacy}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.xxl,
    color: Colors.text,
  },
  subtitle: {
    marginTop: Spacing.xs,
    marginBottom: Spacing.xl,
    fontFamily: Fonts.regular,
    fontSize: FontSize.sm,
    lineHeight: 20,
    color: Colors.textSubtle,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.brandBorder,
    padding: Spacing.xl,
    gap: Spacing.xl,
    ...Shadow.sm,
  },
  cardHero: {
    alignItems: "center",
    gap: Spacing.sm,
  },
  cardTitle: {
    marginTop: Spacing.xs,
    fontFamily: Fonts.bold,
    fontSize: FontSize.lg,
    color: Colors.text,
  },
  cardSubtitle: {
    fontFamily: Fonts.regular,
    fontSize: FontSize.sm,
    lineHeight: 20,
    color: Colors.textMuted,
    textAlign: "center",
  },
  tips: {
    gap: Spacing.md,
  },
  tipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  badge: {
    width: 28,
    height: 28,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.xs,
    color: Colors.textOnDark,
  },
  tipText: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: FontSize.sm,
    lineHeight: 20,
    color: Colors.text,
  },
  privacy: {
    marginTop: Spacing.lg,
  },
});
