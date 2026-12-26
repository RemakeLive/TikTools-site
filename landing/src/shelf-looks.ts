import type { CartridgeId } from './sections-content.ts';

export const looks: Record<CartridgeId, { color: string; tone: string }> = {
  hotkeys: { color: '#11b5b1', tone: '#58f0e8' },
  minecraft: { color: '#17a673', tone: '#bfeacb' },
  peak: { color: '#ff7a3d', tone: '#9fdcec' },
  repo: { color: '#3a3363', tone: '#ffbf3a' },
  sonora: { color: '#ff334f', tone: '#ff9fb0' },
  textintel: { color: '#ff8fb0', tone: '#58f0e8' },
  own: { color: '#fff1dc', tone: '#ffd9dd' },
};
