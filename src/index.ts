import provincesJson from '../data/provinces.json' with { type: 'json' };
import legacyJson from '../data/legacy-provinces.json' with { type: 'json' };
import placesJson from '../data/places.json' with { type: 'json' };

export type Province = Readonly<{ name: string; code: string; asciiName: string; type: 'province' | 'city' }>;
export type LegacyProvince = Readonly<{ name: string; currentCode: string }>;
export type Place = Readonly<{ name: string; legacyName: string; aliases?: readonly string[] }>;
export type Lookup = Readonly<{
  province: Province;
  queryName: string;
  kind: 'province' | 'legacy' | 'place';
  legacyName?: string;
}>;

export const provinces: readonly Province[] = Object.freeze(provincesJson.map((p) =>
  Object.freeze({ ...p, type: p.type as Province['type'] }),
));
export const legacyProvinces: readonly LegacyProvince[] = Object.freeze(legacyJson.map((p) => Object.freeze({ ...p })));
export const places: readonly Place[] = Object.freeze((placesJson as readonly Place[]).map((p) =>
  Object.freeze({ ...p, ...(p.aliases ? { aliases: Object.freeze([...p.aliases]) } : {}) }),
));

/** Lowercase Vietnamese text, remove accents, and standardize punctuation/admin prefixes. */
export function chuanHoa(input: string): string {
  return input.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ').trim()
    .replace(/^(?:tinh|thanh pho|t\s+p|tp) +/, '');
}

const currentByCode = new Map(provinces.map((p) => [p.code, p]));
const currentByName = new Map(provinces.map((p) => [chuanHoa(p.name), p]));
const legacyByName = new Map(legacyProvinces.map((p) => [chuanHoa(p.name), p]));
const provinceAliases = new Map([
  ['hcm', 'ho chi minh'], ['hcmc', 'ho chi minh'], ['sai gon', 'ho chi minh'],
  ['saigon', 'ho chi minh'], ['hn', 'ha noi'],
]);
const placeByName = new Map<string, Place>();
for (const place of places) {
  for (const name of [place.name, ...(place.aliases ?? [])]) {
    placeByName.set(chuanHoa(name), place);
  }
}

function provinceHit(province: Province): Lookup {
  return { province, queryName: province.name, kind: 'province' };
}
function legacyHit(old: LegacyProvince): Lookup | undefined {
  const province = currentByCode.get(old.currentCode);
  return province && { province, queryName: old.name, legacyName: old.name, kind: 'legacy' };
}
function placeHit(place: Place): Lookup | undefined {
  const old = legacyByName.get(chuanHoa(place.legacyName));
  if (!old) return undefined;
  const province = currentByCode.get(old.currentCode);
  return province && { province, queryName: place.name, legacyName: old.name, kind: 'place' };
}

/**
 * Resolve an exact name, alias, or current code. An exact current name takes
 * priority over a same-name legacy entry; use legacyProvinces for historical rows.
 */
export function traCuu(input: string): Lookup | undefined {
  const query = chuanHoa(input);
  if (!query) return undefined;
  const key = provinceAliases.get(query) ?? query;
  const current = currentByCode.get(key) ?? currentByName.get(key);
  if (current) return provinceHit(current);
  const old = legacyByName.get(key);
  if (old) return legacyHit(old);
  // Allow both names even if one is absent in a chosen 63-row snapshot.
  if (key === 'thua thien hue') {
    const hue = currentByName.get('hue');
    if (hue) return { province: hue, queryName: 'Thừa Thiên Huế', legacyName: 'Thừa Thiên Huế', kind: 'legacy' };
  }
  const place = placeByName.get(key);
  return place && placeHit(place);
}

export function timTinhMoi(input: string): Province | undefined {
  return traCuu(input)?.province;
}

export function nhanKetQua(hit: Lookup): string {
  const current = hit.province.name;
  if (hit.kind === 'province') return current;
  const changedName = chuanHoa(hit.legacyName ?? '') !== chuanHoa(current);
  if (hit.kind === 'legacy') return changedName ? `${hit.queryName} (${current} mới)` : current;
  return changedName
    ? `${hit.queryName} (${hit.legacyName} cũ → ${current} mới)`
    : `${hit.queryName} (${current})`;
}

export function nhanHienThi(input: string): string | undefined {
  const hit = traCuu(input);
  return hit && nhanKetQua(hit);
}

/** Partial, accent-insensitive search; list all current provinces if empty. */
export function timKiem(input: string): Lookup[] {
  const query = chuanHoa(input);
  if (!query) return provinces.map(provinceHit);
  const results: Lookup[] = [];
  const seen = new Set<string>();
  const add = (hit: Lookup | undefined) => {
    if (!hit) return;
    const key = `${hit.province.code}:${chuanHoa(hit.queryName)}`;
    if (seen.has(key)) return;
    seen.add(key);
    results.push(hit);
  };
  const matches = (...names: string[]) => names.some((name) => chuanHoa(name).includes(query));
  add(traCuu(input));
  for (const p of provinces) {
    const aliases = [...provinceAliases].filter(([, key]) => key === chuanHoa(p.name)).map(([alias]) => alias);
    if (matches(p.name, p.code, ...aliases)) add(provinceHit(p));
  }
  for (const p of legacyProvinces) if (matches(p.name)) add(legacyHit(p));
  for (const p of places) if (matches(p.name, ...(p.aliases ?? []))) add(placeHit(p));
  return results;
}
