import * as React from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import AppButton from "../components/AppButton";
import BrandLockup from "../components/BrandLockup";
import PaymentCard from "../components/PaymentCard";
import Screen from "../components/Screen";
import { Colors, Fonts, Gradients, Radius, Spacing } from "../theme";

export default function Welcome({ navigation }) {
  const floatAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    let mounted = true;
    let loop;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        if (!mounted || reduced) return;
        const useNativeDriver = Platform.OS !== "web";
        loop = Animated.loop(
          Animated.sequence([
            Animated.timing(floatAnim, {
              toValue: 1,
              duration: 2400,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver,
            }),
            Animated.timing(floatAnim, {
              toValue: 0,
              duration: 2400,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver,
            }),
          ])
        );
        loop.start();
      })
      .catch(() => {});

    return () => {
      mounted = false;
      loop?.stop();
    };
  }, [floatAnim]);

  const cardTransform = {
    transform: [
      {
        translateY: floatAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [-7, 7],
        }),
      },
      {
        rotate: floatAnim.interpolate({
          inputRange: [0, 1],
          outputRange: ["-4.5deg", "-1.8deg"],
        }),
      },
      {
        scale: floatAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.015],
        }),
      },
    ],
  };

  const backTransform = {
    transform: [
      {
        translateY: floatAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [5, -5],
        }),
      },
      {
        rotate: floatAnim.interpolate({
          inputRange: [0, 1],
          outputRange: ["8deg", "5.5deg"],
        }),
      },
    ],
  };

  return (
    <Screen
      gradient={Gradients.brand}
      statusBarStyle="light"
      contentStyle={styles.page}
    >
      <View style={styles.header}>
        <BrandLockup size={58} inverse />
      </View>

      <View style={styles.hero}>
        <View
          style={styles.cardStage}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Animated.View
            pointerEvents="none"
            style={[styles.illustrationBack, backTransform]}
          />
          <Animated.View style={cardTransform}>
            <PaymentCard
              card={{
                type: "physical",
                status: "Active",
                last4: "••••",
                expiry: "—",
              }}
              holder="Aurea community"
              compact
            />
          </Animated.View>
        </View>

        <View style={styles.copy}>
          <Text accessibilityRole="header" style={styles.title}>
            Your campus.{"\n"}Your finances.
          </Text>
          <Text style={styles.subtitle}>Aurea University</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <AppButton
          title="Sign in"
          accessibilityLabel="Sign In to Your Account"
          variant="gold"
          iconRight="arrow-forward"
          onPress={() => navigation.navigate("Login")}
        />
        <AppButton
          title="Create account"
          accessibilityLabel="Create New Account"
          variant="outlineLight"
          onPress={() => navigation.navigate("SignUpPersonal")}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: {
    justifyContent: "space-between",
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xl,
  },
  header: {
    paddingTop: Spacing.xs,
  },
  hero: {
    flexGrow: 1,
    justifyContent: "center",
    gap: Spacing.xxxl,
    paddingVertical: Spacing.lg,
  },
  cardStage: {
    width: "88%",
    alignSelf: "center",
    maxWidth: 320,
    paddingVertical: Spacing.sm,
  },
  illustrationBack: {
    position: "absolute",
    top: 10,
    bottom: 6,
    left: 6,
    right: -10,
    borderRadius: Radius.xl,
    borderColor: "rgba(238,197,106,0.45)",
    borderWidth: 1,
  },
  copy: {
    gap: Spacing.sm,
  },
  title: {
    fontFamily: Fonts.bold,
    color: "white",
    fontSize: 38,
    lineHeight: 44,
    letterSpacing: -1.6,
  },
  subtitle: {
    fontFamily: Fonts.regular,
    color: Colors.textOnDarkMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  actions: {
    gap: Spacing.md,
  },
});
