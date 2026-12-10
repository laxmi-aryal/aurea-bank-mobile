import * as React from "react";
import { AppState, Linking, Platform } from "react-native";
import { useCameraPermissions } from "expo-camera";

export function useCameraAccess() {
  const [permission, requestPermission, refreshPermission] =
    useCameraPermissions();
  const [foreground, setForeground] = React.useState(
    AppState.currentState !== "background"
  );
  const [error, setError] = React.useState("");
  const [mountFailed, setMountFailed] = React.useState(false);

  React.useEffect(() => {
    const listener = AppState.addEventListener("change", (state) => {
      const active = state === "active";
      setForeground(active);
      if (active) refreshPermission().catch(() => {});
    });
    return () => listener.remove();
  }, [refreshPermission]);

  const allow = async () => {
    setError("");
    try {
      if (
        Platform.OS === "web" &&
        !globalThis.navigator?.mediaDevices?.getUserMedia
      ) {
        setError("Use HTTPS or localhost in a browser with camera access.");
        return;
      }
      if (permission?.canAskAgain === false && Platform.OS !== "web") {
        await Linking.openSettings();
        return;
      }
      const result = await requestPermission();
      if (!result.granted) {
        setError(
          "Camera access is required. Allow it in your device settings."
        );
      }
    } catch {
      setError(
        "The camera could not be opened. Check permissions and try again."
      );
    }
  };

  const fail = () => {
    setMountFailed(true);
    setError(
      "Camera unavailable. Check that it is connected and not in use."
    );
  };

  const retry = () => {
    setMountFailed(false);
    setError("");
  };

  return {
    permission,
    foreground,
    error,
    setError,
    mountFailed,
    allow,
    fail,
    retry,
  };
}

export function usePreviewReady(viewfinder, showCamera) {
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    if (!showCamera) {
      setReady(false);
      return;
    }
    if (Platform.OS !== "web") return;

    const frame = viewfinder.current;
    if (!frame?.querySelector) return;

    const check = () => {
      const video = frame.querySelector("video");
      setReady(Boolean(video && video.readyState >= 2 && video.videoWidth));
    };

    frame.addEventListener("canplaythrough", check, true);
    frame.addEventListener("loadeddata", check, true);
    check();

    return () => {
      frame.removeEventListener("canplaythrough", check, true);
      frame.removeEventListener("loadeddata", check, true);
    };
  }, [showCamera, viewfinder]);

  const onReady = () => {
    if (Platform.OS !== "web") setReady(true);
  };

  return [ready, onReady];
}
