import { readFile, writeFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const marker = '/* INJECT_DATA_AND_SDK */';
const [template, compiled, ...data] = await Promise.all([
  read('../demo/template.html'), read('../dist/index.js'),
  ...['provinces', 'legacy-provinces', 'places'].map((name) => read(`../data/${name}.json`)),
]);
if (template.split(marker).length !== 2) throw Error('Demo template must contain exactly one marker.');

const vars = ['provincesJson', 'legacyJson', 'placesJson'];
const imports = compiled.match(/^import\s+.+;\s*$/gm) ?? [];
if (imports.length !== vars.length || !vars.every((name) => imports.some((line) => line.startsWith(`import ${name} from `)))) {
  throw Error('SDK demo build expected three local JSON imports.');
}
// Escape HTML-sensitive characters before inlining JSON into a classic script.
const bindings = vars.map((name, i) => {
  const json = JSON.stringify(JSON.parse(data[i])).replaceAll('<', '\\u003c');
  return `const ${name} = ${json};`;
});
const sdk = compiled
  .replace(/^import\s+.+;\s*$/gm, '')
  .replace(/^export\s+/gm, '')
  .replace(/^\/\/# sourceMappingURL=.*$/gm, '');
if (/<\/script/i.test(sdk)) throw Error('Unexpected closing script sequence in SDK.');
await writeFile(new URL('../demo/index.html', import.meta.url), template.replace(marker, () => [...bindings, sdk].join('\n')));
