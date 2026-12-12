import type { APIRoute, GetStaticPaths } from 'astro';
import { getPosts, type Post } from '../../lib';
import { CATEGORIES } from '../../consts';
import { postCard, defaultCard, renderPng } from '../../og';

// /og/default.png for non-post pages, /og/posts/<id>.png for posts without a header photo.
// Posts with a header photo use a 1200×630 crop of that photo instead (see posts/[...slug].astro).
export const getStaticPaths = (async () => {
  const posts = await getPosts();
  return [
    { params: { slug: 'default' }, props: { post: undefined } },
    ...posts.filter((p) => !p.data.image).map((post) => ({ params: { slug: `posts/${post.id}` }, props: { post } })),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ post?: Post }> = async ({ props: { post } }) => {
  const card = post
    ? postCard({ title: post.data.title, kicker: CATEGORIES[post.data.category].label, mood: post.data.mood, score: post.data.score })
    : defaultCard();
  return new Response(new Uint8Array(await renderPng(card)), { headers: { 'Content-Type': 'image/png' } });
};
