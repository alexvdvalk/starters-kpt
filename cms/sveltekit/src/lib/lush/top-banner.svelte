<script lang="ts">
	import { getHeadlineLinks } from './lush.remote';
	import type { BlockButton, HeadlineLink } from '$lib/types/directus-schema';
	import { fade } from 'svelte/transition';
	import { setAttr } from '@directus/visual-editing';

	const links = $derived(await getHeadlineLinks());
	let currentIndex = $state(0);

	const activeLink = $derived.by(() => {
		if (links.length > 0) {
			return links[currentIndex];
		}
		return undefined;
	});

	function getHref(link: HeadlineLink['link']): string | undefined {
		if (!link || typeof link === 'string') return undefined;
		const button = link as BlockButton;
		if (button.type === 'page') {
			const page = button.page;
			if (typeof page === 'object' && page?.permalink) return page.permalink;
		}
		if (button.type === 'post') {
			const post = button.post;
			if (typeof post === 'object' && post?.slug) return `/blog/${post.slug}`;
		}
		return button.url ?? undefined;
	}

	const href = $derived(getHref(activeLink?.link));

	$effect(() => {
		const count = links.length;
		currentIndex = 0;

		if (count < 2) return;

		let index = 0;
		const interval = setInterval(() => {
			index = (index + 1) % count;
			currentIndex = index;
		}, 2000);

		return () => clearInterval(interval);
	});
</script>

{#if links.length > 0 && activeLink?.text}
	<div
		class="relative h-8 w-full bg-slate-300 text-sm"
		data-directus={setAttr({
			collection: 'headline_links',
			item: activeLink.id,
			fields: ['text', 'link'],
			mode: 'modal'
		})}
	>
		{#key activeLink.id}
			<div
				class="absolute inset-0 flex items-center justify-center"
				in:fade={{ duration: 300 }}
				out:fade={{ duration: 300 }}
			>
				{#if href}
					<a {href} class="font-medium underline-offset-4 hover:underline">
						{@html activeLink.text}
					</a>
				{:else}
					<p class="font-medium">{@html activeLink.text}</p>
				{/if}
			</div>
		{/key}
	</div>
{/if}
