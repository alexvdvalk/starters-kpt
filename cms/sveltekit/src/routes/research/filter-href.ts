export function researchFilterHref(country?: string | null, author?: string | null) {
	const params = new URLSearchParams();
	if (country) params.set('country', country);
	else if (author) params.set('author', author);
	const query = params.toString();
	return query ? `/research?${query}` : '/research';
}
