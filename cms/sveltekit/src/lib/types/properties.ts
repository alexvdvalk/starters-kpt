import type { DirectusFile, DirectusUser } from './directus-schema';

export interface PropertyType {
	id: string;
	name?: string | null;
}

export interface Branch {
	id: string;
	name?: string | null;
	city?: string | null;
	phone?: string | null;
	email?: string | null;
	address_line_1?: string | null;
	postal_code?: string | null;
}

export interface PropertyGalleryItem {
	id: string;
	sort?: number | null;
	directus_files_id?: DirectusFile | string | null;
}

export interface Property {
	id: string;
	status?: 'draft' | 'published' | 'archived';
	sort?: number | null;
	title: string;
	slug: string;
	listing_type?: 'sale' | 'rent' | string | null;
	price?: string | number | null;
	bedrooms?: number | null;
	bathrooms?: number | null;
	square_feet?: number | null;
	property_type?: PropertyType | string | null;
	address_line_1?: string | null;
	address_line_2?: string | null;
	city?: string | null;
	state?: string | null;
	postal_code?: string | null;
	country?: string | null;
	description?: string | null;
	agent?: DirectusUser | string | null;
	branch?: Branch | string | null;
	featured_image?: DirectusFile | string | null;
	date_available?: string | null;
	coordinates?: { type: 'Point'; coordinates: [number, number] } | null;
	gallery?: PropertyGalleryItem[] | string[];
}
