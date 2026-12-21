// Generate sitemap.xml for SEO — homepage + pages linked from home
import { HOME_TRACK_CATALOG } from '../config/homeTrackCatalog';
import { getTopicPath } from './topicRoutes';

export const generateSitemap = () => {
  const baseUrl = 'https://www.learnstackhub.com';
  const currentDate = new Date().toISOString().split('T')[0];

  const staticPages = [
    { url: '/', priority: '1.0', changefreq: 'daily' },
    { url: '/about', priority: '0.8', changefreq: 'monthly' },
    { url: '/contact', priority: '0.7', changefreq: 'monthly' },
    { url: '/privacy', priority: '0.5', changefreq: 'yearly' },
    { url: '/terms', priority: '0.5', changefreq: 'yearly' },
    { url: '/careers', priority: '0.6', changefreq: 'monthly' },
    { url: '/career-guidance', priority: '0.6', changefreq: 'monthly' },
    { url: '/subscribe', priority: '0.7', changefreq: 'weekly' },
    { url: '/ai-lab', priority: '0.6', changefreq: 'weekly' },
    { url: '/resume', priority: '0.8', changefreq: 'weekly' },
  ];

  const trackPages = HOME_TRACK_CATALOG.map((track) => ({
    url: getTopicPath(track.firstTopicId),
    priority: '0.9',
    changefreq: 'weekly',
  }));

  const seen = new Set();
  const allPages = [...staticPages, ...trackPages].filter((page) => {
    if (seen.has(page.url)) return false;
    seen.add(page.url);
    return true;
  });

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
`;

  allPages.forEach((page) => {
    xml += `  <url>
    <loc>${baseUrl}${page.url}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>
`;
  });

  xml += `</urlset>`;
  return xml;
};
