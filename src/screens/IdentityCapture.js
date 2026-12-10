import * as React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { CameraView } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";
import AppButton from "../components/AppButton";
import Card from "../components/Card";
import InfoBox from "../components/InfoBox";
import Screen from "../components/Screen";
import ScreenHeader from "../components/ScreenHeader";
import StepIndicator from "../components/StepIndicator";
import { useBank } from "../context/BankContext";
import { useCameraAccess, usePreviewReady } from "../hooks/useCameraAccess";
import { Colors, Fonts, Radius, Spacing } from "../theme";
import {
  IDENTITY_DURATION,
  completeIdentityCapture,
  identityPrompt,
} from "../utils/identity";
import {
  discardIdentityRecording,
  startIdentityRecording,
} from "../utils/recordIdentity";

export default function IdentityCapture({ navigation }) {
  const focused = useIsFocused();
  const { signupDraft, updateSignupDraft } = useBank();

  const handleContinue = (clip) => {
    if (!completeIdentityCapture(clip)) return;
    if (
      signupDraft.identityCapture?.uri &&
      signupDraft.identityCapture.uri !== clip.uri
    ) {
      discardIdentityRecording(signupDraft.identityCapture.uri);
    }
    updateSignupDraft({ identityCapture: clip });
    navigation.navigate("Terms");
  };

  return focused ? (
    <LiveIdentity
      onContinue={handleContinue}
      onRetake={() => updateSignupDraft({ identityCapture: null })}
      initialClip={signupDraft.identityCapture}
    />
  ) : null;
}

function LiveIdentity({ onContinue, onRetake, initialClip }) {
  const access = useCameraAccess();
  const camera = React.useRef(null);
  const viewfinder = React.useRef(null);
  const recording = React.useRef(null);
  const timer = React.useRef(null);
  const token = React.useRef(0);
  const keep = React.useRef(false);
  const clipRef = React.useRef(initialClip || null);

  const [clip, setClip] = React.useState(initialClip || null);
  const [elapsed, setElapsed] = React.useState(0);
  const [running, setRunning] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const showCamera =
    access.permission?.granted &&
    access.foreground &&
    !clip &&
    !access.mountFailed;
  const [ready, previewReady] = usePreviewReady(viewfinder, showCamera);

  const clearTimer = () => {
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
    }
  };

  const abort = () => {
    token.current++;
    clearTimer();
    try {
      recording.current?.stop();
    } catch {}
    recording.current = null;
    setRunning(false);
    setSaving(false);
    setElapsed(0);
  };

  React.useEffect(() => {
    if (!access.foreground || access.mountFailed) {
      if (recording.current) {
        abort();
        access.setError(
          "Recording interrupted. Start a new recording when ready."
        );
      }
    }
  }, [access.foreground, access.mountFailed]);

  React.useEffect(
    () => () => {
      token.current++;
      clearTimer();
      try {
        recording.current?.stop();
      } catch {}
      if (
        !keep.current &&
        clipRef.current?.uri &&
        clipRef.current.uri !== initialClip?.uri
      ) {
        discardIdentityRecording(clipRef.current.uri);
      }
    },
    []
  );

  const handleBegin = async () => {
    if (!ready || recording.current || clip) return;
    access.setError("");
    setElapsed(0);
    const id = ++token.current;
    let start = 0;
    let duration = 0;

    try {
      const session = startIdentityRecording(
        viewfinder.current,
        camera.current
      );
      recording.current = session;
      setRunning(true);
      start = Date.now();

      timer.current = setInterval(() => {
        if (id !== token.current) return;
        duration = (Date.now() - start) / 1000;
        setElapsed(Math.min(duration, IDENTITY_DURATION));
        if (duration >= IDENTITY_DURATION) {
          clearTimer();
          setSaving(true);
          session.stop();
        }
      }, 100);

      const result = await session.result;
      if (id !== token.current) {
        discardIdentityRecording(result?.uri);
        return;
      }

      duration = (Date.now() - start) / 1000;
      clearTimer();
      recording.current = null;
      setRunning(false);
      setSaving(false);

      const captured = {
        kind: "video",
        uri: result?.uri,
        duration: Math.min(duration, 12),
      };

      if (!completeIdentityCapture(captured)) {
        discardIdentityRecording(result?.uri);
        setElapsed(0);
        access.setError("The recording ended too soon. Please try again.");
        return;
      }

      clipRef.current = captured;
      setClip(captured);
      setElapsed(IDENTITY_DURATION);
    } catch (error) {
      if (id !== token.current) return;
      abort();
      access.setError(
        error.message || "Could not record the selfie. Try again."
      );
    }
  };

  const handleRetake = () => {
    discardIdentityRecording(clipRef.current?.uri);
    clipRef.current = null;
    onRetake();
    setClip(null);
    setElapsed(0);
    access.setError("");
  };

  const prompt = identityPrompt(elapsed);
  const progress = Math.min(1, elapsed / IDENTITY_DURATION);

  return (
    <Screen
      header={
        <>
          <ScreenHeader title="Identity verification" />
          <StepIndicator step={4} />
        </>
      }
      footer={
        <View style={styles.footer}>
          {clip ? (
            <>
              <AppButton
                title="Continue to declaration"
                iconRight="arrow-forward"
                onPress={() => {
                  keep.current = true;
                  onContinue(clip);
                }}
              />
              <AppButton
                title="Record again"
                variant="ghost"
                onPress={handleRetake}
              />
            </>
          ) : !access.permission?.granted ? (
            <AppButton
              title={
                access.permission?.canAskAgain === false &&
                Platform.OS !== "web"
                  ? "Open settings"
                  : "Allow camera access"
              }
              icon="camera-outline"
              onPress={access.allow}
            />
          ) : access.mountFailed ? (
            <AppButton title="Retry camera" onPress={access.retry} />
          ) : running ? (
            <>
              <AppButton
                title={
                  saving ? "Saving recording…" : "Recording in progress"
                }
                loading={saving}
                disabled
              />
              <AppButton
                title="Cancel recording"
                variant="ghost"
                disabled={saving}
                onPress={abort}
              />
            </>
          ) : (
            <AppButton
              title="Start live selfie"
              icon="videocam-outline"
              disabled={!ready}
              onPress={handleBegin}
            />
          )}
        </View>
      }
    >
      <Text style={styles.title}>
        {clip
          ? "Selfie captured"
          : running
            ? prompt.title
            : "Live identity capture"}
      </Text>
      <Text accessibilityLiveRegion="polite" style={styles.caption}>
        {clip
          ? "Your continuous selfie is ready to accompany your application."
          : running
            ? prompt.instruction
            : "Centre your face, then follow the on-screen movement instructions. Keep your camera still."}
      </Text>

      {clip ? (
        <Card style={styles.complete}>
          <Ionicons name="checkmark-circle" size={58} color={Colors.success} />
          <Text style={styles.completeTitle}>Recording complete</Text>
          <Text style={styles.caption}>
            {Math.round(clip.duration)} seconds · no audio
          </Text>
          <InfoBox text="The recording is captured locally. Identity matching and liveness assessment require an external verification service." />
        </Card>
      ) : (
        <View ref={viewfinder} style={styles.liveFrame}>
          {showCamera ? (
            <CameraView
              ref={camera}
              facing="front"
              mode="video"
              mute
              mirror
              videoQuality="480p"
              style={StyleSheet.absoluteFill}
              onCameraReady={previewReady}
              onMountError={access.fail}
            />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons name="scan-outline" size={52} color="#FFE8F1" />
              <Text style={styles.placeholderText}>
                {access.mountFailed
                  ? "Camera unavailable"
                  : "Front camera preview"}
              </Text>
            </View>
          )}
          <View pointerEvents="none" style={styles.overlay}>
            <Svg width="100%" height="100%" viewBox="0 0 260 310">
              <Path
                d="M130 33 A88 118 0 1 1 130 269 A88 118 0 1 1 130 33"
                fill="none"
                stroke="rgba(255,255,255,0.48)"
                strokeWidth="3"
              />
              <Path
                d="M130 33 A88 118 0 1 1 130 269 A88 118 0 1 1 130 33"
                fill="none"
                stroke="#F2D48F"
                strokeWidth="5"
                strokeDasharray={
                  running ? [Math.max(0.01, progress * 651), 651] : [1, 651]
                }
                strokeLinecap="round"
              />
            </Svg>
            {running ? (
              <View style={styles.liveBadge}>
                <View style={styles.dot} />
                <Text style={styles.liveText}>
                  LIVE · {Math.max(0, Math.ceil(IDENTITY_DURATION - elapsed))}s
                </Text>
              </View>
            ) : null}
            {running ? (
              <View style={styles.promptIcon}>
                <Ionicons name={prompt.icon} size={27} color="white" />
              </View>
            ) : null}
          </View>
        </View>
      )}

      {access.error ? <InfoBox tone="warning" text={access.error} /> : null}

      {!clip ? (
        <View style={styles.privacy}>
          <Ionicons
            name="lock-closed-outline"
            size={17}
            color={Colors.primary}
          />
          <Text style={styles.privacyText}>
            One uninterrupted recording. Audio is disabled. Camera access is
            required to continue.
          </Text>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: Fonts.bold,
    fontSize: 26,
    letterSpacing: -0.7,
    color: Colors.text,
    textAlign: "center",
    marginTop: 7,
  },
  caption: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textMuted,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 14,
  },
  liveFrame: {
    width: "100%",
    aspectRatio: 0.92,
    maxHeight: 420,
    overflow: "hidden",
    borderRadius: Radius.xl,
    backgroundColor: "#322338",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },
  liveBadge: {
    position: "absolute",
    top: 16,
    left: 16,
    backgroundColor: "rgba(32,20,32,.82)",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#F45C6E",
  },
  liveText: {
    fontFamily: Fonts.bold,
    color: "white",
    fontSize: 11,
    letterSpacing: 1,
  },
  promptIcon: {
    position: "absolute",
    bottom: 24,
    backgroundColor: "rgba(32,20,32,.78)",
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholder: {
    alignItems: "center",
    gap: 10,
  },
  placeholderText: {
    fontFamily: Fonts.regular,
    color: "white",
  },
  privacy: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 10,
    alignItems: "flex-start",
  },
  privacyText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textMuted,
    flex: 1,
  },
  complete: {
    alignItems: "center",
    gap: 8,
    padding: Spacing.xl,
  },
  completeTitle: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    color: Colors.text,
  },
  footer: {
    gap: 4,
  },
});
