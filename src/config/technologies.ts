import { z } from 'zod';

export const TechItemSchema = z.object({
  name: z.string().min(1),
  iconSlug: z.string().optional(),
});

export const TechGroupSchema = z.object({
  label: z.string().min(1),
  items: z.array(TechItemSchema).min(1),
});

export const TechnologyCategorySchema = z.object({
  id: z.string().min(1),
  panel: z.enum(['web', 'data', 'cloud', 'ai', 'domains']),
  title: z.string().min(1),
  accent: z.enum(['cyan', 'blue', 'green', 'violet']),
  groups: z.array(TechGroupSchema).min(1),
});

export type TechItem = z.infer<typeof TechItemSchema>;
export type TechGroup = z.infer<typeof TechGroupSchema>;
export type TechnologyCategory = z.infer<typeof TechnologyCategorySchema>;

export const technologyCategories: TechnologyCategory[] = [
  {
    id: 'frontend',
    panel: 'web',
    title: 'Frontend Engineering',
    accent: 'cyan',
    groups: [
      {
        label: 'Core',
        items: [
          { name: 'HTML5', iconSlug: 'html5' },
          { name: 'CSS3', iconSlug: 'css' },
          { name: 'JavaScript', iconSlug: 'javascript' },
          { name: 'TypeScript', iconSlug: 'typescript' },
        ],
      },
      {
        label: 'Frameworks',
        items: [
          { name: 'React', iconSlug: 'react' },
          { name: 'Next.js', iconSlug: 'nextdotjs' },
          { name: 'Vue.js', iconSlug: 'vuedotjs' },
          { name: 'Angular', iconSlug: 'angular' },
          { name: 'Svelte', iconSlug: 'svelte' },
        ],
      },
      {
        label: 'Styling & UI',
        items: [
          { name: 'Tailwind CSS', iconSlug: 'tailwindcss' },
          { name: 'Bootstrap', iconSlug: 'bootstrap' },
          { name: 'Sass', iconSlug: 'sass' },
          { name: 'CSS Modules' },
          { name: 'shadcn/ui', iconSlug: 'shadcnui' },
          { name: 'Radix UI', iconSlug: 'radixui' },
          { name: 'Headless UI', iconSlug: 'headlessui' },
        ],
      },
      {
        label: '3D & Motion',
        items: [
          { name: 'Three.js', iconSlug: 'threedotjs' },
          { name: 'React Three Fiber' },
          { name: 'WebGL', iconSlug: 'webgl' },
          { name: 'GLSL' },
          { name: 'Babylon.js', iconSlug: 'babylondotjs' },
          { name: 'GSAP', iconSlug: 'greensock' },
          { name: 'Framer Motion', iconSlug: 'framer' },
          { name: 'Motion' },
          { name: 'Lottie' },
          { name: 'Anime.js' },
        ],
      },
      {
        label: 'Viz & Testing',
        items: [
          { name: 'D3.js', iconSlug: 'd3' },
          { name: 'Chart.js', iconSlug: 'chartdotjs' },
          { name: 'Recharts' },
          { name: 'Vite', iconSlug: 'vite' },
          { name: 'Webpack', iconSlug: 'webpack' },
          { name: 'Turbopack', iconSlug: 'turbopack' },
          { name: 'Vitest', iconSlug: 'vitest' },
          { name: 'Jest', iconSlug: 'jest' },
          { name: 'Playwright' },
          { name: 'Cypress', iconSlug: 'cypress' },
        ],
      },
    ],
  },
  {
    id: 'backend',
    panel: 'web',
    title: 'Backend Engineering',
    accent: 'blue',
    groups: [
      {
        label: 'Languages',
        items: [
          { name: 'PHP', iconSlug: 'php' },
          { name: 'JavaScript', iconSlug: 'javascript' },
          { name: 'TypeScript', iconSlug: 'typescript' },
          { name: 'Python', iconSlug: 'python' },
          { name: 'Rust', iconSlug: 'rust' },
          { name: 'Go', iconSlug: 'go' },
          { name: 'Java' },
          { name: 'C#' },
        ],
      },
      {
        label: 'Frameworks',
        items: [
          { name: 'Laravel', iconSlug: 'laravel' },
          { name: 'Node.js', iconSlug: 'nodedotjs' },
          { name: 'Express.js', iconSlug: 'express' },
          { name: 'NestJS', iconSlug: 'nestjs' },
          { name: 'Fastify', iconSlug: 'fastify' },
          { name: 'FastAPI', iconSlug: 'fastapi' },
          { name: 'Django', iconSlug: 'django' },
          { name: 'Flask', iconSlug: 'flask' },
          { name: 'Actix Web' },
        ],
      },
      {
        label: 'APIs & ORMs',
        items: [
          { name: 'REST API' },
          { name: 'GraphQL', iconSlug: 'graphql' },
          { name: 'WebSocket' },
          { name: 'gRPC' },
          { name: 'Webhooks' },
          { name: 'OpenAPI', iconSlug: 'openapiinitiative' },
          { name: 'Prisma', iconSlug: 'prisma' },
          { name: 'Drizzle', iconSlug: 'drizzle' },
          { name: 'Sequelize', iconSlug: 'sequelize' },
          { name: 'Eloquent' },
          { name: 'SQLAlchemy', iconSlug: 'sqlalchemy' },
        ],
      },
    ],
  },
  {
    id: 'databases',
    panel: 'data',
    title: 'Databases',
    accent: 'cyan',
    groups: [
      {
        label: 'Relational',
        items: [
          { name: 'PostgreSQL', iconSlug: 'postgresql' },
          { name: 'MySQL', iconSlug: 'mysql' },
          { name: 'MariaDB', iconSlug: 'mariadb' },
          { name: 'Neon' },
          { name: 'CockroachDB', iconSlug: 'cockroachlabs' },
        ],
      },
      {
        label: 'NoSQL & BaaS',
        items: [
          { name: 'MongoDB', iconSlug: 'mongodb' },
          { name: 'Firebase', iconSlug: 'firebase' },
          { name: 'PocketBase', iconSlug: 'pocketbase' },
          { name: 'Appwrite', iconSlug: 'appwrite' },
        ],
      },
      {
        label: 'Caching & Infra',
        items: [
          { name: 'Redis', iconSlug: 'redis' },
          { name: 'Valkey', iconSlug: 'valkey' },
          { name: 'PgBouncer' },
          { name: 'Migrations' },
          { name: 'Query Tuning' },
        ],
      },
    ],
  },
  {
    id: 'search',
    panel: 'data',
    title: 'Search & Vector Engines',
    accent: 'green',
    groups: [
      {
        label: 'Full-Text Search',
        items: [
          { name: 'Elasticsearch', iconSlug: 'elasticsearch' },
          { name: 'OpenSearch', iconSlug: 'opensearch' },
          { name: 'Meilisearch', iconSlug: 'meilisearch' },
          { name: 'Typesense', iconSlug: 'typesense' },
          { name: 'Apache Solr', iconSlug: 'apachesolr' },
        ],
      },
      {
        label: 'Vector Search',
        items: [
          { name: 'Qdrant' },
          { name: 'Milvus', iconSlug: 'milvus' },
          { name: 'Chroma' },
          { name: 'Weaviate' },
        ],
      },
    ],
  },
  {
    id: 'storage',
    panel: 'data',
    title: 'Object & Cloud Storage',
    accent: 'blue',
    groups: [
      {
        label: 'Storage Systems',
        items: [
          { name: 'Cloudflare R2', iconSlug: 'cloudflare' },
          { name: 'AWS S3' },
          { name: 'MinIO', iconSlug: 'minio' },
          { name: 'RustFS' },
          { name: 'Firebase Storage', iconSlug: 'firebase' },
          { name: 'Supabase Storage', iconSlug: 'supabase' },
        ],
      },
    ],
  },
  {
    id: 'cloud-infra',
    panel: 'cloud',
    title: 'Cloud & Infrastructure',
    accent: 'blue',
    groups: [
      {
        label: 'Cloud & OS',
        items: [
          { name: 'AWS' },
          { name: 'Google Cloud', iconSlug: 'googlecloud' },
          { name: 'Cloudflare', iconSlug: 'cloudflare' },
          { name: 'Ubuntu', iconSlug: 'ubuntu' },
          { name: 'Debian', iconSlug: 'debian' },
          { name: 'Windows Server' },
          { name: 'Fedora', iconSlug: 'fedora' },
          { name: 'Arch Linux', iconSlug: 'archlinux' },
        ],
      },
      {
        label: 'Virtualization & Containers',
        items: [
          { name: 'Hyper-V' },
          { name: 'Proxmox VE', iconSlug: 'proxmox' },
          { name: 'VMware', iconSlug: 'vmware' },
          { name: 'Docker', iconSlug: 'docker' },
          { name: 'Docker Compose', iconSlug: 'docker' },
          { name: 'Kubernetes', iconSlug: 'kubernetes' },
        ],
      },
      {
        label: 'Servers, IaC & Observability',
        items: [
          { name: 'VPS' },
          { name: 'cPanel', iconSlug: 'cpanel' },
          { name: 'aaPanel' },
          { name: 'Plesk', iconSlug: 'plesk' },
          { name: 'NGINX', iconSlug: 'nginx' },
          { name: 'Apache', iconSlug: 'apache' },
          { name: 'Caddy', iconSlug: 'caddy' },
          { name: 'Terraform', iconSlug: 'terraform' },
          { name: 'Ansible', iconSlug: 'ansible' },
          { name: 'GitHub Actions', iconSlug: 'githubactions' },
          { name: 'GitLab CI/CD', iconSlug: 'gitlab' },
          { name: 'Grafana', iconSlug: 'grafana' },
          { name: 'Prometheus', iconSlug: 'prometheus' },
          { name: 'Netdata', iconSlug: 'netdata' },
        ],
      },
    ],
  },
  {
    id: 'distributed',
    panel: 'cloud',
    title: 'API Gateways & Distributed Systems',
    accent: 'cyan',
    groups: [
      {
        label: 'Gateways & Messaging',
        items: [
          { name: 'Kong Gateway', iconSlug: 'kong' },
          { name: 'NGINX', iconSlug: 'nginx' },
          { name: 'Traefik', iconSlug: 'traefikproxy' },
          { name: 'Apache Kafka', iconSlug: 'apachekafka' },
          { name: 'RabbitMQ', iconSlug: 'rabbitmq' },
          { name: 'NATS' },
          { name: 'BullMQ' },
          { name: 'Temporal', iconSlug: 'temporal' },
        ],
      },
    ],
  },
  {
    id: 'analytics',
    panel: 'data',
    title: 'Analytics & Business Intelligence',
    accent: 'violet',
    groups: [
      {
        label: 'BI & Warehousing',
        items: [
          { name: 'ClickHouse', iconSlug: 'clickhouse' },
          { name: 'Metabase', iconSlug: 'metabase' },
          { name: 'Apache Superset', iconSlug: 'apachesuperset' },
          { name: 'Grafana', iconSlug: 'grafana' },
          { name: 'PostgreSQL Analytics', iconSlug: 'postgresql' },
        ],
      },
    ],
  },
  {
    id: 'ai-agents',
    panel: 'ai',
    title: 'AI & Agentic Development',
    accent: 'violet',
    groups: [
      {
        label: 'Coding Agents',
        items: [
          { name: 'Google Antigravity' },
          { name: 'Claude Code', iconSlug: 'anthropic' },
          { name: 'OpenAI Codex' },
          { name: 'Cursor', iconSlug: 'cursor' },
          { name: 'Gemini CLI', iconSlug: 'googlegemini' },
          { name: 'Qwen Code' },
          { name: 'OpenCode' },
          { name: 'OpenClaw' },
        ],
      },
      {
        label: 'Models & Frameworks',
        items: [
          { name: 'GPT' },
          { name: 'Claude', iconSlug: 'anthropic' },
          { name: 'Gemini', iconSlug: 'googlegemini' },
          { name: 'DeepSeek' },
          { name: 'Qwen' },
          { name: 'Llama', iconSlug: 'meta' },
          { name: 'LangChain', iconSlug: 'langchain' },
          { name: 'LangGraph' },
          { name: 'CrewAI' },
          { name: 'AutoGen' },
        ],
      },
      {
        label: 'Infra, Tooling & Automation',
        items: [
          { name: 'Ollama', iconSlug: 'ollama' },
          { name: 'vLLM' },
          { name: 'LiteLLM' },
          { name: 'OpenRouter', iconSlug: 'openrouter' },
          { name: 'MCP', iconSlug: 'modelcontextprotocol' },
          { name: 'RAG' },
          { name: 'Tool Calling' },
          { name: 'Agent Skills' },
          { name: 'Multi-Agent Systems' },
          { name: 'Browser Automation' },
          { name: 'n8n', iconSlug: 'n8n' },
          { name: 'Temporal', iconSlug: 'temporal' },
          { name: 'BullMQ' },
          { name: 'GitHub Actions', iconSlug: 'githubactions' },
        ],
      },
    ],
  },
  {
    id: 'mobile',
    panel: 'domains',
    title: 'Mobile Development',
    accent: 'cyan',
    groups: [
      {
        label: 'Cross-Platform & Native',
        items: [
          { name: 'Flutter', iconSlug: 'flutter' },
          { name: 'Dart', iconSlug: 'dart' },
          { name: 'React Native', iconSlug: 'react' },
          { name: 'Expo', iconSlug: 'expo' },
          { name: 'Swift', iconSlug: 'swift' },
          { name: 'Kotlin', iconSlug: 'kotlin' },
        ],
      },
    ],
  },
  {
    id: 'cms-commerce',
    panel: 'domains',
    title: 'CMS & E-Commerce',
    accent: 'green',
    groups: [
      {
        label: 'Content & Headless',
        items: [
          { name: 'WordPress', iconSlug: 'wordpress' },
          { name: 'Drupal', iconSlug: 'drupal' },
          { name: 'Ghost', iconSlug: 'ghost' },
          { name: 'Strapi', iconSlug: 'strapi' },
          { name: 'Directus', iconSlug: 'directus' },
          { name: 'Payload CMS', iconSlug: 'payloadcms' },
          { name: 'Sanity', iconSlug: 'sanity' },
        ],
      },
      {
        label: 'Commerce Platforms',
        items: [
          { name: 'WooCommerce', iconSlug: 'woocommerce' },
          { name: 'Shopify', iconSlug: 'shopify' },
          { name: 'Medusa.js' },
          { name: 'Saleor' },
        ],
      },
    ],
  },
  {
    id: 'creative',
    panel: 'domains',
    title: 'Creative & Visual Engineering',
    accent: 'violet',
    groups: [
      {
        label: 'Design & Motion',
        items: [
          { name: 'Figma', iconSlug: 'figma' },
          { name: 'Google Stitch' },
          { name: 'Canva' },
          { name: 'Remotion' },
          { name: 'HyperFrames' },
          { name: 'GSAP', iconSlug: 'greensock' },
          { name: 'Three.js', iconSlug: 'threedotjs' },
        ],
      },
    ],
  },
  {
    id: 'security',
    panel: 'domains',
    title: 'Security & Reverse Engineering',
    accent: 'blue',
    groups: [
      {
        label: 'Analysis & Hardening',
        items: [
          { name: 'Architecture Analysis' },
          { name: 'API Inspection' },
          { name: 'Reverse Engineering' },
          { name: 'Debugging' },
          { name: 'Static Analysis' },
          { name: 'Network Inspection' },
          { name: 'Application Security' },
          { name: 'Dependency Auditing' },
        ],
      },
    ],
  },
  {
    id: 'seo',
    panel: 'domains',
    title: 'SEO & Digital Growth',
    accent: 'green',
    groups: [
      {
        label: 'Search & Telemetry',
        items: [
          { name: 'Technical SEO' },
          { name: 'On-page SEO' },
          { name: 'Structured Data' },
          { name: 'Schema.org', iconSlug: 'schema' },
          { name: 'Search Console', iconSlug: 'googlesearchconsole' },
          { name: 'Google Analytics', iconSlug: 'googleanalytics' },
          { name: 'Tag Manager', iconSlug: 'googletagmanager' },
          { name: 'Performance Tuning' },
        ],
      },
    ],
  },
];
