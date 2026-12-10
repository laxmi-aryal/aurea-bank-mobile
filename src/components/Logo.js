import * as React from "react";
import { View } from "react-native";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";

export default function Logo({ size = 64, style }) {
  const radius = Math.round(size * 0.24);
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const bgId = `aureaBg_${uid}`;
  const goldId = `aureaGold_${uid}`;

  return (
    <View
      accessible
      accessibilityLabel="Aurea Bank emblem"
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
      <Svg width="100%" height="100%" viewBox="0 0 64 64">
        <Defs>
          <LinearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#A62B82" />
            <Stop offset="1" stopColor="#6D1954" />
          </LinearGradient>
          <LinearGradient id={goldId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#F8E2A3" />
            <Stop offset="1" stopColor="#DFB656" />
          </LinearGradient>
        </Defs>
        <Rect width="64" height="64" rx="15" fill={`url(#${bgId})`} />
        <Rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="12.5"
          fill="none"
          stroke="#F4D47F"
          strokeOpacity="0.32"
          strokeWidth="1.2"
        />
        <Path
          d="M19 47 L32 16 L45 47"
          fill="none"
          stroke="#FFF9F0"
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M24.5 37.5 H39.5"
          fill="none"
          stroke={`url(#${goldId})`}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <Circle cx="32" cy="29" r="3.2" fill={`url(#${goldId})`} />
      </Svg>
    </View>
  );
}
