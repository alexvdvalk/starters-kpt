<script lang="ts">
	import SavillsContent from './Savills-Content.svelte';
	import SavillsHero from './Savills-Hero.svelte';
	import SavillsSideBar from './Savills-SideBar.svelte';
	import { getResearch } from '../research.remote';
	import type { BlockHero, Country, DirectusUser, ResearchContent } from '$lib/types/directus-schema';

	let { params } = $props();

	const slug = $derived(params.slug);
	const research = $derived(await getResearch(slug));

	const hero = $derived(
		typeof research?.hero === 'object' && research.hero !== null ? research.hero : null
	);

	const authors = $derived.by(() => {
		const result: DirectusUser[] = [];
		for (const entry of research?.authors ?? []) {
			const author = entry.directus_users_id;
			if (author && typeof author === 'object') result.push(author);
		}
		return result;
	});

	const countries = $derived.by(() => {
		const result: Country[] = [];
		for (const entry of research?.countries ?? []) {
			const country = entry.countries_id;
			if (country && typeof country === 'object') result.push(country);
		}
		return result;
	});

	const contentBlocks = $derived(
		([...(research?.content ?? [])] as ResearchContent[]).sort((a, b) => {
			const sortA = a.sort ?? Number.MAX_SAFE_INTEGER;
			const sortB = b.sort ?? Number.MAX_SAFE_INTEGER;
			return sortA - sortB || a.id - b.id;
		})
	);

	const publishedDate = $derived(
		research?.publication_date ??
			(typeof hero?.description === 'string' ? hero.description : null) ??
			research?.date_created
	);
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

{#if hero}
	<SavillsHero hero={hero as BlockHero} {publishedDate} />
{/if}

<section class="bg-white py-12 md:py-16">
	<div class="container mx-auto grid grid-cols-1 gap-12 px-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] lg:gap-16">
		<main class="min-w-0">
			{#if research?.title}
				<h2 class="mb-6 font-sans text-[clamp(1.25rem,2.5vw,1.5rem)] font-normal leading-snug text-[#42566E]">
					{research.title}
				</h2>
				<hr class="mb-10 border-[#E5E8EB]" />
			{/if}

			<div class="space-y-12">
				{#each contentBlocks as block (block.id)}
					<SavillsContent {block} />
				{/each}
			</div>
		</main>

		<div class="lg:sticky lg:top-8 lg:self-start">
			<SavillsSideBar
				{authors}
				readTime={research?.read_time}
				countries={countries}
			/>
		</div>
	</div>
</section>
