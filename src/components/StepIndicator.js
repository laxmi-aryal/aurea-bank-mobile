import * as React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Colors, Fonts, FontSize, Radius, Spacing } from "../theme";

const STEP_LABELS = [
  "Academic details",
  "Documents",
  "Security",
  "Identity",
  "Declaration",
];

export default function StepIndicator({ step, total = STEP_LABELS.length }) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.bars}>
        {Array.from({ length: total }).map((_, i) => (
          <View key={i} style={[styles.bar, i < step && styles.barActive]} />
        ))}
      </View>
      <Text style={styles.label}>
        Step {step} of {total} · {STEP_LABELS[step - 1]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  bars: {
    flexDirection: "row",
    gap: Spacing.xs + 2,
  },
  bar: {
    flex: 1,
    height: 3,
    borderRadius: Radius.pill,
    backgroundColor: Colors.border,
  },
  barActive: {
    backgroundColor: Colors.primary,
  },
  label: {
    fontFamily: Fonts.regular,
    fontSize: FontSize.xs,
    color: Colors.textSubtle,
  },
});
