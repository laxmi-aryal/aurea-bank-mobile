import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Fonts, FontSize, Radius, Spacing } from "../theme";
import Logo from "./Logo";

export default function ScreenHeader({
  title,
  onBack,
  right,
  light = false,
  showBack = true,
  large = false,
}) {
  const navigation = useNavigation();
  const color = light ? Colors.textOnDark : Colors.primary;
  const handleBack =
    onBack || (() => navigation.canGoBack() && navigation.goBack());

  return (
    <View style={[styles.row, large && styles.largeRow]}>
      <View style={[styles.side, !showBack && styles.noSide]}>
        {showBack ? (
          <Pressable
            onPress={handleBack}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [
              styles.backButton,
              {
                backgroundColor: light
                  ? "rgba(255,255,255,0.15)"
                  : Colors.primaryLight,
              },
              !light && styles.backBorder,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="chevron-back" size={22} color={color} />
          </Pressable>
        ) : null}
      </View>

      {large ? (
        <View style={styles.titleBlock}>
          <Text style={styles.brandLabel}>AUREA BANK</Text>
          <Text
            accessibilityRole="header"
            style={[styles.title, styles.largeTitle, { color }]}
            numberOfLines={2}
          >
            {title}
          </Text>
        </View>
      ) : (
        <Text
          accessibilityRole="header"
          style={[styles.title, { color }]}
          numberOfLines={2}
        >
          {title}
        </Text>
      )}

      <View style={[styles.side, styles.right]}>
        {right || (large ? <Logo size={36} /> : null)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 48,
    marginTop: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  largeRow: {
    minHeight: 65,
    marginBottom: 6,
  },
  noSide: {
    width: 0,
  },
  side: {
    width: 48,
  },
  right: {
    alignItems: "flex-end",
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: Radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  backBorder: {
    borderWidth: 1,
    borderColor: Colors.brandBorder,
  },
  pressed: {
    opacity: 0.7,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  brandLabel: {
    fontFamily: Fonts.bold,
    color: Colors.primary,
    fontSize: 10,
    letterSpacing: 1.5,
  },
  largeTitle: {
    flex: 0,
    textAlign: "left",
    fontSize: 28,
    letterSpacing: -0.8,
  },
  title: {
    flex: 1,
    textAlign: "center",
    fontFamily: Fonts.bold,
    fontSize: FontSize.md,
  },
});
