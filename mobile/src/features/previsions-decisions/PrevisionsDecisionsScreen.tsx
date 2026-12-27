import React, { useEffect, useState } from 'react';
import {
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ConfidenceBadge } from '../../components/ConfidenceBadge';
import {
  DecisionAnalysis,
  EvenementLocal,
  FACTEURS_EVENEMENTS,
  ForecastResult,
  PRODUITS_PREVISION,
  ProduitPrevision,
  SimulationResult,
  TRESORERIE_INITIALE,
} from './mockData';
import {
  fetchDecisions,
  fetchForecasts,
  runSimulation,
} from './previsionsDecisionsService';

type Onglet = 'previsions' | 'decisions' | 'simulateur';

const EVENEMENTS: EvenementLocal[] = Object.keys(
  FACTEURS_EVENEMENTS
) as EvenementLocal[];

const STATUT_LABELS: Record<DecisionAnalysis['statut'], string> = {
  en_attente: 'En attente',
  validee: 'Validée',
  modifiee: 'Modifiée',
  reportee: 'Reportée',
};

const STATUT_COLORS: Record<DecisionAnalysis['statut'], string> = {
  en_attente: '#64748B',
  validee: '#15803D',
  modifiee: '#0369A1',
  reportee: '#B45309',
};

export default function PrevisionsDecisionsScreen() {
  const [onglet, setOnglet] = useState<Onglet>('previsions');
  const [evenement, setEvenement] = useState<EvenementLocal>('Ramadan');
  const [isFromApi, setIsFromApi] = useState(false);

  const [forecasts, setForecasts] = useState<ForecastResult[]>([]);
  const [decisions, setDecisions] = useState<DecisionAnalysis[]>([]);

  // Modal de modification d'une décision
  const [decisionAModifier, setDecisionAModifier] =
    useState<DecisionAnalysis | null>(null);
  const [texteActionModifiee, setTexteActionModifiee] = useState('');

  // Simulateur « Et si ? »
  const [produitSim, setProduitSim] = useState<ProduitPrevision>(
    PRODUITS_PREVISION[0]
  );
  const [qteAchatText, setQteAchatText] = useState('250');
  const [nouveauPrixText, setNouveauPrixText] = useState(
    String(PRODUITS_PREVISION[0].prix_vente_unitaire - 2)
  );
  const [simulation, setSimulation] = useState<SimulationResult | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [fRes, dRes] = await Promise.all([
        fetchForecasts(evenement, 14),
        fetchDecisions(evenement),
      ]);
      if (!mounted) return;
      setForecasts(fRes.data);
      setDecisions(dRes.data);
      setIsFromApi(fRes.isFromApi || dRes.isFromApi);
    })();
    return () => {
      mounted = false;
    };
  }, [evenement]);

  useEffect(() => {
    let mounted = true;
    const nouvelleQuantite = Number.parseInt(qteAchatText, 10);
    const nouveauPrix = Number.parseFloat(nouveauPrixText);

    (async () => {
      const res = await runSimulation({
        produit_id: produitSim.produit_id,
        stock_actuel: produitSim.stock_actuel,
        ventes_moyennes_jour: produitSim.ventes_moyennes_jour,
        tresorerie_actuelle: TRESORERIE_INITIALE,
        prix_vente_actuel: produitSim.prix_vente_unitaire,
        cout_achat_unitaire: produitSim.cout_achat_unitaire,
        nouvelle_quantite_achat: Number.isNaN(nouvelleQuantite)
          ? 0
          : Math.max(0, nouvelleQuantite),
        nouveau_prix_vente: Number.isNaN(nouveauPrix)
          ? produitSim.prix_vente_unitaire
          : Math.max(0, nouveauPrix),
        horizon_jours: 14,
      });
      if (mounted) {
        setSimulation(res.data);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [produitSim, qteAchatText, nouveauPrixText]);

  function changerStatut(id: string, statut: DecisionAnalysis['statut']) {
    setDecisions((prev) =>
      prev.map((d) => (d.id === id ? { ...d, statut } : d))
    );
  }

  function ouvrirModification(d: DecisionAnalysis) {
    setDecisionAModifier(d);
    setTexteActionModifiee(d.action_recommandee);
  }

  function enregistrerModification() {
    if (!decisionAModifier) return;
    setDecisions((prev) =>
      prev.map((d) =>
        d.id === decisionAModifier.id
          ? {
              ...d,
              action_recommandee:
                texteActionModifiee.trim() || d.action_recommandee,
              statut: 'modifiee',
            }
          : d
      )
    );
    setDecisionAModifier(null);
  }

  function choisirProduitSimulation(p: ProduitPrevision) {
    setProduitSim(p);
    setNouveauPrixText(String(p.prix_vente_unitaire));
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        {/* En-tête */}
        <View style={styles.header}>
          <Text style={styles.title}>Prévisions & Décisions</Text>
          <Text style={styles.subtitle}>
            {isFromApi
              ? 'Connecté au moteur de prévision'
              : 'Mode démo (données simulées)'}
          </Text>
        </View>

        {/* Onglets */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, onglet === 'previsions' && styles.tabActive]}
            onPress={() => setOnglet('previsions')}
          >
            <Text
              style={[
                styles.tabText,
                onglet === 'previsions' && styles.tabTextActive,
              ]}
            >
              Prévisions
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, onglet === 'decisions' && styles.tabActive]}
            onPress={() => setOnglet('decisions')}
          >
            <Text
              style={[
                styles.tabText,
                onglet === 'decisions' && styles.tabTextActive,
              ]}
            >
              Décisions
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, onglet === 'simulateur' && styles.tabActive]}
            onPress={() => setOnglet('simulateur')}
          >
            <Text
              style={[
                styles.tabText,
                onglet === 'simulateur' && styles.tabTextActive,
              ]}
            >
              Et si ?
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sélecteur calendrier local */}
        {onglet !== 'simulateur' && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Calendrier local</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipsRow}>
                {EVENEMENTS.map((ev) => (
                  <TouchableOpacity
                    key={ev}
                    style={[
                      styles.chip,
                      evenement === ev && styles.chipActive,
                    ]}
                    onPress={() => setEvenement(ev)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        evenement === ev && styles.chipTextActive,
                      ]}
                    >
                      {ev}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* ONGLET 1 : PRÉVISIONS */}
        {onglet === 'previsions' && (
          <View style={styles.list}>
            {forecasts.map((f) => (
              <View key={f.produit_id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{f.nom}</Text>
                  <View
                    style={[
                      styles.pill,
                      {
                        backgroundColor: f.alerte_rupture
                          ? '#FEE2E2'
                          : '#DCFCE7',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        { color: f.alerte_rupture ? '#B91C1C' : '#15803D' },
                      ]}
                    >
                      {f.alerte_rupture ? 'Rupture probable' : 'Stock sain'}
                    </Text>
                  </View>
                </View>

                <View style={styles.metricsRow}>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>Stock actuel</Text>
                    <Text style={styles.metricValue}>{f.stock_actuel}</Text>
                  </View>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>Jours restants</Text>
                    <Text style={styles.metricValue}>
                      {f.jours_stock_restants} j
                    </Text>
                  </View>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>Demande (14j)</Text>
                    <Text style={styles.metricValue}>{f.demande_prevue}</Text>
                  </View>
                </View>

                <Text style={styles.helperText}>
                  Ventes ajustées ({f.evenement_local}) :{' '}
                  {f.ventes_jour_ajustees} unités/jour
                </Text>
                <Text style={styles.highlightText}>
                  Quantité conseillée à commander : {f.quantite_a_commander}{' '}
                  unités
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* ONGLET 2 : ANALYSE DE DÉCISION */}
        {onglet === 'decisions' && (
          <View style={styles.list}>
            {decisions.map((d) => (
              <View key={d.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{d.nom}</Text>
                  <Text
                    style={[
                      styles.statutText,
                      { color: STATUT_COLORS[d.statut] },
                    ]}
                  >
                    {STATUT_LABELS[d.statut]}
                  </Text>
                </View>

                <View style={styles.badgeRow}>
                  <ConfidenceBadge level={d.niveau_confiance} />
                </View>

                <Text style={styles.blockLabel}>Constat</Text>
                <Text style={styles.blockText}>{d.constat}</Text>

                <Text style={styles.blockLabel}>Action recommandée</Text>
                <Text style={styles.blockTextBold}>{d.action_recommandee}</Text>

                <Text style={styles.blockLabel}>Bénéfices attendus</Text>
                <Text style={[styles.blockText, { color: '#15803D' }]}>
                  {d.benefices_attendus}
                </Text>

                <Text style={styles.blockLabel}>Risques</Text>
                <Text style={[styles.blockText, { color: '#B45309' }]}>
                  {d.risques}
                </Text>

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={[styles.btn, styles.btnPrimary]}
                    onPress={() => changerStatut(d.id, 'validee')}
                  >
                    <Text style={styles.btnPrimaryText}>Valider</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.btn, styles.btnSecondary]}
                    onPress={() => ouvrirModification(d)}
                  >
                    <Text style={styles.btnSecondaryText}>Modifier</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.btn, styles.btnWarning]}
                    onPress={() => changerStatut(d.id, 'reportee')}
                  >
                    <Text style={styles.btnWarningText}>Reporter</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ONGLET 3 : SIMULATEUR « ET SI ? » */}
        {onglet === 'simulateur' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Simulateur « Et si ? »</Text>

            <Text style={styles.blockLabel}>Produit</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipsRow}>
                {PRODUITS_PREVISION.map((p) => (
                  <TouchableOpacity
                    key={p.produit_id}
                    style={[
                      styles.chip,
                      produitSim.produit_id === p.produit_id &&
                        styles.chipActive,
                    ]}
                    onPress={() => choisirProduitSimulation(p)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        produitSim.produit_id === p.produit_id &&
                          styles.chipTextActive,
                      ]}
                    >
                      {p.produit_id}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <Text style={styles.blockLabel}>
              Quantité à commander (unités)
            </Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={qteAchatText}
              onChangeText={setQteAchatText}
              placeholder="Ex: 250"
            />

            <Text style={styles.blockLabel}>
              Nouveau prix de vente (DH) — actuel :{' '}
              {produitSim.prix_vente_unitaire} DH
            </Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={nouveauPrixText}
              onChangeText={setNouveauPrixText}
              placeholder="Ex: 58"
            />

            {simulation && (
              <View style={styles.simResults}>
                <View style={styles.simRow}>
                  <Text style={styles.simLabel}>Stock (jours)</Text>
                  <Text style={styles.simValue}>
                    {simulation.stock_avant_jours} j →{' '}
                    {simulation.stock_apres_jours} j
                  </Text>
                </View>

                <View style={styles.simRow}>
                  <Text style={styles.simLabel}>Marge (14 jours)</Text>
                  <Text style={styles.simValue}>
                    {simulation.marge_avant.toLocaleString('fr-FR')} DH →{' '}
                    {simulation.marge_apres.toLocaleString('fr-FR')} DH
                  </Text>
                </View>

                <View style={styles.simRow}>
                  <Text style={styles.simLabel}>Coût d'achat</Text>
                  <Text style={styles.simValue}>
                    {simulation.cout_achat_total.toLocaleString('fr-FR')} DH
                  </Text>
                </View>

                <View style={styles.simRow}>
                  <Text style={styles.simLabel}>Trésorerie</Text>
                  <Text
                    style={[
                      styles.simValue,
                      {
                        color:
                          simulation.tresorerie_apres >= 0
                            ? '#15803D'
                            : '#B91C1C',
                      },
                    ]}
                  >
                    {simulation.tresorerie_avant.toLocaleString('fr-FR')} DH →{' '}
                    {simulation.tresorerie_apres.toLocaleString('fr-FR')} DH
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Modal pour modifier une décision */}
      <Modal
        visible={decisionAModifier !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDecisionAModifier(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.cardTitle}>Modifier l'action recommandée</Text>
            <TextInput
              style={[styles.input, styles.modalInput]}
              multiline
              value={texteActionModifiee}
              onChangeText={setTexteActionModifiee}
            />
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.btn, styles.btnPrimary]}
                onPress={enregistrerModification}
              >
                <Text style={styles.btnPrimaryText}>Enregistrer</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btn, styles.btnSecondary]}
                onPress={() => setDecisionAModifier(null)}
              >
                <Text style={styles.btnSecondaryText}>Annuler</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F6F9',
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 14,
  },
  header: {
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#1E3A5F',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  section: {
    gap: 6,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  chipActive: {
    backgroundColor: '#0369A1',
    borderColor: '#0369A1',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    flexShrink: 1,
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
  },
  metric: {
    alignItems: 'center',
    flex: 1,
  },
  metricLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  helperText: {
    fontSize: 12,
    color: '#64748B',
  },
  highlightText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0369A1',
  },
  badgeRow: {
    marginVertical: 2,
  },
  statutText: {
    fontSize: 12,
    fontWeight: '700',
  },
  blockLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    marginTop: 4,
  },
  blockText: {
    fontSize: 13,
    color: '#1E293B',
  },
  blockTextBold: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  btn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnPrimary: {
    backgroundColor: '#15803D',
  },
  btnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  btnSecondary: {
    backgroundColor: '#E0F2FE',
  },
  btnSecondaryText: {
    color: '#0369A1',
    fontSize: 13,
    fontWeight: '700',
  },
  btnWarning: {
    backgroundColor: '#FEF3C7',
  },
  btnWarningText: {
    color: '#B45309',
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: '#F8FAFC',
    color: '#0F172A',
  },
  simResults: {
    marginTop: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  simRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  simLabel: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '600',
  },
  simValue: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    gap: 10,
  },
  modalInput: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
});