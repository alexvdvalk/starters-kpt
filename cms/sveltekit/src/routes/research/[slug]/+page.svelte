<script lang="ts">
	import { page } from '$app/state';
	import { Button } from '$lib/components/ui/button';
	import setAttr from '$lib/directus/visualEditing';
	import { Pencil } from '@lucide/svelte';
	import SavillsContent from './Savills-Content.svelte';
	import SavillsHero from './Savills-Hero.svelte';
	import SavillsSideBar from './Savills-SideBar.svelte';
	import { getResearch } from '../research.remote';
	import type {
		BlockHero,
		ContentType,
		Country,
		DirectusUser,
		ResearchContent
	} from '$lib/types/directus-schema';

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

	const tags = $derived.by(() => {
		const result: ContentType[] = [];
		for (const entry of research?.tags ?? []) {
			const tag = entry.content_types_id;
			if (tag && typeof tag === 'object') result.push(tag);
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

<div class="relative">
	{#if hero}
		<SavillsHero hero={hero as BlockHero} {publishedDate} researchId={research.id} />
	{/if}

	<section class="bg-white py-12 md:py-16">
		<div
			class="container mx-auto grid grid-cols-1 gap-12 px-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] lg:gap-16"
		>
			<main class="min-w-0">
				{#if research?.title}
					<h2
						class="mb-6 font-sans text-[clamp(1.25rem,2.5vw,1.5rem)] font-normal leading-snug text-[#42566E]"
						data-directus={setAttr({
							collection: 'research',
							item: research.id,
							fields: 'title',
							mode: 'popover'
						})}
					>
						{research.title}
					</h2>
				{/if}

				{#if research?.summary}
					<p
						class="mb-6 text-base leading-relaxed text-[#42566E]"
						data-directus={setAttr({
							collection: 'research',
							item: research.id,
							fields: 'summary',
							mode: 'drawer'
						})}
					>
						{research.summary}
					</p>
				{/if}

				{#if research?.title || research?.summary}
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
					researchId={research.id}
					{authors}
					readTime={research?.read_time}
					{countries}
					{tags}
				/>
			</div>
		</div>
	</section>

	{#if page.data.visualEditingEnabled && research?.id}
		<div class="fixed inset-x-0 bottom-4 z-[60] flex w-full items-center justify-center gap-2 p-4">
			<Button
				id="visual-editing-button"
				variant="secondary"
				class="visual-editing-button-class"
				data-directus={setAttr({
					collection: 'research',
					item: research.id,
					fields: ['content'],
					mode: 'modal'
				})}
			>
				<Pencil class="mr-2 size-4" />
				Edit All Blocks
			</Button>
		</div>
	{/if}
</div>

<style>
	:global(
		.directus-visual-editing-overlay.visual-editing-button-class
			.directus-visual-editing-edit-button
	) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		transform: none;
		background: transparent;
	}
	:global(.directus-visual-editing-overlay.visual-editing-button-class) {
		opacity: 0 !important;
		z-index: 70 !important;
	}
	:global(.directus-visual-editing-overlay) {
		z-index: 40 !important;
	}
</style>
