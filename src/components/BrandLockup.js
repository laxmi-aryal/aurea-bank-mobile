import * as React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Colors, Fonts } from "../theme";
import Logo from "./Logo";

export default function BrandLockup({
  size = 36,
  inverse = false,
  subtitle = true,
  style,
}) {
  const nameSize = size >= 54 ? 30 : size >= 44 ? 25 : 18;
  const subtitleSize = size >= 54 ? 10.5 : 9;

  return (
    <View style={[styles.lockup, size >= 54 && styles.lockupLarge, style]}>
      <Logo size={size} />
      <View style={styles.copy}>
        <Text
          style={[
            styles.name,
            {
              color: inverse ? Colors.textOnDark : Colors.primary,
              fontSize: nameSize,
            },
          ]}
        >
          Aurea Bank
        </Text>
        {subtitle ? (
          <Text
            style={[
              styles.subtitle,
              {
                color: inverse ? Colors.textOnDarkMuted : Colors.textMuted,
                fontSize: subtitleSize,
              },
            ]}
          >
            ACADEMIC BANKING
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lockup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    flexShrink: 1,
  },
  lockupLarge: {
    gap: 13,
  },
  copy: {
    flexShrink: 1,
    gap: 2,
  },
  name: {
    fontFamily: Fonts.bold,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontFamily: Fonts.regular,
    letterSpacing: 1.15,
  },
});
