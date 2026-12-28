import type { Topic } from '../types.ts';
import type { ShowcaseStepId } from '../../.vizepress/theme/demo/catalog.ts';

/** User-guide page behind each landing step or topic, relative to `/<locale>/user/`. */
export const userGuidePath: Record<ShowcaseStepId | Topic, string> = {
  feed: 'live/feed.html',
  inspector: 'live/feed.html#inspect-activity',
  connection: 'first-live.html',
  automation: 'automations/first-rule.html',
  points: 'points/rules.html',
  alerts: 'web-app.html#stage',
};
