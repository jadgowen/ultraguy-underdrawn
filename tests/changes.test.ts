import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CHANGES } from '../src/ui/changes';
describe('what\'s new', () => {
  it('has the newest version in it, at the top', () => { const all = [...readFileSync('docs/progress.md', 'utf8').matchAll(/^\*\*Version (\d+)/gm)].map((m) => +m[1]); expect(CHANGES[0].v).toBe(String(Math.max(...all))); });
  it('goes back in order, and says something about each', () => { const v = CHANGES.map((c) => parseInt(c.v)); for (let i = 1; i < v.length; i++) expect(v[i]).toBeLessThan(v[i - 1]); for (const c of CHANGES) { expect(c.did.length).toBeGreaterThan(0); expect(c.date).toMatch(/^\d+ \w+ \d{4}$/); } });
});
