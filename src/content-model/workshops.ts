// Workshop topics from /leistungen/beratung; no invented dates, prices, durations or trainer assignments.
export interface WorkshopTopic {
  slug: string;
  title: string;
  summary: string;
  points: string[];
  audience: string;
  format: string;
}

export const workshopTopics: { de: WorkshopTopic[]; en: WorkshopTopic[] } = {
  de: [
    {
      slug: 'ki-mcp',
      title: 'KI-Assistenten und MCP im eigenen Unternehmen',
      summary: 'Wir zeigen, wie sich KI-Assistenten sinnvoll und kontrolliert an Ihre Systeme anbinden lassen.',
      points: [
        'Einsatzmöglichkeiten von KI-Assistenten im Arbeitsalltag',
        'Das Model Context Protocol (MCP) als Schnittstelle zu Ihren Werkzeugen und Daten',
        'Berechtigungen, Datenschutz und Sicherheit von Beginn an mitdenken',
      ],
      audience: 'Technische Entscheider, Architekten und Entwicklungsteams',
      format: 'Vor Ort oder remote, Umfang individuell',
    },
    {
      slug: 'agent-skills',
      title: 'Agent-Skills für Entwicklungsteams',
      summary: 'Ihr Team lernt, KI-Agenten mit eigenen Skills für wiederkehrende Entwicklungsaufgaben auszustatten.',
      points: [
        'Aufbau und Struktur wiederverwendbarer Agent-Skills',
        'Teamweite Konventionen und Qualitätsregeln für Agenten festhalten',
        'Skills im Repository pflegen und im Team teilen',
      ],
      audience: 'Entwicklungsteams und Tech Leads',
      format: 'Vor Ort oder remote, Umfang individuell',
    },
    {
      slug: 'iac-cicd',
      title: 'Infrastruktur als Code und CI/CD',
      summary: 'Wir vermitteln, wie Infrastruktur nachvollziehbar versioniert und Auslieferungen automatisiert werden.',
      points: [
        'Infrastruktur als Code mit etablierten Werkzeugen wie Terraform',
        'CI/CD-Pipelines für reproduzierbare Builds und Deployments',
        'Sichere Handhabung von Zugängen und Secrets in der Pipeline',
      ],
      audience: 'Entwicklungs- und Betriebsteams sowie IT-Verantwortliche',
      format: 'Vor Ort oder remote, Umfang individuell',
    },
    {
      slug: 'astro-react',
      title: 'Moderne Webentwicklung mit Astro und React',
      summary: 'Ihr Team lernt, schnelle, wartbare Websites mit Astro zu bauen und React gezielt einzusetzen.',
      points: [
        'Inhaltsorientierte Seiten mit Astro und wenig JavaScript',
        'Interaktive Bereiche mit React-Komponenten ergänzen',
        'Struktur, Tests und Auslieferung eines Webprojekts',
      ],
      audience: 'Webentwicklerinnen und Webentwickler sowie Frontend-Teams',
      format: 'Vor Ort oder remote, Umfang individuell',
    },
  ],
  en: [
    {
      slug: 'ki-mcp',
      title: 'AI assistants and MCP in your organisation',
      summary: 'We show how to connect AI assistants to your systems in a useful and controlled way.',
      points: [
        'Where AI assistants help in day-to-day work',
        'The Model Context Protocol (MCP) as an interface to your tools and data',
        'Building in permissions, privacy and security from the start',
      ],
      audience: 'Technical decision makers, architects and development teams',
      format: 'On site or remote, scope agreed individually',
    },
    {
      slug: 'agent-skills',
      title: 'Agent skills for development teams',
      summary: 'Your team learns to equip AI agents with custom skills for recurring development tasks.',
      points: [
        'Structure of reusable agent skills',
        'Capturing team conventions and quality rules for agents',
        'Maintaining skills in the repository and sharing them across the team',
      ],
      audience: 'Development teams and tech leads',
      format: 'On site or remote, scope agreed individually',
    },
    {
      slug: 'iac-cicd',
      title: 'Infrastructure as code and CI/CD',
      summary: 'We cover how to version infrastructure traceably and automate delivery.',
      points: [
        'Infrastructure as code with established tools such as Terraform',
        'CI/CD pipelines for reproducible builds and deployments',
        'Handling access and secrets securely in the pipeline',
      ],
      audience: 'Development and operations teams and IT leads',
      format: 'On site or remote, scope agreed individually',
    },
    {
      slug: 'astro-react',
      title: 'Modern web development with Astro and React',
      summary: 'Your team learns to build fast, maintainable websites with Astro and use React where it fits.',
      points: [
        'Content-focused pages with Astro and little JavaScript',
        'Adding interactive areas with React components',
        'Structure, tests and delivery of a web project',
      ],
      audience: 'Web developers and front-end teams',
      format: 'On site or remote, scope agreed individually',
    },
  ],
};
