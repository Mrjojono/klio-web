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
	menu: 'M4 7h16M4 12h16M4 17h16',
	close: 'M6 6l12 12M18 6L6 18',
	check: 'M5 12l5 5L20 7',
	mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
	flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
	feed: 'M5 19a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16',
	webhook: 'M9 8a3 3 0 1 1 5 2l-3 5M15 16h-5M17 13a3 3 0 1 1-2 5M7 13a3 3 0 1 0 3 5',
	trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
	refresh: 'M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4',
	play: 'M7 4l13 8-13 8z',
	stop: 'M6 6h12v12H6z',
	download: 'M12 4v12M7 11l5 5 5-5M5 20h14',
	external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
	pause: 'M8 5v14M16 5v14',
	cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5',
	users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 12 0v1M16 3.5a4 4 0 0 1 0 7M18 14a6 6 0 0 1 4 6v1',
	key: 'M15 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM10.5 13.5L3 21M6 18l3 3M4.5 19.5l2 2M15 7v.01',
	user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21v-1a8 8 0 0 1 16 0v1'
} as const;

export type IconName = keyof typeof ICONS;
