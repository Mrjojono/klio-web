import { api, unwrap } from '#lib/api/client.ts';
import type { ApiResponse } from '#lib/api/types.ts';

export type ReportSchedule = ApiResponse<'/api/report-schedules', 'get'>['items'][number];
export type NewReportSchedule = {
	campaignId?: string | null;
	folderId?: string | null;
	frequency: ReportSchedule['frequency'];
	timeZone: string;
	sendHour: number;
	recipientUserIds: string[];
};

export const listReportSchedules = () => unwrap(api.GET('/api/report-schedules'));

export const createReportSchedule = (body: NewReportSchedule) => unwrap(api.POST('/api/report-schedules', { body }));

export const deleteReportSchedule = (id: string) => unwrap(api.DELETE('/api/report-schedules/{id}', { params: { path: { id } } }));
