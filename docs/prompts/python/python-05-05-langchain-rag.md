# Python 学习提示词 · 阶段05「数据采集、分析与 AI 生态」· 第05篇：LangChain / LlamaIndex 与 RAG

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段05 第05篇 ｜ 阶段大纲 `docs/roadmap/python-phase-05-data-ai-outline.md` ｜ 实验 `labs/python/phase05-data-ai/05-langchain-rag/` ｜ 文章 `docs/articles/14 python/05 数据采集、分析与 AI 生态/`

## 〇、开工前置

- **本阶段第一篇（05-01）开工时**：先把本阶段全部 7 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-05-data-ai-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段05「数据采集、分析与 AI 生态」第05篇《LangChain / LlamaIndex 与 RAG》
- 副标题：RAG 的难点从来不是「调通向量库」，而是「切片切得好不好」——本机没有 pgvector，正好逼你把余弦相似度手写一遍
- 核心知识点：Chain/Agent/Retriever、`langchain` 与 `langgraph`、`llamaindex`、向量库集成、RAG 流程；**评估：`Ragas`**（与 AI 阶段九对齐）；**`MCP Python SDK` / `FastMCP`**（与 AI 阶段五 MCP 对齐）；**本机降级路径**：本地 PG 无 pgvector 时，向量检索先用 SQLite / 内存 + 余弦相似度跑通
- JS/TS 对照 / 说明：补强 AI 工程阶段六的 Python 侧；优先理解 LangGraph Python 生态
- 对应菜鸟教程条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- 与前后篇的分工：本篇是 AI 工程阶段六的 Python 侧补强，讲 Chain / Retriever / RAG 流程、LangGraph 生态、Ragas 评估与 MCP Python SDK；LLM 调用基础（流式 / 工具调用）复用 05-04，不重讲；embedding 模型的底层与 LoRA 微调留给 05-06；MCP 的协议概念与 AI 阶段五对齐，本篇只讲 Python SDK 用法

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase05-data-ai/05-langchain-rag/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase05-data-ai/05-langchain-rag/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
4. 记录真实输出：把实际运行输出（数字、报错、对比结果）原样贴进 README 的「## 实际输出（YYYY-MM-DD）」小节；不允许写「预期输出」，不允许编造。
5. 自测面试题：用本篇「面试核心问」和阶段面试重点考我（可用 /quiz），我答完后给标准答案与加分答案；答不清的知识点回到第 1 步重讲。
6. 回填进度：在 `docs/learning/progress.json` 的 `knowledgeMap` 下新建或更新 `python` 分组（状态只用：未开始｜了解｜理解｜掌握；值形如 `{"知识点": "理解"}`），并在 `completedTopics` 追加 `{"Python": [本篇知识点...]}`（已存在 "Python" 分组则追加到其数组）。不建 `docs/learning/notes/` 笔记、不调用 /learn 建笔记，实验 README 就是笔记。

### 约束
- 本段只学与练，不写文章、不调用 /publish。
- 环境：Windows 10 + PowerShell，Python 3.12.10 + uv；无 Docker，本地 PostgreSQL 无 pgvector；需要外部服务的实验按下面「前置准备 / 降级路径」执行。
- 密钥只从仓库根目录 `.env.local` 读；uv 不会自动加载它，用 `python-dotenv` / `pydantic-settings` 显式加载；缺 key 时给中文提示和获取地址，不抛栈。
- 实验代码过 `ruff check` + `ruff format` + `mypy --strict`（阶段 01 第 01 篇负责初始化这三项配置）。
- 公开内容不得出现任何公司名或业务线名称。
- 本篇实验预算：需要 embedding + LLM API key，预估 ¥1 以内（embedding 可用本地 sentence-transformers 降级为 ¥0）

### 本篇前置准备 / 降级路径
在 `labs/python/` 下执行 `uv add langchain langgraph numpy python-dotenv`，Ragas 评估可选（`uv add ragas`，依赖较重，装不上就跳过）。需要两个 key：embedding（通义 / 智谱 / OpenAI 均可，与 05-04 共用 `.env.local`）与 LLM（DeepSeek / 通义，兼容 OpenAI SDK）。**向量检索降级路径**：本地 PostgreSQL 无 pgvector，向量检索先用纯内存 `list[float]` + 手写余弦相似度跑通；要持久化就用 SQLite 存 `json.dumps(embedding)`，检索时 `json.loads` 回来做余弦。**embedding 降级路径**：无 embedding key 时 `uv add sentence-transformers`，用本地 `all-MiniLM-L6-v2`（首次下载需网络），降级为 ¥0。无 Docker 不影响本篇

### 本篇实验要看见的三件事
① 把 3 份说明书（阿莫西林胶囊 / 布洛芬缓释胶囊 / 氯雷他定片）按段落切成 8-12 个 chunk，embedding 后存进内存 list，用余弦相似度对「布洛芬的禁忌人群」做检索，打印 top-3 chunk 与相似度分数，看排名第一的是否就是布洛芬禁忌段；② 同一个问题「布洛芬的禁忌人群」，对比「直接问 LLM」与「先检索 top-3 再把 chunk 塞进 prompt 问 LLM」两个回答，看到无检索时模型可能编造或泛泛而谈、有检索时回答引用了说明书原文；③（可选）用 Ragas 或简单指标（检索命中率 / 回答是否包含「孕妇」等关键词）对 5 个问题做评估，输出一张「问题 → 命中 chunk → 回答是否正确」的表
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段05「数据采集、分析与 AI 生态」的第05篇文章，具体如下：
{{
## 知识点范围

### 第 05 篇：LangChain / LlamaIndex 与 RAG

**副标题**：RAG 的难点从来不是「调通向量库」，而是「切片切得好不好」——本机没有 pgvector，正好逼你把余弦相似度手写一遍

> 本篇是 AI 工程阶段六的 Python 侧补强：讲 Chain / Retriever / RAG 流程、LangGraph 生态、Ragas 评估与 MCP Python SDK；LLM 调用基础复用 05-04，embedding 模型底层与微调留给 05-06，MCP 协议概念与 AI 阶段五对齐

#### 一、使用与实践

- 药品说明书助手要回答「布洛芬的禁忌人群」，说明书有几千字不可能全塞进 prompt，RAG 先检索出禁忌相关的 2-3 段再让模型据此回答，既省 token 又减少幻觉
- 医疗问答容不得「模型觉得」，RAG 让每个回答都能追溯到说明书原文段落，回答里附带「来源：布洛芬缓释胶囊说明书 · 禁忌」——这是没有检索的纯 LLM 做不到的
- 用 LangGraph 把「检索 → 判断是否足够 → 不足则改写问题再检索 → 生成回答」画成状态图，比 LangChain 的线性 Chain 更适合医疗问答这种需要回退重试的场景

#### 二、设计与原理

- Chain / Agent / Retriever 三件套：Chain 是「固定步骤的流水线」（prompt → LLM → 解析），Retriever 是「从知识库取相关文档」的抽象接口，Agent 是「让模型自己决定下一步调哪个工具」；为什么这样拆——把「取数据」与「做决策」解耦，Retriever 可以换向量库、Agent 可以换模型；与 LangChain.js 概念一致，Python 侧 API 更完整
- `langchain` 与 `langgraph`：LangChain 适合线性链，LangGraph 把节点与边显式建模为状态图，支持循环 / 条件分支 / 人工介入；为什么这样设计——真实 Agent 不是一条直线，需要「检索不够就重试」这类回退；与 JS 的差异：LangGraph.js 与 Python 版 API 接近，但 Python 生态更早更稳
- `llamaindex`：专为 RAG 设计的框架，内置文档加载 / 切片 / 索引 / 查询引擎；对标 LangChain 更「开箱即用」，适合快速搭药品说明书问答原型；前端工程师可以把它类比成「RAG 领域的 Next.js」
- 向量库集成与 RAG 流程：切片（chunk_size / overlap）→ embedding → 存储 → 相似度检索 → 塞进 prompt → 生成；为什么切片是关键——切太粗噪声多、切太细丢上下文，`overlap` 50-100 字能避免答案被切断；本机无 pgvector 时用 SQLite / 内存 + 余弦相似度，先跑通流程再换向量库
- 评估（Ragas，与 AI 阶段九对齐）：用 faithfulness / answer_relevancy / context_precision 等指标量化 RAG 效果；为什么这样设计——「回答看起来对」不是标准，必须有可复现的评估；简单降级：用检索命中率 + 关键词覆盖率手写指标
- `MCP Python SDK` / `FastMCP`（与 AI 阶段五对齐）：用 `@mcp.tool()` 把 Python 函数暴露成 MCP 工具，让任何 MCP 客户端能调用「查说明书」；与 TS 侧 MCP Server 概念一致，本篇只讲 Python SDK 用法
- 与 JS/TS 的心智差异：LangChain.js 与 Python 版 API 相近，但 Python 侧 Ragas / LlamaIndex / FastMCP 生态更完整；迁移时注意 Python 的 `list[Document]` 与 JS 的 `Document[]` 结构一致，切片逻辑可以互相照搬

#### 三、工程落地参考

```python
# druglabel: 内存版 RAG——切片 + embedding + 余弦检索 top-3 + 检索增强回答
import json
import math
from dataclasses import dataclass
from openai import OpenAI

@dataclass
class Chunk:
    drug: str
    section: str
    text: str
    vec: list[float]

def cosine(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b, strict=True))  # 👈 手写余弦，不依赖 pgvector
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))

client = OpenAI(base_url="https://api.deepseek.com")

def embed(text: str) -> list[float]:
    resp = client.embeddings.create(model="text-embedding-v3", input=text)  # 👈 换成你的 embedding 服务
    return list(resp.data[0].embedding)

def build_index(labels: dict[str, dict[str, str]]) -> list[Chunk]:
    return [Chunk(d, sec, txt, embed(txt)) for d, secs in labels.items() for sec, txt in secs.items()]

def search(index: list[Chunk], query: str, top_k: int = 3) -> list[Chunk]:
    qv = embed(query)
    ranked = sorted(index, key=lambda c: cosine(qv, c.vec), reverse=True)  # 👈 按相似度降序
    return ranked[:top_k]

def answer(index: list[Chunk], question: str) -> str:
    ctx = "\n".join(f"[{c.drug}·{c.section}] {c.text}" for c in search(index, question))
    resp = client.chat.completions.create(
        model="deepseek-chat",
        messages=[
            {"role": "system", "content": f"仅根据说明书片段回答：\n{ctx}"},  # 👈 检索结果塞进 prompt
            {"role": "user", "content": question},
        ],
    )
    return resp.choices[0].message.content or ""
```

#### 四、实践演示与验证

实验目录 `labs/python/phase05-data-ai/05-langchain-rag/`，在 `labs/python/` 下执行 `uv run python phase05-data-ai/05-langchain-rag/main.py`。实验要看见的三件事：① 把 3 份说明书（阿莫西林胶囊 / 布洛芬缓释胶囊 / 氯雷他定片）按段落切成 8-12 个 chunk，embedding 后存进内存 list，用余弦相似度对「布洛芬的禁忌人群」做检索，打印 top-3 chunk 与相似度分数，看排名第一的是否就是布洛芬禁忌段；② 同一个问题「布洛芬的禁忌人群」，对比「直接问 LLM」与「先检索 top-3 再把 chunk 塞进 prompt 问 LLM」两个回答，看到无检索时模型可能编造或泛泛而谈、有检索时回答引用了说明书原文；③（可选）用 Ragas 或简单指标（检索命中率 / 回答是否包含「孕妇」等关键词）对 5 个问题做评估，输出一张「问题 → 命中 chunk → 回答是否正确」的表。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- LangChain Python 官方文档、LangGraph 官方文档、LlamaIndex 官方文档、Ragas 官方文档、MCP Python SDK 官方文档

**面试核心问**：
- RAG 的检索链路在 Python 栈里由哪些组件组成？切片大小与 overlap 怎么选，切得不好会出现什么问题？
- 为什么本机没有 pgvector 也能跑通 RAG？内存余弦检索与 pgvector 的差距在哪里，什么时候必须换？
- LangChain 的 Chain 与 LangGraph 的状态图有什么区别？为什么医疗问答更适合用图编排？
- Ragas 评估解决了什么问题？没有 Ragas 时你会用哪些简单指标判断 RAG 效果？
- 什么场景不该用 RAG / 不该上向量库？（提示：文档量很小可以直接塞 prompt；需要精确计算而非语义匹配的场景）
- MCP Python SDK 的 `@mcp.tool()` 与 05-04 的 Function Calling 有什么关系与区别？
}}

## 已有笔记

- @labs/python/phase05-data-ai/05-langchain-rag/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-05-data-ai-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/05 数据采集、分析与 AI 生态/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段05「数据采集、分析与 AI 生态」的第05篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
