import { ConfidenceLevel } from '../../components/ConfidenceBadge';

export type EvenementLocal =
  | 'Aucun'
  | 'Ramadan'
  | 'Aïd'
  | 'Rentrée'
  | 'Soldes'
  | 'Saison touristique';

export const FACTEURS_EVENEMENTS: Record<EvenementLocal, number> = {
  Aucun: 1.0,
  Ramadan: 1.35,
  'Aïd': 1.45,
  'Rentrée': 1.25,
  Soldes: 1.3,
  'Saison touristique': 1.2,
};

export interface ProduitPrevision {
  produit_id: string;
  nom: string;
  stock_actuel: number;
  ventes_moyennes_jour: number;
  historique_mois: number;
  fournisseur: string;
  delai_livraison_jours: number;
  jours_couverture: number;
  prix_vente_unitaire: number;
  cout_achat_unitaire: number;
}

export interface ForecastResult {
  produit_id: string;
  nom: string;
  evenement_local: EvenementLocal;
  horizon_jours: number;
  ventes_jour_ajustees: number;
  demande_prevue: number;
  stock_actuel: number;
  jours_stock_restants: number;
  quantite_a_commander: number;
  alerte_rupture: boolean;
}

export interface DecisionAnalysis {
  id: string;
  produit_id: string;
  nom: string;
  constat: string;
  action_recommandee: string;
  benefices_attendus: string;
  risques: string;
  niveau_confiance: ConfidenceLevel;
  statut: 'en_attente' | 'validee' | 'modifiee' | 'reportee';
}

export interface SimulationInput {
  produit_id: string;
  stock_actuel: number;
  ventes_moyennes_jour: number;
  tresorerie_actuelle: number;
  prix_vente_actuel: number;
  cout_achat_unitaire: number;
  nouvelle_quantite_achat: number;
  nouveau_prix_vente: number;
  horizon_jours: number;
}

export interface SimulationResult {
  stock_avant_jours: number;
  stock_apres_jours: number;
  marge_avant: number;
  marge_apres: number;
  cout_achat_total: number;
  tresorerie_avant: number;
  tresorerie_apres: number;
}

export const PRODUITS_PREVISION: ProduitPrevision[] = [
  {
    produit_id: 'X',
    nom: 'Produit X - Pack Essentiel',
    stock_actuel: 210,
    ventes_moyennes_jour: 35,
    historique_mois: 12,
    fournisseur: 'Fournisseur A',
    delai_livraison_jours: 4,
    jours_couverture: 8,
    prix_vente_unitaire: 60,
    cout_achat_unitaire: 40,
  },
  {
    produit_id: 'Y',
    nom: 'Produit Y - Coffret Famille',
    stock_actuel: 160,
    ventes_moyennes_jour: 20,
    historique_mois: 10,
    fournisseur: 'Fournisseur B',
    delai_livraison_jours: 5,
    jours_couverture: 10,
    prix_vente_unitaire: 95,
    cout_achat_unitaire: 65,
  },
  {
    produit_id: 'Z',
    nom: 'Produit Z - Accessoire Pro',
    stock_actuel: 45,
    ventes_moyennes_jour: 12,
    historique_mois: 6,
    fournisseur: 'Fournisseur C',
    delai_livraison_jours: 3,
    jours_couverture: 7,
    prix_vente_unitaire: 120,
    cout_achat_unitaire: 80,
  },
];

export const TRESORERIE_INITIALE = 50000;