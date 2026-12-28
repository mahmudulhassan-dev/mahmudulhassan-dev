import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';

export const ContributionDaySchema = z.object({
  date: z.string(),
  count: z.number().int().nonnegative(),
  level: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
});

export const LanguageStatSchema = z.object({
  name: z.string(),
  color: z.string(),
  bytes: z.number().nonnegative(),
  percentage: z.number().nonnegative(),
  squares: z.number().int().nonnegative(),
});

export const RepoMetadataSchema = z.object({
  name: z.string(),
  isFork: z.boolean(),
  stargazerCount: z.number().int().nonnegative(),
  forkCount: z.number().int().nonnegative(),
  primaryLanguage: z.string().nullable(),
  description: z.string().nullable(),
  url: z.string().url(),
});

export const GitHubSnapshotSchema = z.object({
  fetchedAt: z.string(),
  username: z.string(),
  source: z.enum(['graphql', 'rest', 'cache']),
  avatarUrl: z.string().url(),
  followers: z.number().int().nonnegative().nullable(),
  following: z.number().int().nonnegative().nullable(),
  publicRepos: z.number().int().nonnegative(),
  originalRepos: z.number().int().nonnegative(),
  forkRepos: z.number().int().nonnegative(),
  totalStars: z.number().int().nonnegative(),
  totalForks: z.number().int().nonnegative(),
  totalContributions: z.number().int().nonnegative().nullable(),
  totalCommits: z.number().int().nonnegative().nullable(),
  totalPullRequests: z.number().int().nonnegative().nullable(),
  totalIssues: z.number().int().nonnegative().nullable(),
  restrictedContributions: z.number().int().nonnegative().nullable(),
  longestStreak: z.number().int().nonnegative().nullable(),
  currentStreak: z.number().int().nonnegative().nullable(),
  calendarStart: z.string().nullable(),
  calendarEnd: z.string().nullable(),
  weeks: z.array(z.array(ContributionDaySchema)),
  languages: z.array(LanguageStatSchema),
  repositories: z.array(RepoMetadataSchema),
});

export type ContributionDay = z.infer<typeof ContributionDaySchema>;
export type LanguageStat = z.infer<typeof LanguageStatSchema>;
export type RepoMetadata = z.infer<typeof RepoMetadataSchema>;
export type GitHubSnapshot = z.infer<typeof GitHubSnapshotSchema>;

export async function readSnapshotCache(cachePath: string): Promise<GitHubSnapshot | null> {
  try {
    const raw = await fs.readFile(cachePath, 'utf8');
    const parsed = GitHubSnapshotSchema.parse(JSON.parse(raw));
    return { ...parsed, source: 'cache' };
  } catch {
    return null;
  }
}

export async function writeSnapshotCache(cachePath: string, snapshot: GitHubSnapshot): Promise<void> {
  await fs.mkdir(path.dirname(cachePath), { recursive: true });
  await fs.writeFile(cachePath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
}
