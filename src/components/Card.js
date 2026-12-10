import * as React from "react";
import { StyleSheet, View } from "react-native";
import { Colors, Radius, Spacing } from "../theme";

export default function Card({
  children,
  style,
  variant = "default",
  padded = true,
}) {
  return (
    <View
      style={[
        styles.base,
        variant === "glass" ? styles.glass : styles.default,
        padded && styles.padded,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    width: "100%",
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  default: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
  },
  glass: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  padded: {
    padding: Spacing.lg,
  },
});
