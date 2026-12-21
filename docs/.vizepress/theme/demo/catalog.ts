/**
 * Site-local view of the app-published api/v1/site-api.json snapshot
 * (docs/contracts/site-api.json, pinned by scripts in TikTools-app).
 * Refresh by regenerating the snapshot in the app repo and copying it here.
 */
import snapshot from '../../../contracts/site-api.json';

export type ShowcaseStepId = 'feed' | 'inspector' | 'automation' | 'overlays' | 'points';

export interface ShowcaseStep {
  id: ShowcaseStepId;
  route: string;
  scope: string;
  target: string;
  focusFirst: boolean;
  tip: 'top' | 'bottom';
  ops: Array<{ kind: 'events'; count: number; gap: number } | { kind: 'guide'; action: string; cursor?: string }>;
  dwell: number;
}

export type DemoTourId = string;

interface SiteApiSnapshot {
  version: number;
  demo: {
    routes: string[];
    scenarios: Record<string, { route: string }>;
    embeddedPanels: Record<string, string>;
    locales: string[];
    defaultLocale: string;
    params: Record<string, string>;
    flagOn: string;
    frameOnlyParams: string[];
    limits: Record<string, number>;
    messageTypes: Record<string, string>;
    connectionCases: string[];
    frameTestIds: Record<string, string>;
  };
  tours: {
    scenarios: Record<string, string>;
    tutorialIds: string[];
    routes: Record<string, string>;
  };
  showcaseSteps: ShowcaseStep[];
}

export const siteApi = snapshot as SiteApiSnapshot;
export const demoRoutes: readonly string[] = siteApi.demo.routes;
export const demoScenarios: Record<string, { route: string }> = siteApi.demo.scenarios;
export const embeddedPanels: Record<string, string> = siteApi.demo.embeddedPanels;
export const demoLocales: readonly string[] = siteApi.demo.locales;
export const defaultDemoLocale: string = siteApi.demo.defaultLocale;
export const demoTourScenarios: Record<string, string> = siteApi.tours.scenarios;
export const demoTutorialIds: readonly string[] = siteApi.tours.tutorialIds;
export const tourRoutes: Record<string, string> = siteApi.tours.routes;
export const showcaseSteps: readonly ShowcaseStep[] = siteApi.showcaseSteps;
