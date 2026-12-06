/**
 * Expected Payload structure for the editable website sections (schema owner: kieksme/kieks.me.datahub,
 * branch feat/markdown-editor-mcp-drafts, docs/editorial/website-schema.md). Only these fields are requested, validated and rendered.
 * Every collection is optional: without CMS access, or without published documents, the static fallback
 * in `fallback.ts` renders unchanged. Collection slugs: services, team, faqs, mcp-projects, navigation.
 */
export type PopAccent = 'aqua' | 'fuchsia' | 'purple' | 'navy';
export const POP_ACCENTS: readonly PopAccent[] = ['aqua', 'fuchsia', 'purple', 'navy'];

/** Fields shared by all website collections. `_status` must be `published` for the static build. */
interface CmsBase {
  id: string | number;
  _status: 'published';
  /** Ascending display order (integer, default 0). */
  sortOrder?: number;
}
/** `pages` with `pageKind: home` (slug `startseite`) — home hero (see CmsHomePage). */
export interface CmsHomePage extends CmsBase {
  slug: string;
  pageKind: 'home';
  hero?: {
    eyebrow?: string;
    headline?: string;
    lead?: string;
    primaryCta?: { label?: string; href?: string };
    secondaryCta?: { label?: string; href?: string };
  };
}
/** `services` — home page cards and navigation targets. */
export interface CmsService extends CmsBase {
  /** Matches the service page, e.g. `agent-hub`, `cloud-devops`. */
  slug?: string;
  highlights?: { title: string; description?: string }[];
  /** Lexical JSON for the detail section on the service page. */
  descriptionRichText?: unknown;
  title: string;
  summary: string;
  /** Internal path (`/leistungen/...`) or https URL. */
  href: string;
  linkText: string;
  accent?: PopAccent;
}
/** `team` — public team members. `slug` (`andre`, `thomas`) selects a bundled portrait until media is wired. */
export interface CmsTeamMember extends CmsBase {
  slug: string;
  name: string;
  /** Shown as role under the portrait. */
  position?: string;
  bio?: string;
  bioRichText?: unknown;
  accent?: PopAccent;
}
/** `faqs` — plain-text question/answer pairs. Only `placement: home` is shown on the home page. */
export interface CmsFaq extends CmsBase {
  question: string;
  answer: string;
  /** Lexical JSON; rendered through the closed rich-text renderer. */
  answerRichText?: unknown;
  placement?: 'home' | 'general';
  accent?: PopAccent;
}
/** `mcp-projects` — `mcp-server` documents are MCP servers; `skill`, `tool` and `product` are other projects. */
export interface CmsMcpProject extends CmsBase {
  kind?: 'mcp-server' | 'skill' | 'tool' | 'product';
  name: string;
  summary: string;
  repositoryUrl: string;
  documentationUrl?: string;
  descriptionRichText?: unknown;
  license?: string;
  npmPackages?: { name: string }[];
  accent?: PopAccent;
}
interface CmsLink {
  label: string;
  href?: string;
}
/** `navigation` — one document per placement: `key` is `header` or `footer`. */
export interface CmsNavigation extends CmsBase {
  key: 'header' | 'footer';
  /** Header: a link, or a group when `children` is set. Footer: one column per entry (`label` + `children`). */
  links?: (CmsLink & { children?: (CmsLink & { href: string })[] })[];
  /** Footer legal links. */
  secondaryLinks?: (CmsLink & { href: string })[];
}
export interface CmsSiteDocuments {
  services?: CmsService[];
  team?: CmsTeamMember[];
  faqs?: CmsFaq[];
  'mcp-projects'?: CmsMcpProject[];
  navigation?: CmsNavigation[];
}

/** View models consumed by the Astro pages (identical shape for CMS and fallback). */
export interface SiteServiceView {
  num: string;
  title: string;
  description: string;
  href: string;
  linkText: string;
  headColor: PopAccent;
  shadow: 'ink' | 'fuchsia';
  numShadow: 'fuchsia' | 'aqua';
  numColor?: string;
}
export interface SiteFaqView {
  title: string;
  body: string;
  /** Sanitized HTML from the rich-text answer; the plain `body` stays the fallback. */
  bodyHtml?: string;
  color: PopAccent;
}
export interface SiteTeamView {
  slug: string;
  name: string;
  label: string;
  role?: string;
  imageAlt: string;
  /** Plain-text biography (fallback). */
  bio?: string;
  /** Sanitized HTML from the rich-text biography. */
  bioHtml?: string;
  /** Focus tags shown under the role (static fallback / optional CMS). */
  tags?: string[];
}
export interface SiteMcpServerView {
  name: string;
  description: string;
  npm: string;
  license: string;
  url: string;
  /** Sanitized HTML from the rich-text description (plain `description` is the fallback). */
  descriptionHtml?: string;
  /** Short German bullet points ("Was kann er?"); only from the static fallback. */
  capabilities?: string[];
  /** npx install info; absent for libraries. `envHint` names the env variables, never values. */
  install?: { packages: string[]; envHint?: string };
}
export interface SiteOtherProjectView {
  name: string;
  description: string;
  descriptionHtml?: string;
  url: string;
  extra?: string;
  page?: string;
}
export interface SiteNavLink {
  text: string;
  href: string;
}
export interface SiteNavGroup {
  text: string;
  links: SiteNavLink[];
}
export interface SiteHighlight {
  title: string;
  description: string;
}
export interface SiteHeroView {
  eyebrow: string;
  /** Headline split at line breaks. */
  headlineLines: string[];
  lead: string;
  primaryCta?: SiteNavLink;
  secondaryCta?: SiteNavLink;
}
export interface SiteAction extends SiteNavLink {
  variant: 'primary' | 'secondary';
}
export interface SiteSocialLink extends SiteNavLink {
  /** Tabler icon from the allowlist; the label is the accessible name. */
  icon: string;
}
export interface SiteContent {
  services: SiteServiceView[];
  faqsLeft: SiteFaqView[];
  faqsRight: SiteFaqView[];
  team: SiteTeamView[];
  /** KI assistants shown under the team (not people). */
  aiTeam: { title: string; description: string; accent: PopAccent }[];
  homeProjects: { name: string; href: string; color: PopAccent }[];
  mcpServers: SiteMcpServerView[];
  otherProjects: SiteOtherProjectView[];
  header: (SiteNavLink | SiteNavGroup)[];
  footerColumns: { title: string; links: SiteNavLink[] }[];
  legalLinks: SiteNavLink[];
  /** Header buttons from the CMS; undefined = static buttons. */
  headerActions?: SiteAction[];
  /** Footer social links from the CMS (not rendered without CMS data). */
  socialLinks: SiteSocialLink[];
  /** Footer line (already HTML-escaped because the footer renders it as HTML); undefined = static. */
  footNote?: string;
  /** Home hero from the CMS page `startseite`; undefined = static hero. */
  hero?: SiteHeroView;
  /** Sanitized rich-text detail section by service slug (e.g. `cloud-devops`); empty = none. */
  serviceDetails: Record<string, string>;
  /** Service highlights by service slug (e.g. `cloud-devops`); empty = static lists. */
  serviceHighlights: Record<string, SiteHighlight[]>;
  /** Which sections came from the CMS (empty = static fallback everywhere). */
  fromCms: string[];
}
