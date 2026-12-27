import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

/** Nền chuyển màu cho khối đầu trang. Đặt trong khung có overflow hidden. */
export function HeroBackground({ dark }: { dark: boolean }) {
  const [from, to] = dark ? ['#1b2a78', '#3b2a8c'] : ['#1d35d8', '#6d3df0'];
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="hero" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={from} />
            <Stop offset="1" stopColor={to} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#hero)" />
      </Svg>
    </View>
  );
}
