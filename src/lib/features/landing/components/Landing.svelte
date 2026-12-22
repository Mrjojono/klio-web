<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import type { IconName } from '#lib/ui/icons.ts';
	import Logo from '#lib/ui/Logo.svelte';
	import VerifyLink from './VerifyLink.svelte';

	/** Accueil public, affiché sur `/` aux visiteurs non connectés. */
	const FEATURES: { icon: IconName; title: string; text: string }[] = [
		{ icon: 'chart', title: 'Click tracking', text: 'See the country, device and source behind every click, with bots filtered out.' },
		{ icon: 'shield', title: 'Protection at click time', text: 'Destinations are checked when someone clicks, so a link that turns into phishing can be stopped.' },
		{ icon: 'cube', title: 'Proof of integrity', text: 'Clicks are sealed into Merkle proofs that can be anchored on a blockchain, for anyone to verify.' }
	];
</script>

<svelte:head>
	<title>Klio · Short links you can trust</title>
	<meta name="description" content="Short links with click tracking, phishing protection at click time and verifiable proof of integrity." />
</svelte:head>

<div class="landing">
	<header>
		<a class="brand" href="/" aria-label="Klio home"><Logo size={36} /></a>
		<nav aria-label="Main">
			<a href="/docs" target="_blank" rel="noopener">Docs</a>
			<Button variant="secondary" href="/login">Sign in</Button>
		</nav>
	</header>

	<main>
		<section class="hero">
			<h1>Short links you can&nbsp;trust</h1>
			<p>Know where clicks come from, stop phishing before it lands, and prove your numbers are real.</p>
			<Button size="lg" href="/login?next=/dashboard">Open console <Icon name="arrow" size={16} /></Button>
		</section>
		<ul>
			{#each FEATURES as f (f.title)}
				<li>
					<span class="icon"><Icon name={f.icon} size={22} /></span>
					<h2>{f.title}</h2>
					<p>{f.text}</p>
				</li>
			{/each}
		</ul>
	</main>

	<footer>
		<nav aria-label="Resources">
			<a href="https://github.com/Mrjojono/klio" target="_blank" rel="noopener">GitHub</a>
			<a href="/docs" target="_blank" rel="noopener">API documentation</a>
		</nav>
		<VerifyLink />
	</footer>
</div>

<style>
	.landing { display: flex; flex-direction: column; width: min(1120px, 100%); min-height: 100vh; margin: 0 auto; padding: 0 40px; }
	header { display: flex; align-items: center; justify-content: space-between; height: 80px; }
	.brand { color: var(--ink); text-decoration: none; }
	header nav { display: flex; align-items: center; gap: 24px; }
	main { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 96px; padding: 72px 0 80px; }
	.hero { display: flex; flex-direction: column; align-items: flex-start; gap: 24px; }
	h1 { max-width: 12ch; margin: 0; font-family: var(--font-serif); font-weight: 400; font-size: clamp(44px, 8vw, 88px); line-height: 1; letter-spacing: -0.02em; text-wrap: balance; }
	.hero p { max-width: 46ch; margin: 0; font-size: 18px; color: var(--ink-soft); }
	ul { display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px; margin: 0; padding: 0; list-style: none; }
	.icon { color: var(--teal); }
	h2 { margin: 12px 0 6px; font-size: 16px; font-weight: 600; }
	li p { max-width: 38ch; margin: 0; font-size: 15px; color: var(--ink-soft); }
	footer { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 24px 40px; padding: 28px 0 36px; border-top: 1px solid var(--border); }
	footer nav { display: flex; flex-wrap: wrap; gap: 8px 28px; }
	header nav > a:first-child, footer a { color: var(--ink-soft); text-decoration: none; }
	header nav > a:first-child:hover, footer a:hover { color: var(--ink); text-decoration: underline; }
	@media (max-width: 760px) {
		.landing { padding: 0 20px; }
		header { height: 64px; }
		main { justify-content: flex-start; gap: 56px; padding: 56px 0; }
		ul { grid-template-columns: 1fr; gap: 28px; }
	}
</style>
