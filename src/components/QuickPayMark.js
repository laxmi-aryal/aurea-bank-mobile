import * as React from "react";
import { View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";

export default function QuickPayMark({ size = 42, style }) {
  const radius = Math.round(size * 0.28);
  const bgId = `qpBg_${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <View
      accessible
      accessibilityLabel="QuickPay"
      style={[
        {
          width: size,
          height: size,
          borderRadius: radius,
          overflow: "hidden",
        },
        style,
      ]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 48 48">
        <Defs>
          <LinearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#9B2376" />
            <Stop offset="1" stopColor="#721C58" />
          </LinearGradient>
        </Defs>
        <Rect width="48" height="48" rx="13" fill={`url(#${bgId})`} />
        <Path
          d="M27 10 L15.5 26 H23.5 L21 38 L32.5 22 H24.5 L27 10 Z"
          fill="#F4D47F"
          stroke="#FFF8EC"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}
