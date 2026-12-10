export type Province = Readonly<{ name: string; code: string; asciiName: string; type: 'province' | 'city' }>;
export type LegacyProvince = Readonly<{ name: string; currentCode: string }>;
export type Place = Readonly<{ name: string; legacyName: string; aliases?: readonly string[] }>;
export type Lookup = Readonly<{
  province: Province;
  queryName: string;
  kind: 'province' | 'legacy' | 'place';
  legacyName?: string;
}>;

export declare const provinces: readonly Province[];
export declare const legacyProvinces: readonly LegacyProvince[];
export declare const places: readonly Place[];
export declare function chuanHoa(input: string): string;
export declare function traCuu(input: string): Lookup | undefined;
export declare function timTinhMoi(input: string): Province | undefined;
export declare function nhanKetQua(hit: Lookup): string;
export declare function nhanHienThi(input: string): string | undefined;
export declare function timKiem(input: string): Lookup[];
