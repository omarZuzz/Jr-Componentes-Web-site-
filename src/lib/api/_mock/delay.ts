import { MOCK_FAIL } from '../../dataSource';

/** Latencia aleatoria 300–800 ms para probar skeletons. */
export async function mockDelay(): Promise<void> {
  const ms = 300 + Math.floor(Math.random() * 500);
  await new Promise((r) => setTimeout(r, ms));
  if (MOCK_FAIL) {
    throw new Error('[mock] Error forzado por VITE_MOCK_FAIL=true');
  }
}
