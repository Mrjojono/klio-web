<script lang="ts">
	let { size = 32, wordmark = true }: { size?: number; wordmark?: boolean } = $props();
	let failed = $state(false);
</script>

<span class="logo">
	{#if failed}
		<span class="mark" style:width="{size}px" style:height="{size}px" aria-hidden="true">K</span>
	{:else}
		<!-- Logo du design Claude Design (static/logo.png, 128 px) ; « K » si absent -->
		<img src="/logo.png" alt="" width={size} height={size} onerror={() => (failed = true)} />
	{/if}
	{#if wordmark}<span class="word">Klio</span>{/if}
</span>

<style>
	.logo { display: inline-flex; align-items: center; gap: 10px; }
	img, .mark { display: block; border-radius: 50%; }
	.mark { display: grid; place-items: center; background: var(--teal); color: #fff; font-family: var(--font-serif); }
	.word { font-family: var(--font-serif); font-size: 22px; }
</style>
