# AIRadar

AIRadar 是一个面向研发、产品和管理团队的 AI 行业雷达站。它把 AI 新闻、模型榜单、Agent 动态、AI 编程工具、开源项目和常用资源入口聚合到一个 Dashboard 中，用来帮助团队快速判断“今天 AI 圈发生了什么”“哪些模型值得关注”“哪些 Agent / Coding 工具可能影响研发流程”“哪些开源项目或基础设施值得跟进”。

这个项目的定位不是做泛泛的信息流，而是做一个更适合内部团队日常扫描的 AI 情报看板：信息要及时，分类要清楚，入口要集中，研发和产品都能快速找到对自己有用的内容。

## 项目目标

- 用一个页面集中呈现 AI 行业高频关注信息，减少在新闻站、模型榜、GitHub、工具官网之间来回切换的成本。
- 重点关注大模型、生成式 AI、AI Agent、AI 编程、MCP、开源模型、推理服务和模型基础设施。
- 让研发团队可以快速看到模型能力、价格、上下文长度、开源/闭源、多模态、推理能力等关键指标。
- 让产品和管理团队可以快速了解行业热点、产品动态、资本市场、政策研究和落地方向。
- 为团队后续做内部 AI 周报、选型分析、Agent 应用规划和技术雷达沉淀提供基础。

## 主要功能

### AI 资讯看板

项目会通过 Google News RSS 抓取近 7 天的 AI 相关新闻，并默认突出展示近 24 小时的重点资讯。

当前关注的查询方向包括：

- 人工智能、大模型、生成式 AI、智能体
- OpenAI、Anthropic、Gemini、Claude、DeepSeek、通义千问、智谱等主流模型厂商
- AI Agent、AI 编程、MCP、开源模型、推理能力

资讯会被整理为时间线，并根据标题和内容归类为模型发布、产品动态、Agent、开源生态、资本市场、政策与研究等类别，同时标记适合研发、产品或通用读者阅读。

### 模型榜单

模型板块结合 OpenRouter 和 Artificial Analysis 等公开来源，展示热门模型和关键指标。

当前模型信息包括：

- 模型排名和提供方
- 调用热度和周环比趋势
- Intelligence / Coding / Agentic 等能力指标
- 响应耗时
- 价格
- 上下文长度
- 国产 / 国际分类
- 开源 / 闭源、多模态、推理型等标签
- 官方文档、榜单详情和基准来源链接

该模块的核心用途是帮助团队做模型选型时快速建立候选清单，而不是只看单一榜单或单一厂商宣传。

### Agent 与应用场景

Agent 板块会从新闻中筛选 Agent 相关动态，同时固定展示一组值得关注的框架和应用方向。

当前覆盖的框架包括：

- LangGraph
- AutoGen
- CrewAI
- OpenHands
- PydanticAI
- Mastra

当前关注的应用方向包括：

- 桌面与浏览器自动执行
- 研发 Copilot 流程
- 企业知识助手
- 数据分析 Agent

这个板块主要用于判断 Agent 能力从 Demo 走向真实业务时，需要关注哪些编排框架、工具调用方式、权限边界、审计机制和人工接管点。

### AI 编程工具与团队能力建设

Coding 板块聚合了面向研发流程的 AI 编程工具和团队需要沉淀的能力。

当前关注的工具包括：

- Cursor
- Windsurf
- Cline
- Roo Code
- Continue
- Aider

当前沉淀的能力方向包括：

- Prompt 设计基线
- RAG / 知识注入
- Eval / 评测体系
- MCP / Tooling
- Guardrails / 安全控制
- Workflow 设计

这个板块的想法是：AI 编程不是简单换一个编辑器，而是会影响需求拆解、代码生成、测试、评审、文档、知识库和内部工具接入。项目希望把这些能力作为团队工程体系的一部分持续跟踪。

### 开源生态与基础设施

开源板块会抓取 GitHub Trending 中的 AI 相关项目，并在数量不足时通过 GitHub Search 补充近期新项目。

同时也固定聚合了一些常用模型和推理基础设施入口：

- Hugging Face
- ModelScope
- OpenRouter
- SiliconFlow
- Replicate

该模块适合用来发现新项目、跟踪开源趋势、寻找模型下载入口、比较模型服务和验证产品原型。

## 数据来源

AIRadar 目前使用的公开数据来源包括：

- Google News RSS：AI 行业新闻和时间线
- OpenRouter Rankings：模型调用热度和排名
- OpenRouter Models API：模型上下文长度、价格和基础元数据
- Artificial Analysis Models：模型能力指标、响应耗时、开源权重、多模态和推理能力信息
- GitHub Trending：热门开源项目
- GitHub Search API：近期 AI 相关新项目补充

项目不会在仓库中保存密钥。当前数据抓取主要依赖公开页面和公开 API，可直接运行。

## 技术栈

- Next.js 16
- React 19
- TypeScript
- Cheerio
- RSS Parser
- Lucide React
- CSS Modules / 全局 CSS

## 项目结构

```text
app/
  layout.tsx        页面元信息和根布局
  page.tsx          首页入口，加载 Dashboard 数据
  globals.css       页面样式

components/
  dashboard.tsx     主要 Dashboard UI
  auto-refresh.tsx  前端自动刷新逻辑

lib/
  constants.ts      固定资源、关键词、数据源链接
  dashboard.ts      聚合新闻、模型、Agent、开源数据
  github.ts         GitHub Trending 和仓库搜索
  models.ts         模型榜单和指标抓取
  news.ts           新闻 RSS 抓取与解析
  types.ts          TypeScript 类型定义
  utils.ts          格式化、分类、去重等工具函数

scripts/
  run-local.sh      本地运行脚本
  redeploy-local.sh 本地重新部署脚本
```

## 本地运行

安装依赖：

```bash
npm install
```

启动开发服务器：

```bash
npm run dev
```

默认访问：

```text
http://localhost:3000
```

构建生产版本：

```bash
npm run build
```

运行生产服务：

```bash
npm start
```

## 刷新机制

首页通过 Next.js 的 `revalidate = 3600` 配置按小时重新验证数据。各个抓取函数也使用了 `next: { revalidate: 3600 }`，因此数据不会在每次访问时都重新抓取，而是以小时级频率更新。

页面中还包含前端自动刷新组件，用于让长时间打开的看板保持接近最新状态。

## 部署说明

项目是标准 Next.js 应用，可以部署到支持 Next.js 的平台，例如 Vercel、服务器 Node.js 环境或内部私有部署环境。

部署前建议确认：

- 服务器可以访问 Google News、OpenRouter、Artificial Analysis 和 GitHub。
- 如果部署在网络受限环境，需要为相关数据源配置代理或替换为内部可访问的数据源。
- 如果 GitHub Search API 触发匿名限流，可以后续增加 GitHub Token，并通过环境变量注入。

## 当前限制

- 部分数据来自公开网页解析，若上游页面结构变化，解析逻辑可能需要调整。
- Google News RSS 和 GitHub Search 可能受到网络环境、地区和频率限制影响。
- 模型指标来自不同平台，适合做选型参考，不应被视为唯一评判标准。
- 当前还没有后台管理、收藏、人工编辑、通知推送和持久化数据库。

## 后续方向

后续可以继续扩展：

- 增加内部人工精选和 AI 周报导出能力
- 增加收藏、标注、负责人和跟进状态
- 引入数据库保存历史趋势
- 增加模型价格和能力的横向对比视图
- 增加 Agent 框架、Coding 工具和开源项目的评分维度
- 增加企业内部知识库、文档平台、工单系统或 MCP 工具入口
- 增加邮件、飞书、企业微信或 Slack 推送
- 增加部署环境配置和 Docker 支持

## 仓库

GitHub 地址：

https://github.com/ArthurYMN/AIRadar

## License

当前仓库暂未声明开源许可证。如需正式对外开源，建议补充 `LICENSE` 文件并明确使用范围。
