export interface Produit {
  id: string;
  nom: string;
  categorie: string;
  prixVente: number;
  coutAchat: number;
  quantiteVendue: number;
  stock: number;
  tendance: 'hausse' | 'baisse' | 'stable';
}

export interface Client {
  id: string;
  nom: string;
  ville: string;
  commandes: number;
  caTotal: number;
  margeGeneree: number;
  dernierAchat: string;
}

export interface Fournisseur {
  id: string;
  nom: string;
  categorie: string;
  coutTotal: number;
  commandes: number;
  delaiMoyenJours: number;
  statut: 'Fiable' | 'En retard' | 'À surveiller';
}

export interface TendanceMensuelle {
  mois: string;
  ventes: number;
  achats: number;
}

export const TENDANCES_MENSUELLES: TendanceMensuelle[] = [
  { mois: 'Jul', ventes: 42000, achats: 28000 },
  { mois: 'Aoû', ventes: 48500, achats: 31000 },
  { mois: 'Sep', ventes: 51000, achats: 33500 },
  { mois: 'Oct', ventes: 47000, achats: 29000 },
  { mois: 'Nov', ventes: 62000, achats: 38000 },
  { mois: 'Déc', ventes: 74500, achats: 44000 },
];

export const PRODUITS: Produit[] = [
  {
    id: 'P1',
    nom: 'Pack Solaire Pro',
    categorie: 'Énergie',
    prixVente: 450,
    coutAchat: 260,
    quantiteVendue: 120,
    stock: 18,
    tendance: 'hausse',
  },
  {
    id: 'P2',
    nom: 'Capteur Smart IoT',
    categorie: 'Électronique',
    prixVente: 180,
    coutAchat: 95,
    quantiteVendue: 210,
    stock: 42,
    tendance: 'hausse',
  },
  {
    id: 'P3',
    nom: 'Module Batterie 5kW',
    categorie: 'Énergie',
    prixVente: 1200,
    coutAchat: 890,
    quantiteVendue: 35,
    stock: 6,
    tendance: 'stable',
  },
  {
    id: 'P4',
    nom: 'Câblage Industriel 50m',
    categorie: 'Accessoires',
    prixVente: 85,
    coutAchat: 62,
    quantiteVendue: 95,
    stock: 110,
    tendance: 'baisse',
  },
];

export const CLIENTS: Client[] = [
  {
    id: 'C1',
    nom: 'Atelier Atlas SARL',
    ville: 'Casablanca',
    commandes: 14,
    caTotal: 68400,
    margeGeneree: 24200,
    dernierAchat: '2026-12-18',
  },
  {
    id: 'C2',
    nom: 'GreenTech Maroc',
    ville: 'Rabat',
    commandes: 9,
    caTotal: 45200,
    margeGeneree: 16800,
    dernierAchat: '2026-12-15',
  },
  {
    id: 'C3',
    nom: 'Énergie Doukkala',
    ville: 'El Jadida',
    commandes: 7,
    caTotal: 29800,
    margeGeneree: 10900,
    dernierAchat: '2026-12-10',
  },
];

export const FOURNISSEURS: Fournisseur[] = [
  {
    id: 'F1',
    nom: 'ElectroSupply Maghreb',
    categorie: 'Électronique',
    coutTotal: 54000,
    commandes: 18,
    delaiMoyenJours: 3,
    statut: 'Fiable',
  },
  {
    id: 'F2',
    nom: 'SolarParts Import',
    categorie: 'Énergie',
    coutTotal: 89500,
    commandes: 11,
    delaiMoyenJours: 9,
    statut: 'En retard',
  },
  {
    id: 'F3',
    nom: 'Câbles & Co',
    categorie: 'Accessoires',
    coutTotal: 19200,
    commandes: 8,
    delaiMoyenJours: 5,
    statut: 'À surveiller',
  },
];
