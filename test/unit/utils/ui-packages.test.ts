import { describe, expect, it } from 'vitest';
import pkg from '../../../package.json';
import renovate from '../../../renovate.json';

const uiDependencies = Object.entries(pkg.dependencies).filter(([name]) => name.startsWith('@kieksme/kieksme-'));

describe('kieks.me UI packages', () => {
  it('come from the npm registry, because Renovate cannot update file: dependencies', () => {
    expect(uiDependencies.length).toBeGreaterThan(0);
    for (const [, range] of uiDependencies) expect(range).toMatch(/^\^?\d+\.\d+\.\d+$/);
  });

  it('are all covered by every Renovate package rule', () => {
    for (const rule of renovate.packageRules) {
      expect(rule.matchPackageNames).toEqual(expect.arrayContaining(uiDependencies.map(([name]) => name)));
    }
  });
});
