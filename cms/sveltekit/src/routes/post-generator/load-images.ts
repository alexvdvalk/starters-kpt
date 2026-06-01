import { createDirectus, rest, importFile, staticToken, createItem } from '@directus/sdk';
import images from './images.json';
const directusUrl = 'http://localhost:8055';
import axios from "axios";

const directus = createDirectus(directusUrl)
    .with(rest())
    .with(staticToken(process.env.DIRECTUS_SERVER_TOKEN as string))

// for (let image of images) {
//     await directus.request(importFile(image))
// }

for (let i = 0; i < 100; i++) {
    const { data: post } = await axios.get('http://localhost:3000/post-generator')
    const image = await directus.request(importFile(post.imageurl as string))
    const id = image.id as string
    let newSocialPost = directus.request(createItem('social_posts', {
        image: id,
        post_id: post.id,
        source: post.source,
        url: post.url,
        posted_by: post.posted_by,
        posted_at: post.posted_at,
        asset: id,
        caption: post.caption,
    }))
}


