<script lang="ts">
	import { page } from '$app/state';
	import DirectusImage from '$lib/components/shared/DirectusImage.svelte';
	import Container from '$lib/components/ui/Container.svelte';
	import Headline from '$lib/components/ui/Headline.svelte';
	import { z } from 'zod';
	import ResearchAuthorPicker from './ResearchAuthorPicker.svelte';
	import ResearchCountryPicker from './ResearchCountryPicker.svelte';
	import setAttr from '$lib/directus/visualEditing';
	import { getCountries, getResearchAuthors, getResearchList } from './research.remote';

	const uuidSchema = z.string().uuid();

	const rawCountryId = $derived(page.url.searchParams.get('country'));
	const rawAuthorId = $derived(page.url.searchParams.get('author'));

	const countryId = $derived.by(() => {
		if (!rawCountryId) return null;
		return uuidSchema.safeParse(rawCountryId).success ? rawCountryId : null;
	});

	const authorId = $derived.by(() => {
		if (countryId || !rawAuthorId) return null;
		return uuidSchema.safeParse(rawAuthorId).success ? rawAuthorId : null;
	});

	const listFilters = $derived.by(() => {
		if (countryId) return { countryId };
		if (authorId) return { authorId };
		return undefined;
	});

	const countries = $derived(await getCountries());
	const authors = $derived(await getResearchAuthors());
	const research = $derived(await getResearchList(listFilters));

	type ResearchListItem = Awaited<ReturnType<typeof getResearchList>>[number];

	function displayTitle(item: ResearchListItem) {
		return item.title || heroHeadline(item) || item.slug || 'Untitled';
	}

	function heroHeadline(item: ResearchListItem) {
		const hero = item.hero;
		if (hero && typeof hero === 'object') return hero.headline;
		return null;
	}

	function heroObject(item: ResearchListItem) {
		const hero = item.hero;
		return hero && typeof hero === 'object' ? hero : null;
	}

	function heroId(item: ResearchListItem) {
		return heroObject(item)?.id ?? null;
	}

	function heroImage(item: ResearchListItem) {
		const image = heroObject(item)?.image;
		return typeof image === 'string' ? image : null;
	}
</script>

<Container class="py-12">
	<div class="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
		<div>
			<Headline as="h1" headline="Research" class="mb-2" />
			<p class="text-muted-foreground">
				{research.length}
				{research.length === 1 ? 'publication' : 'publications'}
			</p>
		</div>

		<div class="flex flex-col gap-3 sm:flex-row sm:items-center">
			<ResearchCountryPicker {countries} selectedId={countryId} />
			<ResearchAuthorPicker {authors} selectedId={authorId} />
		</div>
	</div>

	{#if research.length === 0}
		<p class="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
			No research matches your filters right now.
		</p>
	{:else}
		<ul class="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
			{#each research as item (item.id)}
				<li>
					<a
						href={`/research/${item.slug}`}
						class="group flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-lg"
					>
						<div
							class="relative aspect-[16/9] overflow-hidden bg-muted"
							data-directus={heroId(item)
								? setAttr({
										collection: 'block_hero',
										item: heroId(item)!,
										fields: 'image',
										mode: 'modal'
									})
								: undefined}
						>
							{#if heroImage(item)}
								<DirectusImage
									uuid={heroImage(item)!}
									alt={displayTitle(item)}
									fill
									sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
									class="object-cover transition-transform duration-300 group-hover:scale-105"
								/>
							{:else}
								<div class="flex h-full items-center justify-center text-sm text-muted-foreground">
									No image
								</div>
							{/if}
						</div>

						<div class="flex flex-1 flex-col gap-2 p-5">
							{#if heroObject(item)?.tagline}
								<p
									class="text-xs font-medium uppercase tracking-wider text-[#F5D547]"
									data-directus={heroId(item)
										? setAttr({
												collection: 'block_hero',
												item: heroId(item)!,
												fields: 'tagline',
												mode: 'popover'
											})
										: undefined}
								>
									{heroObject(item)?.tagline}
								</p>
							{:else if heroHeadline(item) && item.title && heroHeadline(item) !== item.title}
								<p
									class="text-xs font-medium uppercase tracking-wider text-[#F5D547]"
									data-directus={heroId(item)
										? setAttr({
												collection: 'block_hero',
												item: heroId(item)!,
												fields: 'headline',
												mode: 'popover'
											})
										: undefined}
								>
									{heroHeadline(item)}
								</p>
							{/if}

							<h2
								class="font-heading text-xl leading-tight group-hover:text-accent"
								data-directus={setAttr({
									collection: 'research',
									item: item.id,
									fields: 'title',
									mode: 'popover'
								})}
							>
								{displayTitle(item)}
							</h2>

							{#if item.summary}
								<p
									class="line-clamp-2 text-sm text-muted-foreground"
									data-directus={setAttr({
										collection: 'research',
										item: item.id,
										fields: 'summary',
										mode: 'drawer'
									})}
								>
									{item.summary}
								</p>
							{/if}

							{#if item.read_time}
								<p
									class="mt-auto text-sm text-muted-foreground"
									data-directus={setAttr({
										collection: 'research',
										item: item.id,
										fields: 'read_time',
										mode: 'popover'
									})}
								>
									{item.read_time} min read
								</p>
							{/if}
						</div>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</Container>
