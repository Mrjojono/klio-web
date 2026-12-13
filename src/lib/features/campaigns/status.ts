import type { Tone } from '#lib/ui/tone.ts';
import type { CampaignStatus } from './types.ts';

export const CAMPAIGN_STATUS: Record<CampaignStatus, { label: string; tone: Tone }> = {
	DRAFT: { label: 'Draft', tone: 'stone' },
	RUNNING: { label: 'Running', tone: 'teal' },
	ENDED: { label: 'Ended', tone: 'linen' }
};
