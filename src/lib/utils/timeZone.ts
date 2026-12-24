/** Fuseau du navigateur, envoyé à l'API pour découper les jours, semaines et mois. */
export const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** L'heure de ce fuseau diffère-t-elle de l'UTC à cet instant ? (non à Lomé, oui à Tokyo) */
export function differsFromUtc(zone: string, at = new Date()): boolean {
	const hour = (timeZone: string) => at.toLocaleString('en', { timeZone, dateStyle: 'short', timeStyle: 'short' });
	return hour(zone) !== hour('UTC');
}

/** Avertissement quand l'API a gardé l'UTC (longues périodes) alors que le lecteur n'y est pas. */
export function utcNote(used: string, interval: string, zone = browserZone()): string | null {
	return used === 'UTC' && interval !== 'hour' && differsFromUtc(zone) ? `Long periods are grouped by UTC ${interval}, not your local time.` : null;
}
