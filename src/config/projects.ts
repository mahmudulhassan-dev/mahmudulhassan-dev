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
  description: z.string().min(1),
  tech: z.string().min(1),
  url: z.string().url(),
  homepage: z.string().url().optional(),
});

export type OriginType = z.infer<typeof OriginTypeSchema>;
export type FeaturedProject = z.infer<typeof FeaturedProjectSchema>;

export const featuredProjects: FeaturedProject[] = [
  FeaturedProjectSchema.parse({
    repo: 'amanaflowhosting',
    title: 'amanaflowhosting',
    originType: 'original',
    description:
      'High-performance Next.js hosting & infrastructure platform optimized for AmanaFlow Cloud.',
    tech: 'MDX · Next.js · Tailwind',
    url: 'https://github.com/mahmudulhassan-dev/amanaflowhosting',
    homepage: 'https://amanaflow.cloud',
  }),
  FeaturedProjectSchema.parse({
    repo: 'amana-mart-master-skill',
    title: 'amana-mart-master-skill',
    originType: 'original',
    description:
      'Master skill architecture & complete technical documentation for the Amana Mart ecosystem.',
    tech: 'HTML · Docs · Architecture',
    url: 'https://github.com/mahmudulhassan-dev/amana-mart-master-skill',
  }),
  FeaturedProjectSchema.parse({
    repo: 'postiz-web',
    title: 'postiz-web',
    originType: 'original',
    description:
      'AmanaFlow Postiz unified social media suite interface, pricing & PipraPay directory.',
    tech: 'HTML · Web Suite',
    url: 'https://github.com/mahmudulhassan-dev/postiz-web',
  }),
  FeaturedProjectSchema.parse({
    repo: 'myprofile',
    title: 'myprofile',
    originType: 'original',
    description:
      'Portfolio & automation showcase engineered with SEO optimization and deployment guide.',
    tech: 'JavaScript · SEO · Automation',
    url: 'https://github.com/mahmudulhassan-dev/myprofile',
    homepage: 'https://myprofile-one-ruddy.vercel.app',
  }),
];
