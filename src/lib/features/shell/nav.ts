import type { IconName } from '#lib/ui/icons.ts';

export type NavItem = { href: string; label: string; icon: IconName; /** Page inutile en lecture seule. */ editors?: boolean };
export type NavGroup = { label: string; items: NavItem[] };

/** Menu de la barre latérale (groupe (console)). La création rapide `/` est hors console. */
export const NAV: NavGroup[] = [
	{
		label: 'Overview',
		items: [
			{ href: '/dashboard', label: 'Dashboard', icon: 'home' },
			{ href: '/analytics', label: 'Analytics', icon: 'chart' },
			{ href: '/alerts', label: 'Click alerts', icon: 'bell' }
		]
	},
	{
		label: 'Manage',
		items: [
			{ href: '/links', label: 'Links', icon: 'link' },
			{ href: '/places', label: 'QR places', icon: 'pin' },
			{ href: '/marketing', label: 'Marketing campaigns', icon: 'chart' },
			{ href: '/campaigns', label: 'Awareness campaigns', icon: 'mail' },
			{ href: '/webhooks', label: 'Webhooks', icon: 'webhook' }
		]
	},
	{
		label: 'Protection',
		items: [
			{ href: '/security/policy', label: 'Protection policy', icon: 'shield' },
			{ href: '/security/detection', label: 'Detection rules', icon: 'flag' },
			{ href: '/security/check', label: 'Link checker', icon: 'search', editors: true },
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
	},
	{
		label: 'Workspace',
		items: [
			{ href: '/settings/members', label: 'Members', icon: 'users' },
			{ href: '/settings/api-keys', label: 'API keys', icon: 'key' },
			{ href: '/settings/domains', label: 'Domains', icon: 'external' },
			{ href: '/settings/account', label: 'Settings', icon: 'user' }
		]
	}
];

export const isActive = (href: string, path: string) => path === href || path.startsWith(href + '/');
