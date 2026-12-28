import { z } from 'zod';

export const OriginTypeSchema = z.enum([
  'original',
  'fork',
  'contribution',
  'business',
  'experiment',
]);

export const FeaturedProjectSchema = z.object({
  repo: z.string().min(1),
  title: z.string().min(1),
  originType: OriginTypeSchema,
  badgeLabel: z.string().min(1),
  description: z.string().min(1),
  tech: z.string().min(1),
  url: z.string().url(),
  homepage: z.string().url().optional(),
});

export type OriginType = z.infer<typeof OriginTypeSchema>;
export type FeaturedProject = z.infer<typeof FeaturedProjectSchema>;

export const featuredProjects: FeaturedProject[] = [
  FeaturedProjectSchema.parse({
    repo: 'everything-claude-code',
    title: 'everything-claude-code',
    originType: 'fork',
    badgeLabel: 'AI HARNESS · FORK',
    description:
      'Agent harness performance optimization system with skills, memory, and security workflows.',
    tech: 'JavaScript · Agent Harness · Skills',
    url: 'https://github.com/mahmudulhassan-dev/everything-claude-code',
    homepage: 'https://ecc.tools',
  }),
  FeaturedProjectSchema.parse({
    repo: 'antigravity-kit',
    title: 'antigravity-kit',
    originType: 'fork',
    badgeLabel: 'AGENT KIT · FORK',
    description:
      'Modular agentic development toolkit and skill workflows for Google Antigravity.',
    tech: 'TypeScript · Antigravity · Agents',
    url: 'https://github.com/mahmudulhassan-dev/antigravity-kit',
    homepage: 'https://antigravity-kit.unikorn.vn/docs',
  }),
  FeaturedProjectSchema.parse({
    repo: 'hermes-agent',
    title: 'hermes-agent',
    originType: 'fork',
    badgeLabel: 'AI AGENT · FORK',
    description:
      'Adaptive autonomous AI agent architecture built for continuous reasoning and execution.',
    tech: 'Python · Autonomous Agent',
    url: 'https://github.com/mahmudulhassan-dev/hermes-agent',
    homepage: 'https://hermes-agent.nousresearch.com',
  }),
  FeaturedProjectSchema.parse({
    repo: 'hyperframes',
    title: 'hyperframes',
    originType: 'fork',
    badgeLabel: 'VIDEO ENGINE · FORK',
    description:
      'Write HTML and render programmatic video compositions built for AI coding agents.',
    tech: 'TypeScript · HTML · Video Rendering',
    url: 'https://github.com/mahmudulhassan-dev/hyperframes',
  }),
];
