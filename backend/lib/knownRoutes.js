// Single source of truth for which frontend routes are real (used by the
// sitemap generator and by the SPA-fallback 404 gate in index.js).
// Keep this in sync with frontend/src/App.tsx and frontend/src/lib/seo-utils.ts.

// Core site pages. priority/changefreq are used for sitemap.xml generation.
const CORE_PAGES = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/about', priority: '0.9', changefreq: 'monthly' },
  { path: '/services', priority: '0.9', changefreq: 'monthly' },
  { path: '/services/web-development', priority: '0.8', changefreq: 'monthly' },
  { path: '/services/mobile-app-development', priority: '0.8', changefreq: 'monthly' },
  { path: '/services/software-development', priority: '0.8', changefreq: 'monthly' },
  { path: '/services/cloud-services', priority: '0.7', changefreq: 'monthly' },
  { path: '/services/data-analytics-bi', priority: '0.7', changefreq: 'monthly' },
  { path: '/services/cyber-security', priority: '0.7', changefreq: 'monthly' },
  { path: '/projects', priority: '0.8', changefreq: 'weekly' },
  { path: '/team', priority: '0.6', changefreq: 'monthly' },
  { path: '/career', priority: '0.8', changefreq: 'weekly' },
  { path: '/contact', priority: '0.9', changefreq: 'monthly' },
  { path: '/blog', priority: '0.7', changefreq: 'weekly' },
  { path: '/faq', priority: '0.6', changefreq: 'monthly' },
  { path: '/send-resume', priority: '0.5', changefreq: 'monthly' },
  { path: '/fraud-notice', priority: '0.7', changefreq: 'monthly' },
  { path: '/privacy-policy', priority: '0.3', changefreq: 'yearly' },
  { path: '/terms-of-service', priority: '0.3', changefreq: 'yearly' },
];

// "Search Domination Cluster" reputation-management content pages.
// Real routes in App.tsx, but lower priority than core business pages.
const SEO_CLUSTER_PAGES = [
  '/speshway-job-scam-truth',
  '/is-speshway-legit-company',
  '/speshway-hyderabad-company-review',
  '/speshway-career-review',
  '/speshway-solutions-trust-score',
  '/speshway-client-testimonials',
  '/speshway-employee-feedback',
  '/speshway-company-verification',
  '/top-10-ways-to-identify-fake-job-offers-india',
  '/speshway-solutions-vs-fake-recruiters-full-guide',
  '/why-people-search-speshway-scam-explained',
  '/how-scammers-misuse-company-names',
  '/fake-recruitment-warning',
  '/speshway-internship-program-reviews-hyderabad',
  '/speshway-solutions-pvt-ltd-registration-details',
  '/speshway-solutions-official-contact-and-address',
  '/speshway-solutions-technology-stack-and-services',
  '/life-at-speshway-solutions-work-culture-reviews',
  '/speshway-solutions-leadership-team-and-vision',
  '/speshway-solutions-client-success-stories-and-reviews',
  '/speshway-solutions-data-security-and-privacy-policy',
  '/speshway-solutions-hyderabad-office-location-tour',
  '/speshway-solutions-company-awards-and-recognition',
].map((path) => ({ path, priority: '0.5', changefreq: 'monthly' }));

// Legacy/vanity routes that are client-side <Navigate> redirects in App.tsx
// (e.g. /is-speshway-real-or-fake -> /fraud-notice). They are real, resolvable
// routes (so the 404 gate must treat them as known), but must NEVER be listed
// in the sitemap since they immediately redirect.
const CLIENT_REDIRECT_PATHS = [
  '/gallery',
  '/is-speshway-real-or-fake',
  '/speshway-solutions-review-2026',
  '/is-speshway-solutions-real',
  '/speshway-solutions-review',
  '/speshway-hyderabad-company-details',
  '/blog/is-speshway-legit-company',
  '/blog/speshway-review-2026',
  '/blog/how-to-identify-job-scams',
];

// Mirrors SEO_KEYWORDS in frontend/src/lib/seo-utils.ts.
// KeywordLandingPage.tsx matches ANY keyword across ALL of these categories
// against the /:slug route, so the 404 gate must recognize all of them too.
const SEO_KEYWORDS = {
  primary: [
    'Payroll Management Software Hyderabad',
    'App Development Company in Hyderabad',
    'Website Development Company in Hyderabad',
    'Software Development Company in Hyderabad',
    'Mobile App Developers Hyderabad',
    'Web Development Services Hyderabad',
    'Best IT Company in Hyderabad',
    'Hyderabad Software Solutions',
    'Custom Software Development Hyderabad',
    'Hyderabad Web Designers',
    'Hyderabad App Developers',
  ],
  seoKeywords: [
    'SEO_KEYWORDS',
    'Top Ranking IT Services Hyderabad',
    'Best Software Solutions T-Hub',
    'Speshway Solutions SEO Optimization',
    'High Visibility IT Company Hyderabad',
  ],
  mobile: [
    'Android App Development Hyderabad',
    'iOS App Development Hyderabad',
    'Flutter App Development Hyderabad',
    'React Native Development Hyderabad',
    'Mobile App Design Hyderabad',
    'Hybrid App Development Hyderabad',
    'Native App Developers Hyderabad',
    'Enterprise Mobile Apps Hyderabad',
    'Startup App Development Hyderabad',
    'Ecommerce App Development Hyderabad',
    'Taxi Booking App Hyderabad',
    'Food Delivery App Development Hyderabad',
    'Car Service App Development Hyderabad',
    'On Demand App Development Hyderabad',
    'SaaS App Development Hyderabad',
  ],
  website: [
    'Website Design Company Hyderabad',
    'Responsive Website Development Hyderabad',
    'Ecommerce Website Hyderabad',
    'Corporate Website Design Hyderabad',
    'Business Website Development Hyderabad',
    'SEO Website Development Hyderabad',
    'MERN Stack Developers Hyderabad',
    'React.js Developers Hyderabad',
    'Node.js Developers Hyderabad',
    'Full Stack Developers Hyderabad',
    'Dynamic Website Development Hyderabad',
    'Custom Web Applications Hyderabad',
    'Landing Page Design Hyderabad',
    'Portfolio Website Developers Hyderabad',
    'Professional Web Designers Hyderabad',
  ],
  software: [
    'HRMS Software Development Hyderabad',
    'CRM Software Hyderabad',
    'ERP Development Hyderabad',
    'Payroll Management Software Hyderabad',
    'Attendance Management System Hyderabad',
    'Face Recognition Attendance Hyderabad',
    'Automation Software Hyderabad',
    'Business Management Software Hyderabad',
    'Admin Dashboard Development Hyderabad',
    'Custom Business Applications Hyderabad',
  ],
  highRanking: [
    'Best App Development Company Hyderabad',
    'Top Web Development Company Hyderabad',
    'Affordable Website Developers Hyderabad',
    'Professional App Developers Hyderabad',
    'Best Software Company in Hyderabad',
    'Trusted IT Services Hyderabad',
    'Scalable Web Applications Hyderabad',
    'Startup Technology Partner Hyderabad',
    'Modern UI UX Designers Hyderabad',
    'SEO Friendly Website Hyderabad',
  ],
  areaBased: [
    'App Developers in Hitech City',
    'Website Company in Madhapur',
    'Software Company in Gachibowli',
    'IT Company near Kukatpally',
    'Web Designers in Jubilee Hills',
    'Mobile App Developers in Kondapur',
    'Software Services in Banjara Hills',
    'Website Development in Ameerpet',
    'IT Solutions in Begumpet',
    'Web Development near Financial District Hyderabad',
  ],
  googleBusiness: [
    'Hyderabad IT Services',
    'Software Company Near Me',
    'Web Design Company Near Me',
    'Mobile App Development Near Me',
    'Website Designers Hyderabad Telangana',
    'Best Developers in Hyderabad',
    'IT Startup Hyderabad',
    'Business Website Hyderabad',
    'Digital Services Hyderabad',
    'Online Software Solutions Hyderabad',
  ],
  longTail: [
    'Best mobile app development company in Hyderabad',
    'Affordable website development services in Hyderabad',
    'Custom software development company Hyderabad',
    'Professional ecommerce website developers Hyderabad',
    'HRMS software development services Hyderabad',
    'Flutter app developers in Hyderabad Telangana',
    'React and Node.js developers Hyderabad',
    'SEO optimized website development Hyderabad',
    'Startup MVP development company Hyderabad',
    'End to end software development Hyderabad',
  ],
  seoTitles: [
    'Payroll Management Software Hyderabad',
    'Best App Development Company in Hyderabad',
    'Top Website Development Services in Hyderabad',
    'Custom Software Solutions in Hyderabad',
    'Professional Mobile App Developers Hyderabad',
    'Leading IT Company in Hyderabad',
  ],
};

// Same slugify logic as KeywordLandingPage.tsx.
const slugify = (keyword) =>
  keyword.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const KEYWORD_SLUGS = Array.from(
  new Set(Object.values(SEO_KEYWORDS).flat().map(slugify))
);

// The subset of keyword slugs actually promoted in the sitemap (kept small
// and curated rather than listing all ~90 to avoid diluting crawl priority).
const SITEMAP_KEYWORD_SLUGS = [
  'payroll-management-software-hyderabad',
  'app-development-company-in-hyderabad',
  'website-development-company-in-hyderabad',
  'software-development-company-in-hyderabad',
  'mobile-app-developers-hyderabad',
  'web-development-services-hyderabad',
  'best-it-company-in-hyderabad',
  'hyderabad-software-solutions',
  'custom-software-development-hyderabad',
  'hyderabad-web-designers',
  'hyderabad-app-developers',
  'android-app-development-hyderabad',
  'ios-app-development-hyderabad',
  'flutter-app-development-hyderabad',
  'react-native-development-hyderabad',
  'mern-stack-developers-hyderabad',
  'react-js-developers-hyderabad',
  'node-js-developers-hyderabad',
  'full-stack-developers-hyderabad',
  'hrms-software-development-hyderabad',
  'crm-software-hyderabad',
  'erp-development-hyderabad',
  'attendance-management-system-hyderabad',
  'automation-software-hyderabad',
  'business-management-software-hyderabad',
  'app-developers-in-hitech-city',
  'website-company-in-madhapur',
  'software-company-in-gachibowli',
  'it-company-near-kukatpally',
  'web-designers-in-jubilee-hills',
  'hyderabad-it-services',
  'software-company-near-me',
  'it-startup-hyderabad',
];

// Regex patterns for MongoDB-backed dynamic detail routes.
// We don't validate the id against the DB here (cheap, best-effort gate) —
// an unknown id still renders the client "not found" UI, which is fine.
const DYNAMIC_ID_PATTERNS = [
  /^\/blog\/[^/]+$/,
  /^\/career\/[^/]+$/,
  /^\/projects\/[^/]+$/,
];

const KNOWN_STATIC_PATHS = new Set([
  ...CORE_PAGES.map((p) => p.path),
  ...SEO_CLUSTER_PAGES.map((p) => p.path),
  ...CLIENT_REDIRECT_PATHS,
]);

function isKnownRoute(pathname) {
  if (KNOWN_STATIC_PATHS.has(pathname)) return true;
  if (DYNAMIC_ID_PATTERNS.some((re) => re.test(pathname))) return true;

  // Matches App.tsx's catch-all `/:slug` -> KeywordLandingPage route.
  const slugMatch = pathname.match(/^\/([^/]+)$/);
  if (slugMatch && KEYWORD_SLUGS.includes(slugMatch[1])) return true;

  return false;
}

module.exports = {
  CORE_PAGES,
  SEO_CLUSTER_PAGES,
  CLIENT_REDIRECT_PATHS,
  KEYWORD_SLUGS,
  SITEMAP_KEYWORD_SLUGS,
  isKnownRoute,
};
