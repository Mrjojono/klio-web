import type { Tone } from '#lib/ui/tone.ts';
import type { LinkStatus } from './types.ts';

export const LINK_STATUS: Record<LinkStatus, { label: string; tone: Tone }> = {
	ACTIVE: { label: 'Active', tone: 'teal' },
	DISABLED: { label: 'Disabled', tone: 'linen' },
	EXPIRED: { label: 'Expired', tone: 'stone' },
	BLOCKED: { label: 'Blocked', tone: 'red' }
};
