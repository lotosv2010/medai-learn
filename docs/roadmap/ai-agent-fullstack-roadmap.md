# AI Agent 全栈开发 Roadmap（Python 主线）

> **目标读者**：有 10 年前端 / Node.js 经验、Python 零基础，正在系统转型「AI Agent 全栈开发」的开发者（含本仓库作者本人）。
>
> **本文件的定位**：**唯一学习主线**。回答「按什么顺序学、每一阶段练什么、用什么语言 / 技术栈 / 架构 / 框架」。阶段大纲（`ai-phase-{NN}-*.md`）答「这一阶段每一篇怎么讲」；`python-learning-roadmap.md` 已冻结为篇目池与菜鸟教程覆盖映射的来源，不再维护。
>
> **更新时间**：2026-12-25（一致性修订：Python 版本统一为 3.13、阶段一实验项目标记为已建；后端定为三服务：`apps/api` 业务 API 阶段一 1.3 启动、`apps/agent` 阶段三末启动，原 `ai-engine` 改名 `agent`；仓库去 monorepo 工具链）｜ 2026-12-24（合并旧 AI 工程十阶段与 Python 七阶段路线，服务侧语言改为 Python 主线）

---

## 目录

- 一、导读
  - 1.0 一句话结论
  - 1.1 主线图与阶段依赖
  - 1.2 三条贯穿线
  - 1.3 与旧路线、脑图的关系
- 二、语言 / 技术栈 / 架构 / 框架选型基线
  - 2.1 语言
  - 2.2 技术栈
  - 2.3 架构
  - 2.4 框架
- 三、八个阶段
  - 阶段零：认知与上下文（已完成）→ 阶段一：Python 学习 → 阶段二：LLM API 与协议化交互 → 阶段三：RAG 与知识库应用 → 阶段四：Tool Calling 与 Mini Agent Loop → 阶段五：Agent 应用工程 → 阶段六：AI 产品化 → 阶段七：模型定制与部署（可选）→ 阶段八：前沿扩展（可选）
- 四、新旧编号映射
- 五、补充清单（脑图增量与结构缺口）
- 六、进度与下一步
- 七、维护说明

---

## 一、导读

### 1.0 一句话结论

**先把 Python 补齐（阶段一），再按脑图六阶段从「会调用」走到「能产品化」（阶段二~六）；微调 / 部署与前沿方向按需选做（阶段七、八）。** 旧 AI 路线的「认知地基」与「上下文工程」已用 TypeScript 完成 17 篇，作为阶段零资产保留，不重做、不翻译。

### 1.1 主线图与阶段依赖

```
阶段零 ──→ 阶段一 ──→ 阶段二 ──→ 阶段三 ──→ 阶段四 ──→ 阶段五 ──→ 阶段六
认知与上下文   Python      LLM API      RAG       Agent Loop   Agent 工程    AI 产品化
（已完成，TS）  （新起点）   （Python）   （Python）  （Python）    （Python）     （Python）
                                                              ╲            ╲
                                                               ╲            ╲→ 阶段七 模型定制与部署（可选）
                                                                ╲───────────→ 阶段八 前沿扩展（可选）
```

- **串行主线**：零 → 一 → 二 → 三 → 四 → 五 → 六。阶段零不产生新文章；阶段一是真正起点。
- **可选支线**：阶段七（微调 / 推理部署）依赖阶段三；阶段八（多模态 / 前端 AI 工程化 / 语音 / 深度研究 / FDE）无硬依赖，完成阶段二后随时可按需切入。
- **贯穿线**：工程贯穿线 / 生产与运营 / FDE 视角，不占阶段编号，见 1.2。

### 1.2 三条贯穿线

| 贯穿线 | 内容 | 从哪里开始生效 |
|---|---|---|
| **工程贯穿线** | 输入处理（防 Prompt 注入）/ 安全过滤 / 评测（Trace / Eval / Span，**进 CI**）/ 成本（Prompt Caching / 模型路由 / 批量） | 阶段三大纲起，每份阶段大纲固定一张「四行贯穿线约定表」 |
| **生产与运营** | 部署 / 监控 / 预算告警 / 审计留痕 / 迭代节奏 | 阶段六为主，阶段七补充部署形态 |
| **FDE 视角** | 每学一个技术点问三个问题：解决什么业务问题？客户愿为此付多少钱？我怎么证明它有效？ | 全程，见阶段六与阶段八的 FDE 实战 |

### 1.3 与旧路线、脑图的关系

- **旧 AI 路线**（十阶段，已合并进本文并删除；阶段一~三的三份大纲 `ai-phase-01-cognitive-foundation-outline.md`、`ai-phase-02-api-foundation-outline.md`、`ai-phase-03-context-engineering-outline.md` 已于 2026-12-24 删除，git 历史可查）：阶段一「认知地基」+ 阶段三「上下文工程」→ 本文**阶段零**；阶段二「应用底座」→ 阶段零已发 7 篇 TS 版，**阶段二**用 Python 重做核心实验；阶段四「RAG」→ **阶段三**；阶段五「Agent」+ 阶段六「框架整合」→ **阶段四、五**；阶段七「微调」+ 阶段八「部署」→ **阶段七**；阶段九「生产化」→ **阶段六**；阶段十「前沿扩展」→ **阶段八**。完整映射见第四章。
- **旧 Python 路线**（`python-learning-roadmap.md`，七阶段 41 篇，已冻结为篇目池）：阶段 01~04、05-01~03、06-01~03 共 33 篇 → 本文**阶段一**；05-04~07 与 07-01/02 拆入**阶段二~七**。
- **外部脑图**（`docs/roadmap/assets/mindmap-ai-agent-fullstack.jpg`，「AI Agent 全栈开发 Roadmap」）：阶段一~六与本文阶段一~六同名同序；脑图的「工程贯穿线」「生产与运营」为本文两条贯穿线的来源；脑图增量知识点见第五章。

---

## 二、语言 / 技术栈 / 架构 / 框架选型基线

> 这一章回答「除了路线之外，用什么」。每条选型都带「为什么」与「本机约束下的降级路径」。

### 2.1 语言：Python 服务侧主线，TypeScript 前端侧保留

| 层 | 语言 | 切换点 | 说明 |
|---|---|---|---|
| AI 服务（RAG / Agent / MCP Server / 评估） | **Python** | **阶段一起** | 多智能体生态（LangGraph / CrewAI / AutoGen）、RAG 评估（Ragas）、微调与推理（PyTorch / vLLM）在 Python 侧明显更成熟 |
| 后端 API（处方 / 用户 / 会话） | **Python** | **阶段一起** | 独立服务 `apps/api`（FastAPI），阶段一 1.3 收口时首次启动；与 `apps/agent` 之间只在「业务动作触发 AI」时互相调用 |
| 前端 / 流式 UI / 生成式 UI | **TypeScript** | 不变 | `apps/web` Next.js 15 + React 19；阶段八「前端 AI 工程化」是前端唯一保留的深入方向 |
| 阶段零资产 | TypeScript | 已完成 | 17 篇文章；实验代码已从仓库删除（归档在 git 历史），不翻译 |

**与 Python 语言学习的关系**：Python 语言本身（语法、asyncio、FastAPI、Pydantic、pytest、uv）全部在**阶段一**完成；阶段二起不再教 Python，只教 AI。

### 2.2 技术栈基线

| 层 | 基线 | 落点 | 本机约束与降级 |
|---|---|---|---|
| 运行时 | Python 3.13 + **uv**（虚拟环境 / 依赖 / 运行）、**ruff**（lint + format）、**mypy** 严格模式、**pytest** | 阶段一 01-01 起落地 | 本机由 uv 管理 Python 3.13.12 / uv 0.10.10 |
| Web 框架 | **FastAPI**（ASGI、`StreamingResponse` 做 SSE、`Depends` 依赖注入、自动 OpenAPI） | 阶段一 1.3 | — |
| 数据校验 | **Pydantic v2**（替代 Zod 的角色） | 阶段一 1.3 | — |
| 数据库 | PostgreSQL 16 + pgvector；**SQLAlchemy 2.0 async** + Alembic | 阶段一 1.3 学用法，阶段三用起来 | 本地 PG 无 vector 扩展 → SQLite / 内存 + Python 余弦（沿用阶段零记忆系统实验的降级先例） |
| 缓存 / 会话 | Redis 7（redis-py async） | 阶段一 1.3 学，阶段五用 | 无 Docker → 进程内 dict（沿用 `InMemoryStore` 先例） |
| HTTP 客户端 | **httpx**（同步 + 异步） | 阶段一 1.2 | — |
| LLM SDK | **openai Python SDK**（DeepSeek / 通义兼容）；结构化输出用 **PydanticAI / Instructor** | 阶段二 | — |
| Embedding | Ollama `qwen3-embedding:0.6b`（1024 维） | 沿用阶段零 06 篇结论 | 本机已跑通 |
| Chat 模型 | DeepSeek 主线；通义作 `json_schema` 对照；Anthropic / OpenAI 作机制对比 | 沿用阶段零起约定 | — |
| Agent 编排 | 手写 ReAct 循环 → **LangGraph**（Python） | 阶段四手写，阶段五上框架 | — |
| MCP | **FastMCP**（`mcp` Python SDK 官方推荐的服务端写法） | 阶段五 | — |
| 可观测 | JSONL trace（实验级）→ **OpenTelemetry** + Langfuse | 阶段六 | — |
| 评估 | 自建 harness → **Ragas**（RAG）/ LLM as Judge | 阶段三建测试集，阶段六成体系 | — |
| 部署 | **uvicorn**（ASGI 服务器）+ Nginx；Ollama 本地推理；vLLM 需 GPU 时走远程 | 阶段一 1.3 学部署，阶段七深入 | 无 Docker → 宿主机直装，Dockerfile 只写不强制构建 |
| PDF 解析 | MinerU（本地 Python）/ LlamaParse API / Unstructured | 阶段三 | 扫描件 OCR 走 API |

### 2.3 架构：三服务拆分 + 学习线 / 产品线分离

**服务边界**：

| 服务 | 职责 | 语言 | 首次启动时机 |
|---|---|---|---|
| `apps/web` | 前端 + BFF（Next.js Route Handler 做鉴权 / 会话 / 转发：业务请求到 api，AI 对话流到 agent） | TypeScript | 阶段八「前端 AI 工程化」，或更早按需 |
| `apps/api` | 业务 API（药品 / 说明书 / 处方 / 用户 / 会话）：CRUD、JWT、限流；「业务动作触发 AI」时调用 agent | Python | **阶段一 1.3 收口时首次启动**（搬入 `druglabel_api`） |
| `apps/agent` | RAG / Agent / MCP Server / 评估——AI 能力核心；对 web 暴露 `/chat` SSE，对 api 暴露内部接口 | Python | **阶段三末首次启动** |

**服务间调用**：`web → api`、`web → agent` 两条主链路；`api → agent` 只在业务动作触发 AI 时发生（如处方提交触发相互作用检查），agent 不反向调用 api。三个服务各自是独立 uv / pnpm 项目，不共享虚拟环境；`Drug` / `Instruction` / `Prescription` 数据模型在阶段六之前允许 api 与 agent 各持一份 Pydantic schema，被 ≥2 个服务复用后再抽共享包。

**五条原则**：

1. **学习线与产品线分离**。`labs/python/` 实验目录（共用一个 uv 项目）是一次性实验：允许降级、允许硬编码、不进 mypy / ruff 强制门槛。`apps/api` 与 `apps/agent` 是产品线：过 ruff + mypy 严格 + pytest，带 README。
2. **阶段末搬迁**。每个阶段收尾时，把该阶段**被 ≥2 个实验复用**或**需要被前端调用**的模块整理进对应产品线目录（带类型注解、测试），实验目录保留作复现证据。阶段一 1.3 搬 `druglabel_api` 进 `apps/api`；阶段三搬 `src/rag/` 进 `apps/agent`，阶段四搬 `src/agent/`，阶段五搬 `src/mcp/`，阶段六搬 `src/evals/`。
3. **服务内先单体**。`api` 与 `agent` 各自先单进程 FastAPI，不急着拆 Worker；出现「长任务阻塞请求」时再引入后台任务（ARQ / Celery，阶段一 1.3 已学），worker 挂在 agent 下。
4. **状态归属先定**。会话状态 → 进程内 → Redis；长期记忆 → pgvector（降级 SQLite）；工作流 / 运行状态 → DB 表（阶段四）；长任务可恢复 → Durable Execution（阶段五了解）。
5. **工具边界先定**。只读 / 写操作分离；内嵌函数 → MCP Server 外置的触发条件是「被第二个 Host 复用」（阶段五）。

### 2.4 框架选型

**两条规则**：① **先手写、后框架**——阶段二手写流式与结构化输出，阶段三手写 RAG 链路，阶段四手写 ReAct 循环；阶段五再上 LangGraph。只有亲手写过一遍，框架出问题时才知道往哪查。② **最多两个深入**（LangGraph + FastMCP），其余只到「了解 / 对照」。

| 框架 | 定位 | 深度 | 落点 |
|---|---|---|---|
| openai Python SDK + httpx + Pydantic（手写） | 底层 | **必做** | 阶段二、三 |
| **LangGraph**（Python） | Agent 编排主线 | **深入** | 阶段五 |
| **FastMCP**（`mcp` Python SDK） | 工具协议 | **深入** | 阶段五 |
| Vercel AI SDK | 前端侧流式 / 生成式 UI | 深入（前端唯一） | 阶段八 |
| OpenAI Agents SDK（Python） | 对照（脑图列首位） | 对照 | 阶段五 |
| LangChain | 概念通识（Chain / Agent / Retriever） | 了解 | 阶段五 |
| CrewAI / AutoGen | 多 Agent 对照 | 了解 | 阶段五 |
| LlamaIndex | RAG 对照 | 了解 | 阶段三 |

---

## 三、八个阶段

> 每阶段只写到**模块级**，不定文章篇目——篇目在该阶段开工前由对应阶段大纲定稿（遵守「学完一个阶段才定下一阶段大纲」）。

### 阶段零：认知与上下文（已完成，TS 资产）

> **定位**：学前已完成的认知层。新文章从阶段一产出，本阶段**不重做、不翻译成 Python**。

**包含**：
- 旧 AI 路线阶段一「认知地基」5 篇（`docs/articles/00 AI/01 认知地基/`）：LLM 本质、Token / 上下文窗口、能力边界、采样参数与推理模型、模型选型与成本
- 旧 AI 路线阶段二「应用底座」7 篇（`02 应用底座/`）：多模型接入与降级链、SSE 服务端、前端接流式、结构化输出、Function Calling、Embedding、并发与 SDK 收口——**这 7 篇的概念在阶段二用 Python 重做，文章不重写**
- 旧 AI 路线阶段三「上下文工程」5 篇（`03 上下文工程/`）：Prompt 资产化、上下文组装、上下文压缩、记忆系统、Prompt Caching
- 脑图阶段一「AI 辅助开发工作流」：编码工具、项目配置层、MCP & Skills、TDD with AI——《00 AI 工具与职业发展》5 篇 + 仓库日常实践（CLAUDE.md、hooks、skills）已覆盖，不单独写文章

**待补**：阶段三第 06 篇「长上下文策略」，不阻塞阶段一。

**产出物**：模型选型 + 成本估算备忘录；多模型网关骨架；带记忆与缓存的对话系统

**状态**：✅ 17/18 篇（06 待补）

---

### 阶段一：Python 学习

> **目标**：把 Python 补齐到「能写带类型注解、可测试、可部署的后端与 AI 应用」。有 JS/TS 基础，语法求快，重点放 Python 独有机制与工程化。

**来源**：旧 Python 路线阶段 01~04、05-01~03、06-01~03（共 33 篇，06-04 PyQt 改为了解不计篇）

**前置依赖**：无（阶段零是认知前置，不是代码前置）

**核心模块**：

| 子阶段 | 模块 | 来源篇目 | 阶段产出物 |
|---|---|---|---|
| 1.1 基础语法与运行时 | 环境 / uv / 工具链、基础语法、数据结构、函数、模块、异常、OOP、类型注解入门；迭代器 / 生成器、闭包 / 装饰器、类型系统进阶、dunder / MRO / 描述符、正则与标准库、对象模型 / GC / GIL | python 01（9）+ 02（6） | 药品说明书文本清洗 CLI；手写描述符 ORM |
| 1.2 并发与系统编程 | threading / GIL、multiprocessing、**asyncio**（`TaskGroup` / `Semaphore` / `timeout`）、httpx、subprocess / CLI、通知与定时任务 | python 03（6） | 带限流 / 取消的异步说明书处理管道 |
| 1.3 Web 后端与数据库 | Flask / FastAPI / Django 选型、**FastAPI + Pydantic + 依赖注入**、SQLAlchemy 2 async + Alembic、Redis、JWT 认证 + SSE、uvicorn / Nginx 部署、后台任务 | python 04（6） | 处方 / 药品 API 服务 |
| 1.4 数据处理 | 爬虫（Playwright）、**NumPy / Pandas**、可视化 | python 05-01~03（3） | 药品数据清洗统计 |
| 1.5 工程化与测试 | uv / pyproject / src layout / CI、**pytest**、日志 / 配置 / 性能剖析 | python 06-01~03（3，06-04 PyQt 改为了解不计篇） | 可安装的 Python 包 + 测试 + CI |

**实验目录**：`labs/python/`（全系列共用一个 uv 项目，一篇一本 Jupyter notebook 落 `notebooks/`；不进 typecheck；已建）

**文章归档**：`docs/articles/14 python/{子阶段名}/`

**建议周期**：9~11 周

**状态**：⬜ 0/33（大纲已定稿 `docs/plans/12 python-learning-series-outline.md`；实验 uv 项目 `labs/python/` 已建）

---

### 阶段二：LLM API 与协议化交互

> **目标**：用 Python 把阶段零已掌握的「调用四件事」（多模型接入、流式、结构化输出、Embedding）重做一遍，重点写**与 TS 版的差异与迁移**，不重复讲概念。

**来源**：旧 AI 路线阶段二 7 个模块（概念）+ 旧 Python 路线 05-04（OpenAI SDK）

**前置依赖**：阶段零（概念）、阶段一（Python）

**核心模块**：
- **2.1 接入与流式**：openai SDK + httpx 异步流式；FastAPI `StreamingResponse` 做 SSE（替代 `node:http`）；心跳、断线、背压
- **2.2 结构化输出**：Pydantic 模型 → `response_format` / 工具定义；PydanticAI / Instructor 与 Zod 的对照；参数幻觉拦截
- **2.3 降级链与并发**：asyncio `TaskGroup` / `Semaphore` / `timeout` 实现限流、退避、熔断；与阶段零 TS 版逐项对照
- **2.4 聚合与路由**（脑图增量）：OpenRouter 聚合接入（了解）；模型路由双维度复习
- **2.5 Embedding**：Ollama 本地模型在 Python 侧调用（阶段零 06 篇已讲原理，此处只做迁移）

**脑图增量**：OpenRouter 聚合接入

**实验目录**：`labs/python/`（共用项目，notebook 按篇编号）

**文章归档**：`docs/articles/00 AI/02 应用底座/`（Python 补篇以 `YYYY-MM-DD-py-{slug}.md` 命名，与已有 7 篇 TS 版共存）

**产出物**：Python 版多模型网关（流式 + 结构化 + 降级链）

**状态**：⬜ 未开始

---

### 阶段三：RAG 与知识库应用

> **目标**：掌握「让模型基于外部知识回答」的完整链路，产出第一个可见成果：药品说明书 RAG 问答。

**来源**：旧 AI 路线阶段四 7 个模块 + 旧 Python 路线 05-05（LangChain / LlamaIndex / Ragas 部分）

**前置依赖**：阶段一（SQLAlchemy / async）、阶段二（Embedding / 结构化）

**核心模块**：
- **3.1 RAG 原理与架构**：完整链路；RAG vs 微调
- **3.2 文档分块**：固定 / 语义边界 / 滑动窗口；按说明书章节切块保留标题锚点
- **3.3 向量存储**：pgvector（降级 SQLite + 余弦）；HNSW / IVFFlat 了解；元数据过滤
- **3.4 检索优化**：Top-K 调参、混合检索 + RRF、重排序、Contextual Retrieval / ColBERT / Late Chunking（了解）；排查顺序
- **3.5 高级 RAG**：HyDE / Self-RAG / GraphRAG / Agentic RAG / 多路召回
- **3.6 文档解析与数据工程**：PDF / OCR / 表格还原（MinerU / LlamaParse）；结构化抽取；增量索引；数据版本
- **3.7 多租户与知识库隔离**：`tenant_id` 强制过滤、索引隔离
- **3.8 框架对照**（来自 python 05-05）：LangChain Retriever、LlamaIndex 与手写链路的对比
- **工程贯穿线首次生效**：本阶段大纲须含「四行贯穿线约定表」（输入处理 / 安全 / 评测 / 成本）

**脑图增量**：Embedding 向量检索（引用阶段零）、混合检索 + 重排序

**实验目录**：`labs/python/`（共用项目，notebook 按篇编号）

**文章归档**：`docs/articles/00 AI/04 RAG/`

**产出物**：药品说明书 RAG 问答；**阶段末首个版本搬进 `apps/agent/src/rag/`**

**状态**：⬜ 未开始

---

### 阶段四：Tool Calling 与 Mini Agent Loop（核心必做）

> **目标**：从「单次问答」跨越到「能自己决定做什么、调用工具、多步完成任务」。

**来源**：旧 AI 路线阶段二 2.3（单次 Function Calling，已发 TS 版）+ 阶段五 5.1~5.3

**前置依赖**：阶段二（结构化输出）、阶段三（检索工具）

**核心模块**：
- **4.1 Agent 三要素**：模型 + 工具 + 循环；Agent vs Chatbot
- **4.2 工具定义与执行**：Pydantic 工具 Schema；只读 / 写操作分离；参数校验与幻觉拦截
- **4.3 ReAct 循环**：Thought → Action → Observation；工具结果回填；`finish_reason` 判断「停了还是没停」
- **4.4 停止条件**：最大步数、预算上限、重复调用检测；**非工具分支**（模型直接回答时如何退出）
- **4.5 错误处理**：工具失败、API 超时、结果回传格式错误
- **4.6 Human-in-the-Loop**：关键决策点暂停、人工审批后继续（医疗场景必需）
- **4.7 断点续跑**：状态持久化与幂等性
- **4.8 Sub-Agent 唤醒**（脑图增量，了解）：主 Agent 把子任务交给子 Agent 的最小实现

**脑图增量**：Agent 三要素、非工具分支、Sub-Agent

**实验目录**：`labs/python/`（共用项目，notebook 按篇编号）

**文章归档**：`docs/articles/00 AI/05 Agent/`

**产出物**：手写 ReAct 循环的用药咨询 Agent（含步数上限与异常兜底）；**阶段末搬进 `apps/agent/src/agent/`**

**状态**：⬜ 未开始

---

### 阶段五：Agent 应用工程

> **目标**：把单 Agent 做成可维护、可观测、可扩展的 Agent 系统，并理解 Workflows 与 Agent 的边界。

**来源**：旧 AI 路线阶段五 5.4~5.8 + 阶段六「框架整合」+ 旧 Python 路线 05-05（FastMCP / LangGraph 部分）

**前置依赖**：阶段四

**核心模块**：
- **5.1 Workflows vs Agent**（脑图增量，面试高频）：预定义流程 + LLM 节点 vs LLM 自主决策；生产环境通常优先前者
- **5.2 多 Agent 系统**：Supervisor（推荐起步）/ Peer-to-Peer；LangGraph 实现；路由死锁与最大跳转次数
- **5.3 MCP 协议**：Tools / Resources / Prompts；Host / Client / Server；stdio 与 Streamable HTTP；**用 FastMCP 写 MCP Server**，用 Claude Code 作 Host 验证
- **5.4 记忆管理**（脑图增量）：短期 / 长期 / 工作流状态三层；与阶段零「记忆系统」篇的衔接
- **5.5 长任务与可恢复**（脑图增量，了解）：Durable Execution；长时间运行的任务如何中断恢复
- **5.6 安全与护栏**：输入 / 工具 / 输出 / 预算四层护栏；**工具层 SSRF / 越权防护**（脑图增量，必做）；MCP Server 暴露等于开放内部能力
- **5.7 可观测与调试**：Trace 全链路回放、失败归因四分类、黄金任务集、工具 Mock
- **5.8 架构演进**（了解）：Computer Use / Browser Use、**ACP（Agent Client Protocol）**与 A2A 并列、**Agents Skills 渐进式披露**
- **5.9 框架对照**：LangGraph（深入）vs OpenAI Agents SDK（对照）vs CrewAI / AutoGen（了解）

**脑图增量**：Workflows vs Agent、记忆管理三层、Durable Execution、SSRF / 越权、ACP、Agents Skills

**实验目录**：`labs/python/`（共用项目，notebook 按篇编号）

**文章归档**：`docs/articles/00 AI/06 框架整合/`

**产出物**：LangGraph 多智能体会诊；FastMCP 工具服务；**阶段末搬进 `apps/agent/src/mcp/` 与 `src/agent/`**

**状态**：⬜ 未开始

---

### 阶段六：AI 产品化

> **目标**：把 Demo 变成「可度量、可监控、可兜底、成本可控、合规」的生产系统。

**来源**：旧 AI 路线阶段九 5 个模块 + 旧 Python 路线 07-01（生产架构 / OTel / 合规）+ 07-02（综合项目）

**前置依赖**：阶段三、四、五

**核心模块**：
- **6.1 评估体系 Evals**：离线 / 在线、LLM as Judge（医疗场景需人工抽样校准）、Ragas、测试集构建、**评测进 CI（Eval Gate）**（工程贯穿线，必做）
- **6.2 可观测性**：日志 / 指标 / 追踪（OpenTelemetry + Langfuse）；「检索 → 模型 → 工具 → 生成」链路耗时分布
- **6.3 安全**：Prompt Injection（直接 / 间接）、分层防御、OWASP LLM Top 10、System Prompt 泄露
- **6.4 成本控制**：Token 构成、模型分级路由、语义缓存、上下文精简、预算告警
- **6.5 数据隐私与合规**：PII / PHI 脱敏、数据不出境、留存策略、医疗 AI 合规红线、审计留痕
- **6.6 LLM 中间件 / 路由与会话状态**（脑图增量）：多租户、会话状态归属、中间件层职责
- **6.7 综合项目收口**（来自 python 07-02）：把 FastAPI、SQLAlchemy、Redis、RAG、Agent、OTel、CI 串成一个「药品说明书问答 + 用药咨询」后端

**脑图增量**：LLM 中间件 / 路由、会话状态；Edge AI 脑图自注「未定义」暂不落点

**实验目录**：`labs/python/`（共用项目，notebook 按篇编号）

**文章归档**：`docs/articles/00 AI/09 生产化/`

**产出物**：带评估 / 监控 / 安全 / 成本控制的生产级医疗 AI 服务；**阶段末搬进 `apps/agent/src/evals/`**，并给 `apps/api` 补齐与 agent 的超时 / 重试 / 熔断

**状态**：⬜ 未开始

---

### 阶段七：模型定制与部署（可选支线）

> **目标**：理解「什么时候该微调」，跑通一次 LoRA 闭环；把模型「跑起来、跑得动、跑得省」。无 GPU 时只做 Ollama 本地跑通 + 远程 API，微调只讲原理。

**来源**：旧 AI 路线阶段七 + 阶段八 + 旧 Python 路线 05-06（PyTorch / Transformers）+ 05-07（Ollama / vLLM）

**前置依赖**：阶段三（微调决策需要 RAG 对照）

**核心模块**：
- **7.1 微调决策**：微调 vs RAG vs Prompt
- **7.2 微调原理**：LoRA / QLoRA、SFT、DPO（了解）
- **7.3 数据准备**：指令 - 回答对、质量 > 数量
- **7.4 工具链**：PyTorch 基础、Transformers、LLaMA-Factory / Unsloth
- **7.5 推理优化**：GGUF / GPTQ / AWQ 量化、KV Cache、Batching、投机解码（了解）
- **7.6 推理框架**：Ollama（开发）/ vLLM（生产 GPU）/ llama.cpp / SGLang
- **7.7 部署形态**：本地、云端、容器化、API 网关、端侧浏览器推理（Transformers.js / WebLLM）

**实验目录**：`labs/python/`（共用项目，notebook 按篇编号）

**文章归档**：`docs/articles/00 AI/07 模型定制/` + `08 部署与推理优化/`

**产出物**：Ollama 本地跑通开源模型并用 OpenAI 兼容接口接入应用；LoRA 微调闭环（有 GPU 时）

**状态**：⬜ 可选

---

### 阶段八：前沿扩展（可选）

> **目标**：建立差异化竞争力，尤其是前端强相关方向。

**来源**：旧 AI 路线阶段十 6 个模块

**前置依赖**：无硬依赖（建议完成阶段二）

**核心模块**：
- **8.1 多模态（视觉）**：截图生成代码、文档理解、多模态检索（ColPali 了解）
- **8.2 前端 AI 工程化 ★**（TypeScript，前端唯一深入方向）：React 19 流式渲染、生成式 UI、Vercel AI SDK、AI 交互 UX
- **8.3 Agentic Coding**：Claude Code / Cursor；Prompt / Context / Harness / Loop 四层；各编码工具配置文件对照（CLAUDE.md / cursor.rules / .clinerules / .windsurfrules / copilot-instructions.md）
- **8.4 FDE 实战 ★**：POC 快速验证、方案包装、交付边界、行业 Know-how
- **8.5 实时语音与多模态交互**：ASR → LLM → TTS、Realtime API、Barge-in、WebRTC
- **8.6 AI 搜索与深度研究**：Search API、多步研究 Agent、引用溯源

**实验目录**：`labs/python/`（共用项目，notebook 按篇编号）（Python 部分）；前端 TS 实验按阶段八大纲约定

**文章归档**：`docs/articles/00 AI/10 前沿扩展/`

**产出物**：1~2 个差异化 demo，其中一个包装成 POC

**状态**：⬜ 可选

---

## 四、新旧编号映射

> 旧 `docs/articles/00 AI/` 文件夹编号（01~10）是**已发布文章的归档路径**，不随新阶段编号重命名。阶段一 Python 大纲放在 `docs/plans/`（`12 python-learning-series-outline.md`，与其他系列大纲同级）；阶段二起的大纲仍用 `ai-phase-{NN}-{英文 slug}-outline.md` 命名，避免与旧大纲撞名。

| 新主线阶段 | 阶段大纲 | 实验目录 | 文章目录 | 旧 AI 路线 | 旧 Python 路线 |
|---|---|---|---|---|---|
| 阶段零 认知与上下文 | 三份阶段大纲已于 2026-12-24 删除（git 历史可查） | 已删除（git 历史可查） | `00 AI/01 认知地基/`、`02 应用底座/`、`03 上下文工程/` | 旧 AI 路线阶段一、二、三（已合并） | — |
| 阶段一 Python 学习 | `docs/plans/12 python-learning-series-outline.md`（已定稿，33 篇） | `labs/python/` | `14 python/{子阶段}/` | — | 01、02、03、04、05-01~03、06-01~03 |
| 阶段二 LLM API 与协议化交互 | `ai-phase-02-llm-api-python-outline.md`（待建） | `labs/python/` | `00 AI/02 应用底座/`（`py-` 前缀补篇） | 阶段二（概念） | 05-04 |
| 阶段三 RAG 与知识库应用 | `ai-phase-03-rag-outline.md`（待建） | `labs/python/` | `00 AI/04 RAG/` | 阶段四 | 05-05（RAG / Ragas 部分） |
| 阶段四 Tool Calling 与 Mini Agent Loop | `ai-phase-04-agent-loop-outline.md`（待建） | `labs/python/` | `00 AI/05 Agent/` | 阶段二 2.3 + 阶段五 5.1~5.3 | — |
| 阶段五 Agent 应用工程 | `ai-phase-05-agent-engineering-outline.md`（待建） | `labs/python/` | `00 AI/06 框架整合/` | 阶段五 5.4~5.8 + 阶段六 | 05-05（FastMCP / LangGraph 部分） |
| 阶段六 AI 产品化 | `ai-phase-06-production-outline.md`（待建） | `labs/python/` | `00 AI/09 生产化/` | 阶段九 | 07-01、07-02 |
| 阶段七 模型定制与部署 | `ai-phase-07-model-deploy-outline.md`（待建） | `labs/python/` | `00 AI/07 模型定制/` + `08 部署与推理优化/` | 阶段七、八 | 05-06、05-07 |
| 阶段八 前沿扩展 | `ai-phase-08-frontier-outline.md`（待建） | `labs/python/` | `00 AI/10 前沿扩展/` | 阶段十 | — |

---

## 五、补充清单

### A. 脑图有、两份旧路线都没有的知识点

| 知识点 | 落点 | 深度 | 状态 |
|---|---|---|---|
| OpenRouter 聚合接入 | 阶段二 2.4 | 了解 | 待补 |
| Agents Skills 渐进式披露 | 阶段五 5.8 | 了解 | 待补 |
| ACP（Agent Client Protocol）接入 | 阶段五 5.8（与 A2A 并列） | 了解 | 待补 |
| Durable Execution / 可恢复长任务 | 阶段五 5.5（了解）、阶段六 | 了解 | 待补 |
| 工具层 SSRF / 越权防护 | 阶段五 5.6 + 阶段六 6.3 | **必做** | 待补 |
| 评测进 CI（Eval Gate） | 工程贯穿线 → 阶段六 6.1 | **必做** | 待补 |
| 各编码工具配置文件对照 | 阶段八 8.3 | 了解 | 待补（阶段零已有实践） |
| Workflows vs Agent | 阶段五 5.1 | 必做 | 旧路线有「Agentic Workflow vs Autonomous Agent」，升级为独立模块 |
| 记忆管理三层 | 阶段五 5.4 | 必做 | 旧路线 3.4 已发，此处扩展到工作流状态 |

### B. 新主线暴露的结构缺口（已处理）

| 缺口 | 处理 |
|---|---|
| 旧 AI 阶段一「认知地基」+ 阶段三「上下文工程」无处安放 | 收进阶段零，已完成资产不重做 |
| 阶段三第 06 篇「长上下文策略」未写 | 归阶段零待补，不阻塞阶段一 |
| Python 路线 05 非 AI 部分（爬虫 / NumPy / Pandas / 可视化） | 收进阶段一 1.4「数据处理」 |
| Python 路线 07-03（量化 / Markdown） | 可选，不进主线 |
| Python 路线 06-04（PyQt 桌面） | 了解，不计入 33 篇 |
| 业务 API 与 AI 服务拆分 | 定为两个 Python 服务：`apps/api`（阶段一 1.3 启动）与 `apps/agent`（阶段三末启动，原 `ai-engine` 改名）；2026-12-25 定稿，三服务架构 |
| 三套编号（大纲 / 实验目录 / 文章文件夹）冲突 | 第四章映射表，旧路径冻结 |

### C. 旧路线里保留的内容

- 端侧浏览器推理（Transformers.js / WebLLM）→ 阶段七 7.7
- AI 搜索与深度研究 → 阶段八 8.6
- L1 / L2 / L3 能力对照 → 见下表（映射到新八阶段）
- 两条学习节奏 → 见下

**L1 / L2 / L3 能力对照（新八阶段版）**：

| 能力层级 | 覆盖阶段 | 关键技能 | 掌握标准 |
|---|---|---|---|
| **L1 AI 应用工程师** | 零、一、二、三、六 | Python 工程、API 集成、流式、结构化、RAG、评估、安全合规 | 能独立交付一个可运行、成本可控、合规的 AI 应用 |
| **L2 AI Agent 开发者** | 四、五 | Tool Use、ReAct、多 Agent、MCP、护栏、HITL、Trace 调试、LangGraph | 能设计并实现复杂 Agent 工作流，并能定位与修复其失败 |
| **L3 FDE / 解决方案** | 八 8.4 + 贯穿 | POC、方案包装、交付管理、行业 Know-how、ROI 测算 | 能独立完成「需求 → 方案 → 演示 → 交付」闭环 |

**两条学习节奏**：
- **快速上手线**（先拿正反馈）：阶段一 1.1~1.3 → 阶段二 → 阶段三 → 阶段四。跳过 1.4 数据处理与 1.5 工程化深化，先把「能用」跑通。
- **系统进阶线**（全面完整）：零 → 一 → 二 → 三 → 四 → 五 → 六，七、八按需。

---

## 六、进度与下一步

| 阶段 | 状态 | 备注 |
|---|---|---|
| 阶段零 | ✅ 17/18 | 06 长上下文待补 |
| 阶段一 Python | ⬜ 0/33 | 大纲已定稿（`docs/plans/12 python-learning-series-outline.md`）；实验 uv 项目 `labs/python/` 已建 |
| 阶段二~六 | ⬜ 未开始 | 大纲按「学完一阶段定下一阶段」逐份定稿 |
| 阶段七、八 | ⬜ 可选 | — |

**下一步两件事**：
1. 建实验 uv 项目 `labs/python/`（`uv init` + ruff + mypy 最小配置 + JupyterLab + 第一本 notebook）——已完成
2. 开始阶段一 1.1 学习

---

## 七、维护说明

- 本文是唯一主线，只在「选型变化」或「某阶段大纲定稿」时更新。
- 阶段内容的唯一来源是本文第三章（模块级）；篇目级内容的唯一来源是各阶段大纲。两者不互相复述。
- 旧十阶段路线 `ai-agent-learning-roadmap.md` 已合并进本文并删除，阶段一~三的三份大纲已于 2026-12-24 删除（git 历史可查）；`python-learning-roadmap.md` 已冻结，只作篇目池与菜鸟教程覆盖映射；它们与新主线冲突之处以本文为准。
- 脑图原图 `docs/roadmap/assets/mindmap-ai-agent-fullstack.jpg` 为本文阶段命名的来源。

*维护说明：随业界演进持续更新（如新的协议、推理框架、最佳实践）。与阶段大纲（`ai-phase-{NN}-*.md`）分工：本文答「按什么顺序学什么、用什么」，阶段大纲答「这一阶段每一篇怎么讲」。*
