'use client';

import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Bot,
  ChevronRight,
  Clock3,
  Code2,
  Gauge,
  FolderGit2,
  Layers3,
  Newspaper,
  Search,
  Sparkles,
} from 'lucide-react';
import { AutoRefresh } from './auto-refresh';
import { DashboardData, ModelEntry, NewsItem, ResourceCard } from '../lib/types';
import {
  formatContextLength,
  formatDateTime,
  formatPrice,
  formatSeconds,
} from '../lib/utils';
import { formatUsageLabel } from '../lib/models';

function groupByHour(items: NewsItem[]) {
  const groups = new Map<string, NewsItem[]>();
  items.forEach((item) => {
    const current = groups.get(item.hourKey) ?? [];
    current.push(item);
    groups.set(item.hourKey, current);
  });
  return Array.from(groups.entries());
}

function SectionHeader({
  eyebrow,
  title,
  description,
  icon,
}: {
  eyebrow: string;
  title: string;
  description: string;
  icon: ReactNode;
}) {
  return (
    <div className="section-header">
      <div>
        <div className="section-eyebrow">{eyebrow}</div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <div className="section-icon">{icon}</div>
    </div>
  );
}

function ResourceCardView({ item }: { item: ResourceCard }) {
  return (
    <a className="resource-card" href={item.href} target="_blank" rel="noreferrer">
      <div className="resource-card-top">
        <div>
          <h4>{item.name}</h4>
          {item.subtitle ? <p className="muted">{item.subtitle}</p> : null}
        </div>
        <ArrowUpRight size={16} />
      </div>
      <p className="resource-description">{item.description}</p>
      <div className="tag-row">
        {item.tags.map((tag) => (
          <span className="tag" key={tag}>
            {tag}
          </span>
        ))}
      </div>
      {item.metric ? <div className="resource-metric">{item.metric}</div> : null}
    </a>
  );
}

function NewsCard({ item }: { item: NewsItem }) {
  const chips = Array.from(new Set([...item.audience, ...item.tags.filter((tag) => !item.audience.includes(tag as never)).slice(0, 2)]));

  return (
    <article className="news-card">
      <div className="news-meta-row">
        <span className="pill pill-soft">{item.category}</span>
        <span className="news-time">{formatDateTime(item.publishedAt)}</span>
      </div>
      <h3>{item.title}</h3>
      <p>{item.summary}</p>
      <div className="tag-row compact">
        {chips.map((chip) => (
          <span className="tag subtle" key={chip}>
            {chip}
          </span>
        ))}
      </div>
      <div className="news-footer">
        <span>{item.source}</span>
        <a href={item.link} target="_blank" rel="noreferrer">
          查看原文 <ChevronRight size={14} />
        </a>
      </div>
    </article>
  );
}

function NewsListItem({ item }: { item: NewsItem }) {
  return (
    <a className="list-link" href={item.link} target="_blank" rel="noreferrer">
      <div>
        <div className="list-link-title">{item.title}</div>
        <div className="list-link-meta">
          <span>{item.source}</span>
          <span>{formatDateTime(item.publishedAt)}</span>
        </div>
      </div>
      <ArrowUpRight size={15} />
    </a>
  );
}

function ModelRow({ entry }: { entry: ModelEntry }) {
  const trendClass = entry.wowTrend == null ? '' : entry.wowTrend >= 0 ? 'up' : 'down';

  return (
    <tr>
      <td className="rank-cell">{entry.rank ?? '—'}</td>
      <td>
        <div className="model-name-cell">
          <div>
            <div className="model-title">{entry.name}</div>
            <div className="model-provider">
              {entry.provider} · {entry.region}
            </div>
          </div>
        </div>
      </td>
      <td>
        <div className="metric-stack">
          <strong>{formatUsageLabel(entry)}</strong>
          <span className={`trend ${trendClass}`}>
            {entry.wowTrend == null ? '—' : `${entry.wowTrend > 0 ? '+' : ''}${entry.wowTrend}% WoW`}
          </span>
        </div>
      </td>
      <td>{entry.intelligenceIndex?.toFixed(2) ?? '—'}</td>
      <td>{entry.codingIndex?.toFixed(2) ?? '—'}</td>
      <td>{entry.agenticIndex?.toFixed(2) ?? '—'}</td>
      <td>{formatSeconds(entry.responseTime)}</td>
      <td>{formatPrice(entry.price)}</td>
      <td>{formatContextLength(entry.contextLength)}</td>
      <td>
        <div className="tag-row compact">
          {entry.tags.map((tag) => (
            <span className="tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
      </td>
      <td>
        <div className="source-links">
          {entry.sourceLinks.map((source) => (
            <a key={`${entry.id}-${source.href}`} href={source.href} target="_blank" rel="noreferrer">
              {source.label}
            </a>
          ))}
          {entry.note ? <span className="table-note">{entry.note}</span> : null}
        </div>
      </td>
    </tr>
  );
}

export function Dashboard({ data }: { data: DashboardData }) {
  const [keyword, setKeyword] = useState('');
  const [selectedDate, setSelectedDate] = useState('');

  const timelineDates = useMemo(
    () => Array.from(new Set(data.news.timeline.map((item) => item.dateKey))),
    [data.news.timeline],
  );

  const filteredTimeline = useMemo(() => {
    const term = keyword.trim().toLowerCase();
    return data.news.timeline.filter((item) => {
      const matchesDate = selectedDate ? item.dateKey === selectedDate : true;
      const haystack = `${item.title} ${item.summary} ${item.source} ${item.tags.join(' ')}`.toLowerCase();
      const matchesKeyword = term ? haystack.includes(term) : true;
      return matchesDate && matchesKeyword;
    });
  }, [data.news.timeline, keyword, selectedDate]);

  const groupedTimeline = useMemo(() => groupByHour(filteredTimeline), [filteredTimeline]);

  const tickerItems = data.news.featured.slice(0, 10);

  return (
    <main className="page-shell">
      <AutoRefresh />

      <section className="hero-card">
        <div className="hero-background hero-background-a" />
        <div className="hero-background hero-background-b" />
        <div className="hero-topbar">
          <div className="brand-mark">
            <Sparkles size={16} />
            AIRadar
          </div>
          <div className="hero-actions">
            <span>每小时刷新</span>
            <span>时区：Asia/Shanghai</span>
            <span>更新于 {formatDateTime(data.generatedAt)}</span>
          </div>
        </div>

        <div className="hero-content">
          <div className="hero-copy">
            <div className="section-eyebrow">Internal AI Briefing</div>
            <h1>给研发与产品团队的一站式 AI 资讯雷达</h1>
            <p>
              聚合近 24 小时 AI 热点、模型多维排行榜、Agent 动态、Coding 工具与开源生态，
              用更适合内部团队协作的方式持续跟踪行业变化。
            </p>
            <div className="hero-nav">
              <a href="#news">行业资讯</a>
              <a href="#models">模型排行榜</a>
              <a href="#agent">Agent 动态</a>
              <a href="#coding">Coding 工具与 Skill</a>
              <a href="#opensource">开源与镜像</a>
            </div>
          </div>

          <div className="hero-stats-grid">
            {data.heroStats.map((item) => (
              <article className="stat-card" key={item.label}>
                <div className="stat-label">{item.label}</div>
                <div className="stat-value">{item.value}</div>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="status-bar">
          <span>数据源：Google News / OpenRouter / Artificial Analysis / GitHub Trending</span>
          <span>首页滚动显示 24h 最新资讯，历史内容保留时间轴筛选</span>
        </div>
      </section>

      {tickerItems.length ? (
        <section className="ticker-card" aria-label="24 小时 AI 热点滚动条">
          <div className="ticker-label">24h 热点滚动</div>
          <div className="ticker-track-wrap">
            <div className="ticker-track">
              {[...tickerItems, ...tickerItems].map((item, index) => (
                <a className="ticker-item" href={item.link} key={`${item.id}-${index}`} target="_blank" rel="noreferrer">
                  <span>{item.title}</span>
                  <span className="ticker-source">{item.source}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section id="news" className="content-section">
        <SectionHeader
          eyebrow="01 / 行业资讯"
          title="近 24 小时 AI 热点新闻"
          description="首页展示最新资讯摘要；历史内容支持按关键词与日期筛选，并用时间轴连续翻阅。"
          icon={<Newspaper size={20} />}
        />

        <div className="section-toolbar">
          <div className="toolbar-stat">24h 共 {data.news.stats.total24h} 条</div>
          <div className="toolbar-stat">近 7 天共 {data.news.stats.total7d} 条</div>
          <div className="toolbar-stat">覆盖来源 {data.news.stats.sources} 个</div>
        </div>

        {data.news.featured.length ? (
          <div className="news-grid">
            {data.news.featured.map((item) => (
              <NewsCard item={item} key={item.id} />
            ))}
          </div>
        ) : (
          <div className="empty-card">暂时未拉取到新闻源，请稍后刷新。</div>
        )}

        <div className="timeline-card">
          <div className="timeline-header">
            <div>
              <h3>历史资讯时间轴</h3>
              <p>支持日期与关键词过滤，便于回看过去几天的 AI 事件脉络。</p>
            </div>
            <div className="filter-row">
              <label className="field">
                <Search size={16} />
                <input
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  placeholder="按关键词筛选，如：DeepSeek / Agent / 融资"
                />
              </label>
              <label className="field select-field">
                <Clock3 size={16} />
                <select value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)}>
                  <option value="">全部日期</option>
                  {timelineDates.map((date) => (
                    <option key={date} value={date}>
                      {date}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="timeline-groups">
            {groupedTimeline.length ? (
              groupedTimeline.map(([hour, items]) => (
                <div className="timeline-group" key={hour}>
                  <div className="timeline-hour">{hour}</div>
                  <div className="timeline-items">
                    {items.map((item) => (
                      <div className="timeline-item" key={item.id}>
                        <div className="timeline-dot" />
                        <div className="timeline-card-mini">
                          <div className="timeline-mini-top">
                            <span className="pill pill-soft">{item.category}</span>
                            <span>{item.source}</span>
                          </div>
                          <h4>{item.title}</h4>
                          <p>{item.summary}</p>
                          <div className="timeline-actions">
                            <div className="tag-row compact">
                              {Array.from(new Set(item.audience)).map((audience) => (
                                <span className="tag subtle" key={audience}>
                                  {audience}
                                </span>
                              ))}
                            </div>
                            <a href={item.link} target="_blank" rel="noreferrer">
                              原文链接 <ArrowUpRight size={14} />
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-card">未找到符合筛选条件的资讯。</div>
            )}
          </div>
        </div>
      </section>

      <section id="models" className="content-section">
        <SectionHeader
          eyebrow="02 / 大模型多维排行榜"
          title="结合调用热度与权威测评的模型追踪面板"
          description="基于 OpenRouter 全球开发者 Token 热度、Artificial Analysis 基准指标与官方资料入口，动态汇总国产与国际头部模型。"
          icon={<BarChart3 size={20} />}
        />

        <div className="mini-stats-grid five-col">
          <article className="mini-stat-card">
            <span>跟踪模型</span>
            <strong>{data.models.stats.total}</strong>
          </article>
          <article className="mini-stat-card">
            <span>国产</span>
            <strong>{data.models.stats.domestic}</strong>
          </article>
          <article className="mini-stat-card">
            <span>国际</span>
            <strong>{data.models.stats.international}</strong>
          </article>
          <article className="mini-stat-card">
            <span>开源权重</span>
            <strong>{data.models.stats.openSource}</strong>
          </article>
          <article className="mini-stat-card">
            <span>多模态</span>
            <strong>{data.models.stats.multimodal}</strong>
          </article>
        </div>

        <div className="spotlight-grid">
          <div className="spotlight-card">
            <h3>国产焦点模型</h3>
            <div className="spotlight-list">
              {data.models.spotlight.domestic.map((item) => (
                <div className="spotlight-item" key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      {item.provider} · {formatUsageLabel(item)}
                    </span>
                  </div>
                  <div className="spotlight-metrics">
                    <span>智力 {item.intelligenceIndex?.toFixed(1) ?? '—'}</span>
                    <span>编码 {item.codingIndex?.toFixed(1) ?? '—'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="spotlight-card">
            <h3>国际焦点模型</h3>
            <div className="spotlight-list">
              {data.models.spotlight.global.map((item) => (
                <div className="spotlight-item" key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      {item.provider} · {formatUsageLabel(item)}
                    </span>
                  </div>
                  <div className="spotlight-metrics">
                    <span>智力 {item.intelligenceIndex?.toFixed(1) ?? '—'}</span>
                    <span>编码 {item.codingIndex?.toFixed(1) ?? '—'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {data.models.entries.length ? (
          <div className="table-shell">
            <table className="rank-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>模型</th>
                  <th>调用热度</th>
                  <th>智力</th>
                  <th>编码</th>
                  <th>Agent</th>
                  <th>响应</th>
                  <th>价格</th>
                  <th>上下文</th>
                  <th>标签</th>
                  <th>数据源</th>
                </tr>
              </thead>
              <tbody>
                {data.models.entries.map((entry) => (
                  <ModelRow entry={entry} key={entry.id} />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-card">暂时未拉取到模型排行数据。</div>
        )}
      </section>

      <section id="agent" className="content-section">
        <SectionHeader
          eyebrow="03 / Agent 动态"
          title="Agent 产品、框架与应用场景"
          description="同时看新闻动态、优秀技术框架和可落地应用，方便研发与产品团队判断投入优先级。"
          icon={<Bot size={20} />}
        />

        <div className="triple-grid">
          <div className="list-card">
            <h3>最新 Agent 相关动态</h3>
            <p>优先跟踪 OpenClaw / Computer Use、Workflow Agent、企业 Agent 等信号。</p>
            <div className="list-stack">
              {data.agent.headlines.length ? (
                data.agent.headlines.map((item) => <NewsListItem item={item} key={item.id} />)
              ) : (
                <div className="empty-inline">最近几天暂无明显 Agent 主题资讯。</div>
              )}
            </div>
          </div>

          <div className="resource-column">
            <h3>优秀 Agent 技术框架</h3>
            <div className="resource-grid single-col">
              {data.agent.frameworks.map((item) => (
                <ResourceCardView item={item} key={item.name} />
              ))}
            </div>
          </div>

          <div className="resource-column">
            <h3>值得关注的 Agent 应用</h3>
            <div className="resource-grid single-col">
              {data.agent.applications.map((item) => (
                <ResourceCardView item={item} key={item.name} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="coding" className="content-section">
        <SectionHeader
          eyebrow="04 / Coding 工具与 Skill"
          title="研发团队常用 AI Coding 工具与能力清单"
          description="既关注具体工具，也沉淀可复用的 Skill 组合，方便统一团队的开发范式。"
          icon={<Code2 size={20} />}
        />

        <div className="dual-grid">
          <div className="panel-card">
            <h3>工具雷达</h3>
            <div className="resource-grid two-col">
              {data.coding.tools.map((item) => (
                <ResourceCardView item={item} key={item.name} />
              ))}
            </div>
          </div>

          <div className="panel-card">
            <h3>团队 Skill 组合</h3>
            <div className="resource-grid two-col">
              {data.coding.skills.map((item) => (
                <ResourceCardView item={item} key={item.name} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="opensource" className="content-section">
        <SectionHeader
          eyebrow="05 / 开源项目与镜像站"
          title="GitHub Trending + 资源入口"
          description="把热门 AI 开源项目、镜像站和统一中转站一起放到同一视图，方便快速试用与验证。"
          icon={<FolderGit2 size={20} />}
        />

        <div className="dual-grid align-start">
          <div className="panel-card">
            <div className="panel-card-top">
              <div>
                <h3>AI 开源项目</h3>
                <p>基于 GitHub Trending 抓取并过滤 AI 相关仓库。</p>
              </div>
              <span className="panel-chip">每小时刷新</span>
            </div>
            <div className="resource-grid single-col">
              {data.openSource.repos.length ? (
                data.openSource.repos.map((item) => <ResourceCardView item={item} key={item.name} />)
              ) : (
                <div className="empty-card compact-card">当前未抓取到 AI Trending 仓库。</div>
              )}
            </div>
          </div>

          <div className="stack-column">
            <div className="panel-card">
              <h3>开源生态新闻</h3>
              <div className="list-stack">
                {data.openSource.headlines.length ? (
                  data.openSource.headlines.map((item) => <NewsListItem item={item} key={item.id} />)
                ) : (
                  <div className="empty-inline">暂无开源生态相关新闻。</div>
                )}
              </div>
            </div>

            <div className="panel-card">
              <h3>镜像站 / 中转站</h3>
              <div className="resource-grid single-col">
                {data.openSource.hubs.map((item) => (
                  <ResourceCardView item={item} key={item.name} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer-card">
        <div className="footer-grid">
          <div>
            <div className="brand-mark dark">
              <Layers3 size={16} />
              AIRadar 数据源
            </div>
            <p className="footer-copy">
              当前站点采用服务端聚合，每小时刷新一次；若用户停留在页面上，将自动触发刷新。
            </p>
          </div>
          <div className="footer-links">
            {data.sources.map((source) => (
              <a href={source.href} key={source.href} target="_blank" rel="noreferrer">
                {source.label}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </main>
  );
}
