// Gera demo-dist/: a demonstração estática (mesmo motor e componentes do site; sem IA nem banco).
import { build } from 'esbuild';
import { execSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
rmSync('demo-dist', { recursive: true, force: true });
mkdirSync('demo-dist/fonts', { recursive: true });
await build({
  entryPoints: ['demo/main.tsx'], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: 'demo-dist/app.js', jsx: 'automatic',
  alias: { 'next/link': './demo/shims/link.tsx', 'server-only': './tests/server-only-stub.ts' },
  define: { 'process.env.NEXT_PUBLIC_ASSET_BASE': '"./"', 'process.env.NODE_ENV': '"production"' },
  tsconfig: 'tsconfig.json', logLevel: 'warning',
});
execSync('npx @tailwindcss/cli -i src/app/globals.css -o demo-dist/tw.css --minify', { stdio: 'inherit' });
let fonts = '';
for (const w of [400, 500, 600, 700, 800]) {
  cpSync(`node_modules/@fontsource/poppins/files/poppins-latin-${w}-normal.woff2`, `demo-dist/fonts/poppins-${w}.woff2`);
  fonts += `@font-face{font-family:Poppins;font-style:normal;font-display:swap;font-weight:${w};src:url(fonts/poppins-${w}.woff2) format('woff2')}`;
}
writeFileSync('demo-dist/app.css', fonts + readFileSync('demo-dist/tw.css', 'utf8'));
rmSync('demo-dist/tw.css');
cpSync('public/brand', 'demo-dist/brand', { recursive: true });
cpSync('src/app/icon.svg', 'demo-dist/icon.svg');
cpSync('demo/index.html', 'demo-dist/index.html');
console.log('demo-dist pronto');
