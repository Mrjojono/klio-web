import type { IconName } from '#lib/ui/icons.ts';

export type NavItem = { href: string; label: string; icon: IconName };
export type NavGroup = { label: string; items: NavItem[] };

/** Menu de la barre latérale (groupe (console)). La création rapide `/` est hors console. */
export const NAV: NavGroup[] = [
	{
		label: 'Overview',
		items: [
			{ href: '/dashboard', label: 'Dashboard', icon: 'home' },
			{ href: '/analytics', label: 'Analytics', icon: 'chart' }
		]
	},
	{
		label: 'Manage',
		items: [
			{ href: '/links', label: 'Links', icon: 'link' },
			{ href: '/campaigns', label: 'Awareness campaigns', icon: 'mail' }
		]
	},
	{
		label: 'Protection',
		items: [
			{ href: '/security/check', label: 'Link checker', icon: 'shield' },
			{ href: '/security/events', label: 'Click decisions', icon: 'log' },
			{ href: '/security/reports', label: 'Abuse reports', icon: 'flag' },
			{ href: '/security/feeds', label: 'Threat feeds', icon: 'feed' }
		]
	},
	{
		label: 'Integrity',
		items: [
			{ href: '/anchoring', label: 'Anchoring', icon: 'cube' },
			{ href: '/audit', label: 'Audit log', icon: 'anchor' }
		]
	}
];

export const isActive = (href: string, path: string) => path === href || path.startsWith(href + '/');
