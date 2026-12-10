import * as React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { Colors, MAX_CONTENT_WIDTH, Spacing } from "../theme";

export default function Screen({
  children,
  scroll = true,
  gradient,
  backgroundColor = Colors.background,
  statusBarStyle = "dark",
  edges = ["top", "bottom"],
  padded = true,
  contentStyle,
  footer,
  header,
  headerStyle,
  footerStyle,
}) {
  const inner = [styles.inner, padded && styles.padded, contentStyle];

  return (
    <View style={[styles.root, { backgroundColor }]}>
      <StatusBar style={statusBarStyle} />
      {gradient ? (
        <LinearGradient colors={gradient} style={StyleSheet.absoluteFill} />
      ) : null}
      <SafeAreaView style={styles.root} edges={edges}>
        <KeyboardAvoidingView
          style={styles.root}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          {header ? (
            <View style={[styles.header, headerStyle]}>
              <View style={styles.headerInner}>{header}</View>
            </View>
          ) : null}
          {scroll ? (
            <ScrollView
              style={styles.root}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={inner}>{children}</View>
            </ScrollView>
          ) : (
            <View style={[inner, styles.root]}>{children}</View>
          )}
          {footer ? (
            <View
              style={[
                styles.footer,
                padded && styles.footerPadded,
                { backgroundColor: gradient ? "transparent" : backgroundColor },
                footerStyle,
              ]}
            >
              <View style={styles.footerInner}>{footer}</View>
            </View>
          ) : null}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  inner: {
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
    flexGrow: 1,
  },
  padded: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  header: {
    width: "100%",
  },
  headerInner: {
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
    paddingHorizontal: Spacing.xl,
  },
  footer: {
    width: "100%",
  },
  footerPadded: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  footerInner: {
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
  },
});
