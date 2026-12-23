# Python 学习提示词 · 阶段07「生产化与综合项目」· 第02篇：综合项目：医疗 AI 服务（FastAPI + RAG + 部署）

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段07 第02篇 ｜ 阶段大纲 `docs/roadmap/python-phase-07-production-outline.md` ｜ 实验 `labs/python/phase07-production/02-capstone-drug-qa-service/` ｜ 文章 `docs/articles/14 python/07 生产化与综合项目/`

## 〇、开工前置

- **本阶段第一篇（07-01）开工时**：先把本阶段全部 3 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-07-production-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段07「生产化与综合项目」第02篇《综合项目：医疗 AI 服务（FastAPI + RAG + 部署）》
- 副标题：把 06 个阶段学的东西拼成一台完整的机器——FastAPI + SQLAlchemy + RAG + 优雅停机，没有 Docker 也能在本机跑通一个「药品说明书问答」服务
- 核心知识点：把 FastAPI、SQLAlchemy、Redis、LangChain/RAG、Ollama/vLLM、Docker、CI 串起来，做一个「药品说明书问答」后端；**本机降级路径**：无 Docker 时宿主机直装跑通、向量检索用 SQLite / 内存 + 余弦相似度、本地模型用 Ollama 或远程 API 替代 vLLM
- JS/TS 对照 / 说明：与 AI 工程系列的 `apps/ai-engine` 对照/互补，形成完整交付闭环
- 对应菜鸟教程条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- 与前后篇的分工：本篇是阶段 06-07 的收口，不再讲新概念——FastAPI 路由与 `lifespan` 复用 04-02，SQLAlchemy 与连接池复用 04-03，RAG 检索流程复用 05-05，LLM 调用复用 05-04，pytest / logging / CI 复用 06-01 到 06-03，可观测性与脱敏复用 07-01；本篇只讲「怎么把这些拼成一个能启动、能回答、能优雅停机的服务」以及「本机没有 Docker / pgvector / GPU 时怎么降级」。Dockerfile 只写不构建，真正容器化部署留给部署实战

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase07-production/02-capstone-drug-qa-service/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase07-production/02-capstone-drug-qa-service/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
4. 记录真实输出：把实际运行输出（数字、报错、对比结果）原样贴进 README 的「## 实际输出（YYYY-MM-DD）」小节；不允许写「预期输出」，不允许编造。
5. 自测面试题：用本篇「面试核心问」和阶段面试重点考我（可用 /quiz），我答完后给标准答案与加分答案；答不清的知识点回到第 1 步重讲。
6. 回填进度：在 `docs/learning/progress.json` 的 `knowledgeMap` 下新建或更新 `python` 分组（状态只用：未开始｜了解｜理解｜掌握；值形如 `{"知识点": "理解"}`），并在 `completedTopics` 追加 `{"Python": [本篇知识点...]}`（已存在 "Python" 分组则追加到其数组）。不建 `docs/learning/notes/` 笔记、不调用 /learn 建笔记，实验 README 就是笔记。

### 约束
- 本段只学与练，不写文章、不调用 /publish。
- 环境：Windows 10 + PowerShell，Python 3.12.10 + uv；无 Docker，本地 PostgreSQL 无 pgvector；需要外部服务的实验按下面「前置准备 / 降级路径」执行。
- 密钥只从仓库根目录 `.env.local` 读；uv 不会自动加载它，用 `python-dotenv` / `pydantic-settings` 显式加载；缺 key 时给中文提示和获取地址，不抛栈。
- 实验代码过 `ruff check` + `ruff format` + `mypy --strict`（阶段 01 第 01 篇负责初始化这三项配置）。
- 公开内容不得出现任何公司名或业务线名称。
- 本篇实验预算：纯本地 ¥0；若调用远程 LLM 生成答案，复用阶段 05 的 `.env.local` key，预估 ¥0.5 以内，且可用 Ollama 本地模型降级为 ¥0

### 本篇前置准备 / 降级路径
**无 Docker**：不在容器里跑，宿主机 `uv add uvicorn` 后用 `uv run uvicorn druglabel_qa.main:app --port 8000` 直装启动。向量检索：本地 PostgreSQL 无 pgvector，说明书切片的 embedding 用 SQLite（一张 `chunks` 表存文本 + 向量 JSON）或纯内存字典 + 余弦相似度跑通。LLM：**vLLM 需要 GPU，本机没有**，改为 Ollama 本地模型（`ollama pull qwen2.5:1.5b` 后走 OpenAI 兼容接口）或复用 05 的远程 API key；没有 key 也没装 Ollama 时，`/ask` 降级为「只返回检索到的说明书片段，不生成答案」。Redis 非必须，缺省用进程内字典做缓存。本篇把 04 / 05 / 06 的代码串起来，不新装重型依赖。

### 本篇实验要看见的三件事
① `uv run uvicorn druglabel_qa.main:app` 启动后，`curl http://127.0.0.1:8000/health` 返回 `200` 与 `{"status":"ok"}`；② `POST /ask` 发送 `{"question":"阿莫西林胶囊怎么吃"}`，返回 JSON 里有 `answer` 字段和 `sources` 数组，`sources` 里是来自 SQLite / 内存检索的说明书片段（含「一次 0.5g」字样）与相似度分数；③ 在终端按 `Ctrl+C` 触发优雅停机，控制台先打印 `lifespan` 里的「正在关闭…」日志，一个正在处理的 `/ask` 请求正常返回了结果，之后才打印「已关闭」并退出，进程退出码为 0。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段07「生产化与综合项目」的第02篇文章，具体如下：
{{
## 知识点范围

### 第 02 篇：综合项目：医疗 AI 服务（FastAPI + RAG + 部署）

**副标题**：把 06 个阶段学的东西拼成一台完整的机器——FastAPI + SQLAlchemy + RAG + 优雅停机，没有 Docker 也能在本机跑通一个「药品说明书问答」服务

> 本篇是阶段 06-07 的收口，不再讲新概念：路由与 `lifespan` 复用 04-02，SQLAlchemy 复用 04-03，RAG 检索复用 05-05，LLM 调用复用 05-04，pytest / logging / CI 复用 06 篇，可观测性与脱敏复用 07-01；本篇只讲「怎么拼成一个能启动、能回答、能优雅停机的服务」以及「本机没有 Docker / pgvector / GPU 时怎么降级」

#### 一、使用与实践

- 药房客服每天被问「阿莫西林怎么吃」「布洛芬能不能和氯雷他定一起吃」，答案是写在说明书里的，但没人愿意翻；这个服务把说明书切片入向量库，用户自然语言提问 → 检索最相关的 3 段 → 交给 LLM 组织成答案并附来源片段，客服只需核对
- 本机没有 Docker、没有 pgvector、没有 GPU 是常态而非例外；本篇的降级路径（宿主机 uvicorn 直装、SQLite / 内存 + 余弦、Ollama 或远程 API）就是很多小团队真实的上线形态，先跑通再谈容器化
- 服务收到 `SIGTERM` 时如果直接退出，正在处理的 `/ask` 请求会被截断、用户看到 502；`lifespan` 里先停止接新请求、等在途请求完成、再关闭数据库连接池，这是滚动发布不丢请求的前提

#### 二、设计与原理

- 分层串联：`main.py` 只创建 `app` 与 `lifespan`，`router.py` 定义 `/health` `/ask`，`service.py` 编排「脱敏 → 检索 → 生成 → 组装」，`repo.py` 管 SQLAlchemy / SQLite，`rag.py` 管切片与余弦检索；对标 NestJS 一个模块的 controller / service / provider；为什么这样设计——综合项目最容易犯的错是把所有逻辑塞进路由函数，分层后每层可以被 06-02 的测试单独覆盖；心智差异：Python 没有 NestJS 的模块系统，分层靠目录与 import 纪律，`ruff` 的 `isort` 规则（`I`）强制 import 顺序让依赖方向可读
- `lifespan` 与优雅停机：`@asynccontextmanager async def lifespan(app)` 在 `yield` 前做初始化（连接池、向量索引、Ollama 客户端），`yield` 后做清理（等待在途请求、关闭连接）；uvicorn 收到 `SIGTERM` / `Ctrl+C` 后先停止接收新连接、等在途请求完成，再执行 `yield` 之后的代码；对标 Node 的 `server.close()` + `SIGTERM` 处理；为什么这样设计——`@app.on_event("startup")` 已废弃，`lifespan` 把「启停」收进一个上下文管理器，异常时也能保证清理；心智差异：Python 的 `async with` 是语法级异步上下文管理器，JS 的 `using` / `Symbol.asyncDispose` 刚开始落地，心智上更接近 `try/finally`
- SQLAlchemy 与连接池：`create_engine("sqlite:///druglabel.db", pool_pre_ping=True)`，Session 按请求开启、在 `lifespan` 结束时 `dispose()`；对标 Drizzle / Prisma 的连接池；为什么这样设计——连接是昂贵资源，池化复用且启动时建立、关闭时统一释放；心智差异：Python 的 Session 不是线程安全的，多 worker 下每个进程一个引擎，这与 Node 单进程连接池的直觉不同
- 向量检索降级（SQLite / 内存 + 余弦）：说明书按段落切成 `chunks`，每段用 05 的 embedding 函数得到向量，存 SQLite 一张表（向量存 JSON）或内存字典；查询时算余弦相似度取 top-k；对标 pgvector 的 `<=>` 算子；为什么这样设计——余弦相似度是十行代码的事，先用它把 RAG 链路跑通，再换向量库只是换一个 `search()` 实现；心智差异：Python 标准库没有向量运算，`numpy` 的 `dot` 或纯 Python 列表推导都行，小规模（几百段）差距不大
- LLM 调用降级（Ollama / 远程 API 替代 vLLM）：Ollama 暴露 OpenAI 兼容的 `/v1/chat/completions`，`openai` SDK 改 `base_url` 即可切换；vLLM 需 GPU、本机没有，不作为实验依赖；对标 AI 工程系列 `apps/ai-engine` 的模型抽象层；为什么这样设计——接口兼容让「本地小模型调试、线上大模型部署」零代码改动；心智差异：Python 的 `openai` SDK 是同步 + 异步双栈，FastAPI 里用 `AsyncOpenAI` 才不阻塞事件循环，JS 只有异步一种
- Docker 与 CI（只写不跑）：Dockerfile 多阶段构建（`uv` 安装依赖 → 复制源码 → `uvicorn` 启动），`docker-compose.yml` 带 Redis 与 PG 服务；本机无 Docker 不构建，CI 里用 06-01 的 GitHub Actions 跑 `ruff` / `mypy` / `pytest`；对标前端 Dockerfile 的 `node_modules` 分层缓存；为什么这样设计——依赖层不变时不重新安装，与前端 `COPY package.json` 先于 `COPY .` 是同一招；心智差异：Python 镜像要处理 `uv` 的缓存挂载与 `--no-cache-dir`，基础镜像用 `python:3.12-slim` 而非 `alpine`（musl 编译 C 扩展慢）

#### 三、工程落地参考

```python
# druglabel_qa: /health + /ask（内存余弦检索）+ lifespan 优雅停机
import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from dataclasses import dataclass
from fastapi import FastAPI

logger: logging.Logger = logging.getLogger("druglabel_qa")
CHUNKS: list[str] = ["阿莫西林胶囊：一次 0.5g，每 6-8 小时一次", "布洛芬缓释胶囊：一次 0.3g，一日 2 次"]

@dataclass(frozen=True)
class Source:
    text: str
    score: float

def to_vec(text: str) -> dict[str, int]:
    # 👈 降级版向量化：字符二元组计数，几百段说明书足够用
    return {text[i : i + 2]: text.count(text[i : i + 2]) for i in range(len(text) - 1)}

def cosine(a: dict[str, int], b: dict[str, int]) -> float:
    # 👈 内存 + 余弦：没有 pgvector 时的 RAG 检索
    dot: int = sum(v * b.get(k, 0) for k, v in a.items())
    norm: float = (sum(v * v for v in a.values()) * sum(v * v for v in b.values())) ** 0.5
    return dot / norm if norm else 0.0

def search(question: str, top_k: int = 2) -> list[Source]:
    q: dict[str, int] = to_vec(question)
    scored: list[Source] = [Source(c, cosine(q, to_vec(c))) for c in CHUNKS]
    return sorted(scored, key=lambda s: s.score, reverse=True)[:top_k]

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    logger.info("服务启动：加载说明书索引")  # 👈 yield 前是 startup
    yield
    logger.info("正在关闭：等待在途请求完成")  # 👈 yield 后是 shutdown，uvicorn 会先等在途请求结束
    logger.info("已关闭")

app: FastAPI = FastAPI(lifespan=lifespan)

@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}

@app.post("/ask")
async def ask(body: dict[str, str]) -> dict[str, object]:
    sources: list[Source] = search(body["question"])
    return {"answer": f"根据说明书：{sources[0].text}", "sources": [s.__dict__ for s in sources]}
```

#### 四、实践演示与验证

实验目录 `labs/python/phase07-production/02-capstone-drug-qa-service/`，在 `labs/python/` 下执行 `uv run uvicorn phase07-production.02-capstone-drug-qa-service.main:app --port 8000`（目录名含连字符时建议把 `main.py` 放在 `druglabel_qa/` 包内，用 `uv run uvicorn druglabel_qa.main:app --port 8000` 启动；模板默认命令 `uv run python phase07-production/02-capstone-drug-qa-service/main.py` 用于直接运行脚本内的 `uvicorn.run`）。实验要看见的三件事：① `GET /health` 返回 `200` 与 `{"status":"ok"}`；② `POST /ask` 发送 `{"question":"阿莫西林胶囊怎么吃"}`，返回 `answer` 与带相似度分数的 `sources` 数组；③ `Ctrl+C` 后控制台按顺序打印「正在关闭：等待在途请求完成」「已关闭」，一个在途 `/ask` 请求正常返回后才退出。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- FastAPI 官方文档「Lifespan Events」：fastapi.tiangolo.com/advanced/events/ ｜ Uvicorn 官方文档：uvicorn-django.readthedocs.io ｜ SQLAlchemy 2.0 官方文档：docs.sqlalchemy.org ｜ Ollama 官方文档：ollama.com ｜ OpenAI Python SDK 官方文档：github.com/openai/openai-python

**面试核心问**：
- Python 服务（uvicorn + FastAPI）收到 `SIGTERM` 后发生了什么？`lifespan` 的 `yield` 前后各对应什么阶段？如果 `yield` 后的清理代码抛异常会怎样？
- 为什么这样设计：FastAPI 要用 `lifespan` 上下文管理器取代 `@app.on_event("startup")` / `"shutdown"` 两个装饰器？这样设计解决了什么问题？（提示：初始化与清理写在同一处、异常路径也能保证清理、依赖可以 `async with` 嵌套）
- GIL 对多 worker 部署有什么影响？`uvicorn --workers 4` 与 `gunicorn -k uvicorn.workers.UvicornWorker -w 4` 各适合什么场景？
- 什么场景不该用 / 容易踩的坑：哪些情况下不应该用 SQLite / 内存余弦做向量检索？（提示：切片数上万、需要增量更新、多实例共享）优雅停机时如果某个请求卡住不返回，会发生什么，应该怎么兜底？
- 生产环境依赖为什么要锁版本？`uv lock` 生成的 `uv.lock` 与 `requirements.txt` 在 CI 里各扮演什么角色？
}}

## 已有笔记

- @labs/python/phase07-production/02-capstone-drug-qa-service/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-07-production-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/07 生产化与综合项目/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段07「生产化与综合项目」的第02篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
