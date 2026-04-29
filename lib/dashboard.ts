import {
  AGENT_APPLICATIONS,
  AGENT_FRAMEWORKS,
  CODING_TOOLS,
  DEFAULT_SOURCE_LINKS,
  INFRA_HUBS,
  SKILL_CARDS,
} from './constants';
import { getTrendingOpenSourceProjects } from './github';
import { getModelBoard } from './models';
import { getIndustryNews } from './news';
import { DashboardData, NewsItem } from './types';

function filterNewsByKeyword(items: NewsItem[], pattern: RegExp, take: number) {
  return items.filter((item) => pattern.test(`${item.title} ${item.summary} ${item.tags.join(' ')}`)).slice(0, take);
}

export async function getDashboardData(): Promise<DashboardData> {
  const [news, models, repos] = await Promise.all([
    getIndustryNews(),
    getModelBoard(),
    getTrendingOpenSourceProjects(),
  ]);

  const agentHeadlines = filterNewsByKeyword(news.timeline, /(agent|智能体|openclaw|computer use|mcp|workflow)/i, 8);
  const openSourceHeadlines = filterNewsByKeyword(news.timeline, /(开源|github|权重|repo|modelscope|hugging ?face)/i, 6);

  return {
    generatedAt: new Date().toISOString(),
    heroStats: [
      {
        label: '24h 热点新闻',
        value: `${news.stats.total24h}`,
        detail: '首页默认显示近 24 小时资讯，并按小时刷新。',
      },
      {
        label: '跟踪模型',
        value: `${models.stats.total}`,
        detail: '结合 OpenRouter 调用热度与权威测评做动态筛选。',
      },
      {
        label: 'Agent / Coding 观察点',
        value: `${agentHeadlines.length + CODING_TOOLS.length}`,
        detail: '覆盖 Agent 产品、框架、Coding 工具与 Skill。',
      },
      {
        label: '开源项目 / 镜像站',
        value: `${repos.length + INFRA_HUBS.length}`,
        detail: 'GitHub Trending + 镜像/中转资源一屏汇总。',
      },
    ],
    news,
    models,
    agent: {
      headlines: agentHeadlines,
      frameworks: AGENT_FRAMEWORKS,
      applications: AGENT_APPLICATIONS,
    },
    coding: {
      tools: CODING_TOOLS,
      skills: SKILL_CARDS,
    },
    openSource: {
      repos,
      hubs: INFRA_HUBS,
      headlines: openSourceHeadlines,
    },
    sources: DEFAULT_SOURCE_LINKS,
  };
}
