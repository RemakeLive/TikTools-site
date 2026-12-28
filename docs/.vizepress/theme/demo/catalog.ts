/**
 * Site-local view of the app-published api/v1/site-api.json snapshot
 * (docs/contracts/site-api.json, pinned by scripts in remakelive-studio).
 * Refresh by regenerating the snapshot in the app repo and copying it here.
 */
import type { TutorialSceneRow } from '@remakelive/ui';
import snapshot from '../../../contracts/site-api.json' with { type: 'json' };

export type ShowcaseStepId = 'feed' | 'inspector' | 'automation' | 'points' | 'alerts';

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

export interface TourModuleSnapshot {
  id: string;
  scope: string;
  category: string;
  lifecycle?: string;
  hosted?: 'only' | 'shared';
  demo?: false;
}

export interface TourStepSnapshot {
  id: string;
  target: string;
  requiredCapabilities: string[];
  demo?: false;
}

export interface TourRegistrySnapshot {
  route: string;
  steps: TourStepSnapshot[];
}

export type CatalogTree = { [key: string]: string | CatalogTree };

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
    modules: TourModuleSnapshot[];
    registry: Record<string, TourRegistrySnapshot>;
    scenes: Record<string, Record<string, Record<string, TutorialSceneRow[]>>>;
    catalogs: Record<string, CatalogTree>;
  };
  messages: {
    catalogs: Record<string, CatalogTree>;
    host: Record<string, Record<string, string>>;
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
export const tourModules: readonly TourModuleSnapshot[] = siteApi.tours.modules;
export const tourRegistry: Record<string, TourRegistrySnapshot> = siteApi.tours.registry;
export const tourScenes = siteApi.tours.scenes;
export const tourCatalogs: Record<string, CatalogTree> = siteApi.tours.catalogs;
export const messageCatalogs: Record<string, CatalogTree> = siteApi.messages.catalogs;
export const hostMessages: Record<string, Record<string, string>> = siteApi.messages.host;
