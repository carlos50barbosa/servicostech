// Gera o HTML final autônomo (logos embutidas em base64).
// Uso:  node marketing/build-reel.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

const dataUri = (rel) => {
  const buf = readFileSync(resolve(root, rel));
  return `data:image/png;base64,${buf.toString('base64')}`;
};

const tpl = readFileSync(resolve(here, 'reel.template.html'), 'utf8');

const out = tpl
  .replace('__LOGO_AZUL__',   dataUri('assets/logo-azul.png'))
  .replace('__LOGO_BRANCA__', dataUri('assets/logo-branca.png'));

const dest = resolve(here, 'reel-servicostech.html');
writeFileSync(dest, out, 'utf8');
console.log('OK ->', dest, `(${(out.length/1024).toFixed(0)} KB)`);
