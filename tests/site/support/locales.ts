import { docLocales } from '../../../docs/locales.ts';
import { demoLocales } from '../../../docs/.vizepress/theme/demo/catalog.ts';

export { docLocales, demoLocales };
/** Locales whose scripts need dedicated font and wrapping checks. */
export const cjkLocales = ['zh', 'ja'] as const;
