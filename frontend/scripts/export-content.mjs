// Writes the public texts of the site to backend/data/site_content.json.
// Search and the assistant read that file. Needs Node 22.18 or newer (runs TypeScript directly).
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { PROJECTS, TOOLS } from '../src/modules/index.ts';

const root = path.resolve(import.meta.dirname, '..');
const json = async (file) => JSON.parse(await readFile(path.join(root, file), 'utf8'));
const entries = [];

for (const locale of ['de', 'en']) {
  const texts = await json(`messages/${locale}.json`);
  const fhe = (await json(`modules/fhe/messages/${locale}.json`)).Fhe;
  const add = (kind, href, title, ...body) => entries.push({ kind, locale, href, title, body: body.filter(Boolean).join(' ') });

  add('page', '/', texts.Index.about.eyebrow, texts.Index.about.shortBio, texts.Index.roles);
  add('page', '/cv', 'CV', locale === 'de' ? 'Lebenslauf: Ausbildung, Arbeit, Projekte und Auszeichnungen.' : 'Curriculum vitae: education, work, projects and awards.');
  for (const project of PROJECTS.filter((p) => p.status === 'live' && p.access === 'public')) {
    const story = texts.ProjectStories[project.slug]?.map((s) => `${s.title}: ${s.text}`) ?? [];
    const extra = project.slug === 'llm-mit-fhe' ? [fhe.subtitle, fhe.how1, fhe.how2, fhe.how3, fhe.hard, `${fhe.resultTitle}: ${fhe.result} ${fhe.r1} ${fhe.r1t}. ${fhe.r2} ${fhe.r2t}.`] : [];
    add('project', `/projects/${project.slug}`, project.title[locale], project.summary[locale], ...story, ...extra);
  }
  for (const tool of TOOLS.filter((m) => m.status === 'live' && m.access === 'public')) {
    if (tool.slug === 'schach') continue;
    add('tool', tool.paths[0], tool.title[locale], tool.summary[locale]);
  }
  add('tool', '/chess/analysis', texts.ChessPage.sections.analysisTitle, texts.ChessPage.sections.analysisDesc);
  add('tool', '/chess/puzzles', texts.ChessPage.sections.puzzlesTitle, texts.ChessPage.sections.puzzlesDesc);
}

await writeFile(path.join(root, '../backend/data/site_content.json'), `${JSON.stringify(entries, null, 2)}\n`);
console.log(`${entries.length} entries`);
