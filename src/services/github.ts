import {
  ContributionDay,
  GitHubSnapshot,
  LanguageStat,
  RepoMetadata,
  readSnapshotCache,
  writeSnapshotCache,
} from '../engine/cache.js';

export interface RepoLanguageSlice {
  name: string;
  color: string;
  size: number;
}

export interface RepoInput {
  name: string;
  isFork: boolean;
  stargazerCount: number;
  forkCount: number;
  languages: RepoLanguageSlice[];
}

export function calculateStreaks(days: ContributionDay[]): {
  longestStreak: number;
  currentStreak: number;
} {
  if (days.length === 0) {
    return { longestStreak: 0, currentStreak: 0 };
  }

  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let longestStreak = 0;
  let running = 0;

  for (const day of sorted) {
    if (day.count > 0) {
      running++;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  let currentStreak = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    const day = sorted[i];
    if (day.count > 0) {
      currentStreak++;
    } else if (i === sorted.length - 1) {
      // Allow current day to still be 0 before a commit today
      continue;
    } else {
      break;
    }
  }

  return { longestStreak, currentStreak };
}

export function aggregateRepoMetrics(repos: RepoInput[]): {
  publicRepos: number;
  originalRepos: number;
  forkRepos: number;
  totalStars: number;
  totalForks: number;
} {
  let originalRepos = 0;
  let forkRepos = 0;
  let totalStars = 0;
  let totalForks = 0;

  for (const repo of repos) {
    if (repo.isFork) {
      forkRepos++;
    } else {
      originalRepos++;
    }
    totalStars += repo.stargazerCount;
    totalForks += repo.forkCount;
  }

  return {
    publicRepos: repos.length,
    originalRepos,
    forkRepos,
    totalStars,
    totalForks,
  };
}

export function calculateLanguageBreakdown(
  repos: RepoInput[],
  options: { includeForks?: boolean; maxLanguages?: number } = {},
): LanguageStat[] {
  const { includeForks = false, maxLanguages = 6 } = options;
  const totals = new Map<string, { color: string; bytes: number }>();

  for (const repo of repos) {
    if (!includeForks && repo.isFork) continue;
    for (const lang of repo.languages) {
      if (lang.size <= 0) continue;
      const existing = totals.get(lang.name);
      if (existing) {
        existing.bytes += lang.size;
      } else {
        totals.set(lang.name, { color: lang.color || '#8B949E', bytes: lang.size });
      }
    }
  }

  const totalBytes = [...totals.values()].reduce((sum, entry) => sum + entry.bytes, 0);
  if (totalBytes <= 0) {
    return [];
  }

  const sorted = [...totals.entries()]
    .map(([name, info]) => ({ name, color: info.color, bytes: info.bytes }))
    .sort((a, b) => b.bytes - a.bytes);

  const consolidated =
    sorted.length > maxLanguages
      ? [
          ...sorted.slice(0, maxLanguages - 1),
          {
            name: 'Other',
            color: '#8B949E',
            bytes: sorted.slice(maxLanguages - 1).reduce((s, item) => s + item.bytes, 0),
          },
        ]
      : sorted;

  const rawQuotas = consolidated.map((entry) => {
    const exact = (entry.bytes / totalBytes) * 100;
    return {
      ...entry,
      percentage: Number(exact.toFixed(1)),
      floor: Math.floor(exact),
      remainder: exact - Math.floor(exact),
    };
  });

  let remainingSquares = 100 - rawQuotas.reduce((s, q) => s + q.floor, 0);
  const byRemainder = [...rawQuotas]
    .map((q, idx) => ({ idx, remainder: q.remainder }))
    .sort((a, b) => b.remainder - a.remainder);

  const squares = rawQuotas.map((q) => q.floor);
  let cursor = 0;
  while (remainingSquares > 0 && byRemainder.length > 0) {
    const target = byRemainder[cursor % byRemainder.length];
    squares[target.idx] += 1;
    remainingSquares--;
    cursor++;
  }

  return rawQuotas.map((entry, idx) => ({
    name: entry.name,
    color: entry.color,
    bytes: entry.bytes,
    percentage: entry.percentage,
    squares: squares[idx] ?? 0,
  }));
}

function mapCountToLevel(count: number, maxCount: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  const ceiling = Math.max(4, maxCount);
  const ratio = count / ceiling;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

interface GraphQLResponse {
  data?: {
    user?: {
      avatarUrl: string;
      followers: { totalCount: number };
      following: { totalCount: number };
      contributionsCollection: {
        totalCommitContributions: number;
        totalPullRequestContributions: number;
        totalIssueContributions: number;
        restrictedContributionsCount: number;
        contributionCalendar: {
          totalContributions: number;
          weeks: Array<{
            contributionDays: Array<{
              date: string;
              contributionCount: number;
            }>;
          }>;
        };
      };
      repositories: {
        totalCount: number;
        nodes: Array<{
          name: string;
          isFork: boolean;
          stargazerCount: number;
          forkCount: number;
          description: string | null;
          url: string;
          primaryLanguage: { name: string } | null;
          languages: {
            edges: Array<{
              size: number;
              node: { name: string; color: string | null };
            }>;
          };
        }>;
      };
    };
  };
  errors?: Array<{ message: string }>;
}

async function queryGraphQL(username: string, token: string): Promise<GitHubSnapshot> {
  const query = `
    query($login: String!) {
      user(login: $login) {
        avatarUrl
        followers { totalCount }
        following { totalCount }
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          restrictedContributionsCount
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
        repositories(first: 100, privacy: PUBLIC, ownerAffiliations: OWNER, orderBy: {field: PUSHED_AT, direction: DESC}) {
          totalCount
          nodes {
            name
            isFork
            stargazerCount
            forkCount
            description
            url
            primaryLanguage { name }
            languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
              edges {
                size
                node { name color }
              }
            }
          }
        }
      }
    }
  `;

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'mahmudulhassan-dev-profile-engine',
    },
    body: JSON.stringify({ query, variables: { login: username } }),
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL HTTP ${response.status}`);
  }

  const json = (await response.json()) as GraphQLResponse;
  if (json.errors?.length || !json.data?.user) {
    throw new Error(json.errors?.[0]?.message ?? 'Empty GraphQL user payload');
  }

  const u = json.data.user;
  const rawWeeks = u.contributionsCollection.contributionCalendar.weeks;
  const maxDayCount = rawWeeks
    .flatMap((w) => w.contributionDays)
    .reduce((max, d) => Math.max(max, d.contributionCount), 0);

  const weeks: ContributionDay[][] = rawWeeks.map((w) =>
    w.contributionDays.map((d) => ({
      date: d.date,
      count: d.contributionCount,
      level: mapCountToLevel(d.contributionCount, maxDayCount),
    })),
  );

  const allDays = weeks.flat();
  const streaks = calculateStreaks(allDays);

  const repoInputs: RepoInput[] = u.repositories.nodes.map((node) => ({
    name: node.name,
    isFork: node.isFork,
    stargazerCount: node.stargazerCount,
    forkCount: node.forkCount,
    languages: node.languages.edges.map((e) => ({
      name: e.node.name,
      color: e.node.color ?? '#8B949E',
      size: e.size,
    })),
  }));

  const repoSummary = aggregateRepoMetrics(repoInputs);
  const languages = calculateLanguageBreakdown(repoInputs, {
    includeForks: false,
    maxLanguages: 6,
  });

  const repositories: RepoMetadata[] = u.repositories.nodes.map((node) => ({
    name: node.name,
    isFork: node.isFork,
    stargazerCount: node.stargazerCount,
    forkCount: node.forkCount,
    primaryLanguage: node.primaryLanguage?.name ?? null,
    description: node.description ?? null,
    url: node.url,
  }));

  return {
    fetchedAt: new Date().toISOString(),
    username,
    source: 'graphql',
    avatarUrl: u.avatarUrl,
    followers: u.followers.totalCount,
    following: u.following.totalCount,
    publicRepos: u.repositories.totalCount,
    originalRepos: repoSummary.originalRepos,
    forkRepos: repoSummary.forkRepos,
    totalStars: repoSummary.totalStars,
    totalForks: repoSummary.totalForks,
    totalContributions: u.contributionsCollection.contributionCalendar.totalContributions,
    totalCommits: u.contributionsCollection.totalCommitContributions,
    totalPullRequests: u.contributionsCollection.totalPullRequestContributions,
    totalIssues: u.contributionsCollection.totalIssueContributions,
    restrictedContributions: u.contributionsCollection.restrictedContributionsCount,
    longestStreak: streaks.longestStreak,
    currentStreak: streaks.currentStreak,
    calendarStart: allDays[0]?.date ?? null,
    calendarEnd: allDays[allDays.length - 1]?.date ?? null,
    weeks,
    languages,
    repositories,
  };
}

async function queryRestFallback(username: string): Promise<GitHubSnapshot> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'mahmudulhassan-dev-profile-engine',
  };
  const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    headers,
  });
  if (!userRes.ok) {
    throw new Error(`GitHub REST user HTTP ${userRes.status}`);
  }
  const user = (await userRes.json()) as {
    avatar_url: string;
    followers: number;
    following: number;
    public_repos: number;
  };

  const reposRes = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`,
    { headers },
  );
  if (!reposRes.ok) {
    throw new Error(`GitHub REST repos HTTP ${reposRes.status}`);
  }
  const rawRepos = (await reposRes.json()) as Array<{
    name: string;
    fork: boolean;
    stargazers_count: number;
    forks_count: number;
    language: string | null;
    description: string | null;
    html_url: string;
    size: number;
  }>;

  const repoInputs: RepoInput[] = rawRepos.map((r) => ({
    name: r.name,
    isFork: r.fork,
    stargazerCount: r.stargazers_count,
    forkCount: r.forks_count,
    languages: r.language ? [{ name: r.language, color: '#38BDF8', size: Math.max(1, r.size) }] : [],
  }));

  const repoSummary = aggregateRepoMetrics(repoInputs);
  const languages = calculateLanguageBreakdown(repoInputs, { includeForks: false, maxLanguages: 6 });

  return {
    fetchedAt: new Date().toISOString(),
    username,
    source: 'rest',
    avatarUrl: user.avatar_url,
    followers: user.followers,
    following: user.following,
    publicRepos: user.public_repos,
    originalRepos: repoSummary.originalRepos,
    forkRepos: repoSummary.forkRepos,
    totalStars: repoSummary.totalStars,
    totalForks: repoSummary.totalForks,
    totalContributions: null,
    totalCommits: null,
    totalPullRequests: null,
    totalIssues: null,
    restrictedContributions: null,
    longestStreak: null,
    currentStreak: null,
    calendarStart: null,
    calendarEnd: null,
    weeks: [],
    languages,
    repositories: rawRepos.map((r) => ({
      name: r.name,
      isFork: r.fork,
      stargazerCount: r.stargazers_count,
      forkCount: r.forks_count,
      primaryLanguage: r.language,
      description: r.description,
      url: r.html_url,
    })),
  };
}

export async function fetchGitHubSnapshot(options: {
  username: string;
  cachePath: string;
  token?: string;
  offlineOnly?: boolean;
}): Promise<GitHubSnapshot> {
  const { username, cachePath, offlineOnly = false } = options;
  const token =
    options.token ??
    process.env.GH_PROFILE_TOKEN ??
    process.env.GITHUB_TOKEN ??
    process.env.GH_TOKEN;

  if (!offlineOnly) {
    if (token) {
      try {
        const snapshot = await queryGraphQL(username, token);
        await writeSnapshotCache(cachePath, snapshot);
        return snapshot;
      } catch (err) {
        console.warn(`GraphQL fetch failed, attempting fallback: ${(err as Error).message}`);
      }
    }

    try {
      const cached = await readSnapshotCache(cachePath);
      const restSnapshot = await queryRestFallback(username);
      const merged: GitHubSnapshot = cached
        ? {
            ...restSnapshot,
            totalContributions: cached.totalContributions,
            totalCommits: cached.totalCommits,
            totalPullRequests: cached.totalPullRequests,
            totalIssues: cached.totalIssues,
            restrictedContributions: cached.restrictedContributions,
            longestStreak: cached.longestStreak,
            currentStreak: cached.currentStreak,
            calendarStart: cached.calendarStart,
            calendarEnd: cached.calendarEnd,
            weeks: cached.weeks,
          }
        : restSnapshot;
      await writeSnapshotCache(cachePath, merged);
      return merged;
    } catch (err) {
      console.warn(`REST fetch failed, checking local cache: ${(err as Error).message}`);
    }
  }

  const cached = await readSnapshotCache(cachePath);
  if (cached) {
    return cached;
  }

  throw new Error(`Unable to fetch GitHub data for ${username} and no cached snapshot exists.`);
}
