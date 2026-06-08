import type { Property } from '$lib/types/properties';

export function formatPropertyPrice(
	price: string | number | null | undefined,
	listingType?: string | null
): string {
	if (price == null || price === '') return 'Price on application';

	const amount = typeof price === 'string' ? Number.parseFloat(price) : price;
	if (Number.isNaN(amount)) return 'Price on application';

	const formatted = new Intl.NumberFormat('en-GB', {
		style: 'currency',
		currency: 'GBP',
		maximumFractionDigits: 0
	}).format(amount);

	return listingType === 'rent' ? `${formatted} pcm` : formatted;
}

export function formatPropertyAddress(property: Property): string {
	return [
		property.address_line_1,
		property.address_line_2,
		property.city,
		property.postal_code,
		property.country
	]
		.filter(Boolean)
		.join(', ');
}

export function formatListingType(listingType?: string | null): string {
	if (!listingType) return '';
	return listingType.charAt(0).toUpperCase() + listingType.slice(1);
}
