import * as React from "react";
import {
  AppState,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import {
  AmountField,
  BankingScreen,
  SectionHeading,
  bankStyles,
} from "../components/BankingScreen";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import PaymentQR from "../components/PaymentQR";
import TextField from "../components/TextField";
import { useBank } from "../context/BankContext";
import { Colors, Fonts, Radius, Spacing } from "../theme";
import {
  makeTransferCode,
  parseAmount,
  parseTransferCode,
} from "../utils/banking";
import { formatCurrency } from "../utils/format";
import { shareText } from "../utils/shareText";

export default function QRTransfer({ navigation, route }) {
  const { user } = useBank();
  const focused = useIsFocused();
  const [mode, setMode] = React.useState(
    route.params?.mode === "receive" ? "receive" : "scan"
  );
  React.useEffect(
    () => setMode(route.params?.mode === "receive" ? "receive" : "scan"),
    [route.params?.mode]
  );

  const [permission, requestPermission, refreshPermission] =
    useCameraPermissions({ get: false });
  const [foreground, setForeground] = React.useState(
    AppState.currentState !== "background"
  );
  const [torch, setTorch] = React.useState(false);
  const [ready, setReady] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [scanned, setScanned] = React.useState(null);
  const [error, setError] = React.useState("");
  const [manual, setManual] = React.useState("");
  const [requested, setRequested] = React.useState("");
  const [showPaymentCode, setShowPaymentCode] = React.useState(false);
  const [shareMessage, setShareMessage] = React.useState("");
  const locked = React.useRef(false);

  React.useEffect(() => {
    if (focused && mode === "scan") {
      refreshPermission().catch(() => setFailed(true));
    }
    if (!focused) {
      setTorch(false);
      setReady(false);
    }

    const listener = AppState.addEventListener("change", (state) => {
      const active = state === "active";
      setForeground(active);
      if (active && focused && mode === "scan") {
        refreshPermission().catch(() => setFailed(true));
      }
      if (!active) setTorch(false);
    });

    return () => listener.remove();
  }, [focused, mode, refreshPermission]);

  const resetScan = () => {
    locked.current = false;
    setScanned(null);
    setError("");
    setFailed(false);
    setReady(false);
    setTorch(false);
  };

  const changeMode = (value) => {
    resetScan();
    setMode(value);
  };

  const handleCode = (data) => {
    if (locked.current) return;
    locked.current = true;
    setTorch(false);
    setScanned(null);
    setError("");
    const result = parseTransferCode(data);
    if (result) setScanned(result);
    else {
      setError(
        "Unsupported QR. Scan an Aurea Bank payment code or a valid IBAN."
      );
    }
    setReady(false);
  };

  const handleAllowCamera = async () => {
    try {
      if (
        Platform.OS === "web" &&
        !globalThis.navigator?.mediaDevices?.getUserMedia
      ) {
        setError("Camera access on the web requires HTTPS or localhost.");
        return;
      }
      if (permission && !permission.canAskAgain && Platform.OS !== "web") {
        await Linking.openSettings();
        return;
      }
      const response = await requestPermission();
      setError(
        response.granted
          ? ""
          : "Camera access was denied. Enable it in settings or enter a code below."
      );
    } catch {
      setError("Camera access is unavailable. You can enter a code below.");
    }
  };

  const active =
    focused &&
    foreground &&
    mode === "scan" &&
    permission?.granted &&
    !scanned &&
    !failed &&
    !locked.current;

  const parsed = requested.trim() ? parseAmount(requested) : null;
  const canGenerate = !requested.trim() || parsed !== null;
  const receiveCode = makeTransferCode(user.username.trim().slice(0, 100), parsed);

  const handleShare = async () => {
    try {
      setShareMessage((await shareText(receiveCode)) || "");
    } catch {
      setShowPaymentCode(true);
      setShareMessage("Select and copy your payment code below.");
    }
  };

  return (
    <BankingScreen title="QR transfer">
      <View style={styles.tabs}>
        {["scan", "receive"].map((tab) => (
          <Pressable
            key={tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === mode }}
            onPress={() => changeMode(tab)}
            style={[styles.tab, tab === mode && styles.selected]}
          >
            <Text style={[styles.tabText, tab === mode && styles.selectedText]}>
              {tab === "scan" ? "Scan QR" : "My QR"}
            </Text>
          </Pressable>
        ))}
      </View>

      {mode === "scan" ? (
        <>
          <SectionHeading
            title="Scan to transfer"
            subtitle="Align an Aurea Bank payment QR within the frame."
          />
          <View style={styles.camera}>
            {active ? (
              <CameraView
                style={StyleSheet.absoluteFill}
                facing="back"
                enableTorch={torch}
                barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                onCameraReady={() => setReady(true)}
                onMountError={() => {
                  setFailed(true);
                  setReady(false);
                  setError(
                    "Could not open the camera. Check your device and permissions."
                  );
                }}
                onBarcodeScanned={({ data }) => handleCode(data)}
              />
            ) : (
              <Ionicons
                name={scanned ? "checkmark-circle-outline" : "qr-code-outline"}
                size={76}
                color="white"
              />
            )}
            {active ? (
              <View pointerEvents="none" style={styles.guide}>
                {[
                  styles.topLeft,
                  styles.topRight,
                  styles.bottomLeft,
                  styles.bottomRight,
                ].map((corner, index) => (
                  <View key={index} style={[styles.corner, corner]} />
                ))}
              </View>
            ) : null}
            <View style={styles.cameraLabel}>
              <Text style={styles.cameraText}>
                {scanned
                  ? "Code recognized"
                  : active
                    ? ready
                      ? "Looking for QR…"
                      : "Starting camera…"
                    : failed
                      ? "Camera unavailable"
                      : locked.current
                        ? "Scan paused"
                        : "Camera access required"}
              </Text>
            </View>
          </View>

          {active ? (
            <AppButton
              title={torch ? "Turn flashlight off" : "Turn flashlight on"}
              variant="outline"
              icon={torch ? "flash-off-outline" : "flashlight-outline"}
              onPress={() => setTorch((value) => !value)}
            />
          ) : null}

          {!permission?.granted && !scanned ? (
            <AppButton
              title={
                permission?.canAskAgain === false && Platform.OS !== "web"
                  ? "Open camera settings"
                  : "Allow camera access"
              }
              icon="camera-outline"
              onPress={handleAllowCamera}
            />
          ) : null}

          {error ? <InfoBox tone="warning" text={error} /> : null}

          {scanned ? (
            <Card style={bankStyles.group}>
              <SectionHeading title="Review scanned recipient" />
              <Text style={bankStyles.value}>{scanned.recipient}</Text>
              {scanned.amount ? (
                <Text style={bankStyles.body}>
                  Requested amount: {formatCurrency(scanned.amount)}
                </Text>
              ) : (
                <Text style={bankStyles.body}>
                  Enter an amount on the transfer screen.
                </Text>
              )}
              <AppButton
                title="Continue to transfer"
                iconRight="arrow-forward"
                onPress={() => navigation.push("Transfer", { scanned })}
              />
              <AppButton
                title="Scan another code"
                variant="ghost"
                onPress={resetScan}
              />
            </Card>
          ) : locked.current || failed ? (
            <AppButton
              title="Try again"
              variant="outline"
              onPress={resetScan}
            />
          ) : null}

          <Card style={bankStyles.group}>
            <TextField
              label="Payment code or IBAN"
              placeholder="Paste a payment code or IBAN"
              value={manual}
              onChangeText={setManual}
              maxLength={1024}
              autoCapitalize="none"
            />
            <AppButton
              title="Review entered code"
              variant="outline"
              disabled={!manual.trim()}
              onPress={() => {
                locked.current = false;
                handleCode(manual);
              }}
            />
          </Card>

          <AppButton
            title="Enter transfer details"
            variant="ghost"
            onPress={() => navigation.push("Transfer")}
          />
        </>
      ) : (
        <>
          <SectionHeading
            title="Receive money"
            subtitle="Share your payment QR with another Aurea Bank member."
          />
          <Card style={bankStyles.group}>
            <AmountField
              label="Request amount (optional €)"
              value={requested}
              onChange={setRequested}
              error={!canGenerate ? "Enter a valid amount." : undefined}
              presets={[5, 10, 20]}
            />
            {canGenerate ? (
              <>
                <PaymentQR code={receiveCode} />
                <Text style={[bankStyles.value, styles.centered]}>
                  {user.fullName}
                </Text>
                <Text style={[bankStyles.body, styles.centered]}>
                  {user.username}
                </Text>
                <AppButton
                  title="Share payment request"
                  icon="share-outline"
                  variant="outline"
                  onPress={handleShare}
                />
                <AppButton
                  title={
                    showPaymentCode ? "Hide payment code" : "Show payment code"
                  }
                  size="md"
                  variant="ghost"
                  onPress={() => setShowPaymentCode((value) => !value)}
                />
                {shareMessage ? (
                  <Text style={bankStyles.body}>{shareMessage}</Text>
                ) : null}
                {showPaymentCode ? (
                  <Text selectable style={styles.code}>
                    {receiveCode}
                  </Text>
                ) : null}
              </>
            ) : null}
          </Card>
        </>
      )}

      <InfoBox text="Always review the recipient and amount before confirming a QR transfer with your banking PIN." />
    </BankingScreen>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: "row",
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.md,
    padding: 4,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: Radius.sm,
  },
  selected: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontFamily: Fonts.bold,
    color: Colors.primary,
    fontSize: 14,
  },
  selectedText: {
    color: Colors.textOnDark,
  },
  camera: {
    aspectRatio: 1.1,
    maxHeight: 390,
    width: "100%",
    backgroundColor: "#211523",
    borderRadius: Radius.lg,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  guide: {
    width: "72%",
    height: "72%",
    position: "absolute",
  },
  corner: {
    position: "absolute",
    width: 28,
    height: 28,
    borderColor: Colors.accent,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  cameraLabel: {
    position: "absolute",
    bottom: 10,
    backgroundColor: "rgba(0,0,0,0.65)",
    borderRadius: Radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  cameraText: {
    color: "white",
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
  centered: {
    textAlign: "center",
  },
  code: {
    fontSize: 11,
    color: Colors.textSubtle,
    textAlign: "center",
  },
});
