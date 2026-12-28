/**
 * Site-local mirror of the app demo URL parser (src/web/demo/scenarios.ts
 * in remakelive-studio), driven by the pinned api/v1 snapshot instead of app
 * source imports. Keep the rules in sync when the snapshot version bumps.
 */
import { demoParam, FLAG_ON } from './contract.ts';
import { defaultDemoLocale, demoLocales, demoRoutes, demoScenarios, demoTourScenarios, embeddedPanels, siteApi } from './catalog.ts';

const limits = siteApi.demo.limits;
const maxInitialEvents = limits.maxInitialEvents ?? 12;
const maxShowcasePace = limits.maxShowcasePace ?? 8;

function normalizeLocale(value: string): string | undefined {
  const base = value.trim().toLowerCase().replaceAll('_', '-').split('-')[0];
  const code = base === 'jp' ? 'ja' : base;
  return code !== undefined && demoLocales.includes(code) ? code : undefined;
}

export function validDemoRoute(value: string): boolean {
  if (!value.startsWith('/') || value.startsWith('//') || /[\\#]/.test(value) || [...value].some((character) => character.charCodeAt(0) < 32)) return false;
  const url = new URL(value, 'https://demo.invalid');
  const componentsRoute = demoRoutes.find((route) => route.includes('components'));
  if (!demoRoutes.some((route) => url.pathname === route) && !(componentsRoute && url.pathname.startsWith('/components/') && /^\/components\/[a-z-]+$/.test(url.pathname))) return false;
  if ([...url.searchParams].length > 8) return false;
  return [...url.searchParams].every(([key, routeValue]) => {
    if (['tab', 'section', 'view'].includes(key)) return /^[a-z-]{1,32}$/.test(routeValue);
    if (url.pathname !== '/debug') return false;
    if (key === 'returnTo') return routeValue.length <= 512 && !routeValue.startsWith('/debug') && validDemoRoute(routeValue);
    return ['source', 'entity', 'entry'].includes(key) && /^[a-zA-Z0-9_.:-]{0,160}$/.test(routeValue);
  });
}

/** Single digits, then 10 through maxInitialEvents. Leading zeros are rejected. */
const initialEventCount = new RegExp(`^(?:[0-9]|1[0-${maxInitialEvents - 10}])$`);

export function parseDemoOptions(search: string) {
  const params = new URLSearchParams(search);
  if (params.has(demoParam.framed) && params.get(demoParam.framed) !== FLAG_ON) throw new Error('Invalid frame presentation.');
  const framed = params.get(demoParam.framed) === FLAG_ON;
  if (params.has(demoParam.fit) && (!framed || params.get(demoParam.fit) !== FLAG_ON)) throw new Error('Invalid frame sizing.');
  const fit = params.has(demoParam.fit);
  if (params.has(demoParam.preview) && params.get(demoParam.preview) !== FLAG_ON) throw new Error('Invalid preview presentation.');
  const preview = params.get(demoParam.preview) === FLAG_ON;
  if (params.has(demoParam.showcase) && params.get(demoParam.showcase) !== FLAG_ON) throw new Error('Invalid showcase presentation.');
  const showcase = params.get(demoParam.showcase) === FLAG_ON;
  if (params.has(demoParam.record) && (params.get(demoParam.record) !== FLAG_ON || !showcase)) throw new Error('Recording requires the showcase.');
  const record = params.get(demoParam.record) === FLAG_ON;
  if (params.has(demoParam.live) && params.get(demoParam.live) !== FLAG_ON) throw new Error('Invalid live relay presentation.');
  const live = params.get(demoParam.live) === FLAG_ON;
  const paceValue = params.get(demoParam.pace);
  if (paceValue !== null && (!showcase || !new RegExp(`^[1-${maxShowcasePace}]$`).test(paceValue))) throw new Error('Showcase pace must be a whole number up to the limit and needs the showcase.');
  const pace = paceValue === null ? 1 : Number(paceValue);
  const scenario = params.get(demoParam.scenario) ?? (showcase ? 'feed' : 'connection');
  const locale = normalizeLocale(params.get(demoParam.locale) ?? defaultDemoLocale);
  const embed = params.get(demoParam.embed);
  if (embed !== null && !Object.hasOwn(embeddedPanels, embed)) throw new Error('Invalid embedded panel.');
  const panel = embed;
  const events = params.get(demoParam.events);
  if (events !== null && (panel !== 'feed' || !initialEventCount.test(events))) throw new Error('Invalid initial event count.');
  const initialEvents = events === null ? panel === 'feed' ? 1 : 0 : Number(events);
  const route = params.get(demoParam.route) ?? (panel ? embeddedPanels[panel]! : demoScenarios[scenario]?.route ?? '');
  const instance = params.get(demoParam.instance) ?? 'standalone';
  const tour = params.get(demoParam.tour);
  if (!Object.hasOwn(demoScenarios, scenario) || !locale || !validDemoRoute(route) || !/^[a-zA-Z0-9_-]{1,64}$/.test(instance) || (tour !== null && !Object.hasOwn(demoTourScenarios, tour))) throw new Error('Invalid demo parameters.');
  if (panel && (route !== embeddedPanels[panel] || tour)) throw new Error('Embedded panels require their focused route without a tour.');
  if (showcase && (panel || tour || preview || scenario !== 'feed')) throw new Error('The showcase runs on the feed scenario without a tour, panel or preview.');
  return { scenario, locale, route, instance, tour, embed: panel, initialEvents, framed, fit, preview, showcase, record, pace, live };
}
