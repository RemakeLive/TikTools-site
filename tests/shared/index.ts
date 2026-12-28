/** Minimal test-shared helpers for the site suite (moved from remakelive-studio tests/shared). */

/** The value, or a thrown error naming what was missing. Replaces `value!`. */
export function defined<T>(value: T, what = 'value'): NonNullable<T> {
  if (value === null || value === undefined) throw new Error(`Expected ${what} to be defined`);
  return value;
}

export const STORAGE_KEY = {
  locale: 'tiktok-live-locale',
  viewState: 'tiktok-live-view-state',
} as const;

/** RPC method names the site specs need to know; values mirror tests/shared/rpc.ts in remakelive-studio. */
export const RPC = {
  pluginsPackagesInstall: 'plugins.packages.install',
} as const;
