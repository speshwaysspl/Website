import RidgelineDitherFooter, { type RidgelineColumn, type RidgelineSocial } from "@/components/ui/ridgeline-dither-footer";

const columns: RidgelineColumn[] = [
  {
    title: "Services",
    links: [
      { label: "Web Development", href: "/services/web-development" },
      { label: "Mobile Apps", href: "/services/mobile-app-development" },
      { label: "Software Development", href: "/services/software-development" },
      { label: "Cloud Solutions", href: "/services/cloud-services" },
      { label: "Cybersecurity", href: "/services/cyber-security" },
      { label: "Power BI & Analytics", href: "/services/data-analytics-bi" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Team", href: "/team" },
      { label: "Projects", href: "/projects" },
      { label: "Blog", href: "/blog" },
      { label: "FAQ", href: "/faq" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms of Service", href: "/terms-of-service" },
    ],
  },
  {
    title: "Careers",
    links: [
      { label: "Open roles", href: "/career" },
      { label: "Send your resume", href: "/send-resume" },
      { label: "Verify a job offer", href: "/fraud-notice" },
    ],
  },
  {
    title: "Contact",
    links: [
      { label: "+91 91000 06020", href: "tel:+919100006020" },
      { label: "info@speshway.com", href: "mailto:info@speshway.com" },
      {
        label: "T-Hub, Raidurgam, Hyderabad 500032",
        href: "https://maps.google.com/?q=T-Hub,+Plot+No+1%2FC,+Sy+No+83%2F1,+Raidurgam,+Knowledge+City+Rd,+panmaktha,+Hyderabad,+Serilingampalle+(M),+Telangana+500032",
      },
      { label: "Contact form", href: "/contact" },
    ],
  },
];

const socials: RidgelineSocial[] = [
  { icon: "linkedin", href: "https://www.linkedin.com/company/speshway-solutions-pvt-ltd/" },
  { icon: "instagram", href: "https://www.instagram.com/speshwaysolutionsofficial/" },
  { icon: "youtube", href: "https://www.youtube.com/@speshwaysolutionspvtltd" },
  { icon: "x", href: "https://x.com/SpeshwayM56509", label: "X (Twitter)" },
];

/** Site footer: Ridgeline Dither Footer in the site palette (white paper, sky → teal ridges). */
const Footer = () => (
  <RidgelineDitherFooter
    name="Speshway Solutions"
    brandHref="/"
    logo={<img src="/logo.png" alt="" width={30} height={30} style={{ width: 30, height: 30, objectFit: "contain" }} />}
    tagline="A registered software company at T-Hub, Hyderabad. We build websites, mobile apps and business software."
    columns={columns}
    socials={socials}
    copyright={`© ${new Date().getFullYear()} Speshway Solutions Private Limited. All rights reserved.`}
    credit={null}
    preset="glacier"
    palette={{
      paper: "#ffffff",
      ink: "#010110",
      muted: "#45545e",
      line: "#dbe3ea",
      tones: ["#ffffff", "#e3f2fa", "#cbe7f6", "#8fc2db", "#4c8ca5", "#144a58", "#0b2b34"],
    }}
    seed={23}
    ridges={7}
    maxWidth="1280px"
    fontFamily={'"Inter", system-ui, sans-serif'}
    monoFamily={'"Syne Variable", "Inter", system-ui, sans-serif'}
    height="640px"
  />
);

export default Footer;
