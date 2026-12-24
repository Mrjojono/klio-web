/** Événements auxquels une adresse de workspace peut s'abonner. */
export const WEBHOOK_EVENTS = [
	{ value: 'click.created', label: 'Click', hint: 'One call per human click: can be a lot.' },
	{ value: 'conversion.created', label: 'Conversion' },
	{ value: 'link.click_spike', label: 'Unusual click spike' },
	{ value: 'link.blocked', label: 'Link blocked for safety' },
	{ value: 'link.expired', label: 'Link expired' },
	{ value: 'link.disabled', label: 'Link disabled (click limit reached)' }
] as const;

export type SubscribedEvent = (typeof WEBHOOK_EVENTS)[number]['value'];
