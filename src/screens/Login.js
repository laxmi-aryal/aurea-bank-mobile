import * as React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import BrandLockup from "../components/BrandLockup";
import Card from "../components/Card";
import Checkbox from "../components/Checkbox";
import Screen from "../components/Screen";
import ScreenHeader from "../components/ScreenHeader";
import TextField from "../components/TextField";
import { useBank } from "../context/BankContext";
import { DEFAULT_USER, SEED_PASSWORD } from "../mocks/accounts";
import { Colors, Fonts, FontSize, Gradients, Radius, Spacing } from "../theme";
import { required, runValidators } from "../utils/validation";

export default function Login({ navigation }) {
  const { signIn, rememberedId } = useBank();
  const [studentId, setStudentId] = React.useState(rememberedId);
  const [password, setPassword] = React.useState("");
  const [remember, setRemember] = React.useState(true);
  const [errors, setErrors] = React.useState({});
  const [loading, setLoading] = React.useState(false);
  const passwordRef = React.useRef(null);

  const handleSignIn = async () => {
    if (loading) return;
    const nextErrors = runValidators({
      studentId: () => required(studentId, "Student/Staff ID"),
      password: () => required(password, "Password"),
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      const error = await signIn(studentId, password, remember);
      if (error) setErrors({ password: error });
    } catch {
      setErrors({ password: "Could not sign in. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setStudentId(DEFAULT_USER.memberId);
    setPassword(SEED_PASSWORD);
    setErrors({});
  };

  const handleForgotPassword = () =>
    navigation.navigate("AccountRecovery", { identifier: studentId });

  return (
    <Screen gradient={Gradients.light}>
      <ScreenHeader title="" />

      <View style={styles.hero}>
        <BrandLockup size={42} style={styles.brand} />
        <Text accessibilityRole="header" style={styles.title}>
          Welcome back
        </Text>
        <Text style={styles.subtitle}>
          Sign in to your academic banking account.
        </Text>
      </View>

      <View style={styles.card}>
        <TextField
          label="Student/Staff ID"
          icon="person-outline"
          placeholder="e.g., a00000 or mariana.costa"
          autoCapitalize="none"
          keyboardType="email-address"
          textContentType="username"
          returnKeyType="next"
          value={studentId}
          onChangeText={(text) => {
            setStudentId(text);
            if (errors.studentId) {
              setErrors((prev) => ({ ...prev, studentId: null }));
            }
          }}
          onSubmitEditing={() => passwordRef.current?.focus()}
          error={errors.studentId}
        />
        <TextField
          ref={passwordRef}
          label="Password"
          icon="lock-closed-outline"
          placeholder="Enter your password"
          secure
          textContentType="password"
          returnKeyType="go"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (errors.password) {
              setErrors((prev) => ({ ...prev, password: null }));
            }
          }}
          onSubmitEditing={handleSignIn}
          error={errors.password}
        />

        <View style={styles.row}>
          <Checkbox
            checked={remember}
            onChange={setRemember}
            label="Remember ID"
            style={styles.remember}
          />
          <Pressable onPress={handleForgotPassword} hitSlop={8}>
            <Text style={styles.link}>Forgot password?</Text>
          </Pressable>
        </View>

        <AppButton
          title="Sign In"
          iconRight="arrow-forward"
          loading={loading}
          onPress={handleSignIn}
        />

        <Card style={styles.demoCard}>
          <View style={styles.demoRow}>
            <View style={styles.demoCopy}>
              <Text style={styles.demoTitle}>Demo account</Text>
              <Text style={styles.demoText}>
                ID: {DEFAULT_USER.memberId} · Password: {SEED_PASSWORD}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fill demo credentials"
              onPress={handleFillDemo}
              disabled={loading}
              style={({ pressed }) => [
                styles.demoBtn,
                pressed && styles.demoPressed,
              ]}
            >
              <Text style={styles.demoBtnText}>Fill</Text>
            </Pressable>
          </View>
        </Card>
      </View>

      <View style={styles.signupRow}>
        <Text style={styles.muted}>Don't have an account? </Text>
        <Pressable
          onPress={() => navigation.navigate("SignUpPersonal")}
          hitSlop={8}
        >
          <Text style={styles.link}>Create account</Text>
        </Pressable>
      </View>

      <View style={styles.secure}>
        <Ionicons
          name="shield-checkmark-outline"
          size={16}
          color={Colors.success}
        />
        <Text style={styles.secureText}>
          Keep your login credentials private.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: Spacing.sm,
    marginTop: Spacing.md,
    marginBottom: Spacing.xxl,
  },
  brand: {
    marginBottom: Spacing.lg,
  },
  title: {
    marginTop: Spacing.sm,
    fontFamily: Fonts.bold,
    fontSize: FontSize.display,
    letterSpacing: -1.4,
    color: Colors.text,
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: FontSize.sm,
    color: Colors.textSubtle,
    lineHeight: 21,
  },
  card: {
    gap: Spacing.lg,
    padding: 0,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.md,
  },
  remember: {
    flexShrink: 1,
  },
  link: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  demoCard: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.brandBorder,
    padding: Spacing.md,
  },
  demoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.md,
  },
  demoCopy: {
    flex: 1,
    gap: 2,
  },
  demoTitle: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.xs,
    color: Colors.primaryDark,
  },
  demoText: {
    fontFamily: Fonts.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  demoBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.brandBorder,
  },
  demoPressed: {
    opacity: 0.75,
  },
  demoBtnText: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.xs,
    color: Colors.primary,
  },
  signupRow: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    marginTop: Spacing.xxl,
  },
  muted: {
    fontFamily: Fonts.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  secure: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs + 2,
    marginTop: "auto",
    paddingTop: Spacing.xxl,
  },
  secureText: {
    fontFamily: Fonts.regular,
    fontSize: FontSize.xs,
    color: Colors.textSubtle,
  },
});
