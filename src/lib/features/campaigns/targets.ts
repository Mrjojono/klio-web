import type { TargetInput } from './types.ts';

/**
 * Lit une liste collée : une personne par ligne, « email, prénom, service » (prénom et service facultatifs).
 * Renvoie les destinataires valides et les lignes rejetées.
 */
export function parseTargets(text: string): { targets: TargetInput[]; rejected: string[] } {
	const targets: TargetInput[] = [];
	const rejected: string[] = [];
	for (const raw of text.split(/\r?\n/)) {
		const line = raw.trim();
		if (!line || line.toLowerCase().startsWith('email')) continue;
		const [email, firstName, department] = line.split(/[,;\t]/).map((s) => s.trim());
		if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
			rejected.push(line);
			continue;
		}
		targets.push({ email, ...(firstName ? { firstName } : {}), ...(department ? { department } : {}) });
	}
	return { targets, rejected };
}
