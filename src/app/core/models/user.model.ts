export type UserRole = 'owner' | 'admin' | 'member';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  tenantId: string;
  role: UserRole;
}
