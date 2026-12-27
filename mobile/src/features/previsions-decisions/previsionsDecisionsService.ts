import { apiClient } from '../../services/api';
import {
  DecisionAnalysis,
  EvenementLocal,
  FACTEURS_EVENEMENTS,
  ForecastResult,
  PRODUITS_PREVISION,
  ProduitPrevision,
  SimulationInput,
  SimulationResult,
} from './mockData';

// Calcul local (fallback si l'API / moteur Python n'est pas démarré)
export function calculerForecastLocal(
  produit: ProduitPrevision,
  evenement: EvenementLocal,
  horizonJours = 14
): ForecastResult {
  const facteur = FACTEURS_EVENEMENTS[evenement];
  const ventesJourAjustees = Math.round(produit.ventes_moyennes_jour * facteur * 10) / 10;
  const demandePrevue = Math.round(ventesJourAjustees * horizonJours);
  const joursStockRestants =
    ventesJourAjustees > 0
      ? Math.round((produit.stock_actuel / ventesJourAjustees) * 10) / 10
      : 0;
  const stockCible = Math.round(ventesJourAjustees * produit.jours_couverture);
  const quantiteACommander = Math.max(0, stockCible - produit.stock_actuel);
  const alerteRupture = joursStockRestants <= produit.delai_livraison_jours + 2;

  return {
    produit_id: produit.produit_id,
    nom: produit.nom,
    evenement_local: evenement,
    horizon_jours: horizonJours,
    ventes_jour_ajustees: ventesJourAjustees,
    demande_prevue: demandePrevue,
    stock_actuel: produit.stock_actuel,
    jours_stock_restants: joursStockRestants,
    quantite_a_commander: quantiteACommander,
    alerte_rupture: alerteRupture,
  };
}

export function calculerDecisionLocale(
  produit: ProduitPrevision,
  evenement: EvenementLocal
): DecisionAnalysis {
  const f = calculerForecastLocal(produit, evenement, 14);
  const qte = f.quantite_a_commander > 0 ? f.quantite_a_commander : 200;
  const ventesSauvegardees = Math.round(qte * produit.prix_vente_unitaire);
  const margePreservee = Math.round(
    qte * (produit.prix_vente_unitaire - produit.cout_achat_unitaire)
  );
  const tresorerieImmobilisee = Math.round(qte * produit.cout_achat_unitaire);

  const confiance =
    produit.historique_mois >= 12
      ? 'elevee'
      : produit.historique_mois >= 8
        ? 'moyenne'
        : 'faible';

  return {
    id: `dec-${produit.produit_id}`,
    produit_id: produit.produit_id,
    nom: produit.nom,
    constat: `Stock du ${produit.nom} = ${f.jours_stock_restants} jours de vente (${produit.stock_actuel} unités, ${evenement}).`,
    action_recommandee: `Commander ${qte} unités chez ${produit.fournisseur}.`,
    benefices_attendus: `Évite environ ${ventesSauvegardees.toLocaleString('fr-FR')} DH de ventes perdues ; marge préservée d'environ ${margePreservee.toLocaleString('fr-FR')} DH.`,
    risques: `${tresorerieImmobilisee.toLocaleString('fr-FR')} DH de trésorerie immobilisés ; délai fournisseur de ${produit.delai_livraison_jours} jours.`,
    niveau_confiance: confiance,
    statut: 'en_attente',
  };
}

export function calculerSimulationLocale(input: SimulationInput): SimulationResult {
  const stockAvantJours =
    input.ventes_moyennes_jour > 0
      ? Math.round((input.stock_actuel / input.ventes_moyennes_jour) * 10) / 10
      : 0;
  const nouveauStock = input.stock_actuel + input.nouvelle_quantite_achat;
  const stockApresJours =
    input.ventes_moyennes_jour > 0
      ? Math.round((nouveauStock / input.ventes_moyennes_jour) * 10) / 10
      : 0;

  const ventesHorizon = input.ventes_moyennes_jour * input.horizon_jours;
  const margeAvant = Math.round(
    ventesHorizon * (input.prix_vente_actuel - input.cout_achat_unitaire)
  );
  const margeApres = Math.round(
    ventesHorizon * (input.nouveau_prix_vente - input.cout_achat_unitaire)
  );
  const coutAchatTotal = Math.round(
    input.nouvelle_quantite_achat * input.cout_achat_unitaire
  );

  return {
    stock_avant_jours: stockAvantJours,
    stock_apres_jours: stockApresJours,
    marge_avant: margeAvant,
    marge_apres: margeApres,
    cout_achat_total: coutAchatTotal,
    tresorerie_avant: input.tresorerie_actuelle,
    tresorerie_apres: input.tresorerie_actuelle - coutAchatTotal,
  };
}

// Appels API (avec fallback automatique vers le calcul local)
export async function fetchForecasts(
  evenement: EvenementLocal,
  horizonJours = 14
): Promise<{ data: ForecastResult[]; isFromApi: boolean }> {
  try {
    const results = await Promise.all(
      PRODUITS_PREVISION.map(async (p) => {
        const res = await apiClient.post('/forecast_demand', {
          produit_id: p.produit_id,
          stock_actuel: p.stock_actuel,
          ventes_moyennes_jour: p.ventes_moyennes_jour,
          historique_mois: p.historique_mois,
          horizon_jours: horizonJours,
          evenement_local: evenement,
        });
        return res.data as ForecastResult;
      })
    );
    return { data: results, isFromApi: true };
  } catch {
    return {
      data: PRODUITS_PREVISION.map((p) => calculerForecastLocal(p, evenement, horizonJours)),
      isFromApi: false,
    };
  }
}

export async function fetchDecisions(
  evenement: EvenementLocal
): Promise<{ data: DecisionAnalysis[]; isFromApi: boolean }> {
  try {
    const results = await Promise.all(
      PRODUITS_PREVISION.map(async (p) => {
        const res = await apiClient.post('/compute_decision_analysis', {
          produit_id: p.produit_id,
          stock_actuel: p.stock_actuel,
          ventes_moyennes_jour: p.ventes_moyennes_jour,
          fournisseur: p.fournisseur,
          delai_livraison_jours: p.delai_livraison_jours,
          jours_couverture: p.jours_couverture,
          prix_vente_unitaire: p.prix_vente_unitaire,
          cout_achat_unitaire: p.cout_achat_unitaire,
          historique_mois: p.historique_mois,
          evenement_local: evenement,
        });
        return res.data as DecisionAnalysis;
      })
    );
    return { data: results, isFromApi: true };
  } catch {
    return {
      data: PRODUITS_PREVISION.map((p) => calculerDecisionLocale(p, evenement)),
      isFromApi: false,
    };
  }
}

export async function runSimulation(
  input: SimulationInput
): Promise<{ data: SimulationResult; isFromApi: boolean }> {
  try {
    const res = await apiClient.post('/simulate_what_if', input);
    return { data: res.data as SimulationResult, isFromApi: true };
  } catch {
    return {
      data: calculerSimulationLocale(input),
      isFromApi: false,
    };
  }
}