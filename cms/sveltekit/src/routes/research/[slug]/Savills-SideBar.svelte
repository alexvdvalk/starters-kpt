<script lang="ts">
	import DirectusImage from '$lib/components/shared/DirectusImage.svelte';
	import setAttr from '$lib/directus/visualEditing';
	import type { ContentType, Country, DirectusUser } from '$lib/types/directus-schema';

	interface Props {
		researchId: string;
		authors: DirectusUser[];
		readTime?: number | null;
		category?: string | null;
		countries?: Country[];
		tags?: ContentType[];
	}

	let { researchId, authors, readTime, category, countries = [], tags = [] }: Props = $props();

	function authorName(author: DirectusUser) {
		return [author.first_name, author.last_name].filter(Boolean).join(' ');
	}

	function avatarUuid(author: DirectusUser) {
		return typeof author.avatar === 'string' ? author.avatar : author.avatar?.id;
	}
</script>

<aside class="border-l border-[#E5E8EB] pl-8">
	{#if category}
		<p class="mb-8 inline-block border border-[#A03030] px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-[#A03030]">
			{category}
		</p>
	{/if}

	<h2 class="mb-8 font-serif text-3xl font-semibold text-[#2D2E32]">Authors</h2>

	<ul
		class="space-y-10"
		data-directus={setAttr({
			collection: 'research',
			item: researchId,
			fields: 'authors',
			mode: 'modal'
		})}
	>
		{#each authors as author (author.id)}
			<li class="flex gap-4">
				{#if avatarUuid(author)}
					<div class="h-20 w-20 shrink-0 overflow-hidden">
						<DirectusImage
							uuid={avatarUuid(author)!}
							alt={authorName(author)}
							class="h-full w-full object-cover"
							width={80}
							height={80}
						/>
					</div>
				{/if}

				<div class="min-w-0 space-y-1">
					<h3 class="font-serif text-xl font-semibold text-[#2D2E32]">
						{authorName(author)}
					</h3>

					{#if author.title}
						<p class="text-sm leading-snug text-[#8E9196]">{author.title}</p>
					{/if}

					{#if author.description}
						<p class="text-sm font-semibold text-[#2D2E32]">{author.description}</p>
					{/if}

					{#if author.email}
						<a
							href="mailto:{author.email}"
							class="mt-2 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.1em] text-[#A03030] no-underline hover:text-[#7a2424]"
						>
							Contact now
							<span aria-hidden="true">&rsaquo;</span>
						</a>
					{/if}
				</div>
			</li>
		{/each}
	</ul>

	{#if readTime}
		<div
			class="mt-12"
			data-directus={setAttr({
				collection: 'research',
				item: researchId,
				fields: 'read_time',
				mode: 'popover'
			})}
		>
			<p class="font-serif text-lg font-semibold text-[#2D2E32]">Read Time:</p>
			<p class="mt-1 text-sm text-[#8E9196]">{readTime} minute{readTime === 1 ? '' : 's'}</p>
		</div>
	{/if}

	{#if tags.length > 0}
		<div
			class="mt-8 flex flex-wrap gap-2"
			data-directus={setAttr({
				collection: 'research',
				item: researchId,
				fields: 'tags',
				mode: 'popover'
			})}
		>
			{#each tags as tag (tag.id)}
				<span class="max-w-[140px] truncate border border-[#D1D5DB] px-2 py-1 text-xs uppercase text-[#8E9196]">
					{tag.type}
				</span>
			{/each}
		</div>
	{/if}

	{#if countries.length > 0}
		<div
			class="mt-8 flex flex-wrap gap-2"
			data-directus={setAttr({
				collection: 'research',
				item: researchId,
				fields: 'countries',
				mode: 'popover'
			})}
		>
			{#each countries as country (country.id)}
				<span class="max-w-[140px] truncate border border-[#D1D5DB] px-2 py-1 text-xs uppercase text-[#8E9196]">
					{country.country}
				</span>
			{/each}
		</div>
	{/if}
</aside>
