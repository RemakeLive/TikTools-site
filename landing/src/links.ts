/** English is served at the project root, even when entered through /landing/en/. */
export function landingPath(locale: string): string {
  return locale === 'en' ? '' : `landing/${locale}/`;
}

export const repositoryUrl = 'https://github.com/RemakeLive/remakelive-studio';
export const releasesUrl = `${repositoryUrl}/releases`;
