<script lang="ts">
	import setAttr from '$lib/directus/visualEditing';
	import DirectusImage from '../shared/DirectusImage.svelte';
	import Headline from '../ui/Headline.svelte';
	import Tagline from '../ui/Tagline.svelte';
	import { Button } from '$lib/components/ui/button';

	interface Product {
		id: string;
		title: string;
		slug?: string | null;
		short_description?: string | null;
		description?: string | null;
		image?: string | null;
		price?: number | string | null;
		compare_at_price?: number | string | null;
		currency?: string | null;
		sku?: string | null;
		status?: string | null;
	}

	interface FeaturedProductData {
		id: string;
		tagline?: string | null;
		headline?: string | null;
		featured_product?: Product | string | null;
	}

	interface FeaturedProductProps {
		data: FeaturedProductData;
	}

	let { data }: FeaturedProductProps = $props();

	const { id, tagline, headline, featured_product } = $derived(data);

	const product = $derived(
		featured_product && typeof featured_product === 'object' ? featured_product : null
	);

	const formattedPrice = $derived.by(() => {
		if (!product?.price) return null;

		const amount = Number(product.price);
		if (Number.isNaN(amount)) return null;

		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: product.currency || 'USD'
		}).format(amount);
	});

	const formattedComparePrice = $derived.by(() => {
		if (!product?.compare_at_price) return null;

		const amount = Number(product.compare_at_price);
		if (Number.isNaN(amount)) return null;

		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: product.currency || 'USD'
		}).format(amount);
	});

	const productHref = $derived(product?.slug ? `/products/${product.slug}` : null);
</script>

{#if product}
	<section class="space-y-8">
		{#if tagline}
			<Tagline
				{tagline}
				data-directus={setAttr({
					collection: 'block_featured_product',
					item: id,
					fields: 'tagline',
					mode: 'popover'
				})}
			/>
		{/if}

		{#if headline}
			<Headline
				{headline}
				data-directus={setAttr({
					collection: 'block_featured_product',
					item: id,
					fields: 'headline',
					mode: 'popover'
				})}
			/>
		{/if}

		<div
			class="grid items-center gap-8 overflow-hidden rounded-2xl border border-border bg-card md:grid-cols-2"
			data-directus={setAttr({
				collection: 'block_featured_product',
				item: id,
				fields: 'featured_product',
				mode: 'modal'
			})}
		>
			<div class="relative aspect-square w-full md:aspect-[4/3]">
				{#if product.image}
					<DirectusImage
						uuid={product.image}
						alt={product.title}
						fill
						sizes="(max-width: 768px) 100vw, 50vw"
						class="h-full w-full object-cover"
					/>
				{:else}
					<div class="flex h-full w-full items-center justify-center bg-muted text-muted-foreground">
						No image
					</div>
				{/if}
			</div>

			<div class="flex flex-col gap-4 p-6 md:p-8">
				{#if product.sku}
					<p class="text-sm font-medium uppercase tracking-wide text-muted-foreground">
						SKU: {product.sku}
					</p>
				{/if}

				<h3 class="font-heading text-3xl font-semibold text-foreground">{product.title}</h3>

				{#if product.short_description}
					<p class="text-lg text-muted-foreground">{product.short_description}</p>
				{/if}

				{#if formattedPrice}
					<div class="flex items-baseline gap-3">
						<span class="text-3xl font-bold text-foreground">{formattedPrice}</span>
						{#if formattedComparePrice}
							<span class="text-lg text-muted-foreground line-through">{formattedComparePrice}</span>
						{/if}
					</div>
				{/if}

				{#if productHref}
					<div class="pt-2">
						<Button href={productHref} variant="default" size="lg">
							View Product
						</Button>
					</div>
				{/if}
			</div>
		</div>
	</section>
{/if}
