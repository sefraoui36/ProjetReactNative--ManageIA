import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { CsvPreviewRow, SIMULATED_CSV_ROWS } from "./mockData";

export default function ImportCsvScreen() {
  const [rows, setRows] = useState<CsvPreviewRow[]>([]);
  const [status, setStatus] = useState<string>(
    "Aucune donnée chargée pour le moment."
  );

  const loadSimulatedData = () => {
    setRows(SIMULATED_CSV_ROWS);
    setStatus(`${SIMULATED_CSV_ROWS.length} lignes chargées (données simulées).`);
  };

  const clearData = () => {
    setRows([]);
    setStatus("Données réinitialisées.");
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Import CSV / Excel</Text>
      <Text style={styles.subtitle}>
        Chargez un fichier ou utilisez des données simulées pour tester la
        détection d'anomalies (n8n).
      </Text>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.primaryBtn} onPress={loadSimulatedData}>
          <Text style={styles.primaryBtnText}>
            Charger données simulées (CSV)
          </Text>
        </TouchableOpacity>
        {rows.length > 0 && (
          <TouchableOpacity style={styles.secondaryBtn} onPress={clearData}>
            <Text style={styles.secondaryBtnText}>Réinitialiser</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.status}>{status}</Text>

      {rows.map((row) => (
        <View key={row.produit} style={styles.rowCard}>
          <Text style={styles.rowTitle}>{row.produit}</Text>
          <Text style={styles.rowMeta}>
            Stock : {row.stock_actuel} • Ventes moy. : {row.ventes_jour_moy}/j •{" "}
            {row.fournisseur}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  content: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: "700", color: "#0F172A" },
  subtitle: { fontSize: 13, color: "#64748B" },
  actions: { gap: 8 },
  primaryBtn: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  secondaryBtnText: { color: "#334155", fontSize: 13, fontWeight: "600" },
  status: { fontSize: 13, fontWeight: "600", color: "#0F172A" },
  rowCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 4,
  },
  rowTitle: { fontSize: 14, fontWeight: "700", color: "#0F172A" },
  rowMeta: { fontSize: 12, color: "#475569" },
});
