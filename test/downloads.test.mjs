import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const text = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('root redirects and demo exposes correct dataset metadata and JSON files', async () => {
  const root = await text('../index.html');
  const demo = await text('../demo/index.html');
  assert.match(root, /http-equiv="refresh" content="0; url=\.\/demo\//);
  const title = 'Danh sách 34 tỉnh thành sau sáp nhập 1/7/2025 và ánh xạ 63 tỉnh cũ';
  assert.ok(demo.includes('<title>' + title + '</title>'));
  assert.ok(demo.includes('<meta name="description" content="' + title));
  const dataset = JSON.parse(demo.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(dataset['@type'], 'Dataset');
  assert.equal(dataset.creator.name, 'C87 Studio');
  assert.match(dataset.license, /\/LICENSE$/);
  assert.deepEqual(dataset.distribution.map((file) => file.name), ['provinces.json', 'legacy-provinces.json']);
  for (const [file, expected] of dataset.distribution.map((file, i) => [file, [34, 63][i]])) {
    assert.equal(file['@type'], 'DataDownload');
    assert.equal(file.contentUrl, 'https://c87studio.github.io/tinh-thanh-vn-34/data/' + file.name);
    assert.ok(demo.includes('href="../data/' + file.name + '" download="' + file.name + '"'));
    assert.equal(JSON.parse(await text('../data/' + file.name)).length, expected);
  }
});

test('typed ESM and public JSON subpaths resolve', async () => {
  const pkg = await import('tinh-thanh-vn-34');
  const { default: data } = await import('tinh-thanh-vn-34/data/provinces.json', { with: { type: 'json' } });
  assert.equal(pkg.nhanHienThi('soc trang'), 'Sóc Trăng (Cần Thơ mới)');
  assert.equal(data.length, 34);
  assert.ok(data.some((row) => row.code === '01'));
  const declarations = await text('../dist/index.d.ts');
  const declared = [...declarations.matchAll(/^export declare (?:function|const) (\w+)/gm)].map((match) => match[1]);
  assert.deepEqual(declared.sort(), Object.keys(pkg).sort());
});
