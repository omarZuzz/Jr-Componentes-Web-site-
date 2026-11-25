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
import {
  BRANCHES,
  MODALITIES,
  type Branch,
  type Modality,
  type QuoteItem,
} from './types';

type Ctx = {
  open: boolean;
  items: QuoteItem[];
  modality: Modality | null;
  branch: Branch | null;
  highlightKey: string | null;
  openQuote: (returnFocusEl?: HTMLElement | null) => void;
  closeQuote: () => void;
  addItem: (productId: string, returnFocusEl?: HTMLElement | null) => void;
  removeItem: (key: string) => void;
  clear: () => void;
  setModality: (m: Modality) => void;
  setBranch: (b: Branch) => void;
};

const QuoteCtx = createContext<Ctx | null>(null);

const STORAGE_KEY = 'jr-quote-v1';

type Persisted = {
  items: QuoteItem[];
  modality: Modality | null;
  branch: Branch | null;
};

function readStored(): Persisted {
  const empty: Persisted = { items: [], modality: null, branch: null };
  if (typeof localStorage === 'undefined') return empty;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    // La validacion contra el catalogo se hace perezosamente al renderizar
    // la lista (el QuoteDrawer filtra los items que no resuelvan a un
    // producto actual). Asi evitamos depender aqui del catalogo asincrono.
    const items = Array.isArray(parsed.items)
      ? (parsed.items as unknown[])
          .map((raw) => {
            if (!raw || typeof raw !== 'object') return null;
            const r = raw as { key?: unknown; productId?: unknown };
            if (typeof r.key !== 'string' || typeof r.productId !== 'string') {
              return null;
            }
            return { key: r.key, productId: r.productId } as QuoteItem;
          })
          .filter((x): x is QuoteItem => x !== null)
      : [];
    const modality =
      typeof parsed.modality === 'string' &&
      (MODALITIES as string[]).includes(parsed.modality)
        ? (parsed.modality as Modality)
        : null;
    const branch =
      typeof parsed.branch === 'string' &&
      (BRANCHES as string[]).includes(parsed.branch)
        ? (parsed.branch as Branch)
        : null;
    return { items, modality, branch };
  } catch {
    return empty;
  }
}

export function QuoteProvider({ children }: { children: ReactNode }) {
  const initial = readStored();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<QuoteItem[]>(initial.items);
  const [modality, setModality] = useState<Modality | null>(initial.modality);
  const [branch, setBranch] = useState<Branch | null>(initial.branch);
  const [highlightKey, setHighlightKey] = useState<string | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  // Persistencia: solo lista, modalidad y sucursal. Los datos personales
  // del formulario NO se guardan.
  useEffect(() => {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ items, modality, branch }),
      );
    } catch {
      // silencioso: cuota llena o storage deshabilitado
    }
  }, [items, modality, branch]);

  const captureReturnFocus = useCallback((override?: HTMLElement | null) => {
    if (override && document.contains(override)) {
      returnFocusRef.current = override;
      return;
    }
    const el = document.activeElement as HTMLElement | null;
    if (el && el !== document.body) returnFocusRef.current = el;
  }, []);

  const openQuote = useCallback(
    (returnFocusEl?: HTMLElement | null) => {
      captureReturnFocus(returnFocusEl ?? undefined);
      setOpen(true);
    },
    [captureReturnFocus],
  );

  const closeQuote = useCallback(() => {
    setOpen(false);
  }, []);

  // Al cerrar, devolvemos el foco al último elemento que lo tenía antes de
  // abrir (por ejemplo, la tarjeta de producto en el catálogo). Si ya no
  // existe en el DOM (p. ej. estaba en la ProductView ya cerrada), no se
  // intenta nada: el ProductView al desmontarse ya devolvió el foco a su
  // propio disparador.
  useEffect(() => {
    if (open) return;
    const el = returnFocusRef.current;
    if (!el || typeof el.focus !== 'function') return;
    if (!document.contains(el)) return;
    // Un microtask doble asegura que el drawer haya terminado de desmontar
    // antes de intentar restaurar el foco.
    const t = window.setTimeout(() => el.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open]);

  const addItem = useCallback(
    (productId: string, returnFocusEl?: HTMLElement | null) => {
      captureReturnFocus(returnFocusEl ?? undefined);
      setItems((prev) => {
        const existing = prev.find((it) => it.productId === productId);
        if (existing) {
          setHighlightKey(existing.key);
          const k = existing.key;
          setTimeout(
            () => setHighlightKey((cur) => (cur === k ? null : cur)),
            1000,
          );
          return prev;
        }
        const key = `${productId}-${Date.now().toString(36)}`;
        return [...prev, { key, productId }];
      });
      setOpen(true);
    },
    [captureReturnFocus],
  );

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((it) => it.key !== key));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<Ctx>(
    () => ({
      open,
      items,
      modality,
      branch,
      highlightKey,
      openQuote,
      closeQuote,
      addItem,
      removeItem,
      clear,
      setModality,
      setBranch,
    }),
    [
      open,
      items,
      modality,
      branch,
      highlightKey,
      openQuote,
      closeQuote,
      addItem,
      removeItem,
      clear,
    ],
  );

  return <QuoteCtx.Provider value={value}>{children}</QuoteCtx.Provider>;
}

export function useQuote() {
  const ctx = useContext(QuoteCtx);
  if (!ctx) throw new Error('useQuote debe usarse dentro de <QuoteProvider>.');
  return ctx;
}
