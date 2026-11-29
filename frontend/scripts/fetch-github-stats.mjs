#!/usr/bin/env node
/**
 * Fetches GitHub profile stats at build time and writes them to
 * public/data/github-stats.json, which the site renders natively.
 *
 *   GITHUB_USER   profile to read (default: Ghosts6)
 *   STATS_TOKEN   optional PAT with read:user (counts private contributions)
 *   GITHUB_TOKEN  fallback token (public data only; provided by Actions)
 *   STATS_STRICT  if "1", exit non-zero on failure instead of keeping the
 *                 previously committed snapshot
 *
 * Requires Node 18+ (global fetch). No dependencies.
 */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'public/data/github-stats.json');
const LOGIN = process.env.GITHUB_USER || 'Ghosts6';
const TOKEN = process.env.STATS_TOKEN || process.env.GITHUB_TOKEN;
const STRICT = process.env.STATS_STRICT === '1';
const CALENDAR_DAYS = 53 * 7;

const log = (...args) => console.log('[github-stats]', ...args);

async function gql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': 'portfolio-stats-fetcher',
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GitHub API responded ${res.status} ${res.statusText}`);
  const body = await res.json();
  if (body.errors?.length) throw new Error(body.errors.map((e) => e.message).join('; '));
  return body.data;
}

const PROFILE_QUERY = `
query($login: String!, $after: String) {
  user(login: $login) {
    login
    name
    url
    createdAt
    followers { totalCount }
    pinnedItems(first: 6, types: REPOSITORY) {
      nodes {
        ... on Repository {
          nameWithOwner url description stargazerCount forkCount
          primaryLanguage { name color }
        }
      }
    }
    pullRequests { totalCount }
    issues { totalCount }
    repositoriesContributedTo(
      includeUserRepositories: false
      contributionTypes: [COMMIT, PULL_REQUEST, ISSUE, REPOSITORY]
    ) { totalCount }
    repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, first: 100, after: $after) {
      totalCount
      pageInfo { hasNextPage endCursor }
      nodes {
        stargazerCount
        forkCount
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
      }
    }
  }
}`;

const REPO_FIELDS = `
  nameWithOwner url description stargazerCount isPrivate
  owner { login }
  primaryLanguage { name color }
`;

const YEAR_QUERY = `
query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      totalPullRequestReviewContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
      commitContributionsByRepository(maxRepositories: 25) {
        repository { ${REPO_FIELDS} }
        contributions { totalCount }
      }
      pullRequestContributionsByRepository(maxRepositories: 25) {
        repository { ${REPO_FIELDS} }
        contributions { totalCount }
      }
    }
  }
}`;

async function fetchProfile() {
  let after = null;
  let profile = null;
  const repos = [];
  do {
    const { user } = await gql(PROFILE_QUERY, { login: LOGIN, after });
    if (!user) throw new Error(`User "${LOGIN}" not found`);
    profile ??= user;
    repos.push(...user.repositories.nodes);
    after = user.repositories.pageInfo.hasNextPage ? user.repositories.pageInfo.endCursor : null;
  } while (after);
  return { profile, repos };
}

/** contributionsCollection spans at most one year, so query year by year. */
async function fetchYears(createdAt) {
  const now = new Date();
  const start = new Date(createdAt);
  const years = [];
  for (let y = start.getUTCFullYear(); y <= now.getUTCFullYear(); y++) {
    const from = new Date(Math.max(Date.UTC(y, 0, 1), start.getTime()));
    const to = new Date(Math.min(Date.UTC(y, 11, 31, 23, 59, 59), now.getTime()));
    const { user } = await gql(YEAR_QUERY, {
      login: LOGIN,
      from: from.toISOString(),
      to: to.toISOString(),
    });
    years.push(user.contributionsCollection);
  }
  return years;
}

function computeLanguages(repos) {
  const bytes = new Map();
  for (const repo of repos) {
    for (const { size, node } of repo.languages.edges) {
      const prev = bytes.get(node.name) || { size: 0, color: node.color };
      bytes.set(node.name, { size: prev.size + size, color: prev.color || node.color });
    }
  }
  const total = [...bytes.values()].reduce((sum, l) => sum + l.size, 0) || 1;
  const sorted = [...bytes.entries()].sort((a, b) => b[1].size - a[1].size);
  const top = sorted.slice(0, 6).map(([name, l]) => ({
    name,
    color: l.color || '#8b949e',
    percent: +((l.size / total) * 100).toFixed(1),
  }));
  const rest = +(100 - top.reduce((s, l) => s + l.percent, 0)).toFixed(1);
  if (sorted.length > 6 && rest > 0) top.push({ name: 'Other', color: '#8b949e', percent: rest });
  return top;
}

function computeStreaks(days) {
  const today = new Date().toISOString().slice(0, 10);
  let longest = { length: 0, start: null, end: null };
  let run = { length: 0, start: null };
  for (const d of days) {
    if (d.contributionCount > 0) {
      run = run.length ? { length: run.length + 1, start: run.start } : { length: 1, start: d.date };
      if (run.length > longest.length) longest = { length: run.length, start: run.start, end: d.date };
    } else {
      run = { length: 0, start: null };
    }
  }

  // Current streak: walk back from today; an empty "today" doesn't break it yet.
  let current = { length: 0, start: null, end: null };
  for (let i = days.length - 1; i >= 0; i--) {
    const d = days[i];
    if (d.contributionCount > 0) {
      current = { length: current.length + 1, start: d.date, end: current.end || d.date };
    } else if (d.date === today && current.length === 0) {
      continue;
    } else {
      break;
    }
  }
  return { current, longest };
}

function computeTopContributed(years) {
  const repos = new Map();
  for (const year of years) {
    const lists = [year.commitContributionsByRepository, year.pullRequestContributionsByRepository];
    for (const list of lists) {
      for (const { repository: r, contributions } of list) {
        if (r.isPrivate || r.owner.login.toLowerCase() === LOGIN.toLowerCase()) continue;
        const prev = repos.get(r.nameWithOwner);
        repos.set(r.nameWithOwner, {
          nameWithOwner: r.nameWithOwner,
          url: r.url,
          description: r.description,
          stars: r.stargazerCount,
          language: r.primaryLanguage?.name ?? null,
          languageColor: r.primaryLanguage?.color ?? null,
          contributions: (prev?.contributions || 0) + contributions.totalCount,
        });
      }
    }
  }
  return [...repos.values()]
    .sort((a, b) => b.contributions - a.contributions || b.stars - a.stars)
    .slice(0, 6);
}

async function build() {
  const { profile, repos } = await fetchProfile();
  const years = await fetchYears(profile.createdAt);

  const dayMap = new Map();
  for (const year of years) {
    for (const week of year.contributionCalendar.weeks) {
      for (const d of week.contributionDays) dayMap.set(d.date, d.contributionCount);
    }
  }
  const days = [...dayMap.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, contributionCount]) => ({ date, contributionCount }));

  const sum = (key) => years.reduce((s, y) => s + y[key], 0);
  const calendarDays = days.slice(-CALENDAR_DAYS);

  return {
    generatedAt: new Date().toISOString(),
    user: {
      login: profile.login,
      name: profile.name,
      url: profile.url,
      createdAt: profile.createdAt,
      followers: profile.followers.totalCount,
    },
    totals: {
      stars: repos.reduce((s, r) => s + r.stargazerCount, 0),
      forks: repos.reduce((s, r) => s + r.forkCount, 0),
      publicRepos: profile.repositories.totalCount,
      commits: sum('totalCommitContributions') + sum('restrictedContributionsCount'),
      pullRequests: profile.pullRequests.totalCount,
      issues: profile.issues.totalCount,
      reviews: sum('totalPullRequestReviewContributions'),
      contributions: years.reduce((s, y) => s + y.contributionCalendar.totalContributions, 0),
      contributedTo: profile.repositoriesContributedTo.totalCount,
      lastYearContributions: calendarDays.reduce((s, d) => s + d.contributionCount, 0),
      languageCount: new Set(repos.flatMap((r) => r.languages.edges.map((e) => e.node.name))).size,
    },
    streak: computeStreaks(days),
    languages: computeLanguages(repos),
    pinned: profile.pinnedItems.nodes.slice(0, 4).map((r) => ({
      nameWithOwner: r.nameWithOwner,
      url: r.url,
      description: r.description,
      stars: r.stargazerCount,
      forks: r.forkCount,
      language: r.primaryLanguage?.name ?? null,
      languageColor: r.primaryLanguage?.color ?? null,
    })),
    topContributed: computeTopContributed(years),
    calendar: {
      start: calendarDays[0]?.date ?? null,
      counts: calendarDays.map((d) => d.contributionCount),
    },
  };
}

async function main() {
  if (!TOKEN) {
    const msg = 'No STATS_TOKEN or GITHUB_TOKEN set';
    if (STRICT) throw new Error(msg);
    log(`${msg}; keeping existing snapshot.`);
    return;
  }
  try {
    const data = await build();
    await mkdir(dirname(OUT), { recursive: true });
    const tmp = `${OUT}.tmp`;
    await writeFile(tmp, `${JSON.stringify(data, null, 2)}\n`);
    await rename(tmp, OUT);
    log(
      `Wrote ${OUT.replace(`${ROOT}/`, '')}: ${data.totals.contributions} contributions,`,
      `${data.totals.stars} stars, streak ${data.streak.current.length}d`
    );
  } catch (err) {
    if (STRICT) throw err;
    const hasSnapshot = await readFile(OUT).then(() => true, () => false);
    log(`Fetch failed (${err.message}); ${hasSnapshot ? 'keeping existing snapshot' : 'no snapshot available'}.`);
  }
}

main().catch((err) => {
  console.error('[github-stats]', err);
  process.exit(1);
});
