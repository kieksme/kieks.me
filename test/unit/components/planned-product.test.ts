import { describe, expect, it } from 'vitest';
import { productCopy, type Product } from '../../../src/content-model/product-copy';
import { STATIC_ROUTES } from '../../../src/i18n/routes';

const locales = ['de', 'en'] as const;
const products = Object.keys(productCopy) as Product[];

describe('planned product pages', () => {
  it('have a German and an English route', () => {
    for (const product of products) {
      expect(STATIC_ROUTES).toContainEqual({ de: `/${product}`, en: `/en/${product}` });
    }
  });

  it('have the same number of cards, steps and questions in both languages', () => {
    for (const product of products) {
      const [de, en] = locales.map((locale) => productCopy[product][locale]);
      for (const key of ['situations', 'features', 'steps', 'faqs'] as const) {
        expect(en[key].length, `${product}.${key}`).toBe(de[key].length);
      }
    }
  });

  it('link to the contact page of their own language', () => {
    for (const product of products) {
      expect(productCopy[product].de.contact).toBe('/kontakt');
      expect(productCopy[product].en.contact).toBe('/en/contact');
    }
  });
});
