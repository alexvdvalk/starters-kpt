<script lang="ts">
	import DirectusImage from '$lib/components/shared/DirectusImage.svelte';
	import setAttr from '$lib/directus/visualEditing';
	import type { BlockHero } from '$lib/types/directus-schema';

	interface Props {
		hero: BlockHero;
		publishedDate?: string | null;
		researchId: string;
	}

	let { hero, publishedDate, researchId }: Props = $props();

	const imageUuid = $derived(typeof hero.image === 'string' ? hero.image : hero.image?.id);

	const imageAlt = $derived(hero.headline || hero.tagline || 'Research publication');

	const formattedDate = $derived(
		publishedDate
			? new Intl.DateTimeFormat('en-GB', {
					day: 'numeric',
					month: 'short',
					year: 'numeric'
				})
					.format(new Date(publishedDate))
					.toUpperCase()
			: null
	);
</script>

<section
	class="relative flex min-h-[min(60vh,640px)] w-full items-center justify-center overflow-hidden"
>
	{#if imageUuid}
		<div
			class="absolute inset-0"
			data-directus={setAttr({
				collection: 'block_hero',
				item: hero.id,
				fields: 'image',
				mode: 'modal'
			})}
		>
			<DirectusImage
				uuid={imageUuid}
				alt={imageAlt}
				class="h-full w-full object-cover object-center"
				fill
				sizes="100vw"
				loading="eager"
				fetchpriority="high"
			/>
		</div>
	{/if}

	<div class="absolute inset-0 bg-black/35" aria-hidden="true"></div>

	<div class="relative z-10 flex max-w-5xl flex-col items-center px-6 py-20 text-center">
		{#if hero.tagline}
			<p
				class="mb-6 text-sm font-medium uppercase tracking-[0.2em] text-[#F5D547]"
				data-directus={setAttr({
					collection: 'block_hero',
					item: hero.id,
					fields: 'tagline',
					mode: 'popover'
				})}
			>
				{hero.tagline}
			</p>
		{/if}

		{#if hero.headline}
			<h1
				class="mb-12 max-w-4xl text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.15] tracking-tight text-white"
				style="font-family: 'Playfair Display', Georgia, serif;"
				data-directus={setAttr({
					collection: 'block_hero',
					item: hero.id,
					fields: 'headline',
					mode: 'popover'
				})}
			>
				{hero.headline}
			</h1>
		{/if}

		{#if formattedDate}
			<p
				class="text-base font-normal uppercase tracking-[0.15em] text-white"
				data-directus={setAttr({
					collection: 'research',
					item: researchId,
					fields: 'publication_date',
					mode: 'popover'
				})}
			>
				{formattedDate}
			</p>
		{/if}
	</div>
</section>
