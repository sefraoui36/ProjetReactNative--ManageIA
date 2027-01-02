import React, { useEffect, useRef } from 'react';
import { Animated, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from './theme';
import Rise from './Rise';
import { DASHBOARD_KPIS, MOCK_ALERTS } from '../features/dashboard/mockData';

const ICONS = ['trending-up-outline', 'cart-outline', 'cube-outline'] as const;

export default function Dashboard({ onOpenAlerts, onOpenImport }: { onOpenAlerts: () => void; onOpenImport: () => void }) {
  const { t } = useTheme();
  const [revenue, ...others] = DASHBOARD_KPIS;
  const anims = useRef(Array.from({ length: 5 }, () => new Animated.Value(0))).current;

  useEffect(() => {
    Animated.stagger(90, anims.map((a) => Animated.timing(a, { toValue: 1, duration: 350, useNativeDriver: true }))).start();
  }, []);

  const rise = (i: number) => ({
    opacity: anims[i],
    transform: [{ translateY: anims[i].interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
  });

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Animated.View style={rise(0)}>
        <LinearGradient colors={['#1B365D', '#2C5590']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <Text style={styles.heroLabel}>{revenue.label}</Text>
          <Text style={styles.heroValue}>{revenue.value}</Text>
          <Text style={styles.heroNote}>▲ {revenue.trend}</Text>
        </LinearGradient>
      </Animated.View>
      <View style={styles.grid}>
        {others.map((k, i) => (
          <Animated.View key={k.label} style={[styles.card, { backgroundColor: t.card, borderColor: t.border }, rise(i + 1)]}>
            <Ionicons name={ICONS[i]} size={22} color={t.accent} />
            <Text style={{ color: t.muted, marginTop: 10 }}>{k.label}</Text>
            <Text style={[styles.value, { color: t.text }]}>{k.value}</Text>
            <Text style={{ color: k.positive ? t.success : t.danger, fontWeight: '700' }}>{k.trend}</Text>
          </Animated.View>
        ))}
        <Animated.View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }, rise(4)]}>
          <Ionicons name="notifications-outline" size={22} color={t.accent} />
          <Text style={{ color: t.muted, marginTop: 10 }}>Alertes non lues</Text>
          <Text style={[styles.value, { color: t.text }]}>{MOCK_ALERTS.filter((a) => !a.read).length}</Text>
          <Text style={{ color: t.danger, fontWeight: '700' }}>à traiter</Text>
        </Animated.View>
      </View>

      <Rise delay={450}>
        <View style={[styles.section, { backgroundColor: t.card, borderColor: t.border }]}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: t.text }]}>Alertes récentes</Text>
            <TouchableOpacity onPress={onOpenAlerts}>
              <Text style={{ color: t.accent, fontWeight: '700' }}>Voir tout</Text>
            </TouchableOpacity>
          </View>
          {MOCK_ALERTS.slice(0, 2).map((a) => (
            <View key={a.id} style={styles.alert}>
              <View style={[styles.dot, { backgroundColor: a.severity === 'critique' ? t.danger : t.accent }]} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.text, fontWeight: '700' }}>{a.title} — {a.produit}</Text>
                <Text style={{ color: t.muted, fontSize: 12, marginTop: 2 }}>{a.constat}</Text>
              </View>
            </View>
          ))}
        </View>
      </Rise>

      <Rise delay={550}>
        <TouchableOpacity onPress={onOpenImport} style={[styles.button, { backgroundColor: t.accent }]}>
          <Text style={{ color: t.onAccent, fontWeight: '800' }}>Importer des données (CSV / Excel)</Text>
        </TouchableOpacity>
      </Rise>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 22, padding: 22 },
  heroLabel: { color: '#D6E2F5' },
  heroValue: { color: '#FFFFFF', fontSize: 34, fontWeight: '900', marginVertical: 4 },
  heroNote: { color: '#FFC98F', fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  card: { width: '48%', borderRadius: 18, borderWidth: 1, padding: 15 },
  section: { borderRadius: 18, borderWidth: 1, padding: 15, gap: 12 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between' },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  alert: { flexDirection: 'row', gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  button: { borderRadius: 16, padding: 16, alignItems: 'center' },
  value: { fontSize: 21, fontWeight: '800', marginVertical: 3 },
});
