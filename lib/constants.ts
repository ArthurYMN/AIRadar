import { ResourceCard, SourceLink } from './types';

export const CHINA_TIME_ZONE = 'Asia/Shanghai';

export const AI_NEWS_QUERIES = [
  '人工智能 OR 大模型 OR 生成式AI OR 智能体 when:7d',
  'OpenAI OR Anthropic OR Gemini OR Claude OR DeepSeek OR 通义千问 OR 智谱 when:7d',
  'AI Agent OR AI 编程 OR MCP OR 开源模型 OR 推理 when:7d',
];

export const GOOGLE_NEWS_BASE = 'https://news.google.com/rss/search';

export const DOMESTIC_PROVIDER_KEYWORDS = [
  'alibaba',
  'qwen',
  'deepseek',
  'zhipu',
  'moonshot',
  'minimax',
  'baidu',
  'xiaomi',
  'tencent',
  '01-ai',
  'stepfun',
  'bytedance',
  'modelbest',
  'internlm',
  'hunyuan',
  'yi',
  'doubao',
  'glm',
];

export const PROVIDER_OFFICIAL_LINKS: Record<string, SourceLink> = {
  openai: { label: 'OpenAI 官方', href: 'https://platform.openai.com/docs/models' },
  anthropic: {
    label: 'Anthropic 官方',
    href: 'https://docs.anthropic.com/en/docs/about-claude/models/overview',
  },
  google: { label: 'Google AI 官方', href: 'https://ai.google.dev/gemini-api/docs/models' },
  xai: { label: 'xAI 官方', href: 'https://docs.x.ai/docs/models' },
  'x-ai': { label: 'xAI 官方', href: 'https://docs.x.ai/docs/models' },
  deepseek: { label: 'DeepSeek 官方', href: 'https://api-docs.deepseek.com/' },
  alibaba: {
    label: '阿里云百炼官方',
    href: 'https://www.alibabacloud.com/help/en/model-studio/',
  },
  qwen: { label: 'Qwen 官方', href: 'https://qwenlm.github.io/' },
  zhipu: { label: '智谱官方', href: 'https://open.bigmodel.cn/' },
  minimax: { label: 'MiniMax 官方', href: 'https://platform.minimaxi.com/' },
  moonshot: { label: 'Moonshot 官方', href: 'https://platform.moonshot.cn/docs/api-reference' },
  mistral: { label: 'Mistral 官方', href: 'https://docs.mistral.ai/getting-started/models/' },
  meta: { label: 'Meta 官方', href: 'https://www.llama.com/' },
  xiaomi: { label: '小米官方', href: 'https://www.mi.com/' },
};

export const DEFAULT_SOURCE_LINKS: SourceLink[] = [
  { label: 'Google News RSS', href: 'https://news.google.com/' },
  { label: 'OpenRouter Rankings', href: 'https://openrouter.ai/rankings' },
  { label: 'OpenRouter Models API', href: 'https://openrouter.ai/api/v1/models' },
  { label: 'Artificial Analysis Models', href: 'https://artificialanalysis.ai/models' },
  { label: 'GitHub Trending', href: 'https://github.com/trending' },
];

export const AGENT_FRAMEWORKS: ResourceCard[] = [
  {
    name: 'LangGraph',
    subtitle: '状态机 / 多 Agent 编排',
    description: '适合把复杂工作流拆成节点、状态和工具调用，用于企业级 Agent 编排。',
    href: 'https://www.langchain.com/langgraph',
    tags: ['图编排', '生产可观测', '多 Agent'],
  },
  {
    name: 'AutoGen',
    subtitle: 'Microsoft',
    description: '擅长多角色协作、工具调用与流程实验，适合研发团队快速验证 Agent 方案。',
    href: 'https://microsoft.github.io/autogen/stable/',
    tags: ['多角色', '实验框架', 'Tool Use'],
  },
  {
    name: 'CrewAI',
    subtitle: '任务协作',
    description: '用角色、任务和流程描述协作式 Agent，适合产品原型和业务流编排。',
    href: 'https://www.crewai.com/',
    tags: ['角色协作', '流程编排', '上手快'],
  },
  {
    name: 'OpenHands',
    subtitle: 'Developer Agent',
    description: '面向真实软件工程任务的开源 Agent，适合代码修改、Issue 修复和 DevEx 场景。',
    href: 'https://docs.all-hands.dev/',
    tags: ['代码 Agent', '开源', '工程执行'],
  },
  {
    name: 'PydanticAI',
    subtitle: '类型安全 Agent',
    description: '强调结构化输出、Python 类型安全和可测试性，适合严谨业务系统。',
    href: 'https://ai.pydantic.dev/',
    tags: ['Python', '类型安全', '结构化输出'],
  },
  {
    name: 'Mastra',
    subtitle: 'Workflow + Eval',
    description: '集成工作流、RAG 与评测，适合前后端团队快速搭建可观测的 Agent 应用。',
    href: 'https://mastra.ai/',
    tags: ['工作流', '评测', 'RAG'],
  },
];

export const AGENT_APPLICATIONS: ResourceCard[] = [
  {
    name: 'OpenClaw / Computer Use',
    subtitle: '桌面与浏览器执行',
    description: '持续跟踪各家“可操作电脑/浏览器”的 Agent 产品，关注权限、稳定性与安全边界。',
    href: 'https://openclaw.ai/',
    tags: ['Computer Use', 'OpenClaw', '自动执行'],
  },
  {
    name: '研发 Copilot 流程',
    subtitle: '从需求到 PR',
    description: '适合需求拆解、编码、单测、Code Review、文档补齐等研发全链路辅助。',
    href: 'https://github.com/OpenHands/OpenHands',
    tags: ['Coding Agent', 'PR', '测试'],
  },
  {
    name: '企业知识助手',
    subtitle: 'RAG + Workflow',
    description: '面向内部知识库、SOP、工单和问答，强调可追溯、可审核、可落库。',
    href: 'https://www.langchain.com/langgraph',
    tags: ['RAG', '知识库', '企业落地'],
  },
  {
    name: '数据分析 Agent',
    subtitle: 'BI / 洞察',
    description: '让 Agent 读表、调用脚本和图表能力，服务产品、运营和管理层的快速分析。',
    href: 'https://microsoft.github.io/autogen/stable/',
    tags: ['BI', '分析', '函数调用'],
  },
];

export const CODING_TOOLS: ResourceCard[] = [
  {
    name: 'Cursor',
    subtitle: 'IDE 原生 AI',
    description: '适合长代码库上下文理解、重构和问答，研发团队接入成本低。',
    href: 'https://www.cursor.com/',
    tags: ['IDE', '重构', '上下文感知'],
  },
  {
    name: 'Windsurf',
    subtitle: 'Flow 协作',
    description: '强调多文件修改、上下文连续性和开发流效率，适合高频编码场景。',
    href: 'https://windsurf.com/',
    tags: ['IDE', '多文件', '效率'],
  },
  {
    name: 'Cline',
    subtitle: 'VS Code Agent',
    description: '强调工具调用与文件系统操作，适合本地工程执行与原型验证。',
    href: 'https://cline.bot/',
    tags: ['VS Code', 'Tool Use', 'Agent'],
  },
  {
    name: 'Roo Code',
    subtitle: '多模式开发助手',
    description: '适合复杂代码库问答、计划与执行分离，便于团队沉淀开发套路。',
    href: 'https://roocode.com/',
    tags: ['VS Code', '模式化', '长任务'],
  },
  {
    name: 'Continue',
    subtitle: '开源插件',
    description: '便于企业自定义模型、提示词和策略，适合内部规范化接入。',
    href: 'https://www.continue.dev/',
    tags: ['开源', '插件', '企业可控'],
  },
  {
    name: 'Aider',
    subtitle: 'CLI 配对编程',
    description: '适合终端工作流、快速补丁和 Git 友好型修改。',
    href: 'https://aider.chat/',
    tags: ['CLI', 'Git', '轻量'],
  },
];

export const SKILL_CARDS: ResourceCard[] = [
  {
    name: 'Prompt 设计基线',
    description: '为需求澄清、代码生成、评审与文档编写维护统一提示模板，降低团队输出波动。',
    href: 'https://platform.openai.com/docs/guides/prompt-engineering',
    tags: ['Prompt', '模板化', '规范'],
  },
  {
    name: 'RAG / 知识注入',
    description: '围绕检索、切片、重排、引用和权限做内部知识问答能力建设。',
    href: 'https://python.langchain.com/docs/concepts/rag/',
    tags: ['RAG', '检索', '知识库'],
  },
  {
    name: 'Eval / 评测体系',
    description: '为模型、Agent 和 Coding 工具建立离线评测与线上回放，方便持续迭代。',
    href: 'https://artificialanalysis.ai/models',
    tags: ['Eval', '质量', '回归'],
  },
  {
    name: 'MCP / Tooling',
    description: '把内部系统、数据库、文档平台和 CI/CD 统一暴露为工具接口。',
    href: 'https://modelcontextprotocol.io/',
    tags: ['MCP', '工具化', '系统接入'],
  },
  {
    name: 'Guardrails / 安全控制',
    description: '针对权限、敏感数据、内容安全和操作确认做可审计的约束策略。',
    href: 'https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/overview',
    tags: ['安全', '审计', '策略'],
  },
  {
    name: 'Workflow 设计',
    description: '把单步对话升级成可追踪工作流，明确触发条件、分支和人工接管点。',
    href: 'https://www.langchain.com/langgraph',
    tags: ['Workflow', '人工接管', '可观测'],
  },
];

export const INFRA_HUBS: ResourceCard[] = [
  {
    name: 'Hugging Face',
    subtitle: '开源模型主站',
    description: '追踪模型、数据集、Demo 与推理服务，是开源生态的核心入口。',
    href: 'https://huggingface.co/',
    tags: ['模型仓库', '数据集', '生态入口'],
  },
  {
    name: 'ModelScope',
    subtitle: '魔搭社区 / 国内镜像友好',
    description: '适合国内团队获取模型、数据集与工具链，下载体验和本地化生态更友好。',
    href: 'https://www.modelscope.cn/',
    tags: ['国内镜像', '模型仓库', '数据集'],
  },
  {
    name: 'OpenRouter',
    subtitle: '统一模型路由',
    description: '适合比较多家模型能力、价格与调用流量，也方便接入统一 API 层。',
    href: 'https://openrouter.ai/',
    tags: ['中转站', '统一 API', '模型比较'],
  },
  {
    name: 'SiliconFlow',
    subtitle: '国产推理服务',
    description: '适合关注国产模型托管、API 中转与推理加速的研发团队。',
    href: 'https://siliconflow.cn/',
    tags: ['国产中转', '推理服务', '模型托管'],
  },
  {
    name: 'Replicate',
    subtitle: '模型即服务',
    description: '适合快速试用开源模型与生成式能力，验证 Demo 与产品想法。',
    href: 'https://replicate.com/',
    tags: ['推理服务', '开箱即用', 'Demo'],
  },
  {
    name: 'Ollama Library',
    subtitle: '本地模型分发',
    description: '适合本地部署、离线实验与开发环境快速切换模型。',
    href: 'https://ollama.com/library',
    tags: ['本地部署', '离线实验', '模型分发'],
  },
];

export const GITHUB_AI_KEYWORDS = [
  'ai',
  'llm',
  'agent',
  'rag',
  'gpt',
  'diffusion',
  'multimodal',
  'inference',
  'mcp',
  'embedding',
  'vision',
  'copilot',
];
