export const Colors = {
  primary: "#9B2376",
  primaryDark: "#78205F",
  primaryLight: "#FCF1F8",
  primaryTint: "#F6E4F0",
  brandBorder: "#EACDE0",
  accent: "#F4D47F",
  accentDark: "#C69335",
  gold: "#F5D88C",

  background: "#FCF9FB",
  surface: "#FFFFFF",
  inputBg: "#FFFCFE",
  border: "#EDE3E9",
  borderStrong: "#D8C9D3",

  text: "#281F26",
  textMuted: "#615360",
  textSubtle: "#73646F",
  textOnDark: "#FFFFFF",
  textOnDarkMuted: "#F7E5F1",
  placeholder: "#B5A9B3",

  success: "#176449",
  successBg: "#E8F4EE",
  danger: "#B52842",
  dangerBg: "#FAEDEF",
  warning: "#855B13",
  warningBg: "#FCF4DD",
  info: "#315D82",
  infoBg: "#EDF3F9",
};

export const Gradients = {
  brand: ["#A32A81", "#862065"],
  header: ["#A32A81", "#862065"],
  card: ["#A0277D", "#87206A"],
  virtualCard: ["#88306E", "#A23382"],
  accent: ["#F5D88C", "#EFD080"],
  light: [Colors.background, Colors.background],
  soft: [Colors.primaryLight, Colors.surface],
};

export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  pill: 999,
};

export const Fonts = {
  regular: "Inter-Regular",
  bold: "Inter-Bold",
  brand: "Inter-Bold",
};

export const FontSize = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 18,
  xl: 21,
  xxl: 26,
  display: 34,
};

export const Shadow = {
  sm: { boxShadow: "0px 1px 3px rgba(40, 31, 38, 0.035)" },
  md: { boxShadow: "0px 5px 14px rgba(120, 32, 95, 0.08)" },
  lg: { boxShadow: "0px 10px 24px rgba(120, 32, 95, 0.12)" },
};

export const MAX_CONTENT_WIDTH = 520;
