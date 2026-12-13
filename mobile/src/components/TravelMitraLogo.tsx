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
  const subText = isDark ? 'rgba(255,255,255,0.88)' : '#2C3A47';
  const windowCutout = isDark ? '#14202B' : '#FBF7F0';

  const markW = compact ? 48 : 66;
  const markH = compact ? 37 : 51;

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
        <Svg width={markW} height={markH} viewBox="0 0 130 100" fill="none">
          {/* Bottom coastal waves */}
          <Path
            d="M6 88 C 28 78, 52 96, 86 84 C 98 80, 108 82, 118 86"
            stroke={accent}
            strokeWidth={4.2}
            strokeLinecap="round"
          />
          <Path
            d="M12 81 C 32 72, 54 88, 78 78"
            stroke={primary}
            strokeWidth={3.5}
            strokeLinecap="round"
          />

          {/* T Monogram */}
          <Path d="M10 20 H56 V29 H38 V72 H28 V29 H10 Z" fill={primary} />

          {/* M Monogram */}
          <Path d="M52 74 V32 L78 58 L104 32 V74 H94 V47 L78 63 L62 47 V74 Z" fill={primary} />

          {/* Hotel Silhouette */}
          <G fill={primary}>
            <Rect x={14} y={54} width={12} height={22} rx={1} />
            <Rect x={28} y={48} width={14} height={28} rx={1} />
            <Rect x={17} y={58} width={2.5} height={3} fill={windowCutout} />
            <Rect x={21.5} y={58} width={2.5} height={3} fill={windowCutout} />
            <Rect x={31} y={53} width={3} height={3.5} fill={windowCutout} />
            <Rect x={36} y={53} width={3} height={3.5} fill={windowCutout} />
            <Rect x={31} y={60} width={3} height={3.5} fill={windowCutout} />
            <Rect x={36} y={60} width={3} height={3.5} fill={windowCutout} />
          </G>

          {/* Hotel Location Pin inside M */}
          <G>
            <Path
              d="M78 46 C70.8 46 65 51.5 65 58.5 C65 67.5 78 79 78 79 C78 79 91 67.5 91 58.5 C91 51.5 85.2 46 78 46 Z"
              fill={accent}
            />
            <Rect x={70.5} y={58} width={15} height={4.5} rx={1} fill="#FFFFFF" />
            <Rect x={71} y={55} width={4} height={3} rx={0.8} fill="#FFFFFF" />
            <Rect x={76} y={56} width={8.5} height={2} rx={0.8} fill="#FFFFFF" />
            <Rect x={70.5} y={62.5} width={1.6} height={2.2} fill="#FFFFFF" />
            <Rect x={83.9} y={62.5} width={1.6} height={2.2} fill="#FFFFFF" />
          </G>

          {/* Sweeping Airplane Flight Arc */}
          <Path
            d="M16 50 C 12 30, 52 24, 96 10"
            stroke={accent}
            strokeWidth={3.2}
            strokeLinecap="round"
          />

          {/* Airplane */}
          <Path d="M94 11 L115 2 L109 18 L104 13 L99 17 L99 12 Z" fill={primary} />
        </Svg>
      </Animated.View>

      {!iconOnly && (
        <View style={styles.wordmarkWrap}>
          <View style={[styles.divider, { backgroundColor: primary }]} />
          <View style={styles.stackedText}>
            <View style={styles.travelsRow}>
              <Text style={[styles.wordmark, { color: primary, fontSize: compact ? 15.5 : 21 }]}>
                Travels
              </Text>
              {/* Rising palm wave accent */}
              <Svg width={compact ? 16 : 22} height={compact ? 12 : 16} viewBox="0 0 28 20" fill="none">
                <Path d="M2 16 C 9 8, 18 7, 25 14" stroke={accent} strokeWidth={2.4} strokeLinecap="round" />
                <Path d="M19 9 C 19 4, 15 2, 12 3" stroke={accent} strokeWidth={1.8} strokeLinecap="round" />
                <Path d="M19 9 C 22 4, 25 3, 27 5" stroke={accent} strokeWidth={1.8} strokeLinecap="round" />
                <Path d="M19 9 L19 14" stroke={accent} strokeWidth={1.8} strokeLinecap="round" />
              </Svg>
            </View>
            <Text style={[styles.wordmark, { color: accent, fontSize: compact ? 15.5 : 21, marginTop: -4 }]}>
              Mitra
            </Text>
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  wordmarkWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  divider: { width: 1, height: 34, opacity: 0.3 },
  stackedText: { justifyContent: 'center' },
  travelsRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  wordmark: { fontWeight: '800', letterSpacing: -0.3 },
  tagline: { fontSize: 7.2, fontWeight: '700', letterSpacing: 1.5, marginTop: 1 },
});
