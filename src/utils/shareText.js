import { Platform, Share } from "react-native";

export async function shareText(message) {
  if (Platform.OS === "web") {
    if (globalThis.navigator?.share) {
      try {
        await globalThis.navigator.share({ text: message });
        return "Shared";
      } catch (error) {
        if (error?.name === "AbortError") return null;
      }
    }
    if (globalThis.navigator?.clipboard?.writeText) {
      try {
        await globalThis.navigator.clipboard.writeText(message);
        return "Copied to clipboard";
      } catch {
        // Fallback to manual copy message below.
      }
    }
    throw new Error("Select and copy the information on this screen.");
  }

  const result = await Share.share({ message });
  return result.action === Share.dismissedAction ? null : "Shared";
}
