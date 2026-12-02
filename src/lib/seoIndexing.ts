// Which generated pages Google should index.
//
// The blog's "Top 10 movies on <streaming service>" listicles overlap heavily
// with each other and with millions of similar pages, and the weekly /ranks/<date>
// pages are just an image. Google (and AdSense review) treat that as thin /
// duplicate content, which drags the whole site down. They stay online and
// linked, but are kept out of the index and the sitemap. Flip to true to undo.
export const INDEX_BLOG_POSTS = false;
export const INDEX_RANK_PAGES = false;
