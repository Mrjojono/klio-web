export type Position = { latitude: number; longitude: number };

/** « 6.1375, 1.2123 », ou une adresse Google Maps qui contient « @6.1375,1.2123 ». */
export function parsePosition(text: string): Position | null {
	const number = String.raw`(-?\d{1,3}(?:\.\d+)?)`;
	const match = new RegExp(`@${number},${number}`).exec(text) ?? new RegExp(`^\\s*\\(?${number}\\s*[,;\\s]\\s*${number}\\)?\\s*$`).exec(text);
	if (!match) return null;
	const [latitude, longitude] = [Number(match[1]), Number(match[2])];
	return Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180 ? { latitude, longitude } : null;
}

export const showPosition = (p: Position) => `${+p.latitude.toFixed(5)}, ${+p.longitude.toFixed(5)}`;

/** Position de cet appareil, après accord dans le navigateur. */
export const myPosition = () =>
	new Promise<Position & { accuracy: number }>((resolve, reject) => {
		if (!navigator.geolocation) return reject(new Error('This browser cannot share its position.'));
		navigator.geolocation.getCurrentPosition(
			({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy }),
			(e) => reject(new Error(e.code === e.PERMISSION_DENIED ? 'Position not shared. Allow it in the browser, or paste the coordinates.' : 'Position not found. Paste the coordinates instead.')),
			{ enableHighAccuracy: true, timeout: 20_000, maximumAge: 0 }
		);
	});
