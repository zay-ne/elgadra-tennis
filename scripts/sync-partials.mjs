#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

const PAGES = [
  {
    file: 'index.html',
    title: 'Akram Elgadra Tennisplatz Service | Tennisplatzbau in Bonn',
    description:
      'Neubau, Grundinstandsetzung, Frühjahrsüberholung, Drainagen, Beregnung und Zaunanlagen für Ziegelmehl Tennisplätze in Bonn.',
  },
  {
    file: 'leistungen.html',
    title: 'Leistungen | Akram Elgadra Tennisplatz Service',
    description:
      'Übersicht aller Leistungen von Akram Elgadra Tennisplatz Service für Vereinsplätze, Schulanlagen, Privatplätze und Gartenprojekte.',
  },
  {
    file: 'neubau.html',
    title: 'Neubau aus Ziegelmehl | Akram Elgadra Tennisplatz Service',
    description:
      'Neubau von Tennisplätzen aus Ziegelmehl, professionell geplant und umgesetzt von Akram Elgadra in Bonn.',
  },
  {
    file: 'sanierung.html',
    title: 'Grundinstandsetzung und Teilreparaturen | Akram Elgadra Tennisplatz Service',
    description:
      'Grundinstandsetzung, Komplettsanierungen und Teilreparaturen stark beanspruchter Bereiche wie Grundlinien und T-Linien.',
  },
  {
    file: 'fruehjahrsueberholung.html',
    title: 'Frühjahrsüberholung | Akram Elgadra Tennisplatz Service',
    description:
      'Frühjahrsüberholungen für Ziegelmehl Tennisplätze inklusive Abtrag und Neueinbau von Ziegelmehl.',
  },
  {
    file: 'ausstattung.html',
    title: 'Ausstattung, Pflege und Gartenbau | Akram Elgadra Tennisplatz Service',
    description:
      'Drainagen, Entwässerung, Beregnungsanlagen, Zaunanlagen, Tennisplatzzubehör, Pflegegeräte, Wartungstipps sowie Garten und Landschaftsbau.',
  },
  {
    file: 'ueber-uns.html',
    title: 'Über uns | Akram Elgadra Tennisplatz Service',
    description:
      'Über 30 Jahre Erfahrung im Tennisplatzbau, geprägt durch langjährige Tätigkeit bei Dieckmann Tennisplatzbau.',
  },
  {
    file: 'projekte.html',
    title: 'Unsere Arbeit | Akram Elgadra Tennisplatz Service',
    description:
      'Originalaufnahmen aus der Praxis von Akram Elgadra Tennisplatz Service in Bonn.',
  },
  {
    file: 'kontakt.html',
    title: 'Kontakt | Akram Elgadra Tennisplatz Service',
    description:
      'Kontakt zu Akram Elgadra Tennisplatz Service in Bonn per Telefon, WhatsApp, E-Mail oder Kontaktformular.',
  },
  {
    file: 'impressum.html',
    title: 'Impressum | Akram Elgadra Tennisplatz Service',
    description:
      'Pflichtangaben gemäß § 5 DDG für Akram Elgadra Tennisplatz Service in Bonn.',
  },
  {
    file: 'datenschutz.html',
    title: 'Datenschutzerklärung | Akram Elgadra Tennisplatz Service',
    description:
      'Hinweise zur Datenverarbeitung gemäß DSGVO, Server-Logfiles, Widerspruchsrecht und Profiling.',
  },
];

const SERVICE_SUBPAGES = new Set([
  'neubau.html',
  'sanierung.html',
  'fruehjahrsueberholung.html',
  'ausstattung.html',
]);

const headTpl = readFileSync(resolve(root, 'partials/head.html'), 'utf8').trim();
const headerTpl = readFileSync(resolve(root, 'partials/header.html'), 'utf8').trim();
const footerTpl = readFileSync(resolve(root, 'partials/footer.html'), 'utf8').trim();

function replaceBlock(html, marker, content) {
  const start = `<!-- SYNC:${marker}:START -->`;
  const end = `<!-- SYNC:${marker}:END -->`;
  const regex = new RegExp(`${start}[\\s\\S]*?${end}`, 'm');
  if (!regex.test(html)) {
    throw new Error(`Missing sync marker ${marker}`);
  }
  return html.replace(regex, `${start}\n${content}\n${end}`);
}

function markActiveNav(headerHtml, file) {
  let out = headerHtml.replace(
    new RegExp(`data-nav="${file.replace('.', '\\.')}"`, 'g'),
    `data-nav="${file}" aria-current="page"`
  );
  if (SERVICE_SUBPAGES.has(file)) {
    out = out.replace(
      'href="./leistungen.html" data-nav="leistungen.html"',
      'href="./leistungen.html" data-nav="leistungen.html" class="is-parent-active"'
    );
  }
  return out;
}

let updated = 0;
for (const page of PAGES) {
  const path = resolve(root, page.file);
  const original = readFileSync(path, 'utf8');
  const head = headTpl
    .replace('{{TITLE}}', page.title)
    .replace('{{DESCRIPTION}}', page.description);
  const header = markActiveNav(headerTpl, page.file);

  let next = replaceBlock(original, 'HEAD', head);
  next = replaceBlock(next, 'HEADER', header);
  next = replaceBlock(next, 'FOOTER', footerTpl);

  if (next !== original) {
    writeFileSync(path, next, 'utf8');
    updated++;
  }
}

console.log(`Synced partials across ${PAGES.length} pages (${updated} files updated).`);
