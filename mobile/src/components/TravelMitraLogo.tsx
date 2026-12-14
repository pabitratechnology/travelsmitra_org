import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';

interface TravelMitraLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  showTagline?: boolean;
  iconOnly?: boolean;
}

export function TravelMitraLogo({
  variant = 'light',
  compact = false,
  showTagline = true,
  iconOnly = false,
}: TravelMitraLogoProps) {
  const isDark = variant === 'dark';
  const primary = isDark ? '#FFFFFF' : '#14202B';
  const accent = isDark ? '#E89262' : '#B85427';
  const teal = isDark ? '#5EEAD4' : '#087E83';
  const subText = isDark ? 'rgba(255,255,255,0.88)' : '#2C3A47';

  const markW = compact ? 48 : 66;
  const markH = compact ? 36 : 50;

  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -2, duration: 1800, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <View style={styles.row}>
      <Animated.View style={{ transform: [{ translateY: floatAnim }] }}>
        <Svg width={markW} height={markH} viewBox="0 0 136 100" fill="none">
          {/* Coastal waves */}
          <Path
            d="M6 88 C 30 78, 56 96, 92 84 C 104 80, 114 82, 126 86"
            stroke={accent}
            strokeWidth={4.2}
            strokeLinecap="round"
          />
          <Path
            d="M12 81 C 34 72, 58 88, 84 78"
            stroke={primary}
            strokeWidth={3.5}
            strokeLinecap="round"
          />

          {/* H + T Monogram */}
          <Path d="M8 22 H17 V44 H30 V22 H39 V74 H30 V52 H17 V74 H8 Z" fill={primary} />
          <Path d="M43 22 H72 V30 H62 V74 H53 V30 H43 Z" fill={primary} />

          {/* M Monogram */}
          <Path d="M74 74 V32 L98 56 L122 32 V74 H113 V47 L98 62 L83 47 V74 Z" fill={primary} />

          {/* Hotel Location Pin inside M */}
          <G>
            <Path
              d="M98 46 C90.8 46 85 51.5 85 58.5 C85 67.5 98 79 98 79 C98 79 111 67.5 111 58.5 C111 51.5 105.2 46 98 46 Z"
              fill={accent}
            />
            <Rect x={90.5} y={58} width={15} height={4.5} rx={1} fill="#FFFFFF" />
            <Rect x={91} y={55} width={4} height={3} rx={0.8} fill="#FFFFFF" />
            <Rect x={96} y={56} width={8.5} height={2} rx={0.8} fill="#FFFFFF" />
            <Rect x={90.5} y={62.5} width={1.6} height={2.2} fill="#FFFFFF" />
            <Rect x={103.9} y={62.5} width={1.6} height={2.2} fill="#FFFFFF" />
          </G>

          {/* Airplane Flight Arc */}
          <Path d="M14 48 C 12 24, 58 18, 106 9" stroke={accent} strokeWidth={3.2} strokeLinecap="round" />

          {/* Airplane */}
          <Path d="M104 10 L125 1 L119 17 L114 12 L109 16 L109 11 Z" fill={primary} />
        </Svg>
      </Animated.View>

      {!iconOnly && (
        <View style={styles.wordmarkWrap}>
          <View style={[styles.divider, { backgroundColor: primary }]} />
          <View style={styles.stackedText}>
            <Text style={[styles.eyebrow, { color: teal }]}>HOTEL</Text>
            <View style={styles.travelsRow}>
              <Text style={[styles.wordmark, { color: primary, fontSize: compact ? 14 : 18 }]}>
                Travel{' '}
              </Text>
              <Text style={[styles.wordmark, { color: accent, fontSize: compact ? 14 : 18 }]}>
                Mitra
              </Text>
            </View>
            {showTagline && (
              <Text style={[styles.tagline, { color: subText }]}>
                STAY · CELEBRATE · EXPLORE
              </Text>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  wordmarkWrap: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  divider: { width: 1, height: 34, opacity: 0.3 },
  stackedText: { justifyContent: 'center' },
  eyebrow: { fontSize: 7.5, fontWeight: '900', letterSpacing: 2.2, marginBottom: -2 },
  travelsRow: { flexDirection: 'row', alignItems: 'center' },
  wordmark: { fontWeight: '900', letterSpacing: -0.3 },
  tagline: { fontSize: 6.8, fontWeight: '700', letterSpacing: 1.3, marginTop: 1 },
});
