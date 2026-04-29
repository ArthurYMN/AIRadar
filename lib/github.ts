import { load } from 'cheerio';
import { GITHUB_AI_KEYWORDS } from './constants';
import { ResourceCard } from './types';

interface GitHubRepo {
  name: string;
  fullName: string;
  url: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  starsPeriod: number;
}

function parseNumber(text: string): number {
  const clean = text.replace(/,/g, '').trim().toLowerCase();
  if (!clean) return 0;
  if (clean.endsWith('k')) return Math.round(Number(clean.slice(0, -1)) * 1000);
  return Number.parseInt(clean, 10) || 0;
}

function isAiRepo(repo: GitHubRepo) {
  const haystack = `${repo.fullName} ${repo.description}`.toLowerCase();
  return GITHUB_AI_KEYWORDS.some((keyword) => haystack.includes(keyword));
}

async function scrapeTrending(): Promise<GitHubRepo[]> {
  const response = await fetch('https://github.com/trending?since=daily', {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AIRadar/1.0)' },
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`GitHub Trending 拉取失败: ${response.status}`);
  }

  const html = await response.text();
  const $ = load(html);
  const repos: GitHubRepo[] = [];

  $('article.Box-row').each((_, element) => {
    const article = $(element);
    const href = article.find('h2 a').attr('href')?.trim();
    if (!href) return;

    const fullName = href.replace(/^\//, '').replace(/\s/g, '');
    const [owner, name] = fullName.split('/');
    const description = article.find('p').first().text().trim();
    const language = article.find('[itemprop="programmingLanguage"]').text().trim();
    const statsLinks = article.find('a.Link--muted');
    const stars = parseNumber(statsLinks.eq(0).text());
    const forks = parseNumber(statsLinks.eq(1).text());
    const starsPeriod = parseNumber(article.find('span.d-inline-block.float-sm-right').text() || article.find('span.float-sm-right').text());

    repos.push({
      name: name ?? fullName,
      fullName,
      url: `https://github.com${href}`,
      description,
      language,
      stars,
      forks,
      starsPeriod,
    });
  });

  return repos;
}

async function searchAiRepos(): Promise<GitHubRepo[]> {
  const since = new Date(Date.now() - 1000 * 60 * 60 * 24 * 45).toISOString().slice(0, 10);
  const query = `(ai OR llm OR agent OR multimodal OR rag) in:name,description,readme created:>${since} stars:>100`;
  const response = await fetch(
    `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=8`,
    {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'AIRadar/1.0',
      },
      next: { revalidate: 3600 },
    },
  );

  if (!response.ok) {
    return [];
  }

  const payload = (await response.json()) as {
    items?: Array<{
      name: string;
      full_name: string;
      html_url: string;
      description: string;
      language: string;
      stargazers_count: number;
      forks_count: number;
    }>;
  };

  return (payload.items ?? []).map((item) => ({
    name: item.name,
    fullName: item.full_name,
    url: item.html_url,
    description: item.description ?? 'AI 相关新项目',
    language: item.language ?? 'Unknown',
    stars: item.stargazers_count,
    forks: item.forks_count,
    starsPeriod: 0,
  }));
}

export async function getTrendingOpenSourceProjects(): Promise<ResourceCard[]> {
  try {
    const trending = await scrapeTrending();
    const aiTrending = trending.filter(isAiRepo);
    const supplemental = aiTrending.length >= 6 ? [] : await searchAiRepos();

    const seen = new Set<string>();
    return [...aiTrending, ...supplemental]
      .filter((repo) => {
        if (seen.has(repo.fullName)) return false;
        seen.add(repo.fullName);
        return true;
      })
      .slice(0, 8)
      .map((repo) => ({
        name: repo.fullName,
        subtitle: repo.language || '源码仓库',
        description: repo.description || 'AI 相关开源项目，建议纳入团队周度扫描列表。',
        href: repo.url,
        tags: [repo.language || 'Unknown', `★ ${repo.stars.toLocaleString()}`, repo.starsPeriod ? `今日 +${repo.starsPeriod}` : 'GitHub'],
        metric: `${repo.stars.toLocaleString()} Stars`,
      }));
  } catch {
    return [];
  }
}
