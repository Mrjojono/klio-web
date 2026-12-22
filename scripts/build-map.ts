/**
 * Fond de carte de la page Analytics : contours des pays (Natural Earth, domaine public), servi par
 * la console elle-même, donc sans service de tuiles externe. À relancer seulement pour changer de fond :
 *   bun run scripts/build-map.ts
 */
import countries from 'i18n-iso-countries';
import { feature } from 'topojson-client';
import { presimplify, quantile, simplify } from 'topojson-simplify';
import type { GeometryCollection, Topology } from 'topojson-specification';
import world from 'world-atlas/countries-50m.json';

type Ring = number[][];
const round = (n: number) => Math.round(n * 100) / 100;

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
/** Deux décimales (environ 1 km), sans points consécutifs identiques. */
const compact = (ring: Ring): Ring =>
	ring.map(([x, y]) => [round(x!), round(y!)]).filter((p, i, all) => !i || p[0] !== all[i - 1]![0] || p[1] !== all[i - 1]![1]);

const topology = world as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
// Simplifiée sur les arcs partagés : deux pays voisins gardent exactement la même frontière.
const weighted = presimplify(topology);
const light = simplify(weighted, quantile(weighted, 0.3));
const features = [];
for (const f of feature(light, light.objects.countries).features) {
	const { name } = f.properties;
	if (name === 'Antarctica') continue;
	const polygons = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [];
	if (!polygons.length) continue;
	const code = name === 'Kosovo' ? 'XK' : f.id ? (countries.numericToAlpha2(String(f.id)) ?? null) : null;
	const kept = polygons.map((p) => p.map(compact).filter((r) => r.length >= 4)).filter((p) => p.length);
	features.push({ type: 'Feature', properties: { code, center: center(polygons) }, geometry: { type: 'MultiPolygon', coordinates: kept } });
	if (!code) console.log('no ISO code:', name);
}
const out = new URL('../src/lib/features/overview/map/countries.json', import.meta.url);
await Bun.write(out, JSON.stringify({ type: 'FeatureCollection', features }));
const at = (c: string) => features.find((f) => f.properties.code === c)?.properties.center;
console.log(features.length, 'countries;', 'FR', at('FR'), 'TG', at('TG'), 'US', at('US'), 'SG', at('SG'));
