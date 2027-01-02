import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useTheme } from './theme';

export default function Splash({ onDone }: { onDone: () => void }) {
  const { t } = useTheme();
  const logo = useRef(new Animated.Value(0)).current;
  const name = useRef(new Animated.Value(0)).current;
  const bar = useRef(new Animated.Value(0)).current;
  const out = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(logo, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }),
      Animated.timing(name, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(bar, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
      Animated.timing(out, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => onDone());
  }, []);

  return (
    <Animated.View style={[styles.root, { backgroundColor: t.bg, opacity: out }]}>
      <Animated.Image
        source={require('../../assets/managia-icone.png')}
        style={[styles.logo, { opacity: logo, transform: [{ scale: logo }] }]}
      />
      <Animated.View
        style={{
          alignItems: 'center',
          opacity: name,
          transform: [{ translateY: name.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        }}
      >
        <Text style={[styles.name, { color: t.text }]}>
          MANAG<Text style={{ color: t.accent }}>IA</Text>
        </Text>
        <Text style={{ color: t.muted, marginTop: 4 }}>Décider juste, depuis votre mobile</Text>
      </Animated.View>
      <View style={[styles.track, { backgroundColor: t.soft }]}>
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: t.accent,
              transform: [{ translateX: bar.interpolate({ inputRange: [0, 1], outputRange: [-160, 0] }) }],
            },
          ]}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 128, height: 128, marginBottom: 24 },
  name: { fontSize: 34, fontWeight: '900', letterSpacing: 1 },
  track: { width: 160, height: 5, borderRadius: 3, overflow: 'hidden', marginTop: 40 },
  fill: { width: 160, height: 5 },
});
