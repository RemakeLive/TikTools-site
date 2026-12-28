import { readFile, mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { walkFiles } from '../../scripts/lib/fs-artifacts.ts';
import { docLocales, docCopy } from '../locales.ts';
import { renderControlReference, schemaFamilies, type ReferenceMethod } from './control-reference.ts';
import { renderCliDomainFragment, renderCliReference, type CliHelp } from './cli-reference.ts';

const root = resolve(import.meta.dirname, '../..');
const cell = (value: string) => '`' + value.replaceAll('|', '&#124;').replaceAll('\n', ' ').replaceAll('`', '') + '`';
const generatedDirectory = resolve(root, 'docs/.generated');

interface ComponentApiSnapshot {
  path: string;
  props: string[][];
  events: string[][];
  models: string[][];
  slots: string[];
}

interface SiteApiSnapshot {
  components: { families: Record<string, { components: ComponentApiSnapshot[] }> };
}

/** Render from the pinned api/v1 snapshot (docs/contracts/) for both clean and existing checkouts. */
export async function generateReferences({
  check = false,
  outputDirectory = generatedDirectory,
}: { check?: boolean; outputDirectory?: string } = {}): Promise<void> {
  const files = new Map<string, string>();
  const output = (path: string, value: string) => files.set(path, value);

  const siteApi = JSON.parse(await readFile(resolve(root, 'docs/contracts/site-api.json'), 'utf8')) as SiteApiSnapshot;
  for (const [family, definition] of Object.entries(siteApi.components.families)) {
    const apis = definition.components;
    for (const locale of docLocales) {
      const t = docCopy[locale].reference;
      let fragment = '';
      for (const api of apis) {
        fragment += `\n### ${api.path.split('/').at(-1)}\n\n[${t.source}](https://github.com/RemakeLive/remakelive-studio/blob/remake/${api.path})\n\n`;
        fragment += `| ${t.property} | ${t.type} | ${t.presence} | ${t.default} |\n| --- | --- | --- | --- |\n`;
        fragment += api.props.length ? api.props.map((p) => `| ${cell(p[0]!)} | ${cell(p[1]!)} | ${p[2] === 'required' ? (t.required) : (t.optional)} | ${cell(p[3]!)} |`).join('\n') + '\n' : `| — | — | — | — |\n`;
        fragment += `\n${t.events}:\n\n`;
        fragment += api.events.length ? api.events.map((p) => `- ${cell(p[0]!)}: ${cell(p[1]!)}`).join('\n') + '\n' : (t.noEvents + '\n');
        fragment += `\n${t.models}:\n\n` + (api.models.length ? api.models.map((p) => `- ${cell(p[0]!)}: ${cell(p[1]!)}, ${cell(p[2]!)}`).join('\n') + '\n' : (t.noModels + '\n'));
        fragment += `\nSlots: ${api.slots.map(cell).join(', ') || '—'}.\n`;
      }
      output(`components/${family}.${locale}.md`, fragment);
    }
  }
  const schema = JSON.parse(await readFile(resolve(root, 'docs/contracts/control-api.json'), 'utf8')) as { methods: ReferenceMethod[] };
  for (const [family, schemas] of schemaFamilies(schema.methods)) {
    output(`rpc/${family}.json`, JSON.stringify(schemas) + '\n');
  }
  for (const locale of docLocales) {
    output(`control-api.${locale}.md`, renderControlReference(schema.methods, locale));
  }
  const cliHelp = JSON.parse(await readFile(resolve(root, 'docs/contracts/cli-help.json'), 'utf8')) as CliHelp;
  for (const locale of docLocales) {
    output(`cli.${locale}.md`, renderCliReference(cliHelp, locale));
    for (const domain of cliHelp.commands) {
      output(`cli-domain-${domain.domain}.${locale}.md`, renderCliDomainFragment(cliHelp, domain.domain, locale));
    }
  }
  const eventSchema = JSON.parse(await readFile(resolve(root, 'docs/contracts/automation-events.schema.json'), 'utf8'));
  output('schema-provenance.json', JSON.stringify({ controlMethods: schema.methods.length, controlSha256: createHash('sha256').update(await readFile(resolve(root, 'docs/contracts/control-api.json'))).digest('hex'), eventDefinitions: Object.keys(eventSchema.$defs).sort() }, null, 2) + '\n');

  // Finish rendering before changing the output directory. The individual
  // replacements are atomic so readers never observe a partially written file.
  for (const [path, value] of files) {
    const target = resolve(outputDirectory, path);
    const current = await readFile(target, 'utf8').catch(() => undefined);
    if (current === value) continue;
    if (check) throw new Error(`Stale generated reference: ${path}`);

    await mkdir(dirname(target), { recursive: true });
    const temporary = `${target}.${randomUUID()}.tmp`;
    try {
      await writeFile(temporary, value);
      await rename(temporary, target);
    } finally {
      await rm(temporary, { force: true });
    }
  }

  // Removed component families, RPCs and CLI domains cannot leave an obsolete
  // generated asset behind. Temporary files belong to in-flight writers.
  for (const file of await walkFiles(outputDirectory)) {
    const path = relative(outputDirectory, file).replaceAll('\\', '/');
    if (files.has(path) || !(file.endsWith('.md') || /^rpc\/[^/]+\.json$/.test(path))) continue;
    if (check) throw new Error(`Obsolete generated reference: ${path}`);
    await rm(file, { force: true });
  }
  console.log(`Verified/generated ${Object.keys(siteApi.components.families).length} component families and ${schema.methods.length} RPC methods.`);
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg !== '--check') || args.length > 1) {
    throw new Error('usage: bun docs/scripts/generate-references.ts [--check]');
  }
  await generateReferences({ check: args.includes('--check') });
}
