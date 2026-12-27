import type { Map as GlMap } from 'maplibre-gl';
import { circle, distanceKm, sample, type Tool } from './area.ts';
import type { LngLat } from './places.ts';

/** En dessous, c'est un clic, pas un tracé. */
const MIN_DRAG_PX = 6;

/**
 * Dessin d'une zone en un seul geste (souris, stylet ou doigt). `onpreview` suit le geste ;
 * `ondone` reçoit la zone finale. Renvoie l'arrêt de l'outil.
 */
export function draw(map: GlMap, tool: Tool, onpreview: (points: LngLat[], note: string) => void, ondone: (points: LngLat[]) => void): () => void {
	const box = map.getCanvasContainer();
	const stop = new AbortController();
	let path: [number, number][] = [];
	const at = (e: PointerEvent): [number, number] => {
		const r = box.getBoundingClientRect();
		return [e.clientX - r.left, e.clientY - r.top];
	};
	const ground = (p: [number, number]): LngLat => {
		const { lng, lat } = map.unproject(p);
		return [lng, lat];
	};
	function shape(): { points: LngLat[]; note: string } {
		const [a, b] = [path[0]!, path.at(-1)!];
		if (tool === 'rectangle') return { points: ([a, [b[0], a[1]], b, [a[0], b[1]]] as [number, number][]).map(ground), note: '' };
		if (tool === 'lasso') return { points: sample(path).map(ground), note: '' };
		const km = distanceKm(ground(a), ground(b));
		return { points: circle(ground(a), km), note: `${Math.round(km).toLocaleString('en')} km radius` };
	}
	const far = () => path.some(([x, y]) => Math.hypot(x - path[0]![0], y - path[0]![1]) >= MIN_DRAG_PX);

	map.dragPan.disable();
	box.style.touchAction = 'none';
	map.getCanvas().style.cursor = 'crosshair';
	const on = (type: string, run: (e: PointerEvent) => void) => box.addEventListener(type, run as EventListener, { signal: stop.signal });
	on('pointerdown', (e) => {
		if (!e.isPrimary || e.button !== 0) return;
		box.setPointerCapture(e.pointerId);
		path = [at(e)];
	});
	on('pointermove', (e) => {
		if (!path.length || !e.isPrimary) return;
		path.push(at(e));
		const { points, note } = shape();
		onpreview(points, note);
	});
	on('pointerup', (e) => {
		if (!path.length || !e.isPrimary) return;
		path.push(at(e));
		const points = far() ? shape().points : [];
		path = [];
		// Après l'événement « click » du même geste : il ne doit pas sélectionner un pays.
		setTimeout(() => (points.length ? ondone(points) : onpreview([], '')));
	});
	on('pointercancel', () => {
		path = [];
		onpreview([], '');
	});
	return () => {
		stop.abort();
		map.dragPan.enable();
		box.style.touchAction = '';
		map.getCanvas().style.cursor = '';
	};
}
