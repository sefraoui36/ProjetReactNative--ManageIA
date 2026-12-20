export type UserRole = 'manager' | 'responsable_achats' | 'commercial';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthSession {
  token: string;
  user: UserProfile;
}
