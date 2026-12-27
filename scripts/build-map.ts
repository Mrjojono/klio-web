/**
 * Fond de carte de la page Analytics : contours des pays (Natural Earth, domaine public), servi par
 * la console elle-même, donc sans service de tuiles externe. À relancer seulement pour changer de fond :
 *   bun run scripts/build-map.ts <dossier>
 * <dossier> contient ne_10m_populated_places_simple.geojson et ne_10m_admin_1_states_provinces_lines.geojson
 * (https://github.com/nvkelso/natural-earth-vector, dossier geojson/, version v5.1.2).
 */
import countries from 'i18n-iso-countries';
import { feature } from 'topojson-client';
import { presimplify, quantile, simplify } from 'topojson-simplify';
import type { GeometryCollection, Topology } from 'topojson-specification';
import fine from 'world-atlas/countries-10m.json';
import world from 'world-atlas/countries-50m.json';

type Ring = number[][];
const round = (n: number) => Math.round(n * 100) / 100;

/**
 * Contour d'un seul tenant quand il franchit la ligne de changement de date (Russie, Fidji) : sans
 * cela, le trait traverse toute la carte. Il dépasse alors 180° à l'est plutôt que de repartir à -180°.
 */
function unwrap(ring: Ring): Ring {
	let shift = 0;
	const joined = ring.map(([x, y], i) => {
		const step = i ? x! - ring[i - 1]![0]! : 0;
		if (step > 180) shift -= 360;
		else if (step < -180) shift += 360;
		return [x! + shift, y!];
	});
	return Math.min(...joined.map((p) => p[0]!)) < -180 ? joined.map(([x, y]) => [x! + 360, y!]) : joined;
}
function area(ring: Ring) {
	let sum = 0;
	for (let i = 0; i < ring.length - 1; i++) sum += ring[i]![0]! * ring[i + 1]![1]! - ring[i + 1]![0]! * ring[i]![1]!;
	return sum / 2;
}
/** Centre [latitude, longitude] du plus grand morceau : la France métropolitaine, pas la Guyane. */
function center(polygons: Ring[][]) {
	const ring = polygons.map((p) => p[0]!).sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))[0]!;
	const a = area(ring);
	let [x, y] = [0, 0];
	for (let i = 0; i < ring.length - 1; i++) {
		const cross = ring[i]![0]! * ring[i + 1]![1]! - ring[i + 1]![0]! * ring[i]![1]!;
		x += (ring[i]![0]! + ring[i + 1]![0]!) * cross;
		y += (ring[i]![1]! + ring[i + 1]![1]!) * cross;
	}
	return a ? [round(y / (6 * a)), round(x / (6 * a))] : [round(ring[0]![1]!), round(ring[0]![0]!)];
}
/** Cadre [ouest, sud, est, nord] des grands morceaux du pays, sans ses territoires lointains. */
function bounds(polygons: Ring[][]) {
	const rings = polygons.map((p) => p[0]!).sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)));
	const main = rings[0]!;
	const box = (ring: Ring) => [Math.min(...ring.map((p) => p[0]!)), Math.min(...ring.map((p) => p[1]!)), Math.max(...ring.map((p) => p[0]!)), Math.max(...ring.map((p) => p[1]!))];
	const out = box(main);
	for (const ring of rings.slice(1)) {
		const b = box(ring);
		// Les îles proches (moins de 8°) font partie du cadre : Italie et Sicile, mais pas France et Réunion.
		const near = b[0]! < out[2]! + 8 && b[2]! > out[0]! - 8 && b[1]! < out[3]! + 8 && b[3]! > out[1]! - 8;
		if (near && Math.abs(area(ring)) > Math.abs(area(main)) / 50) for (const i of [0, 1]) (out[i] = Math.min(out[i]!, b[i]!)), (out[i + 2] = Math.max(out[i + 2]!, b[i + 2]!));
	}
	return out.map(round);
}
/** Deux décimales (environ 1 km), sans points consécutifs identiques. */
const compact = (ring: Ring): Ring =>
	ring.map(([x, y]) => [round(x!), round(y!)]).filter((p, i, all) => !i || p[0] !== all[i - 1]![0] || p[1] !== all[i - 1]![1]);

/** `keep` : part des points gardés. Simplifié sur les arcs partagés : deux pays voisins gardent la même frontière. */
function build(atlas: unknown, keep: number) {
	const weighted = presimplify(atlas as Topology<{ countries: GeometryCollection<{ name: string }> }>);
	const light = simplify(weighted, quantile(weighted, keep));
	const features = [];
	for (const f of feature(light, light.objects.countries).features) {
		const { name } = f.properties;
		if (name === 'Antarctica') continue;
		const raw = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [];
		const polygons = raw.map((p) => p.map(unwrap));
		if (!polygons.length) continue;
		const code = name === 'Kosovo' ? 'XK' : f.id ? (countries.numericToAlpha2(String(f.id)) ?? null) : null;
		const kept = polygons.map((p) => p.map(compact).filter((r) => r.length >= 4)).filter((p) => p.length);
		features.push({ type: 'Feature', properties: { code, center: center(polygons), bbox: bounds(polygons) }, geometry: { type: 'MultiPolygon', coordinates: kept } });
		if (!code) console.log('no ISO code:', name);
	}
	return features;
}
const features = build(world, 0.3);
// Contours précis, chargés seulement quand on se rapproche.
await Bun.write(new URL('../src/lib/features/overview/map/countries-fine.json', import.meta.url), JSON.stringify({ type: 'FeatureCollection', features: build(fine, 0.35) }));
const out = new URL('../src/lib/features/overview/map/countries.json', import.meta.url);
await Bun.write(out, JSON.stringify({ type: 'FeatureCollection', features }));
const at = (c: string) => features.find((f) => f.properties.code === c)?.properties.center;
console.log(features.length, 'countries;', 'FR', at('FR'), 'TG', at('TG'), 'US', at('US'), 'SG', at('SG'));

/** Repères des zooms rapprochés, chargés après les pays : villes et limites de régions. */
type Raw = { features: { properties: Record<string, string | number>; geometry: { type: string; coordinates: number[] | number[][] | number[][][] } | null }[] };
const dir = process.argv[2];
if (!dir) throw new Error('Usage: bun run scripts/build-map.ts <folder with the Natural Earth files>');
const read = (name: string) => Bun.file(`${dir}/${name}.geojson`).json() as Promise<Raw>;
const towns = (await read('ne_10m_populated_places_simple')).features
	.filter((f) => Number(f.properties.min_zoom) <= 7)
	.map(({ properties: p }) => ({ type: 'Feature', properties: { name: p.name, zoom: p.min_zoom, capital: p.adm0cap }, geometry: { type: 'Point', coordinates: [round(Number(p.longitude)), round(Number(p.latitude))] } }));

/** Douglas-Peucker, tolérance en degrés. */
function thin(line: Ring, tolerance: number): Ring {
	if (line.length < 3) return line;
	const [[ax, ay], [bx, by]] = [line[0]!, line.at(-1)!] as [[number, number], [number, number]];
	const length = Math.hypot(bx - ax, by - ay);
	let [at, far] = [0, 0];
	for (let i = 1; i < line.length - 1; i++) {
		const [x, y] = line[i] as [number, number];
		const d = length ? Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length : Math.hypot(x - ax, y - ay);
		if (d > far) [at, far] = [i, d];
	}
	return far <= tolerance ? [line[0]!, line.at(-1)!] : [...thin(line.slice(0, at + 1), tolerance).slice(0, -1), ...thin(line.slice(at), tolerance)];
}
const lines = (await read('ne_10m_admin_1_states_provinces_lines')).features.flatMap((f) =>
	!f.geometry ? [] : f.geometry.type === 'LineString' ? [f.geometry.coordinates as Ring] : (f.geometry.coordinates as Ring[])
);
const borders = { type: 'Feature', properties: { border: true }, geometry: { type: 'MultiLineString', coordinates: lines.map((l) => compact(thin(l, 0.03))).filter((l) => l.length > 1) } };
await Bun.write(new URL('../src/lib/features/overview/map/details.json', import.meta.url), JSON.stringify({ type: 'FeatureCollection', features: [borders, ...towns] }));
console.log(towns.length, 'towns;', lines.length, 'region borders');
