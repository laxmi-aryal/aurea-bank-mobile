import * as React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Fonts, FontSize, Radius, Spacing } from "../theme";

const VARIANTS = {
  accent: { background: Colors.primary, text: Colors.textOnDark },
  primary: { background: Colors.primary, text: Colors.textOnDark },
  gold: { background: Colors.accent, text: Colors.primaryDark },
  light: { background: Colors.surface, text: Colors.primaryDark },
  outline: {
    background: Colors.surface,
    text: Colors.primary,
    border: Colors.brandBorder,
  },
  outlineLight: {
    background: "transparent",
    text: Colors.textOnDark,
    border: "rgba(255,255,255,0.5)",
  },
  ghost: { background: "transparent", text: Colors.primary },
  danger: {
    background: Colors.dangerBg,
    text: Colors.danger,
    border: "#EED5DA",
  },
};

export default function AppButton({
  title,
  onPress,
  variant = "accent",
  icon,
  iconRight,
  loading = false,
  disabled = false,
  size = "lg",
  fullWidth = true,
  style,
  accessibilityLabel,
}) {
  const config = VARIANTS[variant] || VARIANTS.accent;
  const isDisabled = disabled || loading;
  const height = size === "sm" ? 42 : size === "md" ? 46 : 52;
  const fontSize = size === "sm" ? FontSize.sm : FontSize.md;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        fullWidth && styles.fullWidth,
        {
          backgroundColor: config.background,
          borderColor: config.border || "transparent",
          borderWidth: config.border ? 1 : 0,
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      <View style={[styles.content, { minHeight: height }]}>
        {loading ? (
          <ActivityIndicator color={config.text} />
        ) : (
          <>
            {icon ? (
              <Ionicons name={icon} size={fontSize + 4} color={config.text} />
            ) : null}
            <Text style={[styles.text, { color: config.text, fontSize }]}>
              {title}
            </Text>
            {iconRight ? (
              <Ionicons
                name={iconRight}
                size={fontSize + 4}
                color={config.text}
              />
            ) : null}
          </>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.md,
    overflow: "hidden",
  },
  fullWidth: {
    alignSelf: "stretch",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  text: {
    fontFamily: Fonts.bold,
    letterSpacing: -0.12,
    flexShrink: 1,
    textAlign: "center",
  },
});
