import * as React from "react";
import { StyleSheet, Text } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Colors, Fonts, Gradients, Radius } from "../theme";
import { getInitials } from "../utils/format";

export default function ProfileAvatar({ user, size = 84, border = false }) {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => setFailed(false), [user.photo]);

  return (
    <LinearGradient
      colors={Gradients.accent}
      style={[
        styles.avatar,
        { width: size, height: size },
        border && styles.border,
      ]}
    >
      {user.photo && !failed ? (
        <Image
          source={{ uri: user.photo }}
          accessibilityLabel="Profile photo"
          contentFit="cover"
          style={StyleSheet.absoluteFill}
          onError={() => setFailed(true)}
        />
      ) : (
        <Text style={[styles.initials, { fontSize: Math.round(size * 0.33) }]}>
          {getInitials(user.fullName)}
        </Text>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  avatar: {
    borderRadius: Radius.pill,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  border: {
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.8)",
  },
  initials: {
    fontFamily: Fonts.bold,
    color: Colors.text,
  },
});
