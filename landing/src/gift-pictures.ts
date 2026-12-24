import type { AlertKind } from './content.ts';
import bubble from './pictures/bubble.webp';
import coin from './pictures/coin.webp';
import heart from './pictures/heart.webp';
import rose from './pictures/rose.webp';
import type { GiftKind } from './stage/gifts.ts';

export const giftIcons: Record<GiftKind, string> = { rose, coin, heart, bubble };
export const giftPictures: Record<AlertKind, string> = { gift: rose, follow: heart, comment: bubble };
