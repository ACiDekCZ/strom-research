// WGS 84 → S-JTSK / Krovak East North (EPSG:5514): the one system the Czech aerial photos of the 1950s are drawn in
// (assets/maplayers.json, crs), so a view of a house can be cut from them (strom house add look-map --layer). The same
// conversion as the Strom app's, so both show one place. Pure, two steps: the datum by the inverse of the 7-parameter
// transformation EPSG:1623 (about 1 m: enough to put a house in the middle of a view), then the Krovak projection
// (EPSG Guidance Note 7-2, method 9819) with easting = −westing and northing = −southing.

interface Ellipsoid {
  a: number;
  f: number;
}

const WGS84: Ellipsoid = { a: 6378137, f: 1 / 298.257223563 };
const BESSEL: Ellipsoid = { a: 6377397.155, f: 1 / 299.1528128 };
const RAD = Math.PI / 180;
const SEC = RAD / 3600;

/** EPSG:1623, Bessel → WGS 84 (position vector): metres, arc-seconds, ppm. */
const TOWGS84 = { tx: 570.8, ty: 85.7, tz: 462.8, rx: 4.998 * SEC, ry: 1.587 * SEC, rz: 5.261 * SEC, s: 1 + 3.56e-6 };

/** Krovak's parameters (EPSG:5514), its longitude from Greenwich. */
const KROVAK = { latC: 49.5 * RAD, lon0: (24 + 50 / 60) * RAD, alphaC: (30 + 17 / 60 + 17.30311 / 3600) * RAD, latP: 78.5 * RAD, kP: 0.9999 };

type Vec3 = [number, number, number];

function toEcef(latDeg: number, lonDeg: number, e: Ellipsoid): Vec3 {
  const e2 = e.f * (2 - e.f);
  const lat = latDeg * RAD;
  const lon = lonDeg * RAD;
  const n = e.a / Math.sqrt(1 - e2 * Math.sin(lat) ** 2);
  return [n * Math.cos(lat) * Math.cos(lon), n * Math.cos(lat) * Math.sin(lon), n * (1 - e2) * Math.sin(lat)];
}

function fromEcef([x, y, z]: Vec3, e: Ellipsoid): { lat: number; lon: number } {
  const e2 = e.f * (2 - e.f);
  const p = Math.hypot(x, y);
  let lat = Math.atan2(z, p * (1 - e2));
  for (let i = 0; i < 10; i++) {
    const n = e.a / Math.sqrt(1 - e2 * Math.sin(lat) ** 2);
    const h = p / Math.cos(lat) - n;
    const next = Math.atan2(z, p * (1 - (e2 * n) / (n + h)));
    const done = Math.abs(next - lat) < 1e-13;
    lat = next;
    if (done) break;
  }
  return { lat, lon: Math.atan2(y, x) };
}

function wgsToBessel([x, y, z]: Vec3): Vec3 {
  const { tx, ty, tz, rx, ry, rz, s } = TOWGS84;
  const [a, b, c]: Vec3 = [(x - tx) / s, (y - ty) / s, (z - tz) / s];
  return [a + rz * b - ry * c, -rz * a + b + rx * c, ry * a - rx * b + c];
}

/** Krovak on Bessel 1841: latitude and longitude (from Greenwich) in radians → southing and westing, metres. */
export function krovak(lat: number, lon: number): { southing: number; westing: number } {
  const e2 = BESSEL.f * (2 - BESSEL.f);
  const e = Math.sqrt(e2);
  const { latC, lon0, alphaC, latP, kP } = KROVAK;
  const A = (BESSEL.a * Math.sqrt(1 - e2)) / (1 - e2 * Math.sin(latC) ** 2);
  const B = Math.sqrt(1 + (e2 * Math.cos(latC) ** 4) / (1 - e2));
  const g0 = Math.asin(Math.sin(latC) / B);
  const t0 = (Math.tan(Math.PI / 4 + g0 / 2) * ((1 + e * Math.sin(latC)) / (1 - e * Math.sin(latC))) ** ((e * B) / 2)) / Math.tan(Math.PI / 4 + latC / 2) ** B;
  const n = Math.sin(latP);
  const r0 = (kP * A) / Math.tan(latP);
  const u = 2 * (Math.atan((t0 * Math.tan(lat / 2 + Math.PI / 4) ** B) / ((1 + e * Math.sin(lat)) / (1 - e * Math.sin(lat))) ** ((e * B) / 2)) - Math.PI / 4);
  const v = B * (lon0 - lon);
  const t = Math.asin(Math.cos(alphaC) * Math.sin(u) + Math.sin(alphaC) * Math.cos(u) * Math.cos(v));
  const theta = n * Math.asin((Math.cos(u) * Math.sin(v)) / Math.cos(t));
  const r = (r0 * Math.tan(Math.PI / 4 + latP / 2) ** n) / Math.tan(t / 2 + Math.PI / 4) ** n;
  return { southing: r * Math.cos(theta), westing: r * Math.sin(theta) };
}

/** A WGS 84 point (degrees) in EPSG:5514, metres: x the easting, y the northing (both negative over the Czech lands). */
export function sjtsk(p: { lat: number; lon: number }): { x: number; y: number } {
  const b = fromEcef(wgsToBessel(toEcef(p.lat, p.lon, WGS84)), BESSEL);
  const k = krovak(b.lat, b.lon);
  return { x: -k.westing, y: -k.southing };
}
