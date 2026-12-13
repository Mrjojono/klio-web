import type { IconName } from '#lib/ui/icons.ts';

export type NavItem = { href: string; label: string; icon: IconName };
export type NavGroup = { label: string; items: NavItem[] };

/** Menu de la console. Une nouvelle page = une entrée ici. */
export const NAV: NavGroup[] = [
	{
		label: 'Overview',
		items: [{ href: '/', label: 'Quick create', icon: 'plus' }]
	},
	{
		label: 'Manage',
		items: [{ href: '/links', label: 'Links', icon: 'link' }]
	},
	{
		label: 'Protection',
		items: [
			{ href: '/security/check', label: 'Link checker', icon: 'shield' },
			{ href: '/security/events', label: 'Click decisions', icon: 'log' }
		]
	},
	{
		label: 'Integrity',
		items: [{ href: '/audit', label: 'Audit log', icon: 'anchor' }]
	}
];

export const isActive = (href: string, path: string) => (href === '/' ? path === '/' : path.startsWith(href));
