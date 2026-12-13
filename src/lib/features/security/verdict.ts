import type { Tone } from '#lib/ui/tone.ts';
import type { SecurityAction, Verdict } from './types.ts';

export const VERDICT: Record<Verdict, { label: string; tone: Tone }> = {
	ALLOW: { label: 'Safe', tone: 'teal' },
	WARN: { label: 'Suspicious', tone: 'linen' },
	BLOCK: { label: 'Blocked', tone: 'red' }
};

export const ACTION: Record<SecurityAction, { label: string; tone: Tone }> = {
	ALLOWED: { label: 'Allowed', tone: 'teal' },
	WARNED: { label: 'Warned', tone: 'linen' },
	BYPASSED: { label: 'Bypassed', tone: 'rose' },
	BLOCKED: { label: 'Blocked', tone: 'red' }
};
