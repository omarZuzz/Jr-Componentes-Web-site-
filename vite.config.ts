import { defineConfig, loadEnv, type ConfigEnv, type UserConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode, command }: ConfigEnv): UserConfig => {
  const env = loadEnv(mode, process.cwd(), '');
  const source = env.VITE_DATA_SOURCE;

  // Guard de build: produccion + fuente supabase exige las dos variables.
  if (command === 'build' && mode === 'production' && source === 'supabase') {
    const missing: string[] = [];
    if (!env.VITE_SUPABASE_URL)       missing.push('VITE_SUPABASE_URL');
    if (!env.VITE_SUPABASE_ANON_KEY)  missing.push('VITE_SUPABASE_ANON_KEY');
    if (missing.length > 0) {
      throw new Error(
        `[jr] VITE_DATA_SOURCE=supabase pero faltan: ${missing.join(', ')}. ` +
          'Define las variables en .env o cambia VITE_DATA_SOURCE a "mock".',
      );
    }
  }

  // En desarrollo, imprime que fuente se esta usando.
  if (command === 'serve') {
    const s = source === 'supabase' ? 'supabase' : 'mock';
    // eslint-disable-next-line no-console
    console.log(`\n[jr] Fuente de datos: ${s}\n`);
  }

  return {
    plugins: [react()],
    server: {
      port: 5173,
      host: true,
      allowedHosts: ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.io'],
    },
    preview: {
      port: 4173,
      host: true,
      allowedHosts: ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.io'],
    },
  };
});
