import test from 'node:test';
import assert from 'node:assert/strict';
import { chuanHoa, nhanHienThi, timKiem, timTinhMoi, traCuu } from '../dist/index.js';

test('normalizes accents, Đ, case, city prefix, punctuation and whitespace', () => {
  assert.equal(chuanHoa('  TỈNH Đắk   Lắk  '), 'dak lak');
  assert.equal(chuanHoa('  TP.HCM '), 'hcm');
  assert.equal(chuanHoa('T.P. Hồ Chí Minh'), 'ho chi minh');
});

test('resolves old province with or without accents', () => {
  assert.equal(timTinhMoi('Sóc Trăng')?.name, 'Cần Thơ');
  assert.equal(timTinhMoi('soc trang')?.code, '92');
  assert.equal(nhanHienThi('Sóc Trăng'), 'Sóc Trăng (Cần Thơ mới)');
});

test('resolves official current name, string code and everyday aliases', () => {
  for (const query of ['Hồ Chí Minh', '79', 'tp hcm', 'TP.HCM', 'HCM', 'Sài Gòn']) {
    assert.equal(timTinhMoi(query)?.code, '79', query);
  }
  assert.equal(nhanHienThi('Sài Gòn'), 'Hồ Chí Minh');
  assert.equal(timTinhMoi('01')?.name, 'Hà Nội');
});

test('canonical current province is preferred when name also occurs in legacy data', () => {
  assert.equal(traCuu('An Giang')?.kind, 'province');
  assert.equal(nhanHienThi('An Giang'), 'An Giang');
});

test('resolves selected places, retaining the legacy province chain', () => {
  const hit = traCuu('đảo phú quốc');
  assert.equal(hit?.kind, 'place');
  assert.equal(hit?.queryName, 'Phú Quốc');
  assert.equal(hit?.legacyName, 'Kiên Giang');
  assert.equal(hit?.province.name, 'An Giang');
  assert.equal(nhanHienThi('phu quoc'), 'Phú Quốc (Kiên Giang cũ → An Giang mới)');
});

test('handles the Huế transition and refuses guesses for unknown or empty inputs', () => {
  assert.equal(timTinhMoi('Thừa Thiên Huế')?.name, 'Huế');
  for (const query of ['', '   ', '?!', 'không phải tỉnh', '00']) {
    assert.equal(timTinhMoi(query), undefined, query);
    assert.equal(nhanHienThi(query), undefined, query);
  }
});

test('searches partial text and aliases and returns exact hits first without duplication', () => {
  assert.equal(timKiem('').length, 34);
  assert.equal(timKiem('soc tr')[0]?.queryName, 'Sóc Trăng');
  assert.equal(timKiem('tp hcm')[0]?.province.code, '79');
  assert.equal(timKiem('sai g')[0]?.province.code, '79');
  assert.equal(timKiem('an giang').filter((r) => r.queryName === 'An Giang').length, 1);
  assert.deepEqual(timKiem('không phải tỉnh'), []);
});

test('the single-file demo runs without imports and handles search, keyboard and no results', async () => {
  const { readFile } = await import('node:fs/promises');
  const { runInNewContext } = await import('node:vm');
  const html = await readFile(new URL('../demo/index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html.replace(/<link rel="canonical" href="[^"]+">/, ''), /<(?:link|img|script)\b[^>]*(?:src|href)\s*=/i);
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script);
  const document = {activeElement: null};
  class Element {
    children = [];
    events = {};
    value = '';
    text = '';
    selectedIndex = -1;
    constructor(tag) { this.tagName = tag; }
    replaceChildren(...children) { this.children = children; this.text = ''; }
    append(...children) { this.children.push(...children); }
    set textContent(value) { this.text = value; this.children = []; }
    get textContent() { return this.text + this.children.map((child) => child.textContent).join(' '); }
    addEventListener(name, callback) { this.events[name] = callback; }
    focus() { document.activeElement = this; }
  }
  const elements = new Map(['search', 'results', 'count', 'output'].map((id) => [id, new Element(id)]));
  Object.assign(document, { getElementById: (id) => elements.get(id), createElement: (tag) => new Element(tag) });
  runInNewContext(script, { document });
  const search = elements.get('search'), results = elements.get('results'), output = elements.get('output');
  assert.equal(results.children.length, 34);
  search.value = 'soc tr';
  search.events.input();
  let prevented = false;
  search.events.keydown({key:'ArrowDown', isComposing:false, preventDefault:() => { prevented = true; }});
  assert.equal(prevented, true);
  assert.equal(document.activeElement, results);
  assert.match(output.textContent, /Sóc Trăng \(Cần Thơ mới\).*92/);
  search.value = 'Phú Quốc';
  search.events.input();
  assert.match(output.textContent, /Kiên Giang cũ → An Giang mới.*91/);
  search.value = 'không phải tỉnh';
  search.events.input();
  assert.equal(results.disabled, true);
  assert.match(elements.get('count').textContent, /Không tìm thấy/);
});
