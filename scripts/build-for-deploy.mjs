// Build el SPA en modo production y escribe el resultado directo en
// backend/public/app/ para que el commit lo lleve a Hostinger via Git
// integration (monorepo: frontend en raiz, Laravel en backend/).
//
// Uso:  npm run build:deploy

import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { existsSync, mkdirSync } from 'node:fs';

const outDir = resolve(process.cwd(), 'backend', 'public', 'app');
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

const env = { ...process.env, VITE_BUILD_OUT_DIR: outDir };
console.log(`[build:deploy] Compilando SPA a ${outDir}`);

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: true, env });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

run('tsc', ['-b']);
run('vite', ['build', '--mode', 'production']);

console.log('[build:deploy] Listo. Commitea backend/public/app/ y haz push.');
