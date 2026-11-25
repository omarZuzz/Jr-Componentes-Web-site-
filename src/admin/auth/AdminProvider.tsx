import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { getAuthAdapter } from './index';
import type { AuthAdapter, Session } from './types';

type Status = 'loading' | 'authed' | 'anon';

type Ctx = {
  status: Status;
  session: Session | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AdminCtx = createContext<Ctx | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [session, setSession] = useState<Session | null>(null);
  const adapterRef = useRef<AuthAdapter | null>(null);

  useEffect(() => {
    let cancelled = false;
    let unsub: (() => void) | null = null;

    (async () => {
      const adapter = await getAuthAdapter();
      if (cancelled) return;
      adapterRef.current = adapter;
      const s = await adapter.getSession();
      if (cancelled) return;
      setSession(s);
      setStatus(s ? 'authed' : 'anon');
      unsub = adapter.subscribe((next) => {
        setSession(next);
        setStatus(next ? 'authed' : 'anon');
      });
    })();

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const adapter = adapterRef.current ?? (await getAuthAdapter());
    const s = await adapter.signIn(email, password);
    setSession(s);
    setStatus('authed');
  }, []);

  const signOut = useCallback(async () => {
    const adapter = adapterRef.current ?? (await getAuthAdapter());
    await adapter.signOut();
    setSession(null);
    setStatus('anon');
  }, []);

  const value = useMemo<Ctx>(
    () => ({ status, session, signIn, signOut }),
    [status, session, signIn, signOut],
  );

  return <AdminCtx.Provider value={value}>{children}</AdminCtx.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminCtx);
  if (!ctx) throw new Error('useAdmin debe usarse dentro de <AdminProvider>.');
  return ctx;
}
