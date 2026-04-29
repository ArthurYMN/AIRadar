import { CHINA_TIME_ZONE, DOMESTIC_PROVIDER_KEYWORDS, PROVIDER_OFFICIAL_LINKS } from './constants';
import { ModelRegion, NewsAudience, NewsCategory, SourceLink } from './types';

const STOP_TOKENS = new Set([
  'preview',
  'adaptive',
  'reasoning',
  'non',
  'thinking',
  'max',
  'medium',
  'high',
  'low',
  'instruct',
  'beta',
  'free',
  'mini',
  'nano',
  'exp',
  'experimental',
]);

export function parseCompactNumber(raw: string): number | undefined {
  const normalized = raw.replace(/\s+/g, '').replace(/tokens?/i, '');
  const match = normalized.match(/([\d.]+)([KMBT])/i);
  if (!match) return undefined;
  const value = Number(match[1]);
  const unit = match[2].toUpperCase();
  const multiplier = unit === 'K' ? 1e3 : unit === 'M' ? 1e6 : unit === 'B' ? 1e9 : 1e12;
  return value * multiplier;
}

export function formatCompactNumber(value?: number | null): string {
  if (!value && value !== 0) return '—';
  if (value >= 1e12) return `${(value / 1e12).toFixed(value >= 1.1e12 ? 2 : 1)}T`;
  if (value >= 1e9) return `${(value / 1e9).toFixed(value >= 1.1e9 ? 2 : 1)}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(value >= 1.1e6 ? 2 : 1)}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(value >= 1.1e3 ? 1 : 0)}K`;
  return `${value}`;
}

export function formatPrice(value?: number | null): string {
  if (value == null || Number.isNaN(value)) return '—';
  if (value === 0) return '$0 / 1M';
  return `$${value < 1 ? value.toFixed(2) : value < 10 ? value.toFixed(2) : value.toFixed(1)} / 1M`;
}

export function formatContextLength(value?: number | null): string {
  if (!value) return '—';
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  return `${Math.round(value / 1000)}K`;
}

export function formatSeconds(value?: number | null): string {
  if (value == null || Number.isNaN(value)) return '—';
  return `${value.toFixed(1)}s`;
}

function cleanHeadline(title: string): string {
  return title
    .replace(/\|.*?_手机新浪网$/g, '')
    .replace(/_手机新浪网$/g, '')
    .replace(/[|｜]首席财务官$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripSourceFromTitle(rawTitle: string): { title: string; source: string } {
  const title = rawTitle.trim();
  const parts = title.split(/\s[-|｜]\s/);
  if (parts.length < 2) {
    return { title: cleanHeadline(title), source: '综合来源' };
  }
  return {
    title: cleanHeadline(parts.slice(0, -1).join(' - ').trim()),
    source: parts.at(-1)?.trim() || '综合来源',
  };
}

export function toDateKey(iso: string): string {
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: CHINA_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(iso));
}

export function toHourKey(iso: string): string {
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: CHINA_TIME_ZONE,
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: CHINA_TIME_ZONE,
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}

export function hoursAgo(iso: string): number {
  return Math.abs(Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60);
}

export function dedupeBy<T>(items: T[], getKey: (item: T) => string): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = getKey(item);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function classifyNews(title: string): {
  category: NewsCategory;
  audience: NewsAudience[];
  tags: string[];
} {
  const lower = title.toLowerCase();
  const tags = new Set<string>();

  const isAgent = /(agent|智能体|openclaw|computer use|workflow|浏览器|mcp)/i.test(lower);
  const isOpenSource = /(开源|github|权重|模型仓库|hugging ?face|modelscope|repo)/i.test(lower);
  const isCapital = /(融资|估值|投资|营收|募资|上市|收购)/i.test(lower);
  const isPolicyOrResearch = /(研究|论文|测评|基准|benchmark|监管|政策|安全)/i.test(lower);
  const isModelLaunch = /(发布|推出|升级|preview|api|模型|多模态|推理|reasoning)/i.test(lower);

  if (isAgent) tags.add('Agent');
  if (isOpenSource) tags.add('开源');
  if (/(编程|代码|developer|sdk|api|framework|推理|benchmark|mcp)/i.test(lower)) tags.add('研发');
  if (/(产品|应用|商业|生态|用户|增长|场景|上线|运营)/i.test(lower)) tags.add('产品');
  if (/(国产|阿里|deepseek|智谱|月之暗面|minimax|百度|腾讯|小米)/i.test(lower)) tags.add('国产');
  if (/(openai|anthropic|google|meta|xai|mistral)/i.test(lower)) tags.add('国际');

  const audience: NewsAudience[] = [];
  if (tags.has('研发')) audience.push('研发');
  if (tags.has('产品')) audience.push('产品');
  if (audience.length === 0) audience.push('通用');

  let category: NewsCategory = '产品动态';
  if (isAgent) category = 'Agent';
  else if (isOpenSource) category = '开源生态';
  else if (isCapital) category = '资本市场';
  else if (isPolicyOrResearch) category = '政策与研究';
  else if (isModelLaunch) category = '模型发布';

  return { category, audience, tags: Array.from(tags) };
}

export function buildChineseSummary(title: string, source: string, category: NewsCategory): string {
  const core = stripSourceFromTitle(title).title.replace(/[“”"']/g, '').trim();
  const prefix = source && source !== '综合来源' ? `${source}报道，` : '';

  switch (category) {
    case '模型发布':
      return `${prefix}${core}，重点可关注模型能力、接口变化、成本表现与具体落地场景，对研发选型和产品规划都有参考价值。`;
    case 'Agent':
      return `${prefix}${core}，值得结合 Agent 工作流、工具调用能力和实际业务可接入性来判断其内部应用空间。`;
    case '开源生态':
      return `${prefix}${core}，适合研发团队跟踪开源权重、框架演进与生态配套，对自建方案和技术储备有直接帮助。`;
    case '资本市场':
      return `${prefix}${core}，这类动态可帮助产品与研发团队理解赛道热度、商业化方向和资源投入趋势。`;
    case '政策与研究':
      return `${prefix}${core}，建议关注其对模型能力边界、评测方法、合规要求与未来路线判断的影响。`;
    default:
      return `${prefix}${core}，适合内部团队快速把握产品进展、行业节奏与潜在机会点。`;
  }
}

export function getModelRegion(providerSlug: string, providerName: string): ModelRegion {
  const normalized = `${providerSlug} ${providerName}`.toLowerCase();
  return DOMESTIC_PROVIDER_KEYWORDS.some((keyword) => normalized.includes(keyword)) ? '国产' : '国际';
}

export function normalizeText(input: string): string {
  return input
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9一-龥]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenSet(input: string): Set<string> {
  return new Set(
    normalizeText(input)
      .split(' ')
      .filter((token) => token && !STOP_TOKENS.has(token)),
  );
}

export function scoreNameSimilarity(a: string, b: string): number {
  const aNorm = normalizeText(a);
  const bNorm = normalizeText(b);
  if (!aNorm || !bNorm) return 0;
  if (aNorm === bNorm) return 1;

  const aTokens = tokenSet(a);
  const bTokens = tokenSet(b);
  let overlap = 0;
  aTokens.forEach((token) => {
    if (bTokens.has(token)) overlap += 1;
  });

  const base = overlap / Math.max(aTokens.size, bTokens.size, 1);
  const containsBoost = aNorm.includes(bNorm) || bNorm.includes(aNorm) ? 0.25 : 0;
  return Math.min(1, base + containsBoost);
}

export function getOfficialSource(providerSlug: string): SourceLink | undefined {
  const normalized = providerSlug.toLowerCase();
  return PROVIDER_OFFICIAL_LINKS[normalized];
}

export function safeUrl(href?: string | null, base?: string): string | undefined {
  if (!href) return undefined;
  if (href.startsWith('http')) return href;
  if (base) return `${base.replace(/\/$/, '')}${href}`;
  return href;
}
