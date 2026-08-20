// Renderiza slide-*.html -> slide-*.png (1080x1350) usando o Chrome/Edge headless.
// Uso:  node assets/posts/carrossel-criacao-sites/render.mjs
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));

const CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
];
const browser = CANDIDATES.find(existsSync);
if (!browser) {
  console.error('Chrome/Edge não encontrado. Instale o Chrome ou ajuste CANDIDATES.');
  process.exit(1);
}
console.log('Navegador:', browser);

const TOTAL = 5;
for (let n = 1; n <= TOTAL; n++) {
  const html = resolve(here, `slide-${n}.html`).replace(/\\/g, '/');
  const png = resolve(here, `slide-${n}.png`).replace(/\\/g, '/');
  execFileSync(browser, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1080,1350',
    '--virtual-time-budget=6000',
    `--screenshot=${png}`,
    `file:///${html}`,
  ], { stdio: 'ignore' });
  console.log('PNG ->', `slide-${n}.png`);
}
console.log(`\n${TOTAL} slides renderizados (1080x1350).`);
