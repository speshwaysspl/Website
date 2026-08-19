// Canonical service catalog for dedicated /services/:slug pages.
// Title/description/features here match the site's own already-published
// service copy (the fallback list in Services.tsx, shown whenever the
// /api/services list is unavailable) — this is real, existing content,
// not new claims invented for these pages.

export interface ServiceDefinition {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  icon: string;
  features: string[];
  technologies: string[];
  // Substrings matched (case-insensitive) against real Portfolio.category
  // values to surface genuinely related case studies on the page.
  portfolioCategoryMatches: string[];
  faqs: { question: string; answer: string }[];
}

export const SERVICES: ServiceDefinition[] = [
  {
    slug: "web-development",
    title: "Web Development Company in Hyderabad",
    shortTitle: "Web Development",
    description:
      "Responsive and SEO-friendly corporate websites and web apps that drive conversions and scale indefinitely.",
    icon: "Globe",
    features: [
      "E-commerce & Payments",
      "Corporate SaaS Platforms",
      "Fast Static Sites & Headless CMS",
      "Core Web Vitals Optimization",
    ],
    technologies: [
      "React.js",
      "Node.js",
      "MERN Stack",
      "Responsive Design",
      "Ecommerce Websites",
    ],
    portfolioCategoryMatches: ["website", "e-commerce", "ecommerce"],
    faqs: [
      {
        question: "Does Speshway Solutions build custom websites for businesses in Hyderabad?",
        answer:
          "Yes — Speshway Solutions is based at T-Hub, Hyderabad, and builds custom, responsive websites and web applications for businesses, including e-commerce platforms and corporate sites.",
      },
      {
        question: "What technologies does Speshway use for web development?",
        answer:
          "Primarily the React/Node.js (MERN) stack, with responsive design and Core Web Vitals performance optimization as standard.",
      },
    ],
  },
  {
    slug: "mobile-app-development",
    title: "Mobile App Development Company in Hyderabad",
    shortTitle: "Mobile App Development",
    description:
      "High-performance iOS and Android applications built with modern frameworks to engage users globally.",
    icon: "Smartphone",
    features: [
      "React Native Cross-Platform",
      "Flutter Native Interfaces",
      "App Store & Play Store Handover",
      "Push Notification Pipelines",
    ],
    technologies: ["React Native", "Flutter", "Android", "iOS"],
    portfolioCategoryMatches: ["mobile application", "app"],
    faqs: [
      {
        question: "Does Speshway Solutions develop mobile apps for both iOS and Android?",
        answer:
          "Yes — Speshway builds cross-platform mobile applications using React Native and Flutter, as well as native interfaces, with full App Store and Play Store handover included.",
      },
    ],
  },
  {
    slug: "software-development",
    title: "Custom Software Development Company in Hyderabad",
    shortTitle: "Software Development",
    description:
      "Custom enterprise software solutions tailored to your unique business needs, scaling legacy workflows seamlessly.",
    icon: "Code",
    features: [
      "Custom CRM/ERP Systems",
      "Legacy Database Migration",
      "Restful API Integration",
      "Enterprise Security Architecture",
    ],
    technologies: ["HRMS", "CRM", "ERP", "Custom Business Applications"],
    portfolioCategoryMatches: ["software", "hr software", "healthcare software", "learning management"],
    faqs: [
      {
        question: "What kind of custom software does Speshway Solutions build?",
        answer:
          "Speshway builds custom business software including HRMS, CRM, ERP, and industry-specific platforms (healthcare, education, hospitality) tailored to a client's existing workflows.",
      },
    ],
  },
  {
    slug: "cloud-services",
    title: "Cloud Solutions & DevOps Company in Hyderabad",
    shortTitle: "Cloud Solutions & DevOps",
    description:
      "Scalable cloud infrastructures, automated deployments, and continuous integration models to optimize stability.",
    icon: "Cloud",
    features: [
      "AWS, Azure & GCP Architecting",
      "Secure Cloud Migrations",
      "CI/CD Deployment Automation",
      "24/7 Kubernetes Monitoring",
    ],
    technologies: ["AWS", "Docker", "CI/CD", "Cloud Migration"],
    portfolioCategoryMatches: [],
    faqs: [
      {
        question: "Does Speshway Solutions offer cloud infrastructure and DevOps services?",
        answer:
          "Yes — Speshway provides cloud architecture across AWS, Azure, and GCP, along with secure migrations and CI/CD deployment automation.",
      },
    ],
  },
  {
    slug: "data-analytics-bi",
    title: "Data Analytics & Business Intelligence Company in Hyderabad",
    shortTitle: "Data Analytics & BI",
    description:
      "Transform raw scattered database states into sleek dashboard visualizations and actionable forecasts.",
    icon: "Database",
    features: [
      "PowerBI & Tableau Boards",
      "Secure Data Warehousing",
      "Automated Business Reports",
      "Predictive Analytics Models",
    ],
    technologies: ["Power BI", "Tableau", "Data Warehousing"],
    portfolioCategoryMatches: [],
    faqs: [
      {
        question: "Does Speshway Solutions provide data analytics and BI dashboards?",
        answer:
          "Yes — Speshway builds Power BI and Tableau dashboards, data warehousing, and automated reporting for business intelligence needs.",
      },
    ],
  },
  {
    slug: "cyber-security",
    title: "Cyber Security & Audits Company in Hyderabad",
    shortTitle: "Cyber Security & Audits",
    description:
      "Comprehensive security shielding, threat modeling, and compliance evaluations to secure modern businesses.",
    icon: "Shield",
    features: [
      "Vulnerability Audits",
      "Penetration Assessments",
      "Regulatory Compliance Guardrails",
      "Active Firewall Shielding",
    ],
    technologies: ["Security Audits", "Penetration Testing", "Compliance"],
    portfolioCategoryMatches: [],
    faqs: [
      {
        question: "Does Speshway Solutions perform security audits?",
        answer:
          "Yes — Speshway offers vulnerability audits, penetration assessments, and regulatory compliance evaluations for businesses.",
      },
    ],
  },
];

export const getServiceBySlug = (slug: string) => SERVICES.find((s) => s.slug === slug);
