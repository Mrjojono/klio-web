/** Valeur qui suit `get()` avec un délai : évite un appel API à chaque frappe. */
export function debounced<T>(get: () => T, ms = 250) {
	let value = $state(get());
	$effect(() => {
		const next = get();
		const timer = setTimeout(() => (value = next), ms);
		return () => clearTimeout(timer);
	});
	return {
		get current() {
			return value;
		}
	};
}
