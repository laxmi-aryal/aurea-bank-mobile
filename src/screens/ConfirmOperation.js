import * as React from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as LocalAuthentication from "expo-local-authentication";
import { Ionicons } from "@expo/vector-icons";
import Logo from "../components/Logo";
import { useBank } from "../context/BankContext";
import { Colors, Fonts } from "../theme";
import { operationDetails } from "../utils/banking";
import { formatCurrency } from "../utils/format";

const KEYPAD_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["biometric", "0", "delete"],
];

export default function ConfirmOperation({ navigation, route }) {
  const operation = route.params?.operation;
  const {
    hasPin,
    verifyPin,
    setInitialPin,
    biometricEnabled,
    completeOperation,
    bank,
  } = useBank();

  const [digits, setDigits] = React.useState("");
  const [firstPin, setFirstPin] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [authenticating, setAuthenticating] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [completed, setCompleted] = React.useState(false);
  const posted = React.useRef(false);

  const { height } = useWindowDimensions();
  const keyHeight = Math.min(76, Math.max(50, height * 0.083));
  const details = operationDetails(operation || {}, bank);

  const authorize = async () => {
    if (posted.current) return;
    posted.current = true;
    setSubmitting(true);
    setMessage("");
    try {
      const result = await completeOperation(operation);
      if (result.error) {
        setMessage(result.error);
        posted.current = false;
        return;
      }
      setCompleted(true);
      navigation.reset({
        index: 1,
        routes: [
          { name: "Dashboard" },
          { name: "Receipt", params: { id: result.receipt.id } },
        ],
      });
    } catch {
      posted.current = false;
      setMessage("Could not complete the operation. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const enterDigit = (digit) => {
    const next = digits + digit;
    setMessage("");
    if (next.length < 4) {
      setDigits(next);
      return;
    }
    setDigits("");
    if (!hasPin && !firstPin) {
      setFirstPin(next);
      return;
    }
    if (hasPin ? !verifyPin(next) : next !== firstPin) {
      setMessage(
        hasPin
          ? "Incorrect PIN. Try again."
          : "PINs differ. Choose your PIN again."
      );
      setFirstPin("");
      return;
    }
    if (!hasPin && !setInitialPin(next)) {
      setMessage("Could not set your PIN. Try again.");
      return;
    }
    setFirstPin("");
    authorize();
  };

  const useBiometrics = async () => {
    if (!hasPin) {
      setMessage("Set a banking PIN before using device authentication.");
      return;
    }
    if (!biometricEnabled) {
      setMessage("Enable biometric confirmations in Security settings.");
      return;
    }
    setAuthenticating(true);
    try {
      if (
        !(await LocalAuthentication.hasHardwareAsync()) ||
        !(await LocalAuthentication.isEnrolledAsync())
      ) {
        setMessage("Device unlock is unavailable. Enter your PIN.");
        return;
      }
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Confirm banking operation",
        disableDeviceFallback: true,
        cancelLabel: "Use PIN",
      });
      if (!navigation.isFocused()) return;
      if (result.success) authorize();
      else setMessage("Enter your PIN to continue.");
    } catch {
      setMessage("Device unlock is unavailable. Enter your PIN.");
    } finally {
      setAuthenticating(false);
    }
  };

  const handleKeyPress = (key) => {
    if (submitting || authenticating || completed) return;
    if (key === "biometric") return useBiometrics();
    if (key === "delete") {
      setMessage("");
      setDigits(digits.slice(0, -1));
      return;
    }
    enterDigit(key);
  };

  const disabled = authenticating || submitting || completed;

  return (
    <SafeAreaView style={styles.page}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            disabled={submitting}
            onPress={navigation.goBack}
            style={styles.back}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </Pressable>
          <Logo size={66} />
        </View>

        <View style={styles.panel}>
          <View style={styles.prompt}>
            <Text style={styles.title}>
              {submitting
                ? "Authorizing…"
                : hasPin
                  ? "Enter your PIN"
                  : firstPin
                    ? "Confirm your PIN"
                    : "Choose your banking PIN"}
            </Text>
            {details ? (
              <Text style={styles.operation}>
                {details.title}
                {details.amount != null
                  ? ` · ${formatCurrency(details.amount)}`
                  : ""}
              </Text>
            ) : null}
            {submitting ? (
              <ActivityIndicator color={Colors.gold} size="small" />
            ) : (
              <View
                style={styles.dots}
                accessible
                accessibilityLabel={`${digits.length} of 4 digits entered`}
              >
                {[0, 1, 2, 3].map((i) => (
                  <View
                    key={i}
                    style={[styles.dot, digits.length > i && styles.filled]}
                  />
                ))}
              </View>
            )}
            <Text accessibilityLiveRegion="polite" style={styles.helper}>
              {message}
            </Text>
          </View>

          <View style={styles.pad}>
            {KEYPAD_ROWS.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.row}>
                {row.map((key) => (
                  <Pressable
                    key={key}
                    accessibilityRole="button"
                    disabled={disabled}
                    accessibilityLabel={
                      key === "delete"
                        ? "Delete digit"
                        : key === "biometric"
                          ? "Use device biometrics"
                          : key
                    }
                    onPress={() => handleKeyPress(key)}
                    style={({ pressed }) => [
                      styles.key,
                      { minHeight: keyHeight },
                      pressed && styles.pressed,
                    ]}
                  >
                    {key === "biometric" || key === "delete" ? (
                      <Ionicons
                        name={
                          key === "biometric"
                            ? "finger-print-outline"
                            : "backspace-outline"
                        }
                        size={30}
                        color="white"
                      />
                    ) : (
                      <Text style={styles.digit}>{key}</Text>
                    )}
                  </Pressable>
                ))}
              </View>
            ))}
          </View>

          <Pressable
            accessibilityRole="button"
            disabled={submitting}
            onPress={() => {
              setDigits("");
              setFirstPin("");
              setMessage("");
              navigation.navigate("ChangePin", { reset: true });
            }}
            style={styles.footerButton}
          >
            <Text style={styles.footerText}>
              Forgot your PIN? <Text style={styles.bold}>Set a new one.</Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
      <View style={styles.base} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  content: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  header: {
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 76,
  },
  back: {
    position: "absolute",
    left: 0,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.09)",
    alignItems: "center",
    justifyContent: "center",
  },
  panel: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 340,
    justifyContent: "flex-end",
    paddingTop: 24,
  },
  prompt: {
    flexGrow: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 16,
  },
  title: {
    color: "white",
    fontFamily: Fonts.bold,
    fontSize: 24,
    letterSpacing: -0.7,
    textAlign: "center",
  },
  operation: {
    color: Colors.textOnDarkMuted,
    fontFamily: Fonts.regular,
    fontSize: 15,
    textAlign: "center",
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
  },
  dot: {
    width: 17,
    height: 17,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.65)",
  },
  filled: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  helper: {
    color: Colors.textOnDarkMuted,
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
    minHeight: 20,
  },
  pad: {
    marginVertical: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  key: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
  },
  pressed: {
    backgroundColor: "rgba(255,255,255,0.16)",
  },
  digit: {
    color: "white",
    fontFamily: Fonts.regular,
    fontSize: 30,
  },
  footerButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 52,
    marginVertical: 8,
  },
  footerText: {
    color: "white",
    fontFamily: Fonts.regular,
    fontSize: 16,
    textAlign: "center",
  },
  bold: {
    color: "white",
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
  base: {
    height: 6,
    backgroundColor: Colors.accent,
  },
});
