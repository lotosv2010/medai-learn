# Python 学习路线 · 逐篇提示词索引

> **本目录是什么**：`docs/roadmap/python-learning-roadmap.md` 七阶段 41 篇候选篇目的「学习 + 写作」两段式提示词，一篇一文件。每篇开工时复制对应文件的「学」段到 Claude Code 对话里学习、跑实验；实验跑通后复制「写」段发布文章。
>
> **与 `docs/prompts/prompt.md` 的分工**：`prompt.md` 是已学知识整理系列的滚动覆盖式提示词（一次只存一篇）；本目录服务 Python 新学路线，按篇拆分、长期保留。
>
> **单一来源声明**：篇目、知识点以 `docs/roadmap/python-learning-roadmap.md` 为准。本目录的提示词是 roadmap 的快照——两者冲突时先改 roadmap，再改提示词；阶段开工定稿大纲时若拆 / 并篇，同步增删本目录文件并更新下方对应表。

## 怎么用（三步）

1. **开工前置**：打开本阶段第 01 篇，按其「〇、开工前置」把本阶段全部提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-{NN}-{slug}-outline.md`（骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`）。大纲落定前不写文章。
2. **学**：复制该篇「一、「学」段」到对话。导师会按「讲原理 → JS/TS 对照三列表 → 跑实验（`uv run`）→ 记录真实输出 → 自测面试题 → 回填 progress.json」六步带你做完。**这一段不写文章。**
3. **写**：实验跑通、实验 README 记录了真实输出后，复制「二、「写」段」到对话，`/publish` 会以实验输出为唯一事实来源生成公众号文章，输出到 `docs/articles/14 python/{NN} {阶段名}/`。

顺序不能反：**没有真实实验输出，不写文章。**

## 学习顺序

01 → 02 → 03 → 04 → 05 → 06 → 07 为主线。阶段 05 的 PyTorch / LLM 部署与阶段 06 工程化可在 04 完成后并行；07 依赖 04、05、06。

## 阶段与目录对照

| 阶段 | 阶段名 | 篇数 | phase-slug | 实验目录 | 阶段大纲 | 文章目录 |
|------|--------|------|-----------|---------|---------|---------|
| 01 | 基础语法与开发环境 | 9 | `basics` | `labs/python/phase01-basics/` | `docs/roadmap/python-phase-01-basics-outline.md` | `docs/articles/14 python/01 基础语法与开发环境/` |
| 02 | 进阶特性与运行时 | 6 | `advanced` | `labs/python/phase02-advanced/` | `docs/roadmap/python-phase-02-advanced-outline.md` | `docs/articles/14 python/02 进阶特性与运行时/` |
| 03 | 并发与系统编程 | 6 | `concurrency` | `labs/python/phase03-concurrency/` | `docs/roadmap/python-phase-03-concurrency-outline.md` | `docs/articles/14 python/03 并发与系统编程/` |
| 04 | Web 后端与数据库 | 6 | `web-backend` | `labs/python/phase04-web-backend/` | `docs/roadmap/python-phase-04-web-backend-outline.md` | `docs/articles/14 python/04 Web 后端与数据库/` |
| 05 | 数据采集、分析与 AI 生态 | 7 | `data-ai` | `labs/python/phase05-data-ai/` | `docs/roadmap/python-phase-05-data-ai-outline.md` | `docs/articles/14 python/05 数据采集、分析与 AI 生态/` |
| 06 | 工程化、测试与桌面 | 4 | `engineering` | `labs/python/phase06-engineering/` | `docs/roadmap/python-phase-06-engineering-outline.md` | `docs/articles/14 python/06 工程化、测试与桌面/` |
| 07 | 生产化与综合项目 | 3 | `production` | `labs/python/phase07-production/` | `docs/roadmap/python-phase-07-production-outline.md` | `docs/articles/14 python/07 生产化与综合项目/` |

## 41 篇对应表

状态：⬜ 未开工 ｜ 🚧 学完待写 ｜ ✅ 已发布（发布后把状态改掉，并把文章路径补在备注列）

### 阶段 01 · 基础语法与开发环境

| 篇号 | 标题 | 提示词文件 | 实验 | 状态 |
|------|------|-----------|------|------|
| 01-01 | Python 简介、环境搭建与开发工具 | `python-01-01-env-and-toolchain.md` | `phase01-basics/01-env-and-toolchain/` | ⬜ |
| 01-02 | 基础语法：注释、变量、运算符、输入输出、`__name__` | `python-01-02-basic-syntax.md` | `phase01-basics/02-basic-syntax/` | ⬜ |
| 01-03 | 数字与字符串、`str` vs `bytes`、类型转换 | `python-01-03-str-bytes.md` | `phase01-basics/03-str-bytes/` | ⬜ |
| 01-04 | 列表、元组、字典、集合、推导式与常用内置函数 | `python-01-04-data-structures.md` | `phase01-basics/04-data-structures/` | ⬜ |
| 01-05 | 条件控制与循环 | `python-01-05-control-flow.md` | `phase01-basics/05-control-flow/` | ⬜ |
| 01-06 | 函数、lambda、作用域与命名空间 | `python-01-06-functions-scope.md` | `phase01-basics/06-functions-scope/` | ⬜ |
| 01-07 | 模块、包与标准库概览：模块机制、`OS`、`File`、I/O、`with` | `python-01-07-modules-packages-stdlib.md` | `phase01-basics/07-modules-packages-stdlib/` | ⬜ |
| 01-08 | 错误和异常 | `python-01-08-exceptions.md` | `phase01-basics/08-exceptions/` | ⬜ |
| 01-09 | 面向对象入门与类型注解入门 | `python-01-09-oop-typing-intro.md` | `phase01-basics/09-oop-typing-intro/` | ⬜ |

### 阶段 02 · 进阶特性与运行时

| 篇号 | 标题 | 提示词文件 | 实验 | 状态 |
|------|------|-----------|------|------|
| 02-01 | 迭代器与生成器 | `python-02-01-iterators-generators.md` | `phase02-advanced/01-iterators-generators/` | ⬜ |
| 02-02 | 闭包与装饰器 | `python-02-02-closures-decorators.md` | `phase02-advanced/02-closures-decorators/` | ⬜ |
| 02-03 | 面向对象进阶：dunder、MRO、描述符与元类 | `python-02-03-oop-advanced-dunder-mro.md` | `phase02-advanced/03-oop-advanced-dunder-mro/` | ⬜ |
| 02-04 | 类型注解进阶 | `python-02-04-typing-advanced.md` | `phase02-advanced/04-typing-advanced/` | ⬜ |
| 02-05 | 对象模型、内存管理、GC 与 GIL | `python-02-05-object-model-gc-gil.md` | `phase02-advanced/05-object-model-gc-gil/` | ⬜ |
| 02-06 | 正则表达式与文本/数据标准库 | `python-02-06-regex-text-stdlib.md` | `phase02-advanced/06-regex-text-stdlib/` | ⬜ |

### 阶段 03 · 并发与系统编程

| 篇号 | 标题 | 提示词文件 | 实验 | 状态 |
|------|------|-----------|------|------|
| 03-01 | 多线程 threading：GIL、锁、queue、线程池 | `python-03-01-threading-gil-queue.md` | `phase03-concurrency/01-threading-gil-queue/` | ⬜ |
| 03-02 | 多进程 multiprocessing | `python-03-02-multiprocessing.md` | `phase03-concurrency/02-multiprocessing/` | ⬜ |
| 03-03 | asyncio 异步编程 | `python-03-03-asyncio.md` | `phase03-concurrency/03-asyncio/` | ⬜ |
| 03-04 | 网络编程：socket、urllib、requests / httpx | `python-03-04-network-httpx.md` | `phase03-concurrency/04-network-httpx/` | ⬜ |
| 03-05 | 系统与进程编程：sys、subprocess、pickle、StringIO、operator、math/random/statistics；CLI 参数解析 | `python-03-05-subprocess-cli.md` | `phase03-concurrency/05-subprocess-cli/` | ⬜ |
| 03-06 | SMTP 邮件与自动化脚本（了解） | `python-03-06-smtp-automation.md` | `phase03-concurrency/06-smtp-automation/` | ⬜ |

### 阶段 04 · Web 后端与数据库

| 篇号 | 标题 | 提示词文件 | 实验 | 状态 |
|------|------|-----------|------|------|
| 04-01 | Web 框架概览：Flask / FastAPI / Django 选型 | `python-04-01-web-framework-selection.md` | `phase04-web-backend/01-web-framework-selection/` | ⬜ |
| 04-02 | FastAPI 核心：路由、Pydantic、依赖注入、OpenAPI | `python-04-02-fastapi-core.md` | `phase04-web-backend/02-fastapi-core/` | ⬜ |
| 04-03 | 数据库：MySQL、SQLAlchemy 2.0 + Alembic | `python-04-03-mysql-sqlalchemy-alembic.md` | `phase04-web-backend/03-mysql-sqlalchemy-alembic/` | ⬜ |
| 04-04 | NoSQL：MongoDB 与 Redis | `python-04-04-mongodb-redis.md` | `phase04-web-backend/04-mongodb-redis/` | ⬜ |
| 04-05 | 认证鉴权、SSE 与 WebSocket | `python-04-05-auth-sse-websocket.md` | `phase04-web-backend/05-auth-sse-websocket/` | ⬜ |
| 04-06 | 部署：gunicorn / uvicorn、uWSGI 对比、Nginx、Docker；后台任务与消息队列 | `python-04-06-deploy-background-tasks.md` | `phase04-web-backend/06-deploy-background-tasks/` | ⬜ |

### 阶段 05 · 数据采集、分析与 AI 生态

| 篇号 | 标题 | 提示词文件 | 实验 | 状态 |
|------|------|-----------|------|------|
| 05-01 | 爬虫：requests、BeautifulSoup、Scrapy、Selenium / Playwright | `python-05-01-crawler-scrapy-playwright.md` | `phase05-data-ai/01-crawler-scrapy-playwright/` | ⬜ |
| 05-02 | NumPy 与 Pandas 数据处理 | `python-05-02-numpy-pandas.md` | `phase05-data-ai/02-numpy-pandas/` | ⬜ |
| 05-03 | 数据可视化：matplotlib、pyecharts | `python-05-03-matplotlib-pyecharts.md` | `phase05-data-ai/03-matplotlib-pyecharts/` | ⬜ |
| 05-04 | OpenAI SDK 与 LLM 应用、AI 绘画（了解） | `python-05-04-openai-sdk-llm.md` | `phase05-data-ai/04-openai-sdk-llm/` | ⬜ |
| 05-05 | LangChain / LlamaIndex 与 RAG | `python-05-05-langchain-rag.md` | `phase05-data-ai/05-langchain-rag/` | ⬜ |
| 05-06 | PyTorch 与 HuggingFace Transformers | `python-05-06-pytorch-transformers.md` | `phase05-data-ai/06-pytorch-transformers/` | ⬜ |
| 05-07 | 本地推理与部署：Ollama / vLLM / llama.cpp | `python-05-07-ollama-vllm-llamacpp.md` | `phase05-data-ai/07-ollama-vllm-llamacpp/` | ⬜ |

### 阶段 06 · 工程化、测试与桌面

| 篇号 | 标题 | 提示词文件 | 实验 | 状态 |
|------|------|-----------|------|------|
| 06-01 | 工程化：uv、pyproject、src layout、ruff、mypy、pre-commit、CI、打包发布 | `python-06-01-engineering-uv-pyproject-ci.md` | `phase06-engineering/01-engineering-uv-pyproject-ci/` | ⬜ |
| 06-02 | pytest：fixture、parametrize、mock | `python-06-02-pytest.md` | `phase06-engineering/02-pytest/` | ⬜ |
| 06-03 | 日志、配置、调试与性能剖析 | `python-06-03-logging-debug-profiling.md` | `phase06-engineering/03-logging-debug-profiling/` | ⬜ |
| 06-04 | 桌面端：PyQt / Tkinter（了解） | `python-06-04-pyqt-tkinter.md` | `phase06-engineering/04-pyqt-tkinter/` | ⬜ |

### 阶段 07 · 生产化与综合项目

| 篇号 | 标题 | 提示词文件 | 实验 | 状态 |
|------|------|-----------|------|------|
| 07-01 | 生产架构、可观测性、安全与合规 | `python-07-01-production-observability-security.md` | `phase07-production/01-production-observability-security/` | ⬜ |
| 07-02 | 综合项目：医疗 AI 服务（FastAPI + RAG + 部署） | `python-07-02-capstone-drug-qa-service.md` | `phase07-production/02-capstone-drug-qa-service/` | ⬜ |
| 07-03 | 可选扩展：量化数据处理与 Markdown 处理 | `python-07-03-optional-quant-markdown.md` | `phase07-production/03-optional-quant-markdown/` | ⬜ |

## 进度回填

学习完成后回填 `docs/learning/progress.json`（当前尚无 `python` 分组，开始学习时新建）：

- `knowledgeMap` 下新增 `python` 分组，值为 `{知识点: 状态}`，状态只用：未开始｜了解｜理解｜掌握
- `completedTopics` 追加 `{"Python": [知识点...]}`（值为数组；已存在 `"Python"` 分组则追加到其数组）
- 不建 `docs/learning/notes/` 笔记，不调用 `/learn` 建笔记——实验 README 就是笔记
