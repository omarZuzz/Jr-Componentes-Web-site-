// Forma compartida de la sesion entre el backend mock y Supabase Auth.
// Cuando conectemos Supabase, el adaptador llenara estos mismos campos a
// partir de auth.getUser() + admins.role, de modo que ProtectedRoute,
// AdminProvider y useAdmin no cambian.

export type AdminRole = 'admin' | 'editor';

export type AdminUser = {
  id: string;
  email: string;
  display_name: string | null;
  role: AdminRole;
};

export type Session = {
  user: AdminUser;
  // Marca de tiempo (ms) en que la sesion expira. El mock usa 7 dias.
  expires_at: number;
};

export type AuthAdapter = {
  getSession(): Promise<Session | null>;
  signIn(email: string, password: string): Promise<Session>;
  signOut(): Promise<void>;
  // Para que el AdminProvider se mantenga sincronizado entre pestanas.
  subscribe(cb: (s: Session | null) => void): () => void;
};

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}
