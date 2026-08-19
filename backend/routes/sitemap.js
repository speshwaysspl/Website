const express = require('express');
const router = express.Router();
const Gallery = require('../models/Gallery');
const Job = require('../models/Job');
const Portfolio = require('../models/Portfolio');
const { CORE_PAGES, SEO_CLUSTER_PAGES, SITEMAP_KEYWORD_SLUGS } = require('../lib/knownRoutes');

const BASE_URL = 'https://speshway.com';

const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>';

router.get('/sitemap.xml', async (req, res) => {
  try {
    const staticUrls = [
      ...CORE_PAGES,
      ...SEO_CLUSTER_PAGES,
      ...SITEMAP_KEYWORD_SLUGS.map((slug) => ({
        path: `/${slug}`,
        priority: '0.6',
        changefreq: 'monthly',
      })),
    ];

    const galleryItems = await Gallery.find({ isActive: true, slug: { $exists: true, $ne: '' } })
      .select('slug updatedAt createdAt')
      .lean();
    const jobs = await Job.find({ status: 'open', slug: { $exists: true, $ne: '' } })
      .select('slug updatedAt createdAt')
      .lean();
    const portfolios = await Portfolio.find({ slug: { $exists: true, $ne: '' } })
      .select('slug updatedAt createdAt')
      .lean();

    const urlsetOpen = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">';
    const urlsetClose = '</urlset>';

    const urlsXml = [];

    // Add static URLs
    for (const item of staticUrls) {
      urlsXml.push(
        `<url>
          <loc>${BASE_URL}${item.path}</loc>
          <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
          <changefreq>${item.changefreq}</changefreq>
          <priority>${item.priority}</priority>
        </url>`
      );
    }

    // Add dynamic gallery items (blog posts)
    for (const item of galleryItems) {
      const lastmod = (item.updatedAt || item.createdAt || new Date()).toISOString().split('T')[0];
      urlsXml.push(
        `<url>
          <loc>${BASE_URL}/blog/${item.slug}</loc>
          <lastmod>${lastmod}</lastmod>
          <changefreq>monthly</changefreq>
          <priority>0.7</priority>
        </url>`
      );
    }

    // Add dynamic portfolio/case-study items
    for (const item of portfolios) {
      const lastmod = (item.updatedAt || item.createdAt || new Date()).toISOString().split('T')[0];
      urlsXml.push(
        `<url>
          <loc>${BASE_URL}/projects/${item.slug}</loc>
          <lastmod>${lastmod}</lastmod>
          <changefreq>monthly</changefreq>
          <priority>0.6</priority>
        </url>`
      );
    }

    // Add dynamic job openings
    for (const job of jobs) {
      const lastmod = (job.updatedAt || job.createdAt || new Date()).toISOString().split('T')[0];
      urlsXml.push(
        `<url>
          <loc>${BASE_URL}/career/${job.slug}</loc>
          <lastmod>${lastmod}</lastmod>
          <changefreq>daily</changefreq>
          <priority>0.8</priority>
        </url>`
      );
    }

    const xml = [xmlHeader, urlsetOpen, ...urlsXml, urlsetClose].join('\n');

    res.set('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    res.status(500).send('Error generating sitemap');
  }
});

module.exports = router;
