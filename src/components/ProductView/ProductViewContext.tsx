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
import { useNavigate } from 'react-router-dom';
import { type Product } from '../../data/products';
import { useProducts } from '../../lib/hooks/useLandingData';

type Ctx = {
  product: Product | null;
  openProduct: (id: string) => void;
  closeProduct: () => void;
  // Expone el elemento que abrió el ProductView para poder encadenar el foco
  // (p. ej. cuando "+ COTIZAR" cierra la vista y abre el drawer).
  getTriggerEl: () => HTMLElement | null;
};

const Ctx = createContext<Ctx | null>(null);

export function ProductViewProvider({ children }: { children: ReactNode }) {
  const { data: products = [] } = useProducts();
  const [id, setId] = useState<string | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const navigate = useNavigate();

  const openProduct = useCallback(
    (pid: string) => {
      const el = document.activeElement as HTMLElement | null;
      if (el && el !== document.body) returnFocusRef.current = el;
      setId(pid);
      // Refleja la ficha en la URL para poder compartir el enlace.
      const target = `/equipos/${pid}`;
      if (window.location.pathname !== target) {
        navigate(target);
      }
    },
    [navigate],
  );

  const closeProduct = useCallback(() => {
    setId(null);
    if (window.location.pathname.startsWith('/equipos/')) {
      navigate('/');
    }
  }, [navigate]);

  // Al cerrar, devolver el foco al elemento que lo tenía (tarjeta del
  // catálogo). Si el elemento ya no existe (p. ej. tras navegación),
  // simplemente no se hace nada.
  useEffect(() => {
    if (id !== null) return;
    const el = returnFocusRef.current;
    if (!el || typeof el.focus !== 'function') return;
    if (!document.contains(el)) return;
    const t = window.setTimeout(() => el.focus(), 0);
    return () => window.clearTimeout(t);
  }, [id]);

  const product = useMemo(
    () => (id ? products.find((p) => p.id === id) ?? null : null),
    [id, products],
  );

  const getTriggerEl = useCallback(() => returnFocusRef.current, []);

  const value = useMemo<Ctx>(
    () => ({ product, openProduct, closeProduct, getTriggerEl }),
    [product, openProduct, closeProduct, getTriggerEl],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProductView() {
  const ctx = useContext(Ctx);
  if (!ctx)
    throw new Error('useProductView debe usarse dentro de <ProductViewProvider>.');
  return ctx;
}
