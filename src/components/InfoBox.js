import * as React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Fonts, FontSize, Radius, Spacing } from "../theme";

const TONES = {
  info: { bg: Colors.surface, border: Colors.border, icon: Colors.primary },
  success: { bg: Colors.successBg, border: "#CFDFD6", icon: Colors.success },
  warning: { bg: Colors.warningBg, border: "#EADCB5", icon: Colors.warning },
};

export default function InfoBox({
  icon = "information-circle-outline",
  title,
  text,
  items,
  tone = "info",
  style,
}) {
  const colors = TONES[tone] || TONES.info;

  return (
    <View
      style={[
        styles.box,
        { backgroundColor: colors.bg, borderColor: colors.border },
        style,
      ]}
    >
      <Ionicons name={icon} size={19} color={colors.icon} />
      <View style={styles.body}>
        {title ? <Text style={styles.title}>{title}</Text> : null}
        {text ? <Text style={styles.text}>{text}</Text> : null}
        {items?.map((item) => (
          <View key={item} style={styles.itemRow}>
            <Ionicons name="checkmark-circle" size={16} color={colors.icon} />
            <Text style={[styles.text, styles.itemText]}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  body: {
    flex: 1,
    gap: Spacing.xs + 2,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  text: {
    fontFamily: Fonts.regular,
    fontSize: FontSize.sm,
    lineHeight: 19,
    color: Colors.textMuted,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
  },
  itemText: {
    flex: 1,
  },
});
