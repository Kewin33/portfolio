import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { CV_LINKS } from '../src/content/cvLinks.ts';

const read = (file: string) => readFile(new URL(`../${file}`, import.meta.url), 'utf8');
const site = JSON.parse(await read('src/content/site.json'));
const [de, en] = await Promise.all(['de', 'en'].map(async (l) => JSON.parse(await read(`messages/${l}.json`)).CV));

test('every CV entry has its text in both languages', () => {
  for (const e of site.events) {
    assert.ok(e.title && e.titleDe, e.id);
    assert.equal(Boolean(e.description), Boolean(e.descriptionDe), e.title);
  }
  const keys = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v).map((x) => `${k}.${x}`) : [k]));
  assert.deepEqual(keys(de).sort(), keys(en).sort());
});

test('linked entries and their project pages exist', () => {
  for (const [id, slug] of Object.entries(CV_LINKS)) {
    assert.ok(site.events.some((e: { id: string }) => e.id === id), id);
    assert.ok(site.projects.some((p: { slug: string }) => p.slug === slug), slug);
  }
});

test('no phone number in the public texts', () => {
  assert.doesNotMatch(JSON.stringify([site.events, de, en]), /\+49|\b0?1[567]\d[ /-]?\d{6,}/);
});
