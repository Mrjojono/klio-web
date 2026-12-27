import 'maplibre-gl/dist/maplibre-gl.css';
import type { ExpressionSpecification, GeoJSONSource, StyleSpecification } from 'maplibre-gl';
import { AttributionControl, FullscreenControl, GlobeControl, Map as GlMap, NavigationControl, ScaleControl, setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import type { FeatureCollection } from 'geojson';
import fineUrl from './countries-fine.json?url';
import detailsUrl from './details.json?url';

/** Au-delà de ce zoom, villes et régions servent de repères ; leur fichier n'est chargé qu'alors. */
const DETAILS_ZOOM = 2.5;
export const WORLD: [number, number, number, number] = [-125, -48, 160, 72];
export const EMPTY: FeatureCollection = { type: 'FeatureCollection', features: [] };

const FONT = ['Inter Variable', 'sans-serif'];
const clicks: ExpressionSpecification = ['get', 'clicks'];
/** Surface du cercle proportionnelle aux clics ; assez grand pour rester cliquable, plus petit de loin pour ne pas cacher les pays. */
const radius = (max: number): ExpressionSpecification => {
	const size = (largest: number): ExpressionSpecification => ['max', 6, ['min', largest * 1.15, ['*', largest, ['sqrt', ['/', clicks, Math.max(1, max)]]]]];
	return ['interpolate', ['linear'], ['zoom'], 1, size(13), 4, size(26)];
};

/** Style complet, sans aucune adresse externe : ni tuiles, ni polices, ni images. */
function style(countries: FeatureCollection, css: (token: string) => string): StyleSpecification {
	const surface = css('--surface');
	return {
		version: 8,
		sources: {
			countries: { type: 'geojson', data: countries, promoteId: 'code' },
			details: { type: 'geojson', data: EMPTY },
			places: { type: 'geojson', data: EMPTY, cluster: true, clusterRadius: 26, clusterMaxZoom: 7, clusterProperties: { clicks: ['+', ['get', 'clicks']] } },
			spots: { type: 'geojson', data: EMPTY },
			area: { type: 'geojson', data: EMPTY },
			qr: { type: 'geojson', data: EMPTY },
			focus: { type: 'geojson', data: EMPTY }
		},
		layers: [
			{ id: 'sea', type: 'background', paint: { 'background-color': css('--teal-tint') } },
			{
				id: 'countries', type: 'fill', source: 'countries',
				paint: {
					// 0 clic : couleur neutre. Ensuite, de clair à foncé.
					'fill-color': ['case', ['>', ['coalesce', ['feature-state', 'heat'], 0], 0], ['interpolate', ['linear'], ['feature-state', 'heat'], 0, HEAT[0], 1, HEAT[1]], css('--surface')],
					// De près, la couleur s'efface pour laisser lire les villes.
					'fill-opacity': ['interpolate', ['linear'], ['zoom'], 3, 1, 5.5, ['case', ['>', ['coalesce', ['feature-state', 'heat'], 0], 0], 0.4, 1]]
				}
			},
			{ id: 'regions', type: 'line', source: 'details', filter: ['has', 'border'], minzoom: DETAILS_ZOOM, paint: { 'line-color': css('--ink'), 'line-opacity': ['interpolate', ['linear'], ['zoom'], DETAILS_ZOOM, 0, 4, 0.18], 'line-width': 0.7 } },
			{ id: 'outlines', type: 'line', source: 'countries', paint: { 'line-color': css('--faint'), 'line-width': 0.6 } },
			{ id: 'outline-hover', type: 'line', source: 'countries', paint: { 'line-color': css('--ink'), 'line-width': 1.6, 'line-opacity': ['case', ['boolean', ['feature-state', 'hover'], false], 1, 0] } },
			{
				id: 'towns', type: 'symbol', source: 'details', minzoom: DETAILS_ZOOM,
				filter: ['all', ['has', 'name'], ['<=', ['get', 'zoom'], ['+', ['zoom'], 1]]],
				layout: { 'text-field': ['get', 'name'], 'text-font': FONT, 'text-size': 11, 'symbol-sort-key': ['get', 'zoom'], 'text-padding': 6, 'text-offset': [0, 0.9], 'text-anchor': 'top' },
				paint: { 'text-color': css('--ink-soft'), 'text-halo-color': surface, 'text-halo-width': 1.4 }
			},
			{
				id: 'heat', type: 'heatmap', source: 'spots', layout: { visibility: 'none' },
				paint: {
					'heatmap-weight': ['get', 'weight'],
					'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 14, 7, 60],
					'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 1, 7, 1.6],
					'heatmap-color': ['interpolate', ['linear'], ['heatmap-density'], 0, 'rgba(235,216,186,0)', 0.2, 'rgba(226,190,130,0.7)', 0.5, '#c98a3c', 0.8, '#a4482a', 1, '#7a1f18']
				}
			},
			{ id: 'area-fill', type: 'fill', source: 'area', paint: { 'fill-color': css('--ink'), 'fill-opacity': 0.08 } },
			{ id: 'area-line', type: 'line', source: 'area', paint: { 'line-color': css('--ink'), 'line-width': 2, 'line-dasharray': [2, 1.5] } },
			{ id: 'places', type: 'circle', source: 'places', paint: { 'circle-color': css('--linen-ink'), 'circle-opacity': 0.88, 'circle-stroke-color': surface, 'circle-stroke-width': 2, 'circle-radius': radius(1) } },
			{
				id: 'counts', type: 'symbol', source: 'places', filter: ['has', 'point_count'],
				layout: { 'text-field': ['number-format', ['get', 'point_count'], { locale: 'en' }], 'text-font': FONT, 'text-size': 11, 'text-allow-overlap': true },
				paint: { 'text-color': surface }
			},
			{ id: 'qr', type: 'circle', source: 'qr', paint: { 'circle-radius': 5, 'circle-color': css('--teal'), 'circle-stroke-color': surface, 'circle-stroke-width': 2 } },
			{
				id: 'qr-names', type: 'symbol', source: 'qr', minzoom: 4,
				layout: { 'text-field': ['get', 'name'], 'text-font': FONT, 'text-size': 11, 'text-anchor': 'top', 'text-offset': [0, 0.8] },
				paint: { 'text-color': css('--ink'), 'text-halo-color': surface, 'text-halo-width': 1.5 }
			},
			{ id: 'focus', type: 'circle', source: 'focus', paint: { 'circle-radius': 16, 'circle-color': 'transparent', 'circle-stroke-color': css('--ink'), 'circle-stroke-width': 2 } }
		]
	};
}

/** Du clair au foncé, dans la teinte de la console ; le même dégradé sert à la légende. */
export const HEAT = ['#c5d6d4', '#3f5a5c'] as const;

/** `page` : la carte occupe tout l'écran ; la molette zoome alors sans touche. */
export function createMap(container: HTMLElement, countries: FeatureCollection, page = false, credits: string[] = []) {
	setWorkerUrl(new URL(workerUrl, location.href).href);
	const css = (token: string) => getComputedStyle(container).getPropertyValue(token).trim();
	const map = new GlMap({
		container,
		style: style(countries, css),
		bounds: WORLD,
		minZoom: 0,
		maxZoom: 9,
		attributionControl: false,
		dragRotate: false,
		pitchWithRotate: false,
		// La page continue de défiler sous la souris ou le doigt : zoom avec Ctrl + molette ou à deux doigts.
		cooperativeGestures: !page
	});
	map.touchZoomRotate.disableRotation();
	map.addControl(new NavigationControl({ showCompass: false }), 'top-right');
	map.addControl(new GlobeControl(), 'top-right');
	if (!page) map.addControl(new FullscreenControl(), 'top-right');
	map.addControl(new ScaleControl(), 'bottom-left');
	map.addControl(
		new AttributionControl({
			compact: false,
			customAttribution: ['<a href="https://maplibre.org" target="_blank" rel="noreferrer">MapLibre</a>', 'Natural Earth', ...credits]
		})
	);
	map.on('projectiontransition', () => {
		if (map.getProjection()?.type === 'globe' && map.getZoom() < 1.3) map.easeTo({ zoom: 1.3, animate: !matchMedia('(prefers-reduced-motion: reduce)').matches });
	});
	const loadDetails = () => {
		if (map.getZoom() < DETAILS_ZOOM) return;
		map.off('zoom', loadDetails);
		(map.getSource('details') as GeoJSONSource).setData(new URL(detailsUrl, location.href).href);
		(map.getSource('countries') as GeoJSONSource).setData(new URL(fineUrl, location.href).href);
	};
	map.on('zoom', loadDetails);
	map.once('load', loadDetails);
	return map;
}

export function setMax(map: GlMap, max: number) {
	map.setPaintProperty('places', 'circle-radius', radius(max));
}

export function setView(map: GlMap, view: 'circles' | 'heat') {
	for (const [id, on] of [['heat', view === 'heat'], ['places', view === 'circles'], ['counts', view === 'circles']] as const) map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
}
