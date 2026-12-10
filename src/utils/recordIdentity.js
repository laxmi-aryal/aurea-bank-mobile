import { File } from "expo-file-system";

export function startIdentityRecording(_viewfinder, camera) {
  if (!camera) throw new Error("Camera is not ready.");
  return {
    result: camera.recordAsync({
      maxDuration: 12,
      maxFileSize: 24 * 1024 * 1024,
      progressUpdateInterval: 0.2,
    }),
    stop: () => camera.stopRecording(),
  };
}

export function discardIdentityRecording(uri) {
  if (typeof uri !== "string" || !uri.startsWith("file:")) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Cache file may already be cleared by the OS.
  }
}
