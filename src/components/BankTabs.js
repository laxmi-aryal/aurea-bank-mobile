import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Fonts, MAX_CONTENT_WIDTH, Radius, Spacing } from "../theme";

const TABS = [
  ["Dashboard", "Home", "home"],
  ["Payments", "Pay", "swap-horizontal"],
  ["Cards", "Cards", "card"],
  ["Loans", "Loans", "school"],
  ["Profile", "Profile", "person-circle"],
];

export default function BankTabs({ navigation, active }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 7) }]}>
      <View style={styles.inner}>
        {TABS.map(([route, label, icon]) => {
          const selected = route === active;
          return (
            <Pressable
              key={route}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected }}
              onPress={() => {
                if (selected) return;
                if (route === "Dashboard") {
                  navigation.reset({
                    index: 0,
                    routes: [{ name: "Dashboard" }],
                  });
                } else {
                  navigation.reset({
                    index: 1,
                    routes: [{ name: "Dashboard" }, { name: route }],
                  });
                }
              }}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
            >
              <View style={[styles.icon, selected && styles.activeIcon]}>
                <Ionicons
                  name={selected ? icon : `${icon}-outline`}
                  size={22}
                  color={selected ? Colors.textOnDark : Colors.textSubtle}
                />
              </View>
              <Text style={[styles.label, selected && styles.selected]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 6,
  },
  inner: {
    flexDirection: "row",
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
    paddingHorizontal: Spacing.sm,
  },
  item: {
    flex: 1,
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  pressed: {
    opacity: 0.7,
  },
  icon: {
    height: 30,
    minWidth: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: Radius.pill,
  },
  activeIcon: {
    backgroundColor: Colors.primary,
  },
  label: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.textSubtle,
  },
  selected: {
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
});
