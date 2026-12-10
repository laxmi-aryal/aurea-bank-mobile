import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { Ionicons } from "@expo/vector-icons";
import { BankProvider } from "./src/context/BankContext";
import RootNavigator from "./src/navigation/RootNavigator";

export default function App() {
  const [fontsLoaded, error] = useFonts({
    "Inter-Regular": require("./assets/fonts/Inter-Regular.ttf"),
    "Inter-Bold": require("./assets/fonts/Inter-Bold.ttf"),
    ...Ionicons.font,
  });

  if (!fontsLoaded && !error) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <BankProvider>
        <RootNavigator />
      </BankProvider>
    </SafeAreaProvider>
  );
}
