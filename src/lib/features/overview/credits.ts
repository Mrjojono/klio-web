/** Mentions demandées par les licences des bases d'adresses IP, une par base utilisée. */
const CREDIT: Record<string, string> = {
	dbip: '<a href="https://db-ip.com" target="_blank" rel="noreferrer">IP geolocation by DB-IP</a>',
	geolite2: 'Includes GeoLite Data created by MaxMind, available from <a href="https://www.maxmind.com" target="_blank" rel="noreferrer">maxmind.com</a>',
	ip2location: 'Klio uses the IP2Location LITE database for <a href="https://www.ip2location.com" target="_blank" rel="noreferrer">IP geolocation</a>'
};
export const credits = (sources: string[]): string[] => sources.flatMap((s) => CREDIT[s] ?? []);

export const SOURCE_LABEL: Record<string, string> = { dbip: 'DB-IP Lite', geolite2: 'GeoLite2', ip2location: 'IP2Location LITE', ipapi: 'ip-api.com', combined: 'Klio (combined)' };
