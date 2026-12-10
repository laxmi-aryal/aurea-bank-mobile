import * as React from "react";
import { AppState, StyleSheet, Switch, Text, View } from "react-native";
import * as LocalAuthentication from "expo-local-authentication";
import AppButton from "../components/AppButton";
import {
  BankingScreen,
  ChoiceList,
  SectionHeading,
  bankStyles,
} from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import { useBank } from "../context/BankContext";
import { Colors, Fonts, Spacing } from "../theme";

export default function SecuritySettings({ navigation }) {
  const { hasPin, biometricEnabled, setBiometricEnabled } = useBank();
  const [available, setAvailable] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const checking = React.useRef(false);

  React.useEffect(() => {
    let mounted = true;
    const check = async () => {
      try {
        const result =
          (await LocalAuthentication.hasHardwareAsync()) &&
          (await LocalAuthentication.isEnrolledAsync());
        if (mounted) setAvailable(result);
      } catch {
        if (mounted) setAvailable(false);
      }
    };
    check();
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") check();
    });
    return () => {
      mounted = false;
      listener.remove();
    };
  }, []);

  const handleToggleBiometrics = async (value) => {
    if (checking.current) return;
    setMessage("");
    if (!value) {
      setBiometricEnabled(false);
      return;
    }
    if (!hasPin) {
      setMessage("Set a banking PIN first.");
      return;
    }
    if (!available) {
      setMessage(
        "Set up fingerprint or face recognition in your device settings."
      );
      return;
    }

    checking.current = true;
    setBusy(true);
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Enable biometric confirmations",
        disableDeviceFallback: true,
        cancelLabel: "Cancel",
      });
      if (!navigation.isFocused()) return;
      if (result.success) setBiometricEnabled(true);
      else {
        setMessage("Authentication was cancelled. Your settings are unchanged.");
      }
    } catch {
      setMessage(
        "Device authentication is unavailable. You can continue using your PIN."
      );
    } finally {
      checking.current = false;
      setBusy(false);
    }
  };

  return (
    <BankingScreen title="Security settings">
      <InfoBox
        icon="shield-checkmark-outline"
        title="Account protection"
        text="Use your password to access your account and your banking PIN to confirm operations."
      />

      <SectionHeading title="Credentials" />
      <ChoiceList
        options={[
          {
            id: "ChangePassword",
            title: "Change password",
            subtitle: "Update your account password",
            icon: "lock-closed-outline",
          },
          {
            id: "ChangePin",
            title: hasPin ? "Change banking PIN" : "Set banking PIN",
            subtitle: "Four-digit confirmation code",
            icon: "keypad-outline",
          },
          ...(hasPin
            ? [
                {
                  id: "ResetPin",
                  title: "Reset banking PIN",
                  subtitle: "Confirm using your account password",
                  icon: "refresh-outline",
                },
              ]
            : []),
        ]}
        onSelect={(id) =>
          id === "ResetPin"
            ? navigation.navigate("ChangePin", { reset: true })
            : navigation.navigate(id)
        }
      />

      <SectionHeading title="Device authentication" />
      <Card style={bankStyles.group}>
        <View style={styles.setting}>
          <View style={styles.flex}>
            <Text style={styles.label}>Biometric confirmations</Text>
            <Text style={bankStyles.body}>
              {available === null
                ? "Checking device…"
                : available
                  ? "Use enrolled face or fingerprint recognition."
                  : "Biometrics are unavailable on this device."}
            </Text>
          </View>
          <Switch
            accessibilityLabel="Biometric confirmations"
            value={biometricEnabled}
            onValueChange={handleToggleBiometrics}
            disabled={busy || (!biometricEnabled && (!available || !hasPin))}
            trackColor={{ true: Colors.primary, false: Colors.borderStrong }}
            thumbColor={Colors.surface}
          />
        </View>
        {message ? (
          <Text style={bankStyles.error} accessibilityLiveRegion="polite">
            {message}
          </Text>
        ) : null}
        {!hasPin ? (
          <Text style={bankStyles.body}>
            Set a banking PIN before enabling biometrics.
          </Text>
        ) : null}
      </Card>

      <SectionHeading
        title="Security activity"
        subtitle="Review notifications about changes to your account."
      />
      <AppButton
        title="View security notifications"
        variant="outline"
        icon="notifications-outline"
        onPress={() => navigation.navigate("Notifications")}
      />
    </BankingScreen>
  );
}

const styles = StyleSheet.create({
  setting: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  flex: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  label: {
    fontFamily: Fonts.bold,
    color: Colors.text,
    fontSize: 16,
  },
});
