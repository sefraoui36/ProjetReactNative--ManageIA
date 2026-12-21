import { apiClient } from '../../services/api';
import {
  CLIENTS,
  Client,
  FOURNISSEURS,
  Fournisseur,
  PRODUITS,
  Produit,
  TENDANCES_MENSUELLES,
  TendanceMensuelle,
} from './mockData';

export interface VentesAchatsData {
  produits: Produit[];
  clients: Client[];
  fournisseurs: Fournisseur[];
  tendances: TendanceMensuelle[];
  isFromApi: boolean;
}

export async function fetchVentesAchats(): Promise<VentesAchatsData> {
  try {
    const [prodRes, clientRes, fournRes, tendRes] = await Promise.all([
      apiClient.get('/ventes/produits'),
      apiClient.get('/ventes/clients'),
      apiClient.get('/achats/fournisseurs'),
      apiClient.get('/ventes/tendances'),
    ]);

    return {
      produits: prodRes.data,
      clients: clientRes.data,
      fournisseurs: fournRes.data,
      tendances: tendRes.data,
      isFromApi: true,
    };
  } catch (error) {
    // Fallback to mock data until backend routes are ready
    return {
      produits: PRODUITS,
      clients: CLIENTS,
      fournisseurs: FOURNISSEURS,
      tendances: TENDANCES_MENSUELLES,
      isFromApi: false,
    };
  }
}
