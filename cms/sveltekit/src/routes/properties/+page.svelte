<script lang="ts">
	import { page } from '$app/state';
	import DirectusImage from '$lib/components/shared/DirectusImage.svelte';
	import Container from '$lib/components/ui/Container.svelte';
	import Headline from '$lib/components/ui/Headline.svelte';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import * as Pagination from '$lib/components/ui/pagination/index.js';
	import {
		formatListingType,
		formatPropertyAddress,
		formatPropertyPrice
	} from '$lib/utils/property';
	import type { Property } from '$lib/types/properties';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const listingFilters = [
		{ label: 'All', value: undefined },
		{ label: 'For sale', value: 'sale' },
		{ label: 'To rent', value: 'rent' }
	] as const;

	function filterHref(type?: string) {
		const params = new URLSearchParams();
		if (type) params.set('type', type);
		const query = params.toString();
		return query ? `/properties?${query}` : '/properties';
	}

	function pageHref(pageNumber: number) {
		const params = new URLSearchParams(page.url.searchParams);
		if (pageNumber <= 1) {
			params.delete('page');
		} else {
			params.set('page', String(pageNumber));
		}
		const query = params.toString();
		return query ? `/properties?${query}` : '/properties';
	}

	function propertyTypeName(property: Property) {
		const type = property.property_type;
		return type && typeof type === 'object' ? type.name : null;
	}
</script>

<Container class="py-12">
	<div class="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
		<div>
			<Headline as="h1" headline="Properties" class="mb-2" />
			<p class="text-muted-foreground">
				{data.totalCount} {data.listingType === 'rent'
					? 'rental'
					: data.listingType === 'sale'
						? 'sale'
						: ''}
				{data.totalCount === 1 ? 'listing' : 'listings'}
			</p>
		</div>

		<div class="flex flex-wrap gap-2">
			{#each listingFilters as filter (filter.label)}
				<a href={filterHref(filter.value)}>
					<Badge variant={data.listingType === filter.value ? 'default' : 'outline'}>
						{filter.label}
					</Badge>
				</a>
			{/each}
		</div>
	</div>

	{#if data.properties.length === 0}
		<p class="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
			No properties match your filters right now.
		</p>
	{:else}
		<div class="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
			{#each data.properties as property (property.id)}
				<a
					href={`/properties/${property.slug}`}
					class="group overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-lg"
				>
					<div class="relative aspect-[4/3] overflow-hidden bg-muted">
						{#if property.featured_image}
							<DirectusImage
								uuid={property.featured_image as string}
								alt={property.title}
								fill
								sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
								class="object-cover transition-transform duration-300 group-hover:scale-105"
							/>
						{:else}
							<div class="flex h-full items-center justify-center text-sm text-muted-foreground">
								No image
							</div>
						{/if}

						{#if property.listing_type}
							<div class="absolute left-3 top-3">
								<Badge>{formatListingType(property.listing_type)}</Badge>
							</div>
						{/if}
					</div>

					<div class="space-y-3 p-5">
						<div class="flex items-start justify-between gap-3">
							<h2 class="font-heading text-xl leading-tight group-hover:text-accent">
								{property.title}
							</h2>
							<p class="shrink-0 font-semibold text-accent">
								{formatPropertyPrice(property.price, property.listing_type)}
							</p>
						</div>

						<p class="text-sm text-muted-foreground">{formatPropertyAddress(property)}</p>

						<div class="flex flex-wrap gap-3 text-sm text-muted-foreground">
							{#if property.bedrooms != null}
								<span>{property.bedrooms} bed</span>
							{/if}
							{#if property.bathrooms != null}
								<span>{property.bathrooms} bath</span>
							{/if}
							{#if property.square_feet != null}
								<span>{property.square_feet.toLocaleString()} sq ft</span>
							{/if}
							{#if propertyTypeName(property)}
								<span>{propertyTypeName(property)}</span>
							{/if}
						</div>
					</div>
				</a>
			{/each}
		</div>
	{/if}

	{#if data.totalPages > 1}
		<div class="mt-10">
			<Pagination.Root count={data.totalCount} perPage={data.perPage} page={data.currentPage}>
				{#snippet children({ pages, currentPage })}
					<Pagination.Content>
						{#each pages as paginationPage (paginationPage.key)}
							{#if paginationPage.type === 'ellipsis'}
								<Pagination.Item>
									<Pagination.Ellipsis />
								</Pagination.Item>
							{:else}
								<Pagination.Item>
									<a href={pageHref(paginationPage.value)}>
										<Pagination.Link page={paginationPage} isActive={currentPage === paginationPage.value}>
											{paginationPage.value}
										</Pagination.Link>
									</a>
								</Pagination.Item>
							{/if}
						{/each}
					</Pagination.Content>
				{/snippet}
			</Pagination.Root>
		</div>
	{/if}
</Container>
