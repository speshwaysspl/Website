// Per-route <title>/<meta description>/<link canonical> used to prerender a
// static HTML shell per known route (see scripts/prerenderMeta.js).
//
// Why this exists: the site is a pure client-side-rendered SPA — the real
// per-page title/description/canonical is only injected by react-helmet-async
// after JS executes in the browser. Any crawler that reads (or classifies
// based on) the raw server response — confirmed via live GSC URL Inspection
// to be exactly what was happening to /services, /projects, /team — sees the
// same generic homepage title/description for every route, with no canonical
// tag at all. Google's Soft-404 classifier concluded these pages were
// duplicates of the homepage as a direct result.
//
// These values are deliberately kept in sync with each page's own
// react-helmet-async <Helmet> block (see the page component listed in each
// comment) rather than imported from it, since the frontend build can't
// import backend code and vice versa. If a page's title/description changes,
// update it here too.
const SITE_URL = 'https://speshway.com';

const PAGE_META = [
  {
    path: '/',
    title: 'Speshway Solutions | Best IT Company in Hyderabad | Website and App Development Company in Hyderabad | Best IT Company',
    description: 'Speshway Solutions is the Best App Development Company Hyderabad at T-Hub. We provide Payroll Management Software Hyderabad, Payroll Management Software Hyderabad, and App Development Company in Hyderabad.',
  },
  {
    // frontend/src/pages/About.tsx
    path: '/about',
    title: 'About Speshway Solutions | Payroll Management Software Hyderabad | T-Hub',
    description: 'Learn about Speshway Solutions, the best choice for Payroll Management Software Hyderabad and IT services in Hyderabad. Discover our mission and expertise at T-Hub.',
  },
  {
    // frontend/src/pages/Services.tsx
    path: '/services',
    title: 'IT Services in Hyderabad | Payroll Management Software Hyderabad | Speshway Solutions',
    description: 'Discover professional IT services from Speshway Solutions at T-Hub Hyderabad. We specialize in Payroll Management Software Hyderabad, Payroll Management Software Hyderabad, and App Development Company in Hyderabad. Best IT Company in Hyderabad.',
  },
  {
    // frontend/src/pages/Portfolio.tsx (route: /projects)
    path: '/projects',
    title: 'Projects | Payroll Management Software Hyderabad | Speshway Solutions Portfolio',
    description: 'Explore our portfolio featuring Payroll Management Software Hyderabad, app development, and software solutions by Speshway Solutions, the best IT company in Hyderabad.',
  },
  {
    // frontend/src/pages/Team.tsx
    path: '/team',
    title: 'Meet the Elite Engineering Team | Speshway Solutions Hyderabad',
    description: 'Meet the expert software engineers, product designers, and AI specialists at Speshway Solutions. Explore our premium work culture at T-Hub Hyderabad.',
  },
  {
    // frontend/src/pages/Career.tsx
    path: '/career',
    title: 'Careers | Join the Speshway Squad | Speshway Solutions Hyderabad',
    description: 'Join the team at Speshway Solutions, specializing in Payroll Management Software Hyderabad and IT services in Hyderabad. Explore career opportunities at T-Hub.',
  },
  {
    // frontend/src/pages/Contact.tsx
    path: '/contact',
    title: 'Contact Us | Payroll Management Software Hyderabad | Speshway Solutions',
    description: 'Contact the official Speshway Solutions team at T-Hub Hyderabad. Get in touch for Payroll Management Software Hyderabad, Payroll Management Software Hyderabad, and App Development Company in Hyderabad. Best IT Company in Hyderabad.',
  },
  {
    // frontend/src/pages/Gallery.tsx (route: /blog)
    path: '/blog',
    title: 'Blog & Insights | Speshway Solutions',
    description: 'Stay updated with the Speshway Solutions blog, covering technology insights, company news, fests, and life at Hyderabad.',
  },
  {
    // frontend/src/pages/FAQ.tsx
    path: '/faq',
    title: 'FAQ | Legitimacy, Services & Operations | Speshway Solutions Hyderabad',
    description: 'Find official answers about Payroll Management Software Hyderabad, IT services, and project verification at Speshway Solutions, the best IT company in Hyderabad.',
  },
  {
    // frontend/src/pages/SendResume.tsx
    path: '/send-resume',
    title: 'Send Resume | Career | Speshway Solutions | IT Jobs in Hyderabad',
    description: 'Apply for exciting career opportunities at Speshway Solutions. Upload your resume and join our team of innovators in Hyderabad.',
  },
  {
    // frontend/src/pages/FraudNotice.tsx
    path: '/fraud-notice',
    title: 'Speshway Solutions: Real or Fake? | Official Verification & Fraud Alert',
    description: 'Is Speshway Solutions real or fake? Get official verification here. Learn how to identify fraudulent job offers and avoid recruitment scams. Speshway Solutions is a registered IT company in Hyderabad.',
  },
  {
    // frontend/src/pages/PrivacyPolicy.tsx
    path: '/privacy-policy',
    title: 'Privacy Policy | Speshway Solutions Private Limited',
    description: 'Read the official Privacy Policy of Speshway Solutions Private Limited. Learn how we collect, use, and protect your personal data with our secure IT services in Hyderabad.',
  },
  {
    // frontend/src/pages/TermsOfService.tsx
    path: '/terms-of-service',
    title: 'Terms of Service | Speshway Solutions Private Limited',
    description: 'Read the official Terms of Service of Speshway Solutions Private Limited. Understand the guidelines and agreements for using our IT services in Hyderabad.',
  },
];

module.exports = { SITE_URL, PAGE_META };
