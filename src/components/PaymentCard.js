import * as React from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Svg, {
  Defs,
  LinearGradient as SvgGradient,
  Path,
  Stop,
} from "react-native-svg";
import { Fonts, Radius, Spacing } from "../theme";
import { maskedCardNumber } from "../utils/cards";
import Logo from "./Logo";

const PHYSICAL_PALETTE = {
  colors: ["#4C122B", "#93183B", "#B54B67"],
  ink: "#FFF8F4",
  muted: "#F1CDD6",
  accent: "#F0D4AB",
};

const DIGITAL_PALETTE = {
  colors: ["#F9EFF5", "#EACDDD", "#C6B2ED"],
  ink: "#47182F",
  muted: "#6B435C",
  accent: "#652A62",
};

function CardArtwork({ virtual }) {
  const ribbonId = `ribbon_${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 340 210"
        preserveAspectRatio="xMidYMid slice"
      >
        <Defs>
          <SvgGradient id={ribbonId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#9C3D7A" stopOpacity="0.05" />
            <Stop offset="0.53" stopColor="#A57BD4" stopOpacity="0.46" />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0.55" />
          </SvgGradient>
        </Defs>
        {virtual ? (
          <>
            <Path
              d="M252 -30 C174 15 190 70 264 91 C344 114 336 181 245 228 L385 228 L385 -30Z"
              fill={`url(#${ribbonId})`}
            />
            <Path
              d="M287 -30 C210 25 226 73 296 98 C359 121 355 175 286 224"
              stroke="#FFFFFF"
              opacity="0.65"
              strokeWidth="2"
              fill="none"
            />
            <Path
              d="M307 -30 C230 27 246 76 315 101 C377 126 376 177 307 224"
              stroke="#784792"
              opacity="0.22"
              strokeWidth="1"
              fill="none"
            />
          </>
        ) : (
          Array.from({ length: 10 }, (_, i) => (
            <Path
              key={i}
              d={`M${189 + i * 13} -30 C${85 + i * 16} 68 ${383 + i * 9} 58 ${267 + i * 12} 239`}
              stroke="#F8DDB9"
              strokeWidth={i === 0 ? 1.7 : 0.7}
              opacity={i === 0 ? 0.62 : 0.22}
              fill="none"
            />
          ))
        )}
      </Svg>
    </View>
  );
}

export default function PaymentCard({
  card,
  holder,
  reveal = false,
  compact = false,
}) {
  const virtual = card.type === "virtual";
  const palette = virtual ? DIGITAL_PALETTE : PHYSICAL_PALETTE;
  const issued = ["Active", "Frozen"].includes(card.status);
  const number = issued
    ? reveal
      ? card.number
      : maskedCardNumber(card)
    : "••••  ••••  ••••  ••••";

  return (
    <LinearGradient
      colors={palette.colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.card,
        compact && styles.compact,
        virtual && styles.virtual,
      ]}
    >
      <CardArtwork virtual={virtual} />
      <View style={styles.top}>
        <View style={styles.brand}>
          <Logo size={compact ? 29 : 35} />
          <View style={styles.brandCopy}>
            <Text style={[styles.bank, { color: palette.ink }]}>Aurea Bank</Text>
            <Text style={[styles.micro, { color: palette.muted }]}>
              {virtual ? "Digital account" : "Campus collection"}
            </Text>
          </View>
        </View>
        <View style={styles.type}>
          <Text style={[styles.typeText, { color: palette.accent }]}>
            {virtual ? "VIRTUAL" : "CAMPUS"}
          </Text>
          <Text style={[styles.micro, { color: palette.ink }]}>DEBIT</Text>
        </View>
      </View>

      <View style={styles.middle}>
        {virtual ? (
          <View style={styles.digitalIcon}>
            <Ionicons
              name="phone-portrait-outline"
              size={20}
              color={palette.ink}
            />
            <Text style={[styles.micro, { color: palette.muted }]}>ONLINE</Text>
          </View>
        ) : (
          <>
            <View style={styles.chip}>
              <View style={styles.chipLine} />
              <View style={styles.chipInner} />
              <View style={styles.chipLine} />
            </View>
            <Ionicons name="radio-outline" size={23} color={palette.accent} />
          </>
        )}
        {card.status !== "Active" ? (
          <View style={styles.badge}>
            <Ionicons
              name={card.status === "Frozen" ? "snow-outline" : "time-outline"}
              size={13}
              color="white"
            />
            <Text style={styles.badgeText}>{card.status}</Text>
          </View>
        ) : null}
      </View>

      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        style={[
          styles.number,
          { color: palette.ink },
          compact && styles.compactNumber,
        ]}
      >
        {number}
      </Text>

      <View style={styles.bottom}>
        <View style={styles.holderBlock}>
          <Text style={[styles.micro, { color: palette.muted }]}>
            CARDHOLDER
          </Text>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={[styles.holder, { color: palette.ink }]}
          >
            {String(holder || "Aurea community").toUpperCase()}
          </Text>
        </View>
        <View>
          <Text style={[styles.micro, { color: palette.muted }]}>
            VALID THRU
          </Text>
          <Text style={[styles.holder, { color: palette.ink }]}>
            {issued ? card.expiry : "—"}
          </Text>
        </View>
        <View style={styles.mark}>
          <View
            style={[
              styles.networkCircle,
              { backgroundColor: virtual ? "#88559B" : "#E9BC8C" },
            ]}
          />
          <View
            style={[
              styles.networkCircle,
              styles.secondCircle,
              { backgroundColor: virtual ? "#BD8CA8" : "#E8D8AE" },
            ]}
          />
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xl,
    overflow: "hidden",
    padding: Spacing.lg,
    aspectRatio: 1.62,
    justifyContent: "space-between",
    width: "100%",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.17)",
  },
  compact: {
    padding: Spacing.md,
  },
  virtual: {
    borderColor: "#D7BCD5",
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 5,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    flex: 1,
    minWidth: 0,
  },
  brandCopy: {
    flexShrink: 1,
  },
  bank: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    letterSpacing: -0.55,
  },
  micro: {
    fontFamily: Fonts.regular,
    fontSize: 9,
    letterSpacing: 0.6,
  },
  type: {
    alignItems: "flex-end",
  },
  typeText: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
  },
  middle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  chip: {
    width: 39,
    height: 27,
    borderRadius: 5,
    backgroundColor: "#E5C18A",
    borderColor: "#C9A96D",
    borderWidth: 1,
    justifyContent: "space-evenly",
    overflow: "hidden",
  },
  chipLine: {
    height: 1,
    backgroundColor: "#A37E48",
  },
  chipInner: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 13,
    width: 13,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: "#A37E48",
  },
  digitalIcon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  badge: {
    marginLeft: "auto",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 12,
    paddingHorizontal: 7,
    paddingVertical: 4,
    backgroundColor: "#4A243F",
  },
  badgeText: {
    fontFamily: Fonts.bold,
    fontSize: 10,
    color: "white",
  },
  number: {
    fontFamily: Fonts.bold,
    fontSize: 21,
    letterSpacing: 1,
    fontVariant: ["tabular-nums"],
  },
  compactNumber: {
    fontSize: 17,
  },
  bottom: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 11,
  },
  holderBlock: {
    flex: 1,
    minWidth: 0,
  },
  holder: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    marginTop: 2,
  },
  mark: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
  },
  networkCircle: {
    width: 19,
    height: 19,
    borderRadius: 10,
    opacity: 0.88,
  },
  secondCircle: {
    marginLeft: -7,
  },
});
