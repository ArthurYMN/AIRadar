import Parser from 'rss-parser';
import { load } from 'cheerio';
import { GOOGLE_NEWS_BASE, AI_NEWS_QUERIES } from './constants';
import { NewsCollection, NewsItem } from './types';
import {
  buildChineseSummary,
  classifyNews,
  dedupeBy,
  hoursAgo,
  stripSourceFromTitle,
  toDateKey,
  toHourKey,
} from './utils';

const parser = new Parser();

function buildGoogleNewsUrl(query: string) {
  const searchParams = new URLSearchParams({
    q: query,
    hl: 'zh-CN',
    gl: 'CN',
    ceid: 'CN:zh-Hans',
  });
  return `${GOOGLE_NEWS_BASE}?${searchParams.toString()}`;
}

async function fetchFeedXml(url: string) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AIRadar/1.0)' },
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`Google News RSS 拉取失败: ${response.status}`);
  }

  return response.text();
}

function extractGoogleArticleId(link: string) {
  try {
    const url = new URL(link);
    const parts = url.pathname.split('/').filter(Boolean);
    if (url.hostname.includes('news.google.com') && ['articles', 'read'].includes(parts.at(-2) ?? '')) {
      return parts.at(-1);
    }
  } catch {
    return null;
  }
  return null;
}

function sanitizeArticleUrl(link: string): string {
  try {
    const url = new URL(link);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'cid', 'node_id', 'vt', 'hl', 'gl', 'ceid', 'oc'].forEach((key) => {
      url.searchParams.delete(key);
    });
    const oid = url.searchParams.get('oid');
    if (oid && oid.length > 40) url.searchParams.delete('oid');
    const search = url.searchParams.toString();
    return `${url.origin}${url.pathname}${search ? `?${search}` : ''}${url.hash}`;
  } catch {
    return link;
  }
}

async function decodeGoogleNewsUrl(link: string): Promise<string> {
  const articleId = extractGoogleArticleId(link);
  if (!articleId) return sanitizeArticleUrl(link);

  try {
    const landing = await fetch(`https://news.google.com/articles/${articleId}`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AIRadar/1.0)' },
      next: { revalidate: 3600 },
    });

    if (!landing.ok) return link;
    const html = await landing.text();
    const $ = load(html);
    const attrs = $('c-wiz > div[jscontroller]').first();
    const signature = attrs.attr('data-n-a-sg');
    const timestamp = attrs.attr('data-n-a-ts');

    if (!signature || !timestamp) return link;

    const payload = [
      'Fbv4je',
      `[
        "garturlreq",
        [["X","X",["X","X"],null,null,1,1,"US:en",null,1,null,null,null,null,null,0,1],"X","X",1,[1,1,1],1,1,null,0,0,null,0],
        "${articleId}",
        ${timestamp},
        "${signature}"
      ]`.replace(/\s+/g, ''),
    ];

    const body = new URLSearchParams({
      'f.req': JSON.stringify([[payload]]),
    });

    const response = await fetch('https://news.google.com/_/DotsSplashUi/data/batchexecute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        'User-Agent': 'Mozilla/5.0 (compatible; AIRadar/1.0)',
      },
      body: body.toString(),
    });

    if (!response.ok) return link;
    const text = await response.text();
    const chunk = text.split('\n\n')[1];
    if (!chunk) return link;

    const parsed = JSON.parse(chunk);
    const decoded = JSON.parse(parsed[0][2])[1];
    return sanitizeArticleUrl(typeof decoded === 'string' ? decoded : link);
  } catch {
    return sanitizeArticleUrl(link);
  }
}

function normalizeFeedItem(item: Parser.Item): NewsItem | null {
  if (!item.title || !item.pubDate || !item.link) return null;
  const { title, source } = stripSourceFromTitle(item.title);
  const { category, audience, tags } = classifyNews(title);
  const publishedAt = new Date(item.pubDate).toISOString();

  return {
    id: `${title}-${publishedAt}`,
    title,
    summary: buildChineseSummary(title, source, category),
    link: item.link,
    source,
    publishedAt,
    dateKey: toDateKey(publishedAt),
    hourKey: toHourKey(publishedAt),
    category,
    audience,
    tags,
  };
}

export async function getIndustryNews(): Promise<NewsCollection> {
  try {
    const feeds = await Promise.all(
      AI_NEWS_QUERIES.map(async (query) => {
        const xml = await fetchFeedXml(buildGoogleNewsUrl(query));
        return parser.parseString(xml);
      }),
    );

    const rawItems = dedupeBy(
      feeds.flatMap((feed) => (feed.items ?? []).map(normalizeFeedItem).filter(Boolean) as NewsItem[]),
      (item) => `${item.title}-${item.publishedAt}`,
    )
      .filter((item) => hoursAgo(item.publishedAt) <= 24 * 7)
      .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));

    const itemsForDecode = rawItems.slice(0, 40);
    const decodedLinks = await Promise.all(itemsForDecode.map((item) => decodeGoogleNewsUrl(item.link)));

    itemsForDecode.forEach((item, index) => {
      item.link = decodedLinks[index] ?? item.link;
    });

    const featured = rawItems.filter((item) => hoursAgo(item.publishedAt) <= 24).slice(0, 24);
    const sourceCount = new Set(rawItems.map((item) => item.source)).size;

    return {
      featured,
      timeline: rawItems.slice(0, 72),
      stats: {
        total24h: featured.length,
        total7d: rawItems.length,
        sources: sourceCount,
      },
    };
  } catch {
    return {
      featured: [],
      timeline: [],
      stats: { total24h: 0, total7d: 0, sources: 0 },
    };
  }
}
