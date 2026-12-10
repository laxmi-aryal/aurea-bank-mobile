import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Fonts, FontSize, Radius, Spacing } from "../theme";

export default function Checkbox({
  checked,
  onChange,
  label,
  children,
  color = Colors.primary,
  style,
}) {
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      hitSlop={6}
      style={[styles.row, style]}
    >
      <View
        style={[
          styles.box,
          { borderColor: checked ? color : Colors.borderStrong },
          checked && { backgroundColor: color },
        ]}
      >
        {checked ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}
      </View>
      <View style={styles.labelWrap}>
        {label ? <Text style={styles.label}>{label}</Text> : null}
        {children}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.md,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: Radius.sm - 2,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
    backgroundColor: Colors.surface,
  },
  labelWrap: {
    flex: 1,
  },
  label: {
    fontFamily: Fonts.regular,
    fontSize: FontSize.sm,
    lineHeight: 20,
    color: Colors.textMuted,
  },
});
