# Python 学习提示词 · 阶段05「数据采集、分析与 AI 生态」· 第07篇：本地推理与部署：Ollama / vLLM / llama.cpp

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段05 第07篇 ｜ 阶段大纲 `docs/roadmap/python-phase-05-data-ai-outline.md` ｜ 实验 `labs/python/phase05-data-ai/07-ollama-vllm-llamacpp/` ｜ 文章 `docs/articles/14 python/05 数据采集、分析与 AI 生态/`

## 〇、开工前置

- **本阶段第一篇（05-01）开工时**：先把本阶段全部 7 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-05-data-ai-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段05「数据采集、分析与 AI 生态」第07篇《本地推理与部署：Ollama / vLLM / llama.cpp》
- 副标题：把模型「装进自己电脑」是 AI 工程师和「调 API 的人」的分水岭——而 Ollama 最香的地方，是它长得和 OpenAI 一模一样
- 核心知识点：Ollama 本地模型、vLLM 服务化、GGUF 量化（llama.cpp）、OpenAI 兼容接口调用；**本机降级路径**：vLLM 需 GPU 时改为 Ollama 或远程 API
- JS/TS 对照 / 说明：补强 AI 工程阶段八；AI 绘画管线作为可选延伸
- 对应菜鸟教程条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- 与前后篇的分工：本篇是 AI 工程阶段八的 Python 侧补强，讲 Ollama 本地模型、GGUF 量化、vLLM 定位与 OpenAI 兼容接口调用；模型怎么训练 / 微调在 05-06，SDK 调用基础在 05-04，本篇不重复；vLLM 需 GPU，本机只讲定位与服务化思路，不要求本地跑通；AI 绘画管线只作可选延伸

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase05-data-ai/07-ollama-vllm-llamacpp/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase05-data-ai/07-ollama-vllm-llamacpp/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
4. 记录真实输出：把实际运行输出（数字、报错、对比结果）原样贴进 README 的「## 实际输出（YYYY-MM-DD）」小节；不允许写「预期输出」，不允许编造。
5. 自测面试题：用本篇「面试核心问」和阶段面试重点考我（可用 /quiz），我答完后给标准答案与加分答案；答不清的知识点回到第 1 步重讲。
6. 回填进度：在 `docs/learning/progress.json` 的 `knowledgeMap` 下新建或更新 `python` 分组（状态只用：未开始｜了解｜理解｜掌握；值形如 `{"知识点": "理解"}`），并在 `completedTopics` 追加 `{"Python": [本篇知识点...]}`（已存在 "Python" 分组则追加到其数组）。不建 `docs/learning/notes/` 笔记、不调用 /learn 建笔记，实验 README 就是笔记。

### 约束
- 本段只学与练，不写文章、不调用 /publish。
- 环境：Windows 10 + PowerShell，Python 3.12.10 + uv；无 Docker，本地 PostgreSQL 无 pgvector；需要外部服务的实验按下面「前置准备 / 降级路径」执行。
- 密钥只从仓库根目录 `.env.local` 读；uv 不会自动加载它，用 `python-dotenv` / `pydantic-settings` 显式加载；缺 key 时给中文提示和获取地址，不抛栈。
- 实验代码过 `ruff check` + `ruff format` + `mypy --strict`（阶段 01 第 01 篇负责初始化这三项配置）。
- 公开内容不得出现任何公司名或业务线名称。
- 本篇实验预算：Ollama 本地 ¥0

### 本篇前置准备 / 降级路径
在 `labs/python/` 下执行 `uv add openai requests`，复用 05-04 已装的 SDK。**Ollama 路径**：从 ollama.com 下载 Windows 安装包并安装，`ollama pull qwen2.5:0.5b`（或 `llama3.2:1b`，几百 MB，需网络），本地服务默认监听 `http://localhost:11434`，`OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")` 即可用 05-04 的代码调用，¥0。**降级路径**：Ollama 未安装或机器跑不动时，改用远程 OpenAI 兼容 API（DeepSeek / 通义，key 放 `.env.local`），代码只改 `base_url`——这本身就是本篇要证明的「兼容接口」价值。vLLM 需 GPU，本机不跑，只读文档了解其「连续批处理 + PagedAttention」定位。GGUF 量化对比用 `ollama show <model>` 读元数据或 `huggingface_hub` 读文件大小，不要求真的量化。无需 Docker

### 本篇实验要看见的三件事
① `ollama pull qwen2.5:0.5b` 拉下一个小模型，`ollama run` 或 OpenAI 兼容接口本地推理一次「布洛芬缓释胶囊的禁忌人群」，看到回答来自本机、无网络请求；② 对同一模型的 Q8_0 与 Q4_K_M 两个 GGUF 文件（可用 `ollama show` 或 HuggingFace 页面元数据）对比文件大小，记录「量化等级 → 文件大小」的数字差异，理解量化是用精度换内存；③ 用 `openai` SDK 把 `base_url` 指向 `http://localhost:11434/v1`，调用 `chat.completions.create` 成功返回，再把 `base_url` 换成远程 API 也成功——证明「OpenAI 兼容接口」让本地与远程可以互换
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段05「数据采集、分析与 AI 生态」的第07篇文章，具体如下：
{{
## 知识点范围

### 第 07 篇：本地推理与部署：Ollama / vLLM / llama.cpp

**副标题**：把模型「装进自己电脑」是 AI 工程师和「调 API 的人」的分水岭——而 Ollama 最香的地方，是它长得和 OpenAI 一模一样

> 本篇是 AI 工程阶段八的 Python 侧补强：讲 Ollama 本地模型、GGUF 量化、vLLM 定位与 OpenAI 兼容接口调用；训练 / 微调在 05-06，SDK 基础在 05-04，vLLM 需 GPU 本机只讲定位，AI 绘画管线作可选延伸

#### 一、使用与实践

- 药品说明书助手要给药房做「内网部署、数据不出院」的版本，用 Ollama 在本地跑一个小模型，说明书与患者提问都不出本机， ¥0 成本且满足合规
- 开发阶段用本地 Ollama 调试 prompt，上线切到远程 API，因为两者都是 OpenAI 兼容接口，代码只改一个 `base_url`，不需要维护两套调用逻辑
- 消费级笔记本跑不动 7B 全精度模型，GGUF 量化后 7B 模型从十几 GB 压到 4GB 左右，才能在 16GB 内存的机器上跑起来——量化是「本地推理可行」的前提

#### 二、设计与原理

- Ollama 本地模型：`ollama pull / run` 管理模型，后台服务暴露 `http://localhost:11434`，模型以 GGUF 格式存储；为什么这样设计——把「下载模型 + 跑推理 + 暴露接口」封装成一条命令，降低本地推理门槛；对标 TS 侧的 `ollama` npm 包，但 Python 直接用 OpenAI SDK 更顺手
- GGUF 量化（llama.cpp）：llama.cpp 定义的单文件格式，包含权重与元数据；量化等级 Q4_K_M / Q5 / Q8_0 表示每个权重用几位存储，位数越少文件越小、精度越低；为什么这样设计——内存带宽是本地推理的瓶颈，把模型压进显存 / 内存比算力更重要；与 JS 的差异：前端没有「模型部署」概念，这是全新领域
- vLLM 服务化：面向 GPU 服务器的推理引擎，核心是 PagedAttention（显存分页管理）与连续批处理（continuous batching）；为什么这样设计——生产环境高并发下，吞吐量比单次延迟更重要，vLLM 用显存管理换取吞吐；与 Ollama 的定位差异：Ollama 面向单机开发，vLLM 面向多用户生产服务
- OpenAI 兼容接口 `/v1/chat/completions`：Ollama / vLLM / llama.cpp server 都实现了这套接口，`openai` SDK 改 `base_url` 即可切换；为什么这样设计——接口标准化让「本地 / 远程 / 不同厂商」可以互换，避免供应商锁定；这正是 05-04 学的 SDK 能直接复用的原因
- 本机降级路径：vLLM 需 GPU，无 GPU 时改为 Ollama 或远程 API；为什么强调降级——学习路线要能在任何机器上跑通，先理解「定位差异」再在有 GPU 时实践 vLLM
- 与 JS/TS 的心智差异：前端的「部署」是静态资源 + CDN，Python 侧的「模型部署」是把几十 GB 的权重跑成服务；`base_url` 切换本地 / 远程的能力，类似于前端把 API 地址从 localhost 切到生产域名

#### 三、工程落地参考

```python
# druglabel: 用 OpenAI 兼容接口调用本地 Ollama，并可一键切换远程 API
import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

def make_client(local: bool = True) -> OpenAI:
    if local:
        return OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")  # 👈 本地 Ollama，key 随意
    api_key: str = os.environ.get("DEEPSEEK_API_KEY", "")
    if not api_key:
        raise SystemExit("缺少 DEEPSEEK_API_KEY，请到 DeepSeek 开放平台申请后写入 .env.local")
    return OpenAI(base_url="https://api.deepseek.com", api_key=api_key)  # 👈 远程 API，只改 base_url

def ask(client: OpenAI, model: str, question: str) -> str:
    resp = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": question}],
        timeout=60,  # 👈 本地推理慢，超时给足
    )
    return resp.choices[0].message.content or ""

if __name__ == "__main__":
    q: str = "布洛芬缓释胶囊的禁忌人群有哪些？"
    local = make_client(local=True)
    print("本地:", ask(local, "qwen2.5:0.5b", q))  # 👈 无网络，回答来自本机
    remote = make_client(local=False)
    print("远程:", ask(remote, "deepseek-chat", q))  # 👈 同一段代码，换 base_url 即可
```

#### 四、实践演示与验证

实验目录 `labs/python/phase05-data-ai/07-ollama-vllm-llamacpp/`，在 `labs/python/` 下执行 `uv run python phase05-data-ai/07-ollama-vllm-llamacpp/main.py`。实验要看见的三件事：① `ollama pull qwen2.5:0.5b` 拉下一个小模型，`ollama run` 或 OpenAI 兼容接口本地推理一次「布洛芬缓释胶囊的禁忌人群」，看到回答来自本机、无网络请求；② 对同一模型的 Q8_0 与 Q4_K_M 两个 GGUF 文件（可用 `ollama show` 或 HuggingFace 页面元数据）对比文件大小，记录「量化等级 → 文件大小」的数字差异，理解量化是用精度换内存；③ 用 `openai` SDK 把 `base_url` 指向 `http://localhost:11434/v1`，调用 `chat.completions.create` 成功返回，再把 `base_url` 换成远程 API 也成功——证明「OpenAI 兼容接口」让本地与远程可以互换。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- Ollama 官方文档、llama.cpp GitHub README（GGUF 量化说明）、vLLM 官方文档、OpenAI API 参考（Chat Completions）

**面试核心问**：
- Ollama 与 vLLM 的定位差异是什么？什么场景该用哪个？
- GGUF 量化是什么？Q4 与 Q8 的区别在哪里，量化会损失什么？
- 为什么 Ollama / vLLM / llama.cpp 都要实现「OpenAI 兼容接口」？这解决了什么工程问题？
- 本地推理的瓶颈通常是算力还是内存带宽？量化为什么能提升本地推理可行性？
- 什么场景不该用本地模型，而应该用远程 API？（提示：需要强推理能力、高并发、没有运维能力）
- 把 `base_url` 从本地切到远程时，除了地址还需要注意哪些差异？（提示：模型名、超时、工具调用支持度、token 上限）
}}

## 已有笔记

- @labs/python/phase05-data-ai/07-ollama-vllm-llamacpp/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段05「数据采集、分析与 AI 生态」的第07篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
