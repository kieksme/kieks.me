import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

const root = process.cwd();
const utility = 'text-[clamp(2.25rem,4.5vw,4rem)]';
let css = '';

beforeAll(() => {
  // Build the utilities with the real config, exactly as the site does.
  css = execFileSync(
    'node',
    ['node_modules/tailwindcss/lib/cli.js', '--input', '-', '--config', 'tailwind.config.js'],
    {
      cwd: root,
      input: '@tailwind utilities;',
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore'],
    }
  );
}, 60_000);

describe('Tailwind and the UI library', () => {
  it('uses a class that only the library contains', () => {
    const inSite = readdirSync(join(root, 'src'), { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.(astro|ts|tsx|md|mdx)$/.test(file))
      .some((file) => readFileSync(join(root, 'src', file), 'utf8').includes(utility));
    expect(inSite).toBe(false);
  });

  it('generates the heading size used inside the library', () => {
    // If the library moves its files, large headings silently fall back to 16px.
    expect(css).toContain('font-size: clamp(2.25rem,4.5vw,4rem)');
  });
});
