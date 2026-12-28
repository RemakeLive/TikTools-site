export const repository = 'RemakeLive/remakelive-studio';
export const releaseBase = `https://github.com/${repository}/releases`;

export function isCandidate(tag: string) {
  return /^v\d+\.\d+\.\d+-rc[.-]?\d+$/i.test(tag);
}

/** Recognize both published brands without treating SDK archives as desktop downloads. */
export function installerPlatform(name: string) {
  if (!/^(TikTools|RemakeLive-Studio)-\d+\./i.test(name)) return;
  if (/-windows-.*\.(exe|zip)$/i.test(name)) return 'windows';
  // AppImages can omit the OS in the filename.
  if (/-linux-.*\.(deb|tar\.gz)$|\.AppImage$/i.test(name)) return 'linux';
}
