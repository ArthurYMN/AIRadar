import { load } from 'cheerio';
import { DEFAULT_SOURCE_LINKS } from './constants';
import { ModelEntry, ModelsCollection } from './types';
import {
  formatCompactNumber,
  getModelRegion,
  getOfficialSource,
  parseCompactNumber,
  safeUrl,
  scoreNameSimilarity,
} from './utils';

interface OpenRouterRankingRow {
  rank: number;
  name: string;
  provider: string;
  providerSlug: string;
  href: string;
  tokensLabel: string;
  usageTokens?: number;
  wowTrend?: number;
}

interface OpenRouterModelMeta {
  id: string;
  name: string;
  context_length?: number;
  pricing?: {
    prompt?: string;
    completion?: string;
  };
  architecture?: {
    input_modalities?: string[];
    output_modalities?: string[];
  };
}

interface AaModel {
  slug: string;
  name: string;
  short_name?: string;
  model_creators?: {
    name?: string;
    slug?: string;
    creator_url?: string;
  };
  intelligence_index?: number;
  coding_index?: number;
  agentic_index?: number;
  end_to_end_response_time_metrics?: {
    total_time?: number;
  };
  price_1m_blended_3_to_1?: number;
  context_window_tokens?: number;
  is_open_weights?: boolean;
  reasoning_model?: boolean;
  input_modality_image?: boolean;
  input_modality_speech?: boolean;
  input_modality_video?: boolean;
  model_url?: string;
}

async function fetchOpenRouterRankings(): Promise<OpenRouterRankingRow[]> {
  const response = await fetch('https://openrouter.ai/rankings', {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AIRadar/1.0)' },
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`OpenRouter rankings 拉取失败: ${response.status}`);
  }

  const html = await response.text();
  const $ = load(html);
  const rows: OpenRouterRankingRow[] = [];

  $('div.grid.grid-cols-12.items-center').each((_, element) => {
    const row = $(element);
    const rank = Number(row.find('div.col-span-1').first().text().replace(/\D/g, ''));
    const anchors = row.find('a[href^="/"]');
    const modelLink = anchors.first();
    const providerLink = anchors.eq(1);
    const valueBlocks = row.find('div.col-span-4 > div');
    const tokensLabel = valueBlocks.first().text().trim().replace(/\s+/g, ' ');
    const trendText = valueBlocks.eq(1).text().trim();

    if (!rank || !modelLink.attr('href')) return;

    const href = modelLink.attr('href') ?? '';
    const providerSlug = providerLink.attr('href')?.replace(/^\//, '') ?? href.split('/')[1] ?? 'unknown';
    const trendMatch = trendText.match(/(-?\d+)/);

    rows.push({
      rank,
      name: modelLink.text().trim(),
      provider: providerLink.text().trim() || providerSlug,
      providerSlug,
      href,
      tokensLabel,
      usageTokens: parseCompactNumber(tokensLabel),
      wowTrend: trendMatch ? Number(trendMatch[1]) : undefined,
    });
  });

  return rows.filter((row) => row.rank <= 16 && !row.href.startsWith('/apps'));
}

async function fetchOpenRouterModels(): Promise<Map<string, OpenRouterModelMeta>> {
  const response = await fetch('https://openrouter.ai/api/v1/models', {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AIRadar/1.0)' },
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`OpenRouter models API 拉取失败: ${response.status}`);
  }

  const payload = (await response.json()) as { data: OpenRouterModelMeta[] };
  return new Map(payload.data.map((item) => [item.id, item]));
}

function extractNextFlightStrings(html: string): string {
  const matches = [...html.matchAll(/self\.__next_f\.push\((\[.*?\])\)<\/script>/gs)];
  return matches
    .map((match) => {
      try {
        const parsed = JSON.parse(match[1]);
        return typeof parsed[1] === 'string' ? parsed[1] : '';
      } catch {
        return '';
      }
    })
    .join('');
}

function extractJsonObject(source: string, marker: string): string | null {
  const start = source.indexOf(marker);
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escape = false;

  for (let index = start; index < source.length; index += 1) {
    const char = source[index];
    if (inString) {
      if (escape) {
        escape = false;
      } else if (char === '\\') {
        escape = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
      continue;
    }
    if (char === '{') depth += 1;
    if (char === '}') {
      depth -= 1;
      if (depth === 0) {
        return source.slice(start, index + 1);
      }
    }
  }

  return null;
}

async function fetchArtificialAnalysisModels(): Promise<AaModel[]> {
  const response = await fetch('https://artificialanalysis.ai/models', {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AIRadar/1.0)' },
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`Artificial Analysis 拉取失败: ${response.status}`);
  }

  const html = await response.text();
  const flight = extractNextFlightStrings(html);
  const jsonText = extractJsonObject(flight, '{"focusModel":"$undefined"');
  if (!jsonText) return [];

  const payload = JSON.parse(jsonText) as { models: AaModel[] };
  return payload.models ?? [];
}

function providerMatches(providerSlug: string, aaModel: AaModel) {
  const aaProvider = `${aaModel.model_creators?.slug ?? ''} ${aaModel.model_creators?.name ?? ''}`.toLowerCase();
  const normalizedProvider = providerSlug.toLowerCase();
  return aaProvider.includes(normalizedProvider) || normalizedProvider.includes(aaProvider.split(' ')[0] ?? '');
}

function findBestAaMatch(row: OpenRouterRankingRow, aaModels: AaModel[]) {
  let best: AaModel | undefined;
  let score = 0;

  aaModels.forEach((candidate) => {
    if (!providerMatches(row.providerSlug, candidate)) return;
    const candidateScore = Math.max(
      scoreNameSimilarity(row.name, candidate.name),
      scoreNameSimilarity(row.name, candidate.short_name ?? ''),
    );
    if (candidateScore > score) {
      score = candidateScore;
      best = candidate;
    }
  });

  return score >= 0.45 ? best : undefined;
}

function pickBenchmarkSupplements(aaModels: AaModel[], existingIds: Set<string>) {
  const scored = aaModels
    .map((model) => {
      const providerSlug = model.model_creators?.slug ?? 'unknown';
      const region = getModelRegion(providerSlug, model.model_creators?.name ?? providerSlug);
      const composite = (model.intelligence_index ?? 0) * 0.45 + (model.coding_index ?? 0) * 0.35 + (model.agentic_index ?? 0) * 0.2;
      return { model, region, composite };
    })
    .filter((item) => !existingIds.has(item.model.slug))
    .sort((a, b) => b.composite - a.composite);

  const domestic = scored.filter((item) => item.region === '国产').slice(0, 2).map((item) => item.model);
  const global = scored.filter((item) => item.region === '国际').slice(0, 2).map((item) => item.model);
  return [...domestic, ...global];
}

function buildTags(openSource: boolean, multimodal: boolean, reasoning: boolean, region: string) {
  return [openSource ? '开源' : '闭源', multimodal ? '多模态' : '文本', reasoning ? '推理型' : '通用型', region].filter(Boolean);
}

export async function getModelBoard(): Promise<ModelsCollection> {
  try {
    const [rankings, metaMap, aaModels] = await Promise.all([
      fetchOpenRouterRankings(),
      fetchOpenRouterModels(),
      fetchArtificialAnalysisModels(),
    ]);

    const baseEntries: ModelEntry[] = rankings.map((row) => {
      const meta = metaMap.get(row.href.replace(/^\//, ''));
      const aaMatch = findBestAaMatch(row, aaModels);
      const region = getModelRegion(row.providerSlug, row.provider);
      const contextLength = meta?.context_length ?? aaMatch?.context_window_tokens;
      const price = aaMatch?.price_1m_blended_3_to_1 ?? undefined;
      const multimodal =
        Boolean(aaMatch?.input_modality_image || aaMatch?.input_modality_speech || aaMatch?.input_modality_video) ||
        Boolean(meta?.architecture?.input_modalities?.some((item) => item !== 'text'));
      const reasoning = aaMatch?.reasoning_model ?? false;
      const openSource = aaMatch?.is_open_weights ?? false;
      const official = getOfficialSource(row.providerSlug);
      const benchmarkHref = safeUrl(aaMatch?.model_url, 'https://artificialanalysis.ai');

      return {
        id: row.href.replace(/^\//, ''),
        rank: row.rank,
        name: row.name,
        provider: row.provider,
        providerSlug: row.providerSlug,
        region,
        usageTokens: row.usageTokens,
        usageTokensLabel: row.tokensLabel,
        wowTrend: row.wowTrend,
        intelligenceIndex: aaMatch?.intelligence_index,
        codingIndex: aaMatch?.coding_index,
        agenticIndex: aaMatch?.agentic_index,
        responseTime: aaMatch?.end_to_end_response_time_metrics?.total_time,
        price,
        contextLength,
        openSource,
        multimodal,
        reasoning,
        tags: buildTags(openSource, multimodal, reasoning, region),
        detailHref: `https://openrouter.ai${row.href}`,
        benchmarkHref,
        officialHref: official?.href,
        sourceLinks: [
          { label: 'OpenRouter 排行', href: 'https://openrouter.ai/rankings' },
          ...(benchmarkHref ? [{ label: 'AA 测评', href: benchmarkHref }] : []),
          ...(official ? [official] : []),
        ],
      };
    });

    const existingIds = new Set(baseEntries.map((entry) => entry.id));
    const supplements = pickBenchmarkSupplements(aaModels, existingIds).map((model, index) => {
      const providerSlug = model.model_creators?.slug ?? 'unknown';
      const provider = model.model_creators?.name ?? providerSlug;
      const region = getModelRegion(providerSlug, provider);
      const official = getOfficialSource(providerSlug);
      const multimodal = Boolean(model.input_modality_image || model.input_modality_speech || model.input_modality_video);
      const reasoning = Boolean(model.reasoning_model);
      const openSource = Boolean(model.is_open_weights);

      return {
        id: `aa-${model.slug}`,
        rank: rankings.length + index + 1,
        name: model.short_name || model.name,
        provider,
        providerSlug,
        region,
        usageTokensLabel: '基准补位',
        intelligenceIndex: model.intelligence_index,
        codingIndex: model.coding_index,
        agenticIndex: model.agentic_index,
        responseTime: model.end_to_end_response_time_metrics?.total_time,
        price: model.price_1m_blended_3_to_1,
        contextLength: model.context_window_tokens,
        openSource,
        multimodal,
        reasoning,
        tags: buildTags(openSource, multimodal, reasoning, region),
        benchmarkHref: safeUrl(model.model_url, 'https://artificialanalysis.ai'),
        officialHref: official?.href,
        sourceLinks: [
          { label: 'Artificial Analysis', href: 'https://artificialanalysis.ai/models' },
          ...(official ? [official] : []),
        ],
        note: '未进入 OpenRouter 当前前列流量榜，作为权威基准高分补充。',
      } satisfies ModelEntry;
    });

    const entries = [...baseEntries, ...supplements];
    const domesticSpotlight = entries.filter((entry) => entry.region === '国产').slice(0, 4);
    const globalSpotlight = entries.filter((entry) => entry.region === '国际').slice(0, 4);

    return {
      entries,
      spotlight: {
        domestic: domesticSpotlight,
        global: globalSpotlight,
      },
      stats: {
        total: entries.length,
        domestic: entries.filter((entry) => entry.region === '国产').length,
        international: entries.filter((entry) => entry.region === '国际').length,
        openSource: entries.filter((entry) => entry.openSource).length,
        multimodal: entries.filter((entry) => entry.multimodal).length,
      },
    };
  } catch {
    return {
      entries: [],
      spotlight: { domestic: [], global: [] },
      stats: {
        total: 0,
        domestic: 0,
        international: 0,
        openSource: 0,
        multimodal: 0,
      },
    };
  }
}

export function getModelSourceList() {
  return DEFAULT_SOURCE_LINKS.filter((item) => item.label !== 'Google News RSS' && item.label !== 'GitHub Trending');
}

export function formatUsageLabel(entry: ModelEntry) {
  return entry.usageTokens ? `${formatCompactNumber(entry.usageTokens)} tokens` : entry.usageTokensLabel;
}
