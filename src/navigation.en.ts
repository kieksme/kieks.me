import { BOOKING_URL, GITHUB_ORG_URL } from './config/site';

/** English navigation (static fallback). Paths mirror `src/i18n/routes.ts`. */
export const headerDataEn = {
  links: [
    {
      text: 'Services',
      links: [
        { text: 'Agent Hub', href: '/en/agent-hub' },
        { text: 'AI & MCP', href: '/en/services/ai-mcp' },
        { text: 'Cloud & DevOps', href: '/en/services/cloud-devops' },
        { text: 'Web & software development', href: '/en/services/development' },
        { text: 'Consulting & workshops', href: '/en/services/consulting' },
      ],
    },
    { text: 'MCP servers', href: '/en/projects/mcp-servers' },
    { text: 'CSP', href: '/en/csp' },
    { text: 'Trainings', href: '/en/trainings' },
    { text: 'Blog', href: '/en/blog' },
    { text: 'Courses', href: '/en/courses' },
    { text: 'Contact', href: '/en/contact' },
  ],
  actions: [
    {
      variant: 'primary' as const,
      text: 'Book an intro call',
      href: BOOKING_URL === '/kontakt' ? '/en/contact' : BOOKING_URL,
    },
  ],
};

export const footerDataEn = {
  links: [
    {
      title: 'Services',
      links: [
        { text: 'Agent Hub', href: '/en/agent-hub' },
        { text: 'AI & MCP', href: '/en/services/ai-mcp' },
        { text: 'Cloud & DevOps', href: '/en/services/cloud-devops' },
        { text: 'Web & software development', href: '/en/services/development' },
        { text: 'Consulting & workshops', href: '/en/services/consulting' },
      ],
    },
    {
      title: 'Projects',
      links: [
        { text: 'MCP servers', href: '/en/projects/mcp-servers' },
        { text: 'Open source on GitHub', href: GITHUB_ORG_URL },
      ],
    },
    {
      title: 'Product',
      links: [
        { text: 'CSP', href: '/en/csp' },
        { text: 'Courses', href: '/en/courses' },
      ],
    },
    {
      title: 'Company',
      links: [
        { text: 'Contact', href: '/en/contact' },
        { text: 'Book an intro call', href: BOOKING_URL === '/kontakt' ? '/en/contact' : BOOKING_URL },
      ],
    },
  ],
  secondaryLinks: [
    { text: 'Privacy policy', href: '/en/privacy' },
    { text: 'Legal notice', href: '/en/legal-notice' },
  ],
  socialLinks: [{ ariaLabel: 'GitHub', icon: 'tabler:brand-github', href: GITHUB_ORG_URL }],
  footNote: `© ${new Date().getFullYear()} kieks.me GbR · Leipzig`,
};
