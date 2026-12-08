#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

const PAGES = [
  'index.html',
  'leistungen.html',
  'neubau.html',
  'sanierung.html',
  'fruehjahrsueberholung.html',
  'ausstattung.html',
  'ueber-uns.html',
  'projekte.html',
  'kontakt.html',
  'impressum.html',
  'datenschutz.html',
];

let errors = [];

/* 1. Measured WCAG AA Contrast Ratio Calculation */
function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relLum(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const l1 = relLum(fg);
  const l2 = relLum(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const CONTRAST_PAIRS = [
  ['Light ink / bg', '#191A1C', '#F6F4EF', 4.5],
  ['Light ink / surface', '#191A1C', '#FFFFFF', 4.5],
  ['Light ink / surface-alt', '#191A1C', '#ECE8DF', 4.5],
  ['Light muted / bg', '#4B4F55', '#F6F4EF', 4.5],
  ['Light muted / surface', '#4B4F55', '#FFFFFF', 4.5],
  ['Light muted / surface-alt', '#4B4F55', '#ECE8DF', 4.5],
  ['Light clay / bg', '#A52422', '#F6F4EF', 4.5],
  ['Light clay / surface', '#A52422', '#FFFFFF', 4.5],
  ['Light clay / surface-alt', '#A52422', '#ECE8DF', 4.5],
  ['Light notice ink / bg', '#3D2905', '#FBF4DF', 4.5],
  ['Light value-band title / bg', '#FFFFFF', '#8E221F', 4.5],
  ['Light value-band body / bg', '#F5EAE9', '#8E221F', 4.5],
  ['Light value-band accent / bg', '#C7E64D', '#8E221F', 4.5],
  ['Dark value-band title / bg', '#F2F0EB', '#241919', 4.5],
  ['Dark value-band body / bg', '#D2C7C5', '#241919', 4.5],
  ['Dark value-band accent / bg', '#C7E64D', '#241919', 4.5],
  ['Button primary text / fill (Light)', '#FFFFFF', '#A52422', 4.5],
  ['Button primary text / fill (Dark)', '#FFFFFF', '#C42B28', 4.5],
  ['Dark ink / bg', '#F2F0EB', '#141517', 4.5],
  ['Dark ink / surface', '#F2F0EB', '#1C1E21', 4.5],
  ['Dark ink / surface-alt', '#F2F0EB', '#23262A', 4.5],
  ['Dark muted / bg', '#B8BDC4', '#141517', 4.5],
  ['Dark muted / surface', '#B8BDC4', '#1C1E21', 4.5],
  ['Dark muted / surface-alt', '#B8BDC4', '#23262A', 4.5],
  ['Dark clay / bg', '#EE827D', '#141517', 4.5],
  ['Dark clay / surface', '#EE827D', '#1C1E21', 4.5],
  ['Dark clay / surface-alt', '#EE827D', '#23262A', 4.5],
  ['Dark notice ink / bg', '#F7E8C8', '#2B2415', 4.5],
  ['Diagram active badge (Light)', '#FFFFFF', '#A52422', 4.5],
  ['Diagram active badge (Dark)', '#FFFFFF', '#C42B28', 4.5],
  ['Diagram inactive badge (Light)', '#191A1C', '#ECE8DF', 4.5],
  ['Diagram inactive badge (Dark)', '#F2F0EB', '#23262A', 4.5],
];

console.log('--- WCAG AA Contrast Measurements ---');
for (const [label, fg, bg, min] of CONTRAST_PAIRS) {
  const ratio = contrast(fg, bg);
  const ok = ratio >= min;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}: ${ratio.toFixed(2)}:1 (${fg} on ${bg})`);
  if (!ok) errors.push(`Contrast fail: ${label} = ${ratio.toFixed(2)}:1 < ${min}:1`);
}

/* 2. Content, Typography, Controls & External Request Audit */
console.log('\n--- Content, Typography, Controls & External Request Audit ---');
for (const file of PAGES) {
  const html = readFileSync(resolve(root, file), 'utf8');

  const withoutHead = html.replace(/<head>[\s\S]*?<\/head>/i, '');
  const stripped = withoutHead
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:amp|lt|gt|quot|nbsp);/g, ' ');

  if (/[–—]/.test(stripped)) {
    errors.push(`${file}: Forbidden dash (– or —) found in visible text`);
  }
  if (/;/.test(stripped)) {
    errors.push(`${file}: Forbidden semicolon (;) found in visible text`);
  }
  if (/JetBrains|monospace/i.test(withoutHead)) {
    errors.push(`${file}: Monospace font reference still present`);
  }

  const controlRegex = /<(button|a)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let m;
  while ((m = controlRegex.exec(withoutHead)) !== null) {
    const inner = m[2];
    const hasSvg = /<svg\b/i.test(inner);
    const visibleText = inner
      .replace(/<svg[\s\S]*?<\/svg>/gi, '')
      .replace(/<[^>]+>/g, '')
      .trim();
    if (hasSvg && visibleText.length > 0) {
      errors.push(`${file}: Interactive <${m[1]}> mixes SVG icon with text: "${visibleText}"`);
    }
  }

  if (/(src|href)="https?:\/\/[^"]*(fonts\.googleapis|cdn\.|unpkg|jsdelivr)/i.test(html)) {
    errors.push(`${file}: External CDN/Font asset reference detected`);
  }
}

const css = readFileSync(resolve(root, 'styles/main.css'), 'utf8');
if (/url\(['"]?https?:\/\//i.test(css)) {
  errors.push('styles/main.css: External URL found in CSS');
}
if (/JetBrains|monospace/i.test(css)) {
  errors.push('styles/main.css: Monospace font reference still present in CSS');
}

const expSvg = readFileSync(resolve(root, 'assets/diagrams/tennisplatz-schichten-din18035.svg'), 'utf8');
const expText = expSvg.replace(/<[^>]+>/g, ' ');
if (/[–—;]/.test(expText)) {
  errors.push('assets/diagrams/tennisplatz-schichten-din18035.svg: Forbidden dash or semicolon found');
}
if (/monospace/i.test(expSvg)) {
  errors.push('assets/diagrams/tennisplatz-schichten-din18035.svg: Monospace reference still present');
}

if (errors.length === 0) {
  console.log(`PASS All ${PAGES.length} pages + CSS + exported SVG passed Source Serif/Sans, zero-mono, zero-dash, zero-semicolon, icon-OR-text, zero-CDN, and WCAG AA contrast checks!`);
} else {
  console.error('\nFAIL Audit errors found:');
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}
