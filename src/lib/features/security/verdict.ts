import type { Tone } from '#lib/ui/tone.ts';
import type { SecurityAction, SecurityMode, Verdict } from './types.ts';

export const VERDICT: Record<Verdict, { label: string; tone: Tone }> = {
	ALLOW: { label: 'Safe', tone: 'teal' },
	WARN: { label: 'Suspicious', tone: 'linen' },
	BLOCK: { label: 'Blocked', tone: 'red' }
};

export const ACTION: Record<SecurityAction, { label: string; tone: Tone }> = {
	ALLOWED: { label: 'Allowed', tone: 'teal' },
	WARNED: { label: 'Warned', tone: 'linen' },
	BYPASSED: { label: 'Bypassed', tone: 'rose' },
	BLOCKED: { label: 'Blocked', tone: 'red' },
	MONITORED: { label: 'Monitored', tone: 'stone' }
};

/** Niveaux de protection d'un workspace ou d'un lien (ADR-007). */
export const MODE: Record<SecurityMode, { label: string; tone: Tone; help: string }> = {
	OFF: { label: 'Off', tone: 'stone', help: 'No click-time check. Links redirect straight away.' },
	MONITOR: {
		label: 'Monitor',
		tone: 'linen',
		help: 'Destinations are checked and risky clicks are logged, but visitors are never stopped.'
	},
	PROTECT: {
		label: 'Protect',
		tone: 'teal',
		help: 'Suspicious destinations show a warning the visitor can bypass; dangerous ones are blocked.'
	},
	STRICT: {
		label: 'Strict',
		tone: 'red',
		help: 'Anything suspicious is blocked without a bypass, and so is a destination Klio could not fully check.'
	}
};

export const MODES = Object.keys(MODE) as SecurityMode[];
