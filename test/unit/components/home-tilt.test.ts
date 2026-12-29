import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import Tilt from '../../../src/components/ui/atoms/Tilt.astro';

describe('Tilt', () => {
  it('rests at the given angle and renders its content visible', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Tilt, { props: { angle: -1.5 }, slots: { default: 'Karte' } });
    expect(html).toContain('--tilt: -1.5deg;');
    expect(html).toContain('Karte');
    // Only the script may hide a card, never the server output.
    expect(html).not.toContain('data-tilt="waiting"');
  });
});
