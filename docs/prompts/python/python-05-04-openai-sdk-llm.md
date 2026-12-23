# Python 学习提示词 · 阶段05「数据采集、分析与 AI 生态」· 第04篇：OpenAI SDK 与 LLM 应用、AI 绘画（了解）

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段05 第04篇 ｜ 阶段大纲 `docs/roadmap/python-phase-05-data-ai-outline.md` ｜ 实验 `labs/python/phase05-data-ai/04-openai-sdk-llm/` ｜ 文章 `docs/articles/14 python/05 数据采集、分析与 AI 生态/`

## 〇、开工前置

- **本阶段第一篇（05-01）开工时**：先把本阶段全部 7 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-05-data-ai-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段05「数据采集、分析与 AI 生态」第04篇《OpenAI SDK 与 LLM 应用、AI 绘画（了解）》
- 副标题：你在 AI SDK 里学过的流式、工具调用、结构化输出，一个都没变——变的只是 `await` 换成了 `for`，`zod` 换成了 `pydantic`
- 核心知识点：`openai` Python SDK（兼容 DeepSeek/通义）、Chat Completions、流式、Function Calling、结构化输出（**`PydanticAI` / `Instructor`**）、图像生成模型简介
- JS/TS 对照 / 说明：与 AI 工程阶段二概念一一对应，本篇是 Python 实现版；文生图概念与多模态应用见 AI 路线图阶段十 10.1，本篇只演示 Python SDK 调用
- 对应菜鸟教程条目：Python OpenAI / AI 绘画
- 与前后篇的分工：本篇是 AI 工程阶段二的 Python 实现版，讲 `openai` SDK 的 Chat Completions、流式、Function Calling 与 PydanticAI / Instructor 结构化输出，AI 绘画只做 SDK 调用演示；多模型抽象与 Prompt 工程概念不重讲，RAG / Agent 编排留给 05-05，本地推理与 OpenAI 兼容服务留给 05-07

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase05-data-ai/04-openai-sdk-llm/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase05-data-ai/04-openai-sdk-llm/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
4. 记录真实输出：把实际运行输出（数字、报错、对比结果）原样贴进 README 的「## 实际输出（YYYY-MM-DD）」小节；不允许写「预期输出」，不允许编造。
5. 自测面试题：用本篇「面试核心问」和阶段面试重点考我（可用 /quiz），我答完后给标准答案与加分答案；答不清的知识点回到第 1 步重讲。
6. 回填进度：在 `docs/learning/progress.json` 的 `knowledgeMap` 下新建或更新 `python` 分组（状态只用：未开始｜了解｜理解｜掌握；值形如 `{"知识点": "理解"}`），并在 `completedTopics` 追加 `{"Python": [本篇知识点...]}`（已存在 "Python" 分组则追加到其数组）。不建 `docs/learning/notes/` 笔记、不调用 /learn 建笔记，实验 README 就是笔记。

### 约束
- 本段只学与练，不写文章、不调用 /publish。
- 环境：Windows 10 + PowerShell，Python 3.12.10 + uv；无 Docker，本地 PostgreSQL 无 pgvector；需要外部服务的实验按下面「前置准备 / 降级路径」执行。
- 密钥只从仓库根目录 `.env.local` 读；uv 不会自动加载它，用 `python-dotenv` / `pydantic-settings` 显式加载；缺 key 时给中文提示和获取地址，不抛栈。
- 实验代码过 `ruff check` + `ruff format` + `mypy --strict`（阶段 01 第 01 篇负责初始化这三项配置）。
- 公开内容不得出现任何公司名或业务线名称。
- 本篇实验预算：需要 LLM API key（DeepSeek / 通义均可，兼容 OpenAI SDK），预估 ¥0.5 以内

### 本篇前置准备 / 降级路径
在 `labs/python/` 下执行 `uv add openai python-dotenv pydantic instructor`，需要一个大模型 API key：DeepSeek 或通义均可（两者都兼容 OpenAI SDK，只需改 `base_url` 与 `model`）。key 放仓库根目录 `.env.local`（`DEEPSEEK_API_KEY=` / `DASHSCOPE_API_KEY=`），用 `python-dotenv` 的 `load_dotenv()` 显式加载；缺 key 时打印中文提示与申请地址，不抛栈。图像生成演示可选，若所用服务不支持 images 接口则跳过并记录。降级路径：无任何 key 时，用 05-07 的 Ollama 本地服务（OpenAI 兼容）替代，或只跑 Pydantic 模型定义 + mock 响应的解析部分

### 本篇实验要看见的三件事
① 用 OpenAI SDK `stream=True` 调用，`for chunk in response` 逐 token 打印「请用一句话概括布洛芬缓释胶囊的适应症」，看到文字是增量到达而不是一次性出现；② 定义一个 `get_instruction(drug_name: str)` 工具，问「阿莫西林胶囊怎么吃」，打印模型返回的 `tool_calls` 里的函数名与 arguments JSON，证明「模型不执行函数，只决定调什么」；③ 用 Instructor（或 PydanticAI）把「布洛芬缓释胶囊」的结构化说明解析成 `Instruction` Pydantic 模型，直接访问 `.contraindications` 属性，而非从 Markdown 文本里正则抠字段
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段05「数据采集、分析与 AI 生态」的第04篇文章，具体如下：
{{
## 知识点范围

### 第 04 篇：OpenAI SDK 与 LLM 应用、AI 绘画（了解）

**副标题**：你在 AI SDK 里学过的流式、工具调用、结构化输出，一个都没变——变的只是 `await` 换成了 `for`，`zod` 换成了 `pydantic`

> 本篇是 AI 工程阶段二的 Python 实现版：讲 `openai` SDK 的 Chat Completions、流式、Function Calling 与 PydanticAI / Instructor 结构化输出，AI 绘画只演示 SDK 调用；RAG / Agent 编排留给 05-05，本地推理与 OpenAI 兼容服务留给 05-07

#### 一、使用与实践

- 药品说明书助手要支持「用药提醒改写成患者能懂的话」，用 Chat Completions 一次调用就能把说明书里的「一日三次，一次 0.5g」改写为口语化提醒；不用 LLM 只能靠模板拼接，语气僵硬且无法处理复杂用法
- 问答要逐字出现而不是转圈等 10 秒，用 `stream=True` 后 `for chunk in stream` 逐 token 推给前端——这正是阶段 04 的 SSE 问答流在 Python 侧的数据来源
- 让模型回答「阿莫西林胶囊的禁忌」时，与其让它自由发挥，不如用 Function Calling 先查本地说明书库、再把结果喂回模型；医疗场景容不得幻觉，工具调用把「事实来源」锁定在本地数据

#### 二、设计与原理

- `openai` Python SDK 与 Chat Completions：`OpenAI(api_key=..., base_url=...)` 客户端 + `client.chat.completions.create(model, messages)`；DeepSeek / 通义 / Ollama 都兼容这套接口，换 `base_url` 即可切换；与 AI SDK 的 `generateText` 概念一致，只是 Python SDK 是同步 / 异步双 API（`OpenAI` / `AsyncOpenAI`）
- 流式输出：`stream=True` 返回迭代器，每个 `chunk.choices[0].delta.content` 是增量片段；为什么这样设计——首 token 延远比总时长更影响体验，流式让用户「看见模型在想」；与 JS 的差异：JS 用 `for await (const chunk of stream)`，Python 用 `for chunk in stream`（同步）或 `async for`（异步）
- Function Calling：把 Python 函数的签名与 docstring 转成 `tools=[{"type": "function", "function": {...}}]` JSON Schema，模型返回 `tool_calls` 而不是直接执行；为什么这样设计——模型只负责「决定调什么、传什么参数」，执行权留在你手里，才能做权限与审计；与 AI SDK 的 `tools` + `toolChoice` 概念一致
- 结构化输出（PydanticAI / Instructor）：用 `pydantic.BaseModel` 定义 `Instruction`，Instructor 通过 `response_model` 自动重试直到模型输出合法 JSON 并解析成对象；为什么这样设计——LLM 输出是概率性的，用类型约束 + 校验重试把「不可靠的文本」变成「可靠的类型」；对标 AI SDK 的 `generateObject` + `zod` schema，Python 侧 `pydantic` 是生态标准
- 图像生成模型简介：`client.images.generate(model, prompt)` 返回 URL 或 b64，本篇只演示调用；为什么只「了解」——药品说明书助手以文本为主，文生图概念与多模态应用见 AI 路线图阶段十
- 与 JS/TS 的心智差异：AI SDK 把流式、工具、结构化做成一个统一入口，Python 侧这些是 SDK 原生能力 + 社区库（Instructor / PydanticAI）叠加；Python 的 `pydantic` 在模型定义阶段就完成校验，比运行时 `zod.parse` 更早暴露问题

#### 三、工程落地参考

```python
# druglabel: 流式调用 + 工具调用 + 结构化输出解析成 Pydantic 模型
import os
from dotenv import load_dotenv
from openai import OpenAI
from pydantic import BaseModel, Field

load_dotenv()  # 👈 uv 不自动加载 .env.local，需显式加载
client = OpenAI(api_key=os.environ["DEEPSEEK_API_KEY"], base_url="https://api.deepseek.com")

class Instruction(BaseModel):
    drug_name: str = Field(description="药品名")
    contraindications: str = Field(description="禁忌人群")

def get_instruction(drug_name: str) -> str:
    # 👈 模型只决定调用这个函数，执行权在这里
    return "阿莫西林胶囊：对青霉素过敏者禁用"

stream = client.chat.completions.create(
    model="deepseek-chat",
    messages=[{"role": "user", "content": "用一句话概括布洛芬缓释胶囊的适应症"}],
    stream=True,  # 👈 逐 token 返回
)
for chunk in stream:
    if chunk.choices[0].delta.content:
        print(chunk.choices[0].delta.content, end="", flush=True)

resp = client.chat.completions.parse(  # 👈 结构化输出：直接解析成 Pydantic 模型
    model="deepseek-chat",
    messages=[{"role": "user", "content": "给出阿莫西林胶囊的禁忌人群"}],
    response_format=Instruction,
)
print(f"\n禁忌={resp.choices[0].message.parsed.contraindications}")
```

#### 四、实践演示与验证

实验目录 `labs/python/phase05-data-ai/04-openai-sdk-llm/`，在 `labs/python/` 下执行 `uv run python phase05-data-ai/04-openai-sdk-llm/main.py`。实验要看见的三件事：① 用 OpenAI SDK `stream=True` 调用，`for chunk in response` 逐 token 打印「请用一句话概括布洛芬缓释胶囊的适应症」，看到文字是增量到达而不是一次性出现；② 定义一个 `get_instruction(drug_name: str)` 工具，问「阿莫西林胶囊怎么吃」，打印模型返回的 `tool_calls` 里的函数名与 arguments JSON，证明「模型不执行函数，只决定调什么」；③ 用 Instructor（或 PydanticAI）把「布洛芬缓释胶囊」的结构化说明解析成 `Instruction` Pydantic 模型，直接访问 `.contraindications` 属性，而非从 Markdown 文本里正则抠字段。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python OpenAI / AI 绘画
- OpenAI Python SDK 官方文档、Pydantic 官方文档、Instructor 官方文档、PydanticAI 官方文档

**面试核心问**：
- Function Calling 里模型到底做了什么、没做什么？为什么 OpenAI 把「执行函数」这一步留给调用方？
- 流式输出解决的是性能问题还是体验问题？首 token 延迟和总时长哪个更重要？
- 结构化输出为什么要用 Pydantic 模型 + 校验重试，而不是直接让模型「输出 JSON」？
- `OpenAI` 与 `AsyncOpenAI` 客户端有什么区别？什么场景必须用异步？
- 什么场景不该用 Function Calling / 结构化输出？（提示：简单任务强加工具调用会增加延迟与成本；模型能力弱时 JSON 合规率低）
- DeepSeek / 通义 / Ollama 为什么都能用同一个 `openai` SDK 调用？「OpenAI 兼容接口」兼容的到底是什么？
}}

## 已有笔记

- @labs/python/phase05-data-ai/04-openai-sdk-llm/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段05「数据采集、分析与 AI 生态」的第04篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
