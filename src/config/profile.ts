import { z } from 'zod';

export const SocialLinkSchema = z.object({
  label: z.string().min(1),
  url: z.string().url().or(z.string().startsWith('mailto:')),
  platform: z.enum(['github', 'linkedin', 'portfolio', 'email', 'sponsors', 'coffee']),
});

export const ProfileSchema = z.object({
  username: z.string().min(1),
  displayName: z.string().min(1),
  pixelTitle: z.string().min(1),
  subtitle: z.string().min(1),
  intro: z.string().min(1),
  roles: z.array(z.string().min(1)).min(1),
  aboutCommits: z.array(z.string().min(1)).min(1),
  avatarPath: z.string().min(1),
  avatarFallbackUrl: z.string().url(),
  socialLinks: z.array(SocialLinkSchema).min(1),
  footerCommand: z.string().min(1),
  footerStatus: z.string().min(1),
  footerStatement: z.string().min(1),
});

export type SocialLink = z.infer<typeof SocialLinkSchema>;
export type ProfileConfig = z.infer<typeof ProfileSchema>;

export const profileConfig: ProfileConfig = ProfileSchema.parse({
  username: 'mahmudulhassan-dev',
  displayName: 'Mahmudul Hassan',
  pixelTitle: 'MAHMUDUL HASSAN',
  subtitle: 'Software Engineer · Full-Stack Builder · AI & Cloud Systems · Founder',
  intro:
    'Building software, exploring intelligent technologies, and developing scalable digital ecosystems.',
  roles: [
    'Software Engineer',
    'Full-Stack Developer',
    'AI-Assisted Developer',
    'Cloud & Infrastructure',
    'Automation Engineering',
    'Founder',
  ],
  aboutCommits: [
    'Building software and digital products',
    'Exploring AI-assisted development and coding agents',
    'Developing resilient cloud infrastructure',
    'Creating business automation systems',
    'Architecting scalable full-stack applications',
    'Bridging modern engineering with Barakah Ecosystem',
  ],
  avatarPath: 'assets/avatar-cache.png',
  avatarFallbackUrl: 'https://avatars.githubusercontent.com/u/131234728?v=4',
  socialLinks: [
    {
      label: 'GitHub',
      url: 'https://github.com/mahmudulhassan-dev',
      platform: 'github',
    },
    {
      label: 'Portfolio',
      url: 'https://mahmudulhassan.dev',
      platform: 'portfolio',
    },
    {
      label: 'LinkedIn',
      url: 'https://linkedin.com/in/mahmudulhassan-dev',
      platform: 'linkedin',
    },
    {
      label: 'Email',
      url: 'mailto:mdmahmudullhassan891@gmail.com',
      platform: 'email',
    },
    {
      label: 'GitHub Sponsors',
      url: 'https://github.com/sponsors/mahmudulhassan-dev',
      platform: 'sponsors',
    },
    {
      label: 'Buy Me A Coffee',
      url: 'https://www.buymeacoffee.com/mahmudulhassan',
      platform: 'coffee',
    },
  ],
  footerCommand: '$ git push origin main',
  footerStatus: 'Everything up-to-date.',
  footerStatement: 'Engineering practical software, automation pipelines, and ethical digital ecosystems.',
});
