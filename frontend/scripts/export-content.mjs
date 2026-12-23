// Writes the public texts that are not in the database to backend/data/site_content.json.
// Search and the assistant read that file. Needs Node 22.18 or newer (runs TypeScript directly).
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { buildNav, flatten } from '../src/lib/navigation.ts';

const root = path.resolve(import.meta.dirname, '..');
const json = async (file) => JSON.parse(await readFile(path.join(root, file), 'utf8'));
const pages = flatten(buildNav([])).filter((n) => !n.draft && !n.access && n.href !== '/projects');
const CONTACT = {
  de: 'Kontakt: E-Mail an qingzhi1002@gmail.com, außerdem GitHub und LinkedIn.',
  en: 'Contact: email qingzhi1002@gmail.com, also GitHub and LinkedIn.',
};
const entries = [];

for (const locale of ['de', 'en']) {
  const { Home, CV } = await json(`messages/${locale}.json`);
  const { Fhe } = await json(`modules/fhe/messages/${locale}.json`);
  const more = {
    '/': [Home.lead, Home.about1, Home.about2, Home.about3, CONTACT[locale]],
    '/cv': [CV.profile, `${CV.skillsTitle}: ${CV.skills}.`, `${CV.languagesTitle}: ${CV.languages}.`],
  };
  for (const { href, label, hint } of pages) {
    entries.push({ kind: 'page', locale, href, title: href === '/' ? Home.aboutTitle : label[locale], body: [`${hint[locale]}.`, ...(more[href] ?? [])].join(' ') });
  }
  entries.push({
    kind: 'project', locale, href: '/projects/llm-mit-fhe', title: Fhe.title,
    body: [Fhe.how1, Fhe.how2, Fhe.how3, Fhe.hard, `${Fhe.resultTitle}: ${Fhe.result} ${Fhe.r1} ${Fhe.r1t}. ${Fhe.r2} ${Fhe.r2t}.`].join(' '),
  });
}

await writeFile(path.join(root, '../backend/data/site_content.json'), `${JSON.stringify(entries, null, 1)}\n`);
console.log(`${entries.length} entries`);
