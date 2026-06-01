<script lang="ts">
	import { getProductBySlug } from '$lib/lush/lush.remote';
	import type { PageProps } from './$types';
	import Container from '$lib/components/ui/Container.svelte';
	import DirectusImage from '$lib/components/shared/DirectusImage.svelte';
	import BaseText from '$lib/components/ui/Text.svelte';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import setAttr from '$lib/directus/visualEditing';
	import type { Ingredient, Product, ProductsIngredient } from '$lib/types/directus-schema';

	let { params }: PageProps = $props();

	const products = $derived(await getProductBySlug(params.slug));
	const product = $derived(products[0] as Product | undefined);

	function formatPrice(value: number | string | null | undefined) {
		if (value == null || value === '') return null;
		const amount = typeof value === 'string' ? parseFloat(value) : value;
		if (Number.isNaN(amount)) return null;
		return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(amount);
	}

	const price = $derived(formatPrice(product?.price));

	function ingredientNames(items: Product['ingredients']): string[] {
		if (!items?.length) return [];
		return items
			.map((item) => {
				if (typeof item === 'string') return null;
				const junction = item as ProductsIngredient;
				const ing = junction.ingredients_id;
				if (typeof ing === 'object' && ing?.name) return (ing as Ingredient).name;
				return null;
			})
			.filter((name): name is string => Boolean(name));
	}

	const ingredients = $derived(ingredientNames(product?.ingredients));
</script>

<svelte:head>
	<title>{product?.name ?? 'Product'}</title>
</svelte:head>

<Container class="py-12">
	{#if !product}
		<div class="py-24 text-center">
			<h1 class="font-heading text-3xl">Product not found</h1>
			<p class="text-muted-foreground mt-2">We couldn't find a product with this URL.</p>
		</div>
	{:else}
		<div class="grid grid-cols-1 gap-12 lg:grid-cols-2">
			<div
				class="bg-muted relative aspect-square w-full overflow-hidden rounded-lg"
				data-directus={setAttr({
					collection: 'products',
					item: product.id,
					fields: 'image',
					mode: 'modal'
				})}
			>
				{#if product.image}
					<DirectusImage
						uuid={product.image as string}
						alt={product.name}
						class="object-cover"
						fill
						sizes="(max-width: 1024px) 100vw, 50vw"
					/>
				{:else}
					<div class="text-muted-foreground flex h-full items-center justify-center">
						No image available
					</div>
				{/if}
			</div>

			<div class="flex flex-col">
				<div
					class="mb-4 flex flex-wrap items-center gap-3"
					data-directus={setAttr({
						collection: 'products',
						item: product.id,
						fields: ['name', 'slug', 'vegan'],
						mode: 'popover'
					})}
				>
					<h1 class="font-heading text-4xl">{product.name}</h1>
					{#if product.vegan}
						<Badge variant="secondary">Vegan</Badge>
					{/if}
				</div>

				{#if price}
					<p
						class="mb-4 text-3xl font-semibold"
						data-directus={setAttr({
							collection: 'products',
							item: product.id,
							fields: 'price',
							mode: 'popover'
						})}
					>
						{price}
					</p>
				{/if}

				{#if product.size}
					<p
						class="text-muted-foreground mb-6"
						data-directus={setAttr({
							collection: 'products',
							item: product.id,
							fields: 'size',
							mode: 'popover'
						})}
					>
						Size: {product.size}
					</p>
				{/if}

				<Separator class="mb-8" />

				{#if product.description}
					<div class="mb-8">
						<h2 class="mb-4 font-heading text-xl">Description</h2>
						<BaseText
							content={product.description}
							data-directus={setAttr({
								collection: 'products',
								item: product.id,
								fields: 'description',
								mode: 'drawer'
							})}
						/>
					</div>
				{/if}

				{#if product.usage}
					<div
						class="mb-6"
						data-directus={setAttr({
							collection: 'products',
							item: product.id,
							fields: 'usage',
							mode: 'popover'
						})}
					>
						<h2 class="mb-2 font-heading text-lg">How to use</h2>
						<p class="text-muted-foreground">{product.usage}</p>
					</div>
				{/if}

				{#if product.storage}
					<div
						class="mb-6"
						data-directus={setAttr({
							collection: 'products',
							item: product.id,
							fields: 'storage',
							mode: 'popover'
						})}
					>
						<h2 class="mb-2 font-heading text-lg">Storage</h2>
						<p class="text-muted-foreground">{product.storage}</p>
					</div>
				{/if}

				{#if ingredients.length > 0}
					<div
						data-directus={setAttr({
							collection: 'products',
							item: product.id,
							fields: 'ingredients',
							mode: 'modal'
						})}
					>
						<h2 class="mb-3 font-heading text-lg">Ingredients</h2>
						<ul class="text-muted-foreground list-inside list-disc space-y-1">
							{#each ingredients as name (name)}
								<li>{name}</li>
							{/each}
						</ul>
					</div>
				{/if}
			</div>
		</div>
	{/if}
</Container>
