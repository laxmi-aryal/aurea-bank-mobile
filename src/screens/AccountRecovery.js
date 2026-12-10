import * as React from "react";
import { Text } from "react-native";
import AppButton from "../components/AppButton";
import { BankingScreen, SectionHeading, bankStyles } from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import TextField from "../components/TextField";
import { useBank } from "../context/BankContext";
import {
  createVerificationCode,
  verificationError,
} from "../utils/localCredentials";
import {
  required,
  runValidators,
  validateContactEmail,
  validatePassword,
} from "../utils/validation";

export default function AccountRecovery({ navigation, route }) {
  const { verifyRecoveryContact, recoverPassword } = useBank();
  const [id, setId] = React.useState(route.params?.identifier || "");
  const [email, setEmail] = React.useState("");
  const [verification, setVerification] = React.useState(null);
  const [code, setCode] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [errors, setErrors] = React.useState({});
  const [submitting, setSubmitting] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  const handleFieldChange = (field, setter) => (value) => {
    setter(value);
    setVerification(null);
    setCode("");
    setErrors((prev) => ({ ...prev, [field]: null, general: null }));
  };

  const handleRequestCode = () => {
    const nextErrors = runValidators({
      id: () => required(id, "Student or staff ID"),
      email: () => validateContactEmail(email),
    });
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    if (!verifyRecoveryContact(id, email)) {
      setErrors({
        general: "Enter the ID and email registered to your account.",
      });
      return;
    }
    setVerification({
      ...createVerificationCode(),
      identifier: id.trim().toLowerCase(),
      contact: email.trim().toLowerCase(),
    });
    setCode("");
    setErrors({});
  };

  const handleReset = async () => {
    if (submitting) return;
    const nextErrors = runValidators({
      code: () => verificationError(verification, code),
      password: () => validatePassword(password),
      confirm: () =>
        password === confirm && confirm ? null : "Passwords do not match.",
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      const failure = await recoverPassword(
        id,
        email,
        password,
        verification,
        code
      );
      if (failure) {
        setErrors({ general: failure });
        return;
      }
      setPassword("");
      setConfirm("");
      setCode("");
      setVerification(null);
      setErrors({});
      setSaved(true);
    } catch {
      setErrors({ general: "Could not reset password. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BankingScreen
      title="Recover access"
      footer={
        saved ? (
          <AppButton
            title="Back to sign in"
            onPress={() => navigation.goBack()}
          />
        ) : null
      }
    >
      {saved ? (
        <InfoBox
          tone="success"
          title="Password reset"
          text="You can now sign in using your new password."
        />
      ) : (
        <>
          <Card style={bankStyles.group}>
            <SectionHeading
              title="Account verification"
              subtitle="Enter your account ID and registered email."
            />
            <TextField
              label="Student or staff ID"
              placeholder="e.g., a00000 or mariana.costa"
              value={id}
              autoCapitalize="none"
              error={errors.id}
              onChangeText={handleFieldChange("id", setId)}
            />
            <TextField
              label="Registered email"
              placeholder="a00000@students.aurea.edu"
              value={email}
              autoCapitalize="none"
              keyboardType="email-address"
              textContentType="emailAddress"
              error={errors.email}
              onChangeText={handleFieldChange("email", setEmail)}
            />
            <AppButton
              title={verification ? "Get new code" : "Get verification code"}
              variant="outline"
              disabled={submitting}
              onPress={handleRequestCode}
            />
            {verification ? (
              <InfoBox
                title="One-time code"
                text={`${verification.code} · Valid for five minutes`}
              />
            ) : null}
          </Card>

          {verification ? (
            <Card style={bankStyles.group}>
              <TextField
                label="Verification code"
                placeholder="6-digit code"
                keyboardType="number-pad"
                maxLength={6}
                value={code}
                error={errors.code}
                onChangeText={(value) => {
                  setCode(value.replace(/\D/g, ""));
                  if (errors.code) setErrors((prev) => ({ ...prev, code: null }));
                }}
              />
              <TextField
                label="New password"
                placeholder="Enter new password"
                secure
                value={password}
                error={errors.password}
                onChangeText={(value) => {
                  setPassword(value);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: null }));
                  }
                }}
              />
              <TextField
                label="Confirm new password"
                placeholder="Re-enter password"
                secure
                value={confirm}
                error={errors.confirm}
                onChangeText={(value) => {
                  setConfirm(value);
                  if (errors.confirm) {
                    setErrors((prev) => ({ ...prev, confirm: null }));
                  }
                }}
              />
              <AppButton
                title="Reset password"
                loading={submitting}
                onPress={handleReset}
              />
            </Card>
          ) : null}

          {errors.general ? (
            <Text style={bankStyles.error} accessibilityLiveRegion="polite">
              {errors.general}
            </Text>
          ) : null}
        </>
      )}
    </BankingScreen>
  );
}
