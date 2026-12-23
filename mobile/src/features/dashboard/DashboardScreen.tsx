import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { DASHBOARD_KPIS, MOCK_ALERTS } from "./mockData";

interface DashboardScreenProps {
  onOpenAlerts?: () => void;
  onOpenImport?: () => void;
}

export default function DashboardScreen({
  onOpenAlerts,
  onOpenImport,
}: DashboardScreenProps) {
  const unreadCount = MOCK_ALERTS.filter((a) => !a.read).length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* En-tête */}
      <View style={styles.header}>
        <Text style={styles.title}>Tableau de bord</Text>
        <Text style={styles.subtitle}>Aperçu commercial Managia</Text>
      </View>

      {/* Grille des KPI (CA, Ventes, Achats, Stock) */}
      <View style={styles.grid}>
        {DASHBOARD_KPIS.map((kpi) => (
          <View key={kpi.label} style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>{kpi.label}</Text>
            <Text style={styles.kpiValue}>{kpi.value}</Text>
            <Text
              style={[
                styles.kpiTrend,
                kpi.positive ? styles.trendPositive : styles.trendWarning,
              ]}
            >
              {kpi.trend}
            </Text>
          </View>
        ))}
      </View>

      {/* Résumé des alertes */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Alertes récentes ({unreadCount} non lues)
          </Text>
          {onOpenAlerts && (
            <TouchableOpacity onPress={onOpenAlerts}>
              <Text style={styles.link}>Voir tout</Text>
            </TouchableOpacity>
          )}
        </View>

        {MOCK_ALERTS.slice(0, 2).map((alert) => (
          <View key={alert.id} style={styles.alertRow}>
            <View
              style={[
                styles.dot,
                alert.severity === "critique"
                  ? styles.dotCritical
                  : styles.dotHigh,
              ]}
            />
            <View style={styles.alertBody}>
              <Text style={styles.alertTitle}>
                {alert.title} — {alert.produit}
              </Text>
              <Text style={styles.alertText}>{alert.constat}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Bouton rapide Import CSV / Excel */}
      {onOpenImport && (
        <TouchableOpacity style={styles.importButton} onPress={onOpenImport}>
          <Text style={styles.importButtonText}>
            Importer des données (CSV / Excel)
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  content: { padding: 16, gap: 16 },
  header: { gap: 4 },
  title: { fontSize: 22, fontWeight: "700", color: "#0F172A" },
  subtitle: { fontSize: 13, color: "#64748B" },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  kpiCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 4,
  },
  kpiLabel: { fontSize: 12, color: "#64748B", fontWeight: "500" },
  kpiValue: { fontSize: 18, fontWeight: "700", color: "#0F172A" },
  kpiTrend: { fontSize: 12, fontWeight: "600" },
  trendPositive: { color: "#16A34A" },
  trendWarning: { color: "#DC2626" },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: "#0F172A" },
  link: { fontSize: 13, fontWeight: "600", color: "#1D4ED8" },
  alertRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 5 },
  dotCritical: { backgroundColor: "#DC2626" },
  dotHigh: { backgroundColor: "#EA580C" },
  alertBody: { flex: 1, gap: 2 },
  alertTitle: { fontSize: 13, fontWeight: "700", color: "#0F172A" },
  alertText: { fontSize: 12, color: "#475569" },
  importButton: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  importButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
});
