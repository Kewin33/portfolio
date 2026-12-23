export type Access = 'public' | 'helper' | 'friend' | 'admin';

const RANK: Record<string, number> = { public: 0, pending: 0, global: 1, helper: 1, friend: 2, admin: 3 };

/** Display only. The backend checks every protected request again. */
export function hasAccess(role: string | null | undefined, needed: Access = 'public'): boolean {
  return (RANK[role ?? 'public'] ?? 0) >= RANK[needed];
}
