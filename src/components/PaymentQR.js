import * as React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { toQR } from "toqr";

export default function PaymentQR({ code }) {
  const matrix = React.useMemo(() => toQR(code), [code]);
  const size = Math.sqrt(matrix.length);

  const path = React.useMemo(() => {
    let d = "";
    for (let i = 0; i < matrix.length; i++) {
      if (matrix[i]) {
        d += `M${(i % size) + 4} ${Math.floor(i / size) + 4}h1v1h-1z`;
      }
    }
    return d;
  }, [matrix, size]);

  return (
    <View style={styles.qr} accessible accessibilityLabel="Aurea Bank payment QR code">
      <Svg width="100%" height="100%" viewBox={`0 0 ${size + 8} ${size + 8}`}>
        <Rect width={size + 8} height={size + 8} fill="#ffffff" />
        <Path d={path} fill="#111111" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  qr: {
    width: "100%",
    maxWidth: 240,
    aspectRatio: 1,
    alignSelf: "center",
    backgroundColor: "white",
  },
});
