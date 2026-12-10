import * as React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { CameraView } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import InfoBox from "../components/InfoBox";
import Screen from "../components/Screen";
import ScreenHeader from "../components/ScreenHeader";
import { useCameraAccess, usePreviewReady } from "../hooks/useCameraAccess";
import { Colors, Fonts, Radius } from "../theme";

export default function ProfilePhotoCamera({ navigation }) {
  const focused = useIsFocused();
  return focused ? <ProfileCapture navigation={navigation} /> : null;
}

function ProfileCapture({ navigation }) {
  const access = useCameraAccess();
  const camera = React.useRef(null);
  const viewfinder = React.useRef(null);
  const [photo, setPhoto] = React.useState(null);
  const [busy, setBusy] = React.useState(false);

  const showCamera =
    access.permission?.granted &&
    access.foreground &&
    !photo &&
    !access.mountFailed;
  const [ready, onReady] = usePreviewReady(viewfinder, showCamera);

  const handleCapture = async () => {
    if (!ready || busy) return;
    setBusy(true);
    access.setError("");
    try {
      const image = await camera.current.takePictureAsync({ quality: 0.7 });
      if (!image?.uri) throw new Error("No photo");
      setPhoto(image.uri);
    } catch {
      access.setError("Could not take the photo. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      header={<ScreenHeader title="Take profile photo" />}
      footer={
        <View style={styles.footer}>
          {photo ? (
            <>
              <AppButton
                title="Use this photo"
                onPress={() =>
                  navigation.navigate("ProfilePhoto", { capturedUri: photo })
                }
              />
              <AppButton
                title="Retake photo"
                variant="ghost"
                onPress={() => setPhoto(null)}
              />
            </>
          ) : !access.permission?.granted ? (
            <AppButton title="Allow camera access" onPress={access.allow} />
          ) : access.mountFailed ? (
            <AppButton title="Retry camera" onPress={access.retry} />
          ) : (
            <AppButton
              title="Capture photo"
              icon="camera-outline"
              disabled={!ready || busy}
              loading={busy}
              onPress={handleCapture}
            />
          )}
          <AppButton
            title="Cancel"
            variant="ghost"
            onPress={() => navigation.goBack()}
          />
        </View>
      }
    >
      <Text style={styles.title}>
        {photo ? "Review your photo" : "Position your face"}
      </Text>
      <Text style={styles.caption}>
        Use good lighting and look directly at the camera.
      </Text>
      <View ref={viewfinder} style={styles.liveFrame}>
        {photo ? (
          <Image
            source={{ uri: photo }}
            style={StyleSheet.absoluteFill}
            resizeMode="contain"
          />
        ) : showCamera ? (
          <CameraView
            ref={camera}
            facing="front"
            mode="picture"
            style={StyleSheet.absoluteFill}
            onCameraReady={onReady}
            onMountError={access.fail}
          />
        ) : (
          <Ionicons name="camera-outline" size={48} color="white" />
        )}
      </View>
      {access.error ? <InfoBox tone="warning" text={access.error} /> : null}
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
  footer: {
    gap: 4,
  },
});
