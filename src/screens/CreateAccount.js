import * as React from "react";
import { StyleSheet, Text, View } from "react-native";
import AppButton from "../components/AppButton";
import Card from "../components/Card";
import IconCircle from "../components/IconCircle";
import InfoBox from "../components/InfoBox";
import Screen from "../components/Screen";
import ScreenHeader from "../components/ScreenHeader";
import StepIndicator from "../components/StepIndicator";
import TextField from "../components/TextField";
import { useBank } from "../context/BankContext";
import { Colors, Fonts, FontSize, Radius, Spacing } from "../theme";
import {
  runValidators,
  validatePassword,
  validatePin,
} from "../utils/validation";

const STRENGTH_LEVELS = [
  { label: "Too weak", color: Colors.danger },
  { label: "Weak", color: Colors.danger },
  { label: "Fair", color: Colors.warning },
  { label: "Good", color: Colors.info },
  { label: "Strong", color: Colors.success },
];

function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/\d/.test(password) && /[a-zA-Z]/.test(password)) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  return score;
}

export default function CreateAccount({ navigation }) {
  const { setSignupCredentials } = useBank();
  const [form, setForm] = React.useState({
    password: "",
    confirmPassword: "",
    pin: "",
    confirmPin: "",
  });
  const [errors, setErrors] = React.useState({});

  const setField =
    (field, digitsOnly = false) =>
    (value) => {
      const nextValue = digitsOnly ? value.replace(/\D/g, "") : value;
      setForm((prev) => ({ ...prev, [field]: nextValue }));
      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
    };

  const strength = getPasswordStrength(form.password);

  const handleContinue = () => {
    const nextErrors = runValidators({
      password: () => validatePassword(form.password),
      confirmPassword: () =>
        form.confirmPassword === form.password && form.confirmPassword
          ? null
          : "Passwords do not match",
      pin: () => validatePin(form.pin),
      confirmPin: () =>
        form.confirmPin === form.pin && form.confirmPin
          ? null
          : "PINs do not match",
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSignupCredentials(form.password, form.pin);
    navigation.navigate("IdentityConfirmation");
  };

  return (
    <Screen
      header={
        <>
          <ScreenHeader title="Create account" />
          <StepIndicator step={3} />
        </>
      }
      footer={
        <AppButton
          title="Save & Continue"
          iconRight="arrow-forward"
          onPress={handleContinue}
        />
      }
    >
      <Text style={styles.heading}>Secure your account</Text>
      <InfoBox
        icon="shield-checkmark-outline"
        tone="success"
        text="Choose a strong password and keep your banking PIN private."
        style={styles.info}
      />

      <Card style={styles.card}>
        <View style={styles.sectionHeader}>
          <IconCircle name="lock-closed-outline" size={40} />
          <Text style={styles.sectionTitle}>Security Configuration</Text>
        </View>

        <View style={styles.group}>
          <TextField
            label="Password"
            required
            icon="lock-closed-outline"
            placeholder="Minimum 8 characters with numbers"
            secure
            value={form.password}
            onChangeText={setField("password")}
            error={errors.password}
          />
          {form.password ? (
            <View style={styles.strengthRow}>
              <View style={styles.strengthBars}>
                {[0, 1, 2, 3].map((i) => (
                  <View
                    key={i}
                    style={[
                      styles.strengthBar,
                      i < strength && {
                        backgroundColor: STRENGTH_LEVELS[strength].color,
                      },
                    ]}
                  />
                ))}
              </View>
              <Text
                style={[
                  styles.strengthText,
                  { color: STRENGTH_LEVELS[strength].color },
                ]}
              >
                {STRENGTH_LEVELS[strength].label}
              </Text>
            </View>
          ) : null}
        </View>

        <TextField
          label="Confirm Password"
          required
          icon="lock-closed-outline"
          placeholder="Re-enter your password"
          secure
          value={form.confirmPassword}
          onChangeText={setField("confirmPassword")}
          error={errors.confirmPassword}
        />

        <TextField
          label="Quick Access PIN"
          required
          icon="keypad-outline"
          placeholder="XXXX"
          keyboardType="number-pad"
          maxLength={4}
          secure
          hint="4 digits, to confirm banking operations"
          value={form.pin}
          onChangeText={setField("pin", true)}
          error={errors.pin}
        />
        <TextField
          label="Confirm PIN"
          required
          icon="keypad-outline"
          placeholder="XXXX"
          keyboardType="number-pad"
          maxLength={4}
          secure
          value={form.confirmPin}
          onChangeText={setField("confirmPin", true)}
          error={errors.confirmPin}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontFamily: Fonts.bold,
    fontSize: 26,
    letterSpacing: -0.8,
    color: Colors.text,
    marginBottom: 12,
  },
  info: {
    marginBottom: Spacing.lg,
  },
  card: {
    gap: Spacing.lg,
    padding: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  sectionTitle: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.lg,
    color: Colors.text,
  },
  group: {
    gap: Spacing.sm,
  },
  strengthRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  strengthBars: {
    flex: 1,
    flexDirection: "row",
    gap: Spacing.xs,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: Radius.pill,
    backgroundColor: Colors.border,
  },
  strengthText: {
    fontFamily: Fonts.bold,
    fontSize: FontSize.xs,
    minWidth: 60,
    textAlign: "right",
  },
});
