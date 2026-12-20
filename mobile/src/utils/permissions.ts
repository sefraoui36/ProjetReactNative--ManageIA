import type { UserRole } from '../types/auth';

export type AppSection =
  | 'dashboard'
  | 'sales'
  | 'purchases'
  | 'forecasts'
  | 'decisions'
  | 'team'
  | 'agent';

const ROLE_SECTIONS: Record<UserRole, AppSection[]> = {
  manager: ['dashboard', 'sales', 'purchases', 'forecasts', 'decisions', 'team', 'agent'],
  responsable_achats: ['dashboard', 'purchases', 'forecasts', 'decisions', 'agent'],
  commercial: ['dashboard', 'sales', 'team', 'agent'],
};

export function canAccessSection(role: UserRole, section: AppSection): boolean {
  return ROLE_SECTIONS[role].includes(section);
}
