// English counterpart of `fallback.ts`. Same structure, same order, same URLs; only the copy is translated.
import type { SiteServiceView, SiteFaqView, SiteMcpServerView, SiteOtherProjectView } from './site-content';

export const fallbackServicesEn: SiteServiceView[] = [
  {
    num: '01',
    title: 'Agent Hub, AI & MCP',
    description:
      'Skills, MCP servers and agents for your systems – centrally reviewed and distributed through your Agent Hub, with clear permissions and review.',
    href: '/en/agent-hub',
    linkText: 'More about the Agent Hub',
    headColor: 'aqua' as const,
    shadow: 'ink' as const,
    numShadow: 'fuchsia' as const,
  },
  {
    num: '02',
    title: 'Cloud & DevOps',
    description: 'Infrastructure as code, automated builds and deployments, reliable operations.',
    href: '/en/services/cloud-devops',
    linkText: 'More about Cloud & DevOps',
    headColor: 'fuchsia' as const,
    shadow: 'ink' as const,
    numShadow: 'aqua' as const,
  },
  {
    num: '03',
    title: 'Web & software development',
    description: 'Websites, web applications and interfaces – built from scratch or evolved with purpose.',
    href: '/en/services/development',
    linkText: 'More about development',
    headColor: 'purple' as const,
    shadow: 'ink' as const,
    numShadow: 'fuchsia' as const,
    numColor: '#fff',
  },
  {
    num: '04',
    title: 'Consulting & workshops',
    description: 'Working out together what is worth doing before the first line of code is written.',
    href: '/en/services/consulting',
    linkText: 'More about consulting',
    headColor: 'navy' as const,
    shadow: 'ink' as const,
    numShadow: 'fuchsia' as const,
    numColor: '#fff',
  },
];

export const fallbackHomeProjectsEn = [
  { name: 'mcp-server · contabo', href: 'https://github.com/kieksme', color: 'aqua' as const },
  { name: 'mcp-server · swetrix', href: 'https://github.com/kieksme', color: 'fuchsia' as const },
  { name: 'mcp-server · listmonk', href: 'https://github.com/kieksme', color: 'navy' as const },
  { name: 'mcp-server · balena', href: 'https://github.com/kieksme', color: 'purple' as const },
];

export const fallbackFaqsLeftEn: SiteFaqView[] = [
  {
    title: 'Why kieks.me and not another agency?',
    body: 'You work directly with the partners, without middlemen. Openness, honesty and transparency are not buzzwords for us: we also tell you when something is not worth doing. And in the end you get code and documentation that your team or another provider can continue with.',
    color: 'aqua' as const,
  },
  {
    title: 'Which companies do you work for?',
    body: 'Mostly mid-sized companies and IT service providers who want to improve their software, their system landscape or their support in a pragmatic way.',
    color: 'fuchsia' as const,
  },
  {
    title: 'What do you need from us to get started?',
    body: 'A goal, a contact person and access to the information that matters: systems, processes, target audience. We clarify the rest in the intro call.',
    color: 'navy' as const,
  },
  {
    title: 'How long does a project take?',
    body: 'That depends on the scope. We usually deliver a website in 4 to 8 weeks. For larger projects we give you a realistic timeframe after the intro call.',
    color: 'purple' as const,
  },
];

export const fallbackFaqsRightEn: SiteFaqView[] = [
  {
    title: 'What does it cost?',
    body: 'That also depends on the scope. You receive a written quote before any costs arise. A website usually costs between 1,000 and 10,000 euros. All prices are net, plus statutory VAT.',
    color: 'aqua' as const,
  },
  {
    title: 'Who maintains the solution afterwards?',
    body: 'Entirely up to you. You can carry on yourself, and we train your team for that. Or we take over maintenance under a support contract.',
    color: 'fuchsia' as const,
  },
  {
    title: 'What happens if you are not satisfied?',
    body: 'Then we talk about it openly and improve the work within the agreed scope. To keep it from getting that far, we review interim results with you regularly.',
    color: 'navy' as const,
  },
];

export const fallbackMcpServersEn: SiteMcpServerView[] = [
  {
    name: 'Contabo MCP',
    description:
      'Manage Contabo from any MCP client: VPS/VDS, images, snapshots, firewalls, private networks, DNS, S3-compatible object storage, secrets, domains and tags.',
    npm: '@kieksme/contabo-mcp',
    license: 'GPL-3.0',
    url: 'https://github.com/kieksme/mcp-contabo',
    capabilities: [
      'Manage VPS and VDS',
      'Control images, snapshots and firewalls',
      'Configure private networks and DNS',
      'Manage S3-compatible object storage, secrets, domains and tags',
    ],
    install: {
      packages: ['@kieksme/contabo-mcp'],
      envHint:
        'Set credentials as environment variables: CONTABO_CLIENT_ID, CONTABO_CLIENT_SECRET, CONTABO_API_USER, CONTABO_API_PASSWORD.',
    },
  },
  {
    name: 'Swetrix MCP',
    description:
      'MCP servers for the Swetrix analytics platform. AI assistants query analytics data, record events and manage projects directly through the Swetrix API. Three packages: statistics, events and admin.',
    npm: '@kieksme/swetrix-statistics-mcp, @kieksme/swetrix-events-mcp, @kieksme/swetrix-admin-mcp',
    license: 'GPL-3.0',
    url: 'https://github.com/kieksme/mcp-swetrix',
    capabilities: [
      'Query analytics data',
      'Record events',
      'Manage projects',
      'Three packages: statistics, events and admin',
    ],
    install: {
      packages: ['@kieksme/swetrix-statistics-mcp', '@kieksme/swetrix-events-mcp', '@kieksme/swetrix-admin-mcp'],
      envHint:
        'Set credentials as environment variables: SWETRIX_API_KEY (statistics and admin), optionally SWETRIX_API_BASE_URL.',
    },
  },
  {
    name: 'Hashnode MCP',
    description:
      'MCP server for the Hashnode GraphQL API: create drafts, publish posts, manage your own blog. Note from the README: since May 2026 the Hashnode API requires a Pro plan.',
    npm: '@kieksme/hashnode-mcp',
    license: 'No license specified',
    url: 'https://github.com/kieksme/mcp-hashnode',
    capabilities: ['Create drafts', 'Publish posts', 'Manage your own blog', 'Access via the Hashnode GraphQL API'],
    install: {
      packages: ['@kieksme/hashnode-mcp'],
      envHint: 'Set credentials as an environment variable: HASHNODE_TOKEN.',
    },
  },
  {
    name: 'Listmonk MCP',
    description:
      'Covers the full REST API of the Listmonk newsletter system, 72 tools in 14 categories according to the README. Locally via stdio or as a remote server via Streamable HTTP.',
    npm: '@kieksme/listmonk-mcp',
    license: 'MIT',
    url: 'https://github.com/kieksme/mcp-listmonk',
    capabilities: [
      'Covers the full Listmonk REST API',
      '72 tools in 14 categories (according to the README)',
      'Usable locally via stdio',
      'Usable as a remote server via Streamable HTTP',
    ],
    install: {
      packages: ['@kieksme/listmonk-mcp'],
      envHint: 'Set credentials as environment variables: LISTMONK_URL, LISTMONK_API_USER, LISTMONK_API_TOKEN.',
    },
  },
  {
    name: 'Balena MCP',
    description:
      'Manage Balena fleets and devices: releases, variables, tags, teams and organizations. Locally via stdio or remotely via token-protected Streamable HTTP.',
    npm: '@kieksme/balena-mcp',
    license: 'GPL-3.0',
    url: 'https://github.com/kieksme/mcp-balena',
    capabilities: [
      'Manage fleets and devices',
      'Control releases, variables and tags',
      'Manage teams and organizations',
      'Locally via stdio or remotely via token-protected Streamable HTTP',
    ],
    install: {
      packages: ['@kieksme/balena-mcp'],
      envHint: 'Set credentials as an environment variable: BALENA_API_TOKEN.',
    },
  },
  {
    name: 'Enhancv MCP',
    description:
      'Manage Enhancv resumes from any MCP client: list, read, create, upload, export as PDF, duplicate and delete.',
    npm: '@kieksme/enhancv-mcp',
    license: 'GPL-3.0',
    url: 'https://github.com/kieksme/mcp-enhancv',
    capabilities: [
      'List and read resumes',
      'Create and upload resumes',
      'Export resumes as PDF',
      'Duplicate and delete resumes',
    ],
    install: {
      packages: ['@kieksme/enhancv-mcp'],
      envHint: 'Set credentials as an environment variable: ENHANCV_API_KEY.',
    },
  },
  {
    name: 'MCP HTTP Kit',
    description:
      'Shared foundation for our MCP servers: Streamable HTTP transport, authentication (bearer token and OAuth 2.1 resource server) and deployment tooling.',
    npm: '@kieksme/mcp-http-kit',
    license: 'MIT',
    url: 'https://github.com/kieksme/mcp-http-kit',
    capabilities: [
      'Streamable HTTP transport',
      'Bearer token authentication',
      'OAuth 2.1 resource server',
      'Deployment tooling',
    ],
  },
];

export const fallbackOtherProjectsEn: SiteOtherProjectView[] = [
  {
    name: 'Agent Skills',
    description:
      'Catalog of agent skills by kieks.me GbR, e.g. as plugin bundles for Claude Code (frontend, platform, data).',
    url: 'https://github.com/kieksme/skills',
    extra: 'https://kieksme.github.io/skills/',
  },
  {
    name: 'Astro Analytics',
    description: 'VS Code extension that shows GA4 metrics right next to Astro and Markdown files.',
    url: 'https://github.com/kieksme/astro-analytics',
  },
  {
    name: 'CSP',
    description: 'Customer Service Portal, open source under MIT',
    url: 'https://github.com/kieksme/csp',
    page: '/en/csp',
  },
];

export const fallbackTeamEn = [
  {
    slug: 'andre',
    name: 'André Lademann',
    label: 'andré',
    imageAlt: 'André Lademann, partner at kieks.me GbR',
    role: 'CTO & Chief AI Consultant',
    bio: 'You are talking to someone who takes observability, API proxies and permission management for agents seriously – and only lets a buzzword stand if it actually explains something.',
    tags: ['Observability', 'API proxies', 'Permission management for agents', 'Buzzword expert'],
  },
  {
    slug: 'thomas',
    name: 'Thomas Schöne',
    label: 'thomas',
    imageAlt: 'Thomas Schöne, partner at kieks.me GbR',
    role: 'Lead AI Solution Architect',
    bio: 'You get architecture and automation from a single source: from the solution sketch to governance and security that hold up in everyday use.',
    tags: ['Conference Speaker', 'Automation', 'Software Engineering', 'Governance & Security'],
  },
];

export const fallbackAiTeamEn = [
  {
    title: 'Marketing assistant',
    description: 'Helps with research and documentation on campaigns, positioning and content ideas.',
    accent: 'aqua' as const,
  },
  {
    title: 'Sales assistant',
    description: 'Helps with research and documentation on proposals, call preparation and follow-ups.',
    accent: 'fuchsia' as const,
  },
  {
    title: 'Agents & Culture',
    description: 'Helps with research and documentation on agent guidelines, skills and team practices.',
    accent: 'navy' as const,
  },
  {
    title: 'AI manager',
    description: 'Helps with research and documentation on prioritization, status and handovers in AI projects.',
    accent: 'purple' as const,
  },
  {
    title: 'Security & governance assistant',
    description: 'Helps with research and documentation on access rights, risks and governance questions.',
    accent: 'aqua' as const,
  },
];
