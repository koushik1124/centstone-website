import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { emptyFilters, searchJobs } from '../../src/lib/job-search.ts';

const { jobs } = JSON.parse(readFileSync(new URL('../../src/content/careers.json', import.meta.url)));
const search = (filters = {}, page = 1) => searchJobs(jobs, { ...emptyFilters, ...filters }, page);

test('three ordered pages cover every snapshot record once', () => {
  const pages = [1, 2, 3].map(n => search({}, n));
  assert.equal(new Set(jobs.map(j => j.id)).size, 24);
  assert.deepEqual(pages.map(p => p.items.length), [8, 8, 8]);
  assert.deepEqual(pages.flatMap(p => p.items), jobs);
  assert.equal(search({}, 0).page, 1);
  assert.equal(search({}, 4).page, 3);
});

test('partial keywords ignore case and redundant spaces', () => {
  assert.equal(search({ keyword: '  REGist   LABor ' }).total, 2);
  assert.equal(search({ keyword: '   ' }).total, 24);
});

test('location accepts state or city and state, and filters combine', () => {
  assert.equal(search({ location: ' az ' }).total, 3);
  assert.equal(search({ location: 'Fort Defiance, AZ' }).total, 2);
  assert.deepEqual(search({ keyword: 'float', location: 'AZ', type: 'Travel contract' }).items, [jobs[4]]);
  assert.equal(search({ type: 'Contract' }).total, 6);
});

test('filtered pagination preserves criteria and clamps out-of-range pages', () => {
  const result = search({ type: 'Permanent' }, 3);
  assert.equal(result.page, 2);
  assert.equal(result.items.length, 6);
  assert.ok(result.items.every(j => j.type === 'Permanent'));
});

test('no matches return no pages and clearing restores all results', () => {
  assert.deepEqual(search({ location: 'NY', type: 'Travel contract' }), {
    total: 0, pages: 0, page: 1, start: 0, items: [],
  });
  assert.equal(search(emptyFilters).total, 24);
});
