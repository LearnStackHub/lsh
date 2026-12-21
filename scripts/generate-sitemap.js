// Script to generate sitemap.xml for Google Search Console
// Run: node scripts/generate-sitemap.js
// Curated sitemap: homepage + pages linked from the home page / footer.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getTopicPath } from '../src/utils/topicRoutes.js';

// First lesson of each track shown on the home page.
const HOME_TRACK_FIRST_TOPICS = [
  'sdlc-introduction',
  'html-introduction',
  'css-introduction',
  'java-introduction',
  'java8-introduction',
  'mysql-introduction',
  'jdbc-introduction',
  'servlet-introduction',
  'jsp-introduction',
  'hibernate-introduction',
  'git-introduction',
  'maven-introduction',
  'spring-introduction',
  'spring-boot-introduction',
  'http-introduction',
  'spring-cloud-microservices-project',
  'microservices-introduction',
  'spring-ai-introduction',
  'kafka-introduction',
  'docker-introduction',
];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

function generateSitemap() {
  try {
    const trackPages = HOME_TRACK_FIRST_TOPICS.map((topicId) => ({
      url: getTopicPath(topicId),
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
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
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

    xml += `</urlset>
`;

    const projectRoot = path.join(__dirname, '..');
    fs.writeFileSync(path.join(projectRoot, 'sitemap.xml'), xml, 'utf8');

    const publicDir = path.join(projectRoot, 'public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }
    fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), xml, 'utf8');

    console.log('Sitemap generated successfully!');
    console.log(`URL: ${baseUrl}/sitemap.xml`);
    console.log(`Total URLs: ${allPages.length}`);
    allPages.forEach((page) => console.log(`  ${baseUrl}${page.url}`));
  } catch (error) {
    console.error('Error generating sitemap:', error);
    process.exit(1);
  }
}

generateSitemap();
