/** Tracés 24×24 (trait), repris du design. Ajouter une icône = une ligne ici. */
export const ICONS = {
	link: 'M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5',
	chart: 'M5 20V10M12 20V4M19 20v-7',
	shield: 'M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6zM8.5 12l2.5 2.5L15.5 10',
	home: 'M3 11l9-8 9 8M5 10v10h14V10',
	plus: 'M12 5v14M5 12h14',
	arrow: 'M5 12h14M13 6l6 6-6 6',
	copy: 'M9 4h6v3H9zM7 5H5v16h14V5h-2',
	search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
	log: 'M4 6h16M4 12h16M4 18h10',
	anchor: 'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 8v13M5 13a7 7 0 0 0 14 0M8 11h8',
	out: 'M15 4h4v16h-4M10 16l4-4-4-4M14 12H4',
	check: 'M5 12l5 5L20 7'
} as const;

export type IconName = keyof typeof ICONS;
