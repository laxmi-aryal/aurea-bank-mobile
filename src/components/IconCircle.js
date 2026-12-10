import * as React from "react";
import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Radius } from "../theme";

export default function IconCircle({
  name,
  size = 44,
  color = Colors.primary,
  background = Colors.primaryTint,
  rounded = false,
  style,
}) {
  return (
    <View
      style={[
        styles.base,
        {
          width: size,
          height: size,
          backgroundColor: background,
          borderRadius: rounded ? Radius.pill : Math.round(size * 0.3),
        },
        style,
      ]}
    >
      <Ionicons name={name} size={Math.round(size * 0.5)} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
  },
});
