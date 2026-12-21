import React, { useEffect, useMemo, useState } from 'react';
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
import {
  CLIENTS,
  Client,
  FOURNISSEURS,
  Fournisseur,
  PRODUITS,
  Produit,
  TENDANCES_MENSUELLES,
} from './mockData';
import { fetchVentesAchats } from './ventesAchatsService';

type Onglet = 'ventes' | 'achats';
type FicheSelection =
  | { type: 'produit'; data: Produit }
  | { type: 'client'; data: Client }
  | { type: 'fournisseur'; data: Fournisseur }
  | null;

const FILTRES_VENTES = ['Tous', 'Énergie', 'Électronique', 'Accessoires'];
const FILTRES_ACHATS = ['Tous', 'Fiable', 'En retard', 'À surveiller'];

export default function VentesAchatsScreen() {
  const [onglet, setOnglet] = useState<Onglet>('ventes');
  const [recherche, setRecherche] = useState('');
  const [filtreVente, setFiltreVente] = useState('Tous');
  const [filtreAchat, setFiltreAchat] = useState('Tous');
  const [fiche, setFiche] = useState<FicheSelection>(null);

  const [produits, setProduits] = useState(PRODUITS);
  const [clients, setClients] = useState(CLIENTS);
  const [fournisseurs, setFournisseurs] = useState(FOURNISSEURS);
  const [tendances, setTendances] = useState(TENDANCES_MENSUELLES);

  useEffect(() => {
    fetchVentesAchats().then((data) => {
      setProduits(data.produits);
      setClients(data.clients);
      setFournisseurs(data.fournisseurs);
      setTendances(data.tendances);
    });
  }, []);

  const caTotal = useMemo(
    () => produits.reduce((acc, p) => acc + p.prixVente * p.quantiteVendue, 0),
    [produits]
  );
  const margeTotale = useMemo(
    () =>
      produits.reduce(
        (acc, p) => acc + (p.prixVente - p.coutAchat) * p.quantiteVendue,
        0
      ),
    [produits]
  );
  const coutTotalAchats = useMemo(
    () => fournisseurs.reduce((acc, f) => acc + f.coutTotal, 0),
    [fournisseurs]
  );

  const produitsFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return produits
      .filter((p) => {
        const matchCat = filtreVente === 'Tous' || p.categorie === filtreVente;
        const matchSearch =
          !q ||
          p.nom.toLowerCase().includes(q) ||
          p.categorie.toLowerCase().includes(q);
        return matchCat && matchSearch;
      })
      .sort(
        (a, b) =>
          (b.prixVente - b.coutAchat) * b.quantiteVendue -
          (a.prixVente - a.coutAchat) * a.quantiteVendue
      );
  }, [produits, recherche, filtreVente]);

  const clientsFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return clients
      .filter(
        (c) =>
          !q ||
          c.nom.toLowerCase().includes(q) ||
          c.ville.toLowerCase().includes(q)
      )
      .sort((a, b) => b.margeGeneree - a.margeGeneree);
  }, [clients, recherche]);

  const fournisseursFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return fournisseurs
      .filter((f) => {
        const matchStatut = filtreAchat === 'Tous' || f.statut === filtreAchat;
        const matchSearch =
          !q ||
          f.nom.toLowerCase().includes(q) ||
          f.categorie.toLowerCase().includes(q);
        return matchStatut && matchSearch;
      })
      .sort((a, b) => b.coutTotal - a.coutTotal);
  }, [fournisseurs, recherche, filtreAchat]);

  const maxVenteMois = useMemo(
    () => Math.max(...tendances.map((t) => t.ventes), 1),
    [tendances]
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.titre}>Ventes & Achats</Text>
        <Text style={styles.sousTitre}>
          Analyse de rentabilité, coûts fournisseurs et fiches détaillées
        </Text>

        {/* Sélecteur d'onglets */}
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={[styles.tab, onglet === 'ventes' && styles.tabActif]}
            onPress={() => setOnglet('ventes')}
          >
            <Text
              style={[
                styles.tabText,
                onglet === 'ventes' && styles.tabTextActif,
              ]}
            >
              Ventes
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, onglet === 'achats' && styles.tabActif]}
            onPress={() => setOnglet('achats')}
          >
            <Text
              style={[
                styles.tabText,
                onglet === 'achats' && styles.tabTextActif,
              ]}
            >
              Achats
            </Text>
          </TouchableOpacity>
        </View>

        {/* Recherche */}
        <TextInput
          style={styles.searchInput}
          placeholder={
            onglet === 'ventes'
              ? 'Rechercher un produit ou un client...'
              : 'Rechercher un fournisseur ou une catégorie...'
          }
          placeholderTextColor="#94A3B8"
          value={recherche}
          onChangeText={setRecherche}
        />

        {/* Filtres */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtresRow}
        >
          {(onglet === 'ventes' ? FILTRES_VENTES : FILTRES_ACHATS).map((f) => {
            const actif =
              onglet === 'ventes' ? filtreVente === f : filtreAchat === f;
            return (
              <TouchableOpacity
                key={f}
                style={[styles.chip, actif && styles.chipActif]}
                onPress={() =>
                  onglet === 'ventes' ? setFiltreVente(f) : setFiltreAchat(f)
                }
              >
                <Text style={[styles.chipText, actif && styles.chipTextActif]}>
                  {f}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {onglet === 'ventes' ? (
          <>
            {/* KPI Ventes */}
            <View style={styles.kpiRow}>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Chiffre d'affaires</Text>
                <Text style={styles.kpiValue}>
                  {caTotal.toLocaleString()} DH
                </Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Marge brute</Text>
                <Text style={[styles.kpiValue, { color: '#059669' }]}>
                  {margeTotale.toLocaleString()} DH
                </Text>
              </View>
            </View>

            {/* Tendances */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Tendances des ventes (6 mois)</Text>
              <View style={styles.chartRow}>
                {tendances.map((item) => {
                  const heightPct = Math.round(
                    (item.ventes / maxVenteMois) * 100
                  );
                  return (
                    <View key={item.mois} style={styles.barCol}>
                      <View style={styles.barTrack}>
                        <View
                          style={[styles.barFill, { height: `${heightPct}%` }]}
                        />
                      </View>
                      <Text style={styles.barLabel}>{item.mois}</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Produits rentables */}
            <Text style={styles.sectionTitle}>Produits les plus rentables</Text>
            {produitsFiltres.map((p) => {
              const marge = (p.prixVente - p.coutAchat) * p.quantiteVendue;
              return (
                <TouchableOpacity
                  key={p.id}
                  style={styles.listItem}
                  onPress={() => setFiche({ type: 'produit', data: p })}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{p.nom}</Text>
                    <Text style={styles.itemSub}>
                      {p.categorie} • {p.quantiteVendue} vendus • Stock :{' '}
                      {p.stock}
                    </Text>
                  </View>
                  <View style={styles.itemRight}>
                    <Text style={styles.itemValue}>
                      +{marge.toLocaleString()} DH
                    </Text>
                    <Text
                      style={[
                        styles.badgeText,
                        p.tendance === 'hausse'
                          ? styles.badgeVert
                          : p.tendance === 'baisse'
                          ? styles.badgeRouge
                          : styles.badgeGris,
                      ]}
                    >
                      {p.tendance === 'hausse'
                        ? '↗ Hausse'
                        : p.tendance === 'baisse'
                        ? '↘ Baisse'
                        : '→ Stable'}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}

            {/* Clients rentables */}
            <Text style={[styles.sectionTitle, { marginTop: 16 }]}>
              Clients les plus rentables
            </Text>
            {clientsFiltres.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={styles.listItem}
                onPress={() => setFiche({ type: 'client', data: c })}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{c.nom}</Text>
                  <Text style={styles.itemSub}>
                    {c.ville} • {c.commandes} commandes
                  </Text>
                </View>
                <View style={styles.itemRight}>
                  <Text style={styles.itemValue}>
                    {c.caTotal.toLocaleString()} DH
                  </Text>
                  <Text style={styles.itemSub}>
                    Marge : {c.margeGeneree.toLocaleString()} DH
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        ) : (
          <>
            {/* KPI Achats */}
            <View style={styles.kpiRow}>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Coût total achats</Text>
                <Text style={[styles.kpiValue, { color: '#DC2626' }]}>
                  {coutTotalAchats.toLocaleString()} DH
                </Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Fournisseurs actifs</Text>
                <Text style={styles.kpiValue}>{fournisseurs.length}</Text>
              </View>
            </View>

            {/* Liste Fournisseurs */}
            <Text style={styles.sectionTitle}>Analyse des fournisseurs</Text>
            {fournisseursFiltres.map((f) => (
              <TouchableOpacity
                key={f.id}
                style={styles.listItem}
                onPress={() => setFiche({ type: 'fournisseur', data: f })}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{f.nom}</Text>
                  <Text style={styles.itemSub}>
                    {f.categorie} • Délai moy. : {f.delaiMoyenJours} j
                  </Text>
                </View>
                <View style={styles.itemRight}>
                  <Text style={styles.itemValue}>
                    {f.coutTotal.toLocaleString()} DH
                  </Text>
                  <Text
                    style={[
                      styles.badgeText,
                      f.statut === 'Fiable'
                        ? styles.badgeVert
                        : f.statut === 'En retard'
                        ? styles.badgeRouge
                        : styles.badgeOrange,
                    ]}
                  >
                    {f.statut}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}
      </ScrollView>

      {/* Modale Fiche Détaillée */}
      <Modal visible={fiche !== null} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {fiche?.type === 'produit' && (
              <>
                <Text style={styles.modalTitle}>{fiche.data.nom}</Text>
                <Text style={styles.modalRow}>
                  Catégorie : {fiche.data.categorie}
                </Text>
                <Text style={styles.modalRow}>
                  Prix de vente : {fiche.data.prixVente} DH
                </Text>
                <Text style={styles.modalRow}>
                  Coût d'achat : {fiche.data.coutAchat} DH
                </Text>
                <Text style={styles.modalRow}>
                  Marge unitaire : {fiche.data.prixVente - fiche.data.coutAchat}{' '}
                  DH
                </Text>
                <Text style={styles.modalRow}>
                  Quantité vendue : {fiche.data.quantiteVendue}
                </Text>
                <Text style={styles.modalRow}>
                  Stock restant : {fiche.data.stock}
                </Text>
              </>
            )}

            {fiche?.type === 'client' && (
              <>
                <Text style={styles.modalTitle}>{fiche.data.nom}</Text>
                <Text style={styles.modalRow}>Ville : {fiche.data.ville}</Text>
                <Text style={styles.modalRow}>
                  Nombre de commandes : {fiche.data.commandes}
                </Text>
                <Text style={styles.modalRow}>
                  Chiffre d'affaires : {fiche.data.caTotal.toLocaleString()} DH
                </Text>
                <Text style={styles.modalRow}>
                  Marge générée : {fiche.data.margeGeneree.toLocaleString()} DH
                </Text>
                <Text style={styles.modalRow}>
                  Dernier achat : {fiche.data.dernierAchat}
                </Text>
              </>
            )}

            {fiche?.type === 'fournisseur' && (
              <>
                <Text style={styles.modalTitle}>{fiche.data.nom}</Text>
                <Text style={styles.modalRow}>
                  Catégorie : {fiche.data.categorie}
                </Text>
                <Text style={styles.modalRow}>
                  Coût total : {fiche.data.coutTotal.toLocaleString()} DH
                </Text>
                <Text style={styles.modalRow}>
                  Commandes passées : {fiche.data.commandes}
                </Text>
                <Text style={styles.modalRow}>
                  Délai moyen de livraison : {fiche.data.delaiMoyenJours} jours
                </Text>
                <Text style={styles.modalRow}>Statut : {fiche.data.statut}</Text>
              </>
            )}

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setFiche(null)}
            >
              <Text style={styles.closeBtnText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContent: { padding: 16, paddingBottom: 32 },
  titre: { fontSize: 24, fontWeight: '700', color: '#0F172A' },
  sousTitre: { fontSize: 13, color: '#64748B', marginBottom: 16 },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    padding: 4,
    marginBottom: 12,
  },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  tabActif: { backgroundColor: '#1E293B' },
  tabText: { fontSize: 14, fontWeight: '600', color: '#334155' },
  tabTextActif: { color: '#FFFFFF' },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
    marginBottom: 10,
  },
  filtresRow: { flexDirection: 'row', marginBottom: 14 },
  chip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipActif: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  chipText: { fontSize: 13, color: '#334155', fontWeight: '500' },
  chipTextActif: { color: '#FFFFFF' },
  kpiRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  kpiCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  kpiLabel: { fontSize: 12, color: '#64748B', marginBottom: 4 },
  kpiValue: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 10,
  },
  chartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 110,
    paddingTop: 10,
  },
  barCol: { alignItems: 'center', flex: 1 },
  barTrack: {
    width: 18,
    height: 80,
    backgroundColor: '#E2E8F0',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: { width: '100%', backgroundColor: '#2563EB', borderRadius: 6 },
  barLabel: { fontSize: 11, color: '#64748B', marginTop: 4 },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  itemTitle: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  itemSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  itemRight: { alignItems: 'flex-end', justifyContent: 'center' },
  itemValue: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  badgeText: { fontSize: 11, fontWeight: '600', marginTop: 3 },
  badgeVert: { color: '#059669' },
  badgeRouge: { color: '#DC2626' },
  badgeOrange: { color: '#D97706' },
  badgeGris: { color: '#64748B' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  modalRow: { fontSize: 15, color: '#334155', marginBottom: 8 },
  closeBtn: {
    marginTop: 14,
    backgroundColor: '#1E293B',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  closeBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
});
