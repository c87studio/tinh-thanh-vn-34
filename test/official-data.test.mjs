import assert from 'node:assert/strict';
import test from 'node:test';
import provinces from '../data/provinces.json' with { type: 'json' };
import legacy from '../data/legacy-provinces.json' with { type: 'json' };
import places from '../data/places.json' with { type: 'json' };

// Independent transcription of Decision 19/2025/QĐ-TTg, appendix I;
// inputs to each group from Resolution 202/2025/QH15, Art. 1 and Art. 2.
// Code | current name | every pre-July member, if changed.
const official = `01|Hà Nội
04|Cao Bằng
08|Tuyên Quang|Hà Giang,Tuyên Quang
11|Điện Biên
12|Lai Châu
14|Sơn La
15|Lào Cai|Yên Bái,Lào Cai
19|Thái Nguyên|Bắc Kạn,Thái Nguyên
20|Lạng Sơn
22|Quảng Ninh
24|Bắc Ninh|Bắc Giang,Bắc Ninh
25|Phú Thọ|Vĩnh Phúc,Hòa Bình,Phú Thọ
31|Hải Phòng|Hải Dương,Hải Phòng
33|Hưng Yên|Thái Bình,Hưng Yên
37|Ninh Bình|Hà Nam,Nam Định,Ninh Bình
38|Thanh Hóa
40|Nghệ An
42|Hà Tĩnh
44|Quảng Trị|Quảng Bình,Quảng Trị
46|Huế
48|Đà Nẵng|Quảng Nam,Đà Nẵng
51|Quảng Ngãi|Kon Tum,Quảng Ngãi
52|Gia Lai|Bình Định,Gia Lai
56|Khánh Hòa|Ninh Thuận,Khánh Hòa
66|Đắk Lắk|Phú Yên,Đắk Lắk
68|Lâm Đồng|Đắk Nông,Bình Thuận,Lâm Đồng
75|Đồng Nai|Bình Phước,Đồng Nai
79|Hồ Chí Minh|Bà Rịa - Vũng Tàu,Bình Dương,Hồ Chí Minh
80|Tây Ninh|Long An,Tây Ninh
82|Đồng Tháp|Tiền Giang,Đồng Tháp
86|Vĩnh Long|Bến Tre,Trà Vinh,Vĩnh Long
91|An Giang|Kiên Giang,An Giang
92|Cần Thơ|Sóc Trăng,Hậu Giang,Cần Thơ
96|Cà Mau|Bạc Liêu,Cà Mau`.split('\n').map(line => line.split('|'));

test('34 exact official two-digit code/name pairs; 6 cities', () => {
  assert.equal(provinces.length, 34);
  assert.deepEqual(provinces.map(x => [x.code, x.name]), official.map(([code, name]) => [code, name]));
  assert.deepEqual(provinces.filter(x => x.type === 'city').map(x => x.code), ['01','31','46','48','79','92']);
  for (const p of provinces) {
    assert.match(p.asciiName, /^[a-zA-Z\s]+$/);
    assert.ok(p.type === 'city' || p.type === 'province');
  }
  assert.equal(provinces.find(p => p.code === '66').asciiName, 'Dak Lak');
});

test('63 exact unique old names resolve to official target code', () => {
  assert.equal(legacy.length, 63);
  const expected = official.flatMap(([code, name, olds]) => (olds ? olds.split(',') : [name]).map(x => [x, code]));
  assert.equal(expected.length, 63);
  assert.equal(new Set(legacy.map(x => x.name)).size, 63);
  assert.deepEqual(Object.fromEntries(legacy.map(x => [x.name, x.currentCode])), Object.fromEntries(expected));
});

test('curated places refer only to known old units; two example chains', () => {
  const codes = new Map(legacy.map(x => [x.name, x.currentCode]));
  assert.equal(new Set(places.map(x => x.name)).size, places.length);
  for (const p of places) assert.ok(codes.has(p.legacyName), p.name);
  assert.equal(codes.get(places.find(x => x.name === 'Phú Quốc').legacyName), '91');
  assert.equal(codes.get(places.find(x => x.name === 'Hội An').legacyName), '48');
});
