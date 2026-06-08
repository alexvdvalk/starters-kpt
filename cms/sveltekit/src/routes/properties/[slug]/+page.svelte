<script lang="ts">
	import DirectusImage from '$lib/components/shared/DirectusImage.svelte';
	import Container from '$lib/components/ui/Container.svelte';
	import Headline from '$lib/components/ui/Headline.svelte';
	import BaseText from '$lib/components/ui/Text.svelte';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import {
		formatListingType,
		formatPropertyAddress,
		formatPropertyPrice
	} from '$lib/utils/property';
	import type { Branch, Property, PropertyGalleryItem } from '$lib/types/properties';
	import type { DirectusUser } from '$lib/types/directus-schema';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const property = $derived(data.property);
	const agent = $derived(
		property.agent && typeof property.agent === 'object' ? (property.agent as DirectusUser) : null
	);
	const branch = $derived(
		property.branch && typeof property.branch === 'object' ? (property.branch as Branch) : null
	);
	const propertyType = $derived(
		property.property_type && typeof property.property_type === 'object'
			? property.property_type.name
			: null
	);
	const agentName = $derived([agent?.first_name, agent?.last_name].filter(Boolean).join(' '));

	function galleryImageId(item: PropertyGalleryItem) {
		const file = item.directus_files_id;
		return typeof file === 'string' ? file : file?.id;
	}
</script>

<Container class="py-12">
	<div class="mb-6 flex flex-wrap items-center gap-3">
		<a href="/properties" class="text-sm text-muted-foreground hover:text-accent">← All properties</a>
		{#if property.listing_type}
			<Badge>{formatListingType(property.listing_type)}</Badge>
		{/if}
		{#if propertyType}
			<Badge variant="outline">{propertyType}</Badge>
		{/if}
	</div>

	<div class="mb-8 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
		<div>
			{#if property.featured_image}
				<div class="relative mb-6 aspect-[16/10] overflow-hidden rounded-xl">
					<DirectusImage
						uuid={property.featured_image as string}
						alt={property.title}
						fill
						sizes="(max-width: 1024px) 100vw, 66vw"
						class="object-cover"
					/>
				</div>
			{/if}

			{#if property.gallery?.length}
				<div class="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3">
					{#each property.gallery as item (item.id)}
						{@const imageId = galleryImageId(item)}
						{#if imageId}
							<div class="relative aspect-[4/3] overflow-hidden rounded-lg">
								<DirectusImage
									uuid={imageId}
									alt={property.title}
									fill
									sizes="(max-width: 768px) 50vw, 25vw"
									class="object-cover"
								/>
							</div>
						{/if}
					{/each}
				</div>
			{/if}

			<Headline as="h1" headline={property.title} class="mb-2" />
			<p class="mb-6 text-lg text-muted-foreground">{formatPropertyAddress(property)}</p>

			{#if property.description}
				<BaseText content={property.description} />
			{/if}
		</div>

		<aside class="h-fit space-y-6 rounded-xl border bg-background-muted p-6">
			<div>
				<p class="text-sm text-muted-foreground">Guide price</p>
				<p class="font-heading text-3xl text-accent">
					{formatPropertyPrice(property.price, property.listing_type)}
				</p>
			</div>

			<Separator />

			<dl class="grid grid-cols-2 gap-4 text-sm">
				{#if property.bedrooms != null}
					<div>
						<dt class="text-muted-foreground">Bedrooms</dt>
						<dd class="font-medium">{property.bedrooms}</dd>
					</div>
				{/if}
				{#if property.bathrooms != null}
					<div>
						<dt class="text-muted-foreground">Bathrooms</dt>
						<dd class="font-medium">{property.bathrooms}</dd>
					</div>
				{/if}
				{#if property.square_feet != null}
					<div>
						<dt class="text-muted-foreground">Size</dt>
						<dd class="font-medium">{property.square_feet.toLocaleString()} sq ft</dd>
					</div>
				{/if}
				{#if property.date_available}
					<div>
						<dt class="text-muted-foreground">Available from</dt>
						<dd class="font-medium">
							{new Date(property.date_available).toLocaleDateString('en-GB')}
						</dd>
					</div>
				{/if}
			</dl>

			{#if agent}
				<Separator />
				<div>
					<p class="mb-3 text-sm font-semibold">Your agent</p>
					<div class="flex items-center gap-3">
						{#if agent.avatar}
							<DirectusImage
								uuid={agent.avatar as string}
								alt={agentName || 'Agent'}
								class="size-12 rounded-full object-cover"
								width={48}
								height={48}
							/>
						{/if}
						<div>
							{#if agentName}
								<p class="font-medium">{agentName}</p>
							{/if}
							{#if agent.title}
								<p class="text-sm text-muted-foreground">{agent.title}</p>
							{/if}
							{#if agent.email}
								<a href={`mailto:${agent.email}`} class="text-sm text-accent hover:underline">
									{agent.email}
								</a>
							{/if}
						</div>
					</div>
				</div>
			{/if}

			{#if branch}
				<Separator />
				<div>
					<p class="mb-2 text-sm font-semibold">Branch</p>
					<p class="font-medium">{branch.name}</p>
					{#if branch.city}
						<p class="text-sm text-muted-foreground">{branch.city}</p>
					{/if}
					{#if branch.phone}
						<a href={`tel:${branch.phone}`} class="mt-2 block text-sm text-accent hover:underline">
							{branch.phone}
						</a>
					{/if}
				</div>
			{/if}
		</aside>
	</div>

	{#if data.relatedProperties.length}
		<Separator class="my-10" />
		<div>
			<Headline as="h2" headline="More in this area" class="mb-6" />
			<div class="grid grid-cols-1 gap-6 md:grid-cols-3">
				{#each data.relatedProperties as related (related.id)}
					<a
						href={`/properties/${related.slug}`}
						class="group overflow-hidden rounded-xl border transition-shadow hover:shadow-md"
					>
						<div class="relative aspect-[4/3] bg-muted">
							{#if related.featured_image}
								<DirectusImage
									uuid={related.featured_image as string}
									alt={related.title}
									fill
									sizes="(max-width: 768px) 100vw, 33vw"
									class="object-cover transition-transform duration-300 group-hover:scale-105"
								/>
							{/if}
						</div>
						<div class="p-4">
							<p class="font-heading group-hover:text-accent">{related.title}</p>
							<p class="mt-1 text-sm font-medium text-accent">
								{formatPropertyPrice(related.price, related.listing_type)}
							</p>
						</div>
					</a>
				{/each}
			</div>
		</div>
	{/if}
</Container>
