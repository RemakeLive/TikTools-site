import { expect, test } from 'bun:test';
import { workspaceNotice, standalonePanel } from '../../docs/.vizepress/theme/demo/workspace.ts';

test('only narrow, instance-bound panel and access requests reach the cabinet', () => {
  const instance = 'docs-1';
  const access = { type: 'tiktools.demo.access', instance };
  const route = { type: 'tiktools.demo.panel', instance, panel: 'automations' };
  expect(workspaceNotice(route, instance)).toBe('automations');
  expect(standalonePanel('automations')).toEqual({ route: '/automations', scenario: 'automation' });
  expect(workspaceNotice(access, instance)).toBe('access');
  expect(workspaceNotice(access, 'docs-2')).toBeNull();
  expect(workspaceNotice({ ...access, url: '/other' }, instance)).toBeNull();
  expect(workspaceNotice({ ...route, panel: 'constructor' }, instance)).toBeNull();
  expect(workspaceNotice({ ...route, panel: 'access' }, instance)).toBeNull();
  expect(workspaceNotice({ ...route, panel: '/settings?view=a' }, instance)).toBeNull();
});
