import { readFile, writeFile } from 'node:fs/promises';

const indexPath = new URL('../www/index.html', import.meta.url);
let html = await readFile(indexPath, 'utf8');
const bridgeTag = '<script src="js/mobile-biometric.js"></script>';

if (!html.includes(bridgeTag)) {
  const appScript = /<script\s+src=["']js\/app\.js(?:\?[^"']*)?["']\s*>\s*<\/script>/i;
  if (!appScript.test(html)) {
    throw new Error('No se encontró js/app.js en www/index.html para insertar la integración móvil.');
  }
  html = html.replace(appScript, `${bridgeTag}\n  $&`);
  await writeFile(indexPath, html);
}
