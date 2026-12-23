export type AlertType = "rupture_probable" | "baisse_ventes" | "retard_fournisseur";
export type AlertSeverity = "critique" | "elevee" | "moyenne";

export interface DashboardKpi {
  label: string;
  value: string;
  trend: string;
  positive: boolean;
}

export interface AlertItem {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  produit: string;
  constat: string;
  date: string;
  read: boolean;
}

export interface CsvPreviewRow {
  produit: string;
  stock_actuel: number;
  ventes_jour_moy: number;
  fournisseur: string;
}

export const DASHBOARD_KPIS: DashboardKpi[] = [
  { label: "Chiffre d'affaires", value: "148 500 DH", trend: "+12%", positive: true },
  { label: "Ventes", value: "1 240 unités", trend: "+8%", positive: true },
  { label: "Achats", value: "62 300 DH", trend: "-4%", positive: true },
  { label: "Stock disponible", value: "3 410 unités", trend: "3 alertes", positive: false },
];

export const MOCK_ALERTS: AlertItem[] = [
  {
    id: "alert-1",
    type: "rupture_probable",
    severity: "critique",
    title: "Rupture probable",
    produit: "Produit X",
    constat: "Stock = 210 unités (6 jours de vente, ventes moy. : 35/j). Délai fournisseur : 4 j.",
    date: "Aujourd'hui • 09:15",
    read: false,
  },
  {
    id: "alert-2",
    type: "baisse_ventes",
    severity: "elevee",
    title: "Baisse des ventes",
    produit: "Produit Y",
    constat: "Variation de -24% cette semaine par rapport à la semaine précédente.",
    date: "Aujourd'hui • 08:30",
    read: false,
  },
  {
    id: "alert-3",
    type: "retard_fournisseur",
    severity: "moyenne",
    title: "Retard fournisseur",
    produit: "Produit Z",
    constat: "Retard de 2 jours chez Fournisseur A sur la commande #CMD-204.",
    date: "Hier • 17:45",
    read: true,
  },
];

export const SIMULATED_CSV_ROWS: CsvPreviewRow[] = [
  { produit: "Produit X", stock_actuel: 210, ventes_jour_moy: 35, fournisseur: "Fournisseur A" },
  { produit: "Produit Y", stock_actuel: 540, ventes_jour_moy: 18, fournisseur: "Fournisseur B" },
  { produit: "Produit Z", stock_actuel: 95, ventes_jour_moy: 20, fournisseur: "Fournisseur A" },
];
