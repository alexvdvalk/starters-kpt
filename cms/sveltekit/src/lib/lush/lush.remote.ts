import { query } from '$app/server';
import { useDirectus } from '$lib/directus/directus';
import { readItem, readItems } from '@directus/sdk';
import { error } from '@sveltejs/kit';
import { z } from 'zod';

export const getHeadlineLinks = query(async () => {
    const directus = useDirectus();
    const client = directus.getDirectus();

    return await client.request(
        readItems('headline_links', {
            fields: [
                'id',
                'text',
                {
                    link: ['id', 'type', 'url', 'label', { page: ['permalink'] }, { post: ['slug'] }]
                }
            ]
        })
    );
});

const blogPostSchema = z.object({
    language: z.enum(["en", "es", "de", "fr", "it", "pt", "ru"]),
    slug: z.string()
});

export const getBlogPosts = query(async () => {
    const directus = useDirectus();
    const client = directus.getDirectus();

    return await client.request(
        readItems('posts', {
            fields: ["*"]
        })
    );
});

export const getBlogPost = query(blogPostSchema, async ({ language = "en", slug }) => {
    console.log("GETTING BLOG POST", language, slug);
    const directus = useDirectus();
    const client = directus.getDirectus();

    try {
        const posts = await client.request(
            readItems('posts_translations', {
                filter: {
                    languages_code: {
                        slug: {

                            _eq: language
                        }
                    },
                    posts_id: {
                        slug: {
                            _eq: slug
                        },
                    }
                },
                fields: [
                    "*", { posts_id: ["*"] }
                ]
            })
        );
        if (posts.length > 0) {
            return posts;
        }
        error(404, 'Post not found');
    } catch (e) {
        console.error("ERROR GETTING BLOG POST", e);
        error(500, 'Error getting blog post');
    }
});

export const getHeaderPills = query(async () => {
    const directus = useDirectus();
    const client = directus.getDirectus();

    return await client.request(
        readItem('navigation', "header-pills", {
            fields: ["*", { items: ["*"] }]
        })
    );
});

export const getProductBySlug = query(z.string(), async (slug) => {
    const directus = useDirectus();
    const client = directus.getDirectus();

    return await client.request(
        readItems('products', {
            filter: {
                slug: {
                    _eq: slug
                }
            },
            fields: ["*"]
        })
    );
});