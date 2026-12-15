import type { Tone } from '#lib/ui/tone.ts';
import type { WorkspaceRole } from './types.ts';

const ORDER: WorkspaceRole[] = ['VIEWER', 'MEMBER', 'ADMIN', 'OWNER'];

export const ROLES: Record<WorkspaceRole, { label: string; tone: Tone; help: string }> = {
	VIEWER: { label: 'Viewer', tone: 'stone', help: 'Reads links, statistics and logs.' },
	MEMBER: { label: 'Member', tone: 'linen', help: 'Creates and edits links and campaigns.' },
	ADMIN: { label: 'Admin', tone: 'teal', help: 'Manages members, invitations and API keys.' },
	OWNER: { label: 'Owner', tone: 'teal', help: 'Everything, including owners and deleting the workspace.' }
};

export const atLeast = (role: WorkspaceRole | null, min: WorkspaceRole) =>
	role != null && ORDER.indexOf(role) >= ORDER.indexOf(min);

/** Rôles qu'on peut donner : jamais plus que le sien (règle du backend). */
export const grantable = (own: WorkspaceRole | null) =>
	ORDER.filter((r) => atLeast(own, r)).map((r) => ({ value: r, label: ROLES[r].label }));
