import { z } from 'zod';

export const EcosystemEntitySchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  description: z.string().min(1),
  tag: z.string().min(1),
  url: z.string().url().optional(),
});

export const EcosystemConfigSchema = z.object({
  parentName: z.string().min(1),
  positioning: z.string().min(1),
  entities: z.array(EcosystemEntitySchema).length(6),
});

export type EcosystemEntity = z.infer<typeof EcosystemEntitySchema>;
export type EcosystemConfig = z.infer<typeof EcosystemConfigSchema>;

export const barakahEcosystem: EcosystemConfig = EcosystemConfigSchema.parse({
  parentName: 'BARAKAH ECOSYSTEM',
  positioning: 'A unified business and technology ecosystem.',
  entities: [
    {
      name: 'Amana Mart',
      role: 'Commerce Marketplace',
      description: 'Multi-vendor super e-commerce marketplace ecosystem.',
      tag: 'RETAIL · LOGISTICS',
    },
    {
      name: 'AmanaSuite',
      role: 'Business OS',
      description: 'Complete Business Operating System for commerce and POS.',
      tag: 'ERP · POS · CORE',
    },
    {
      name: 'AmanaFlow Cloud',
      role: 'Cloud & Automation',
      description: 'Cloud Infrastructure and IT Ecosystem.',
      tag: 'CLOUD · INFRA',
      url: 'https://amanaflow.cloud',
    },
    {
      name: 'Amana Academy',
      role: 'Technical Education',
      description: 'Education and Skill Development for developers and builders.',
      tag: 'LEARNING · LABS',
    },
    {
      name: 'DeenUnity',
      role: 'Community Network',
      description: 'Social and Community Platform.',
      tag: 'COMMUNITY · WEB',
      url: 'https://deenunity.org',
    },
    {
      name: 'Amana Fashion',
      role: 'Apparel & Lifestyle',
      description: 'Fashion and Lifestyle brand with ethical commerce values.',
      tag: 'LIFESTYLE · D2C',
    },
  ],
});
