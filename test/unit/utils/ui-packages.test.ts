import { describe, expect, it } from 'vitest';
import pkg from '../../../package.json';
import dependabot from 'js-yaml';
import { readFileSync } from 'node:fs';

const uiDependencies = Object.keys(pkg.dependencies).filter((name) => name.startsWith('@kieksme/kieksme-'));
const config = dependabot.load(readFileSync(new URL('../../../.github/dependabot.yml', import.meta.url), 'utf8')) as {
  updates: {
    package_ecosystem?: string;
    'package-ecosystem'?: string;
    ignore?: { 'dependency-name': string; 'update-types'?: string[] }[];
  }[];
};

describe('kieks.me UI packages', () => {
  it('are pinned to exact npm versions', () => {
    expect(uiDependencies.length).toBeGreaterThan(0);
    for (const name of uiDependencies)
      expect(pkg.dependencies[name as keyof typeof pkg.dependencies]).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('let Dependabot open minor and patch PRs for UI packages without ignoring them', () => {
    const npm = config.updates.find((update) => (update['package-ecosystem'] ?? update.package_ecosystem) === 'npm');
    expect(npm?.ignore ?? []).not.toContainEqual(expect.objectContaining({ 'dependency-name': '@kieksme/*' }));
    const group = (npm as { groups?: Record<string, { patterns?: string[]; 'update-types'?: string[] }> })?.groups?.[
      'kieks-me-ui'
    ];
    expect(group?.patterns).toContain('@kieksme/*');
    expect(group?.['update-types']).toEqual(expect.arrayContaining(['minor', 'patch']));
  });
});
