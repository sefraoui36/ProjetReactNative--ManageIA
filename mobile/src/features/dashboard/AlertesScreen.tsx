import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { AlertItem, AlertType, MOCK_ALERTS } from "./mockData";
import { Theme, useTheme } from '../../ui/theme';
import Rise from '../../ui/Rise';

const FILTERS: { key: "all" | AlertType; label: string }[] = [
  { key: "all", label: "Toutes" },
  { key: "rupture_probable", label: "Rupture" },
  { key: "baisse_ventes", label: "Baisse ventes" },
  { key: "retard_fournisseur", label: "Retard" },
];

export default function AlertesScreen() {
  const { t: theme } = useTheme();
  const styles = makeStyles(theme);
  const [selectedFilter, setSelectedFilter] = useState<"all" | AlertType>("all");
  const [alerts, setAlerts] = useState<AlertItem[]>(MOCK_ALERTS);

  const visibleAlerts =
    selectedFilter === "all"
      ? alerts
      : alerts.filter((a) => a.type === selectedFilter);

  const markAsRead = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, read: true } : a))
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Alertes & Notifications</Text>

      {/* Filtres */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {FILTERS.map((f) => {
          const active = f.key === selectedFilter;
          return (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => setSelectedFilter(f.key)}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Liste des alertes */}
      {visibleAlerts.map((alert) => (
        <Rise key={alert.id}>
        <TouchableOpacity
                    style={[styles.card, !alert.read && styles.cardUnread]}
          onPress={() => markAsRead(alert.id)}
        >
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>
              {alert.title} — {alert.produit}
            </Text>
            <View
              style={[
                styles.badge,
                alert.severity === "critique"
                  ? styles.badgeCritical
                  : alert.severity === "elevee"
                  ? styles.badgeHigh
                  : styles.badgeMedium,
              ]}
            >
              <Text style={styles.badgeText}>{alert.severity}</Text>
            </View>
          </View>
          <Text style={styles.cardText}>{alert.constat}</Text>
          <Text style={styles.date}>{alert.date}</Text>
        </TouchableOpacity>
        </Rise>
      ))}
    </ScrollView>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: t.bg },
  content: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: "700", color: t.text },
  filters: { gap: 8, paddingVertical: 4 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: t.border,
    backgroundColor: t.card,
  },
  filterChipActive: { backgroundColor: t.accent, borderColor: t.accent },
  filterText: { fontSize: 13, fontWeight: "600", color: t.text },
  filterTextActive: { color: t.onAccent },
  card: {
    backgroundColor: t.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: t.border,
    gap: 6,
  },
  cardUnread: { borderLeftWidth: 4, borderLeftColor: t.accent },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  cardTitle: { fontSize: 14, fontWeight: "700", color: t.text, flex: 1 },
  cardText: { fontSize: 13, color: t.muted },
  date: { fontSize: 12, color: t.muted },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  badgeCritical: { backgroundColor: "#FEE2E2" },
  badgeHigh: { backgroundColor: "#FFEDD5" },
  badgeMedium: { backgroundColor: "#FEF9C3" },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#0F172A" },
});
