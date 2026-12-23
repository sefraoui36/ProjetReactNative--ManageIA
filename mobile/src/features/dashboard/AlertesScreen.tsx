import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { AlertItem, AlertType, MOCK_ALERTS } from "./mockData";

const FILTERS: { key: "all" | AlertType; label: string }[] = [
  { key: "all", label: "Toutes" },
  { key: "rupture_probable", label: "Rupture" },
  { key: "baisse_ventes", label: "Baisse ventes" },
  { key: "retard_fournisseur", label: "Retard" },
];

export default function AlertesScreen() {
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
        <TouchableOpacity
          key={alert.id}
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
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  content: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: "700", color: "#0F172A" },
  filters: { gap: 8, paddingVertical: 4 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
  },
  filterChipActive: { backgroundColor: "#1D4ED8", borderColor: "#1D4ED8" },
  filterText: { fontSize: 13, fontWeight: "600", color: "#334155" },
  filterTextActive: { color: "#FFFFFF" },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 6,
  },
  cardUnread: { borderLeftWidth: 4, borderLeftColor: "#1D4ED8" },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  cardTitle: { fontSize: 14, fontWeight: "700", color: "#0F172A", flex: 1 },
  cardText: { fontSize: 13, color: "#475569" },
  date: { fontSize: 12, color: "#94A3B8" },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  badgeCritical: { backgroundColor: "#FEE2E2" },
  badgeHigh: { backgroundColor: "#FFEDD5" },
  badgeMedium: { backgroundColor: "#FEF9C3" },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#0F172A" },
});
