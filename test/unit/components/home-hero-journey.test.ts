import { access, readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const root = new URL('../../../', import.meta.url);
const read = (path: string) => readFile(new URL(path, root), 'utf8');

describe('home page hero journey', () => {
  it('no longer references the open source and CSP sections', async () => {
    const page = await read('src/pages/index.astro');
    expect(page).not.toContain('/projekte/mcp-server');
    expect(page).not.toContain('/csp');
    expect(page).not.toContain('RepoRow');
  });

  it('keeps the booking call to action in the hero fallback', async () => {
    const page = await read('src/pages/index.astro');
    expect(page).toContain('BOOKING_URL');
    expect(page).toContain('Erstgespräch buchen');
    expect(page).toContain('id="leistungen"');
  });

  it('keeps the CSP and MCP server pages', async () => {
    await expect(access(new URL('src/pages/csp.astro', root))).resolves.toBeUndefined();
    await expect(access(new URL('src/pages/projekte/mcp-server.astro', root))).resolves.toBeUndefined();
  });
});
