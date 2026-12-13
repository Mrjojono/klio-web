/** Copie un texte et expose `copied` pendant 1,5 s (pour afficher « Copied »). */
export function clipboard() {
	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;
	return {
		get copied() {
			return copied;
		},
		async copy(text: string) {
			await navigator.clipboard.writeText(text);
			copied = true;
			clearTimeout(timer);
			timer = setTimeout(() => (copied = false), 1500);
		}
	};
}
