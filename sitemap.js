const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const routes = ['', '/about', '/registration', '/batches', '/financial', '/sponsors', '/gallery', '/updates', '/contact', '/login'];

export default function sitemap() {
  return routes.map((r) => ({
    url: `${siteUrl}${r}`,
    lastModified: new Date(),
    changeFrequency: r === '' ? 'daily' : 'weekly',
    priority: r === '' ? 1 : 0.7,
  }));
}
