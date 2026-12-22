/** Pic de clics à signaler sur le graphique. */
export type SpikeMark = { startedAt: string; peakClicks: number; link: { code: string } };

/** Pics rangés par barre : celle où ils ont commencé (la première si c'était avant la période), le plus fort d'abord. */
export function spikesByBucket<T extends SpikeMark>(buckets: string[], spikes: T[]): Map<number, T[]> {
	const starts = buckets.map((b) => Date.parse(b));
	const marks = new Map<number, T[]>();
	if (!starts.length) return marks;
	for (const s of [...spikes].sort((a, b) => b.peakClicks - a.peakClicks)) {
		const at = Date.parse(s.startedAt);
		const i = Math.max(0, starts.findLastIndex((t) => t <= at));
		marks.set(i, [...(marks.get(i) ?? []), s]);
	}
	return marks;
}
