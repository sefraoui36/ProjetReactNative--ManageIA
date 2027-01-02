import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, Modal, Pressable, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ThemeProvider, useTheme } from './src/ui/theme';
import Splash from './src/ui/Splash';
import AgentChat from './src/ui/AgentChat';
import Dashboard from './src/ui/Dashboard';
import AlertesScreen from './src/features/dashboard/AlertesScreen';
import ImportCsvScreen from './src/features/dashboard/ImportCsvScreen';
import VentesAchatsScreen from './src/features/ventes-achats/VentesAchatsScreen';

const NAV = [
  { key: 'dashboard', label: 'Tableau de bord', icon: 'grid-outline' },
  { key: 'alertes', label: 'Alertes', icon: 'notifications-outline' },
  { key: 'csv', label: 'Import CSV', icon: 'cloud-upload-outline' },
  { key: 'ventes', label: 'Ventes & Achats', icon: 'swap-horizontal-outline' },
  { key: 'agent', label: 'Agent IA', icon: 'sparkles-outline' },
] as const;

type Key = (typeof NAV)[number]['key'];

function Main() {
  const { t, toggle } = useTheme();
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Key>('dashboard');
  const [menu, setMenu] = useState(false);
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 250, useNativeDriver: true }).start();
  }, [tab, ready]);

  const bar = <StatusBar barStyle={t.dark ? 'light-content' : 'dark-content'} />;

  if (!ready) return (<>{bar}<Splash onDone={() => setReady(true)} /></>);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      {bar}
      <View style={[styles.header, { borderColor: t.border }]}>
        <TouchableOpacity accessibilityLabel="Menu" onPress={() => setMenu(true)} style={[styles.iconBtn, { backgroundColor: t.soft }]}>
          <Ionicons name="menu" size={22} color={t.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: t.text }]}>{NAV.find((n) => n.key === tab)!.label}</Text>
        <TouchableOpacity accessibilityLabel="Changer de thème" onPress={toggle} style={[styles.iconBtn, { backgroundColor: t.soft }]}>
          <Ionicons name={t.dark ? 'sunny-outline' : 'moon-outline'} size={20} color={t.accent} />
        </TouchableOpacity>
      </View>

      <Animated.View style={{ flex: 1, opacity: fade }}>
        {tab === 'dashboard' && <Dashboard onOpenAlerts={() => setTab('alertes')} onOpenImport={() => setTab('csv')} />}
        {tab === 'alertes' && <AlertesScreen />}
        {tab === 'csv' && <ImportCsvScreen />}
        {tab === 'ventes' && <VentesAchatsScreen />}
        {tab === 'agent' && <AgentChat />}
      </Animated.View>

      <Modal visible={menu} transparent animationType="fade" onRequestClose={() => setMenu(false)}>
        <View style={styles.overlay}>
          <SafeAreaView style={[styles.drawer, { backgroundColor: t.card }]}>
            <View style={styles.brand}>
              <Image source={require('./assets/managia-icone.png')} style={{ width: 40, height: 40 }} />
              <Text style={[styles.brandName, { color: t.text }]}>
                MANAG<Text style={{ color: t.accent }}>IA</Text>
              </Text>
            </View>
            {NAV.map((n) => {
              const on = n.key === tab;
              return (
                <TouchableOpacity key={n.key} onPress={() => { setTab(n.key); setMenu(false); }} style={[styles.item, on && { backgroundColor: t.soft }]}>
                  <Ionicons name={n.icon} size={20} color={on ? t.accent : t.muted} />
                  <Text style={{ color: on ? t.text : t.muted, fontWeight: '700' }}>{n.label}</Text>
                </TouchableOpacity>
              );
            })}
          </SafeAreaView>
          <Pressable style={{ flex: 1 }} onPress={() => setMenu(false)} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Main />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderBottomWidth: 1 },
  iconBtn: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 19, fontWeight: '800' },
  overlay: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.45)' },
  drawer: { width: 270, padding: 14, gap: 6 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 14, paddingHorizontal: 6 },
  brandName: { fontSize: 22, fontWeight: '900' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, borderRadius: 14 },
});
