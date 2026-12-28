import { demoScenarios } from './catalog.ts';

// Values are panel identifiers only. Never accept a URL, query or account payload.
const scenarios = {
  connections: 'connection', feed: 'feed', points: 'points', automations: 'automation',
  plugins: 'plugins', alerts: 'plugins', settings: 'settings', analytics: 'analytics', debug: 'diagnostics',
} as const;
export type WorkspacePanel = keyof typeof scenarios;

export function workspaceNotice(data: unknown, instance: string): WorkspacePanel | 'access' | null {
  if (!data || typeof data !== 'object' || !('instance' in data) || data.instance !== instance || !('type' in data)) return null;
  const keys = Object.keys(data);
  if (data.type === 'tiktools.demo.access' && keys.length === 2) return 'access';
  if (data.type !== 'tiktools.demo.panel' || keys.length !== 3 || !('panel' in data)) return null;
  return typeof data.panel === 'string' && Object.hasOwn(scenarios, data.panel) ? data.panel as WorkspacePanel : null;
}

export function standalonePanel(panel: WorkspacePanel) {
  const scenario = scenarios[panel];
  return { scenario, route: demoScenarios[scenario]!.route };
}
