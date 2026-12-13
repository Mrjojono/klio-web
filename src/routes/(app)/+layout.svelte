<script lang="ts">
	import type { LayoutProps } from './$types.ts';

	// La garde de session est dans +layout.ts ; l'habillage dépend du groupe :
	// (console) = barre latérale, (focus) = barre du haut seule.
	let { children }: LayoutProps = $props();
</script>

{@render children()}
