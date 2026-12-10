import * as React from "react";
import { Text } from "react-native";
import { useBank } from "../context/BankContext";
import { validatePassword, validatePin } from "../utils/validation";
import AppButton from "./AppButton";
import { BankingScreen, SectionHeading, bankStyles } from "./BankingScreen";
import Card from "./Card";
import InfoBox from "./InfoBox";
import TextField from "./TextField";

export default function CredentialForm({ navigation, mode, reset = false }) {
  const { hasPin, changePassword, changePin } = useBank();
  const isPin = mode === "pin";
  const usePassword = !isPin || reset || !hasPin;
  const title = isPin
    ? reset
      ? "Reset banking PIN"
      : hasPin
        ? "Change banking PIN"
        : "Set banking PIN"
    : "Change password";

  const [current, setCurrent] = React.useState("");
  const [next, setNext] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [error, setError] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  const handleSave = async () => {
    if (submitting) return;
    if (!current) {
      return setError(
        usePassword ? "Enter your account password." : "Enter your current PIN."
      );
    }
    const problem = isPin ? validatePin(next) : validatePassword(next);
    if (problem) return setError(problem);
    if (next !== confirm) {
      return setError(isPin ? "PINs do not match." : "Passwords do not match.");
    }

    setSubmitting(true);
    try {
      const failure = isPin
        ? await changePin(current, next, reset)
        : await changePassword(current, next);
      if (failure) return setError(failure);

      setCurrent("");
      setNext("");
      setConfirm("");
      setError("");
      setSaved(true);
    } catch {
      setError("Could not update credentials. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const pinProps = { keyboardType: "number-pad", maxLength: 4 };

  return (
    <BankingScreen
      title={title}
      footer={
        <AppButton
          title={saved ? "Done" : "Save changes"}
          icon="checkmark-outline"
          loading={submitting}
          onPress={saved ? () => navigation.goBack() : handleSave}
        />
      }
    >
      {saved ? (
        <InfoBox
          tone="success"
          title={isPin ? "Banking PIN updated" : "Password updated"}
          text={
            isPin
              ? "Use your new PIN for banking operations."
              : "Use your new password the next time you sign in."
          }
        />
      ) : (
        <>
          <Card style={bankStyles.group}>
            <SectionHeading title="Confirm your identity" />
            <TextField
              label={usePassword ? "Current account password" : "Current PIN"}
              placeholder={
                usePassword ? "Enter current password" : "4-digit PIN"
              }
              secure
              value={current}
              onChangeText={(value) =>
                setCurrent(usePassword ? value : value.replace(/\D/g, ""))
              }
              {...(!usePassword ? pinProps : {})}
            />
          </Card>

          <Card style={bankStyles.group}>
            <SectionHeading
              title={isPin ? "New banking PIN" : "New password"}
              subtitle={
                isPin
                  ? "Choose four digits you can remember."
                  : "Use at least eight characters, including letters and numbers."
              }
            />
            <TextField
              label={isPin ? "New PIN" : "New password"}
              placeholder={isPin ? "4-digit PIN" : "Enter new password"}
              secure
              value={next}
              onChangeText={(value) =>
                setNext(isPin ? value.replace(/\D/g, "") : value)
              }
              {...(isPin ? pinProps : {})}
            />
            <TextField
              label={isPin ? "Confirm new PIN" : "Confirm new password"}
              placeholder={isPin ? "Re-enter PIN" : "Re-enter password"}
              secure
              value={confirm}
              onChangeText={(value) =>
                setConfirm(isPin ? value.replace(/\D/g, "") : value)
              }
              {...(isPin ? pinProps : {})}
            />
            {error ? (
              <Text style={bankStyles.error} accessibilityLiveRegion="polite">
                {error}
              </Text>
            ) : null}
          </Card>

          <InfoBox
            icon="information-circle-outline"
            text={
              isPin
                ? "Changing your PIN requires you to enable biometric confirmations again if you use them."
                : "Keep your account password private."
            }
          />
        </>
      )}
    </BankingScreen>
  );
}
