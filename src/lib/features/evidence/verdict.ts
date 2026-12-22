import type { Evidence } from './api.ts';

export type Conclusion = 'altered' | 'sealed' | 'partly' | 'unsealed' | 'empty';

/** Ce que le rapport permet d'affirmer, sans en dire plus. */
export function conclude({ summary, anchors }: Pick<Evidence, 'summary' | 'anchors'>): Conclusion {
	if (summary.altered > 0 || anchors.some((a) => !a.batchIntact || a.onChain === false)) return 'altered';
	if (summary.intact === 0) return 'empty';
	if (summary.batchesOnChain === 0) return 'unsealed';
	return summary.batchesOnChain === summary.batches ? 'sealed' : 'partly';
}

export const CONCLUSION: Record<Conclusion, { title: string; text: string; tone: 'red' | 'teal' | 'linen' }> = {
	altered: { tone: 'red', title: 'Some records do not match their proof', text: 'They were changed after being sealed. Do not rely on them.' },
	sealed: { tone: 'teal', title: 'Every sealed record is intact and published on a blockchain', text: 'Anyone can check the batch roots on the blockchain without trusting Klio.' },
	partly: { tone: 'linen', title: 'Records are intact; only some batches are on a blockchain', text: 'Batches that are not published rely on Klio’s word for their date.' },
	unsealed: { tone: 'linen', title: 'Records are intact, but not published on a blockchain', text: 'This shows they match the proofs Klio keeps. It does not prove to a third party when they were written.' },
	empty: { tone: 'linen', title: 'Nothing is sealed yet', text: 'Records are sealed in batches. Come back after the next one.' }
};
