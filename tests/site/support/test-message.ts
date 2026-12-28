/**
 * Resolve a UI string from the pinned api/v1 message catalogs in tests.
 * Mirrors src/web/shared/i18n/test-message.ts in remakelive-studio.
 */
import { hostMessages, messageCatalogs, type CatalogTree } from '../../../docs/.vizepress/theme/demo/catalog.ts';

type Tree = CatalogTree;

function leaf(value: unknown, key: string): string | undefined {
  let node = value;
  for (const segment of key.split('.')) {
    if (!node || typeof node !== 'object') return undefined;
    node = (node as Tree)[segment];
  }
  return typeof node === 'string' ? node : undefined;
}

/** Pick the first plural form; tests assert on presence, not grammar. */
function plural(text: string, count?: number): string {
  const forms = text.split('|');
  if (forms.length === 1 || count === undefined) return forms[0] ?? text;
  return forms[Math.min(count, forms.length - 1)] ?? text;
}

export function testMessage(locale: string, key: string, params: Record<string, string | number> = {}): string {
  const value = leaf(messageCatalogs[locale], key) ?? hostMessages[locale]?.[key] ?? leaf(messageCatalogs.en, key);
  if (value === undefined) throw new Error(`Missing i18n key in test: ${key} (${locale})`);
  const count = typeof params.count === 'number' ? params.count : undefined;
  return plural(value, count)
    .replace(/\{'([^']*)'\}/g, (_match: string, literal: string) => literal)
    .replace(/\{(\w+)\}/g, (match: string, name: string) => (params[name] === undefined ? match : String(params[name])));
}

/** `t(key)` bound to one locale (English by default). */
export function translator(locale = 'en'): (key: string, params?: Record<string, string | number>) => string {
  return (key, params) => testMessage(locale, key, params);
}
