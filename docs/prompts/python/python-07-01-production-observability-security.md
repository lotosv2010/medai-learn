# Python 学习提示词 · 阶段07「生产化与综合项目」· 第01篇：生产架构、可观测性、安全与合规

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段07 第01篇 ｜ 阶段大纲 `docs/roadmap/python-phase-07-production-outline.md` ｜ 实验 `labs/python/phase07-production/01-production-observability-security/` ｜ 文章 `docs/articles/14 python/07 生产化与综合项目/`

## 〇、开工前置

- **本阶段第一篇（07-01）开工时**：先把本阶段全部 3 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-07-production-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段07「生产化与综合项目」第01篇《生产架构、可观测性、安全与合规》
- 副标题：前端上线看的是 Lighthouse 和报错监控，Python 服务上线要补的是另一套——OpenTelemetry 链路、健康检查、依赖漏洞扫描，以及医疗场景绕不开的脱敏
- 核心知识点：分层架构、配置与密钥管理、结构化日志与链路追踪（OpenTelemetry）、健康检查、限流熔断、依赖安全（`pip-audit`）、医疗数据合规（脱敏、最小权限）
- JS/TS 对照 / 说明：复用 AI 工程阶段九的评估/可观测/安全框架，落到 Python 技术栈
- 对应菜鸟教程条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- 与前后篇的分工：本篇只讲「生产化横切面」——分层架构怎么分、密钥怎么管、OpenTelemetry span 怎么打、`/health` 怎么写、限流熔断的思路、`pip-audit` 怎么扫、患者信息怎么脱敏；单机日志 / 配置 / 性能剖析已在 06-03 讲过，本篇只做「结构化 + 链路」的升级。所有内容都是为 07-02 的综合项目铺路，07-02 负责把这些拼成完整服务；量化与 Markdown 扩展留给 07-03

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase07-production/01-production-observability-security/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase07-production/01-production-observability-security/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
4. 记录真实输出：把实际运行输出（数字、报错、对比结果）原样贴进 README 的「## 实际输出（YYYY-MM-DD）」小节；不允许写「预期输出」，不允许编造。
5. 自测面试题：用本篇「面试核心问」和阶段面试重点考我（可用 /quiz），我答完后给标准答案与加分答案；答不清的知识点回到第 1 步重讲。
6. 回填进度：在 `docs/learning/progress.json` 的 `knowledgeMap` 下新建或更新 `python` 分组（状态只用：未开始｜了解｜理解｜掌握；值形如 `{"知识点": "理解"}`），并在 `completedTopics` 追加 `{"Python": [本篇知识点...]}`（已存在 "Python" 分组则追加到其数组）。不建 `docs/learning/notes/` 笔记、不调用 /learn 建笔记，实验 README 就是笔记。

### 约束
- 本段只学与练，不写文章、不调用 /publish。
- 环境：Windows 10 + PowerShell，Python 3.12.10 + uv；无 Docker，本地 PostgreSQL 无 pgvector；需要外部服务的实验按下面「前置准备 / 降级路径」执行。
- 密钥只从仓库根目录 `.env.local` 读；uv 不会自动加载它，用 `python-dotenv` / `pydantic-settings` 显式加载；缺 key 时给中文提示和获取地址，不抛栈。
- 实验代码过 `ruff check` + `ruff format` + `mypy --strict`（阶段 01 第 01 篇负责初始化这三项配置）。
- 公开内容不得出现任何公司名或业务线名称。
- 本篇实验预算：纯本地 ¥0

### 本篇前置准备 / 降级路径
`uv add opentelemetry-api opentelemetry-sdk`，**只引入 SDK 并把 span 打印到控制台**（`ConsoleSpanExporter`），**不连任何后端**（Jaeger / Tempo / 商用 APM 都不需要，没有 Docker 也装不了）；`pip-audit` 用 `uv run pip-audit`（或 `uvx pip-audit`）直接扫当前环境，首次运行需联网拉漏洞库，连不上就在 README 记录「网络不可达」并改用 `uv run pip list` 手动对照；医疗脱敏用正则 + 规则演示（姓名保留姓、身份证号中间打星、手机号中间四位掩码），不依赖任何 NLP 模型。无 key、无 GPU、无 Docker 依赖。

### 本篇实验要看见的三件事
① 用 `tracer.start_as_current_span("parse_instruction")` 包住一次说明书解析，运行后控制台打印出 span 的 `name` / `trace_id` / `duration`，且嵌套的子 span `lookup_drug` 的 `parent_id` 等于父 span 的 `span_id`；② `uv run pip-audit` 输出扫描的包数量与结果（`No known vulnerabilities found` 或列出具体 CVE 与修复版本；网络不可达时记录降级过程）；③ 脱敏函数把「患者张三，身份证 110101199001011234，手机 13812345678」处理成「患者张*，身份证 110101********1234，手机 138****5678」，原始字符串不出现在输出里。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段07「生产化与综合项目」的第01篇文章，具体如下：
{{
## 知识点范围

### 第 01 篇：生产架构、可观测性、安全与合规

**副标题**：前端上线看的是 Lighthouse 和报错监控，Python 服务上线要补的是另一套——OpenTelemetry 链路、健康检查、依赖漏洞扫描，以及医疗场景绕不开的脱敏

> 本篇只讲「生产化横切面」：分层架构、密钥管理、OpenTelemetry span、`/health`、限流熔断思路、`pip-audit`、患者信息脱敏；单机日志 / 配置 / 性能剖析已在 06-03 讲过，本篇做「结构化 + 链路」的升级；所有内容为 07-02 综合项目铺路，07-02 负责拼成完整服务

#### 一、使用与实践

- 问答服务一次 `/ask` 要经过「鉴权 → 检索 → LLM 生成 → 脱敏」四步，用户反馈慢却不知道慢在哪一步；用 OpenTelemetry 给每步开一个 span，`trace_id` 串起整条链路，看一眼就知道 2.8 秒里 2.5 秒花在 LLM 调用
- 患者在提问时会写「我叫张三，身份证 110101…，吃阿莫西林能不能喝酒」；这段文本进日志、进 LLM、进检索库之前必须先脱敏，否则日志平台就是一个患者信息泄露源——医疗场景的合规不是加分项而是上线前提
- `uv add` 装了二十几个包，每个都有自己的传递依赖；某天 `requests` 的旧版本爆出 CVE，没人知道服务里是否带着它；`pip-audit` 在 CI 里每次构建扫一遍，把漏洞拦在部署前

#### 二、设计与原理

- 分层架构：路由层（FastAPI endpoint，只做参数校验与响应封装）→ 服务层（用例编排，事务边界）→ 仓储层（SQLAlchemy / Redis 访问）→ 领域模型（`Drug` / `Instruction` / `Prescription`）；对标前端 NestJS 的 Controller / Service / Repository；为什么这样设计——路由层不该出现 SQL，仓储层不该知道 HTTP 状态码，每层只依赖下一层；心智差异：Python 项目没有 NestJS 那种装饰器 + 模块的强制结构，分层靠目录约定与 import 纪律，`ruff` 的 `TID` 规则或 `import-linter` 可以把「谁能 import 谁」写成规则
- 配置与密钥管理：沿用 06-03 的 `pydantic-settings`，生产密钥只走环境变量、`.env.local` 只在本地、代码仓库永不出现真实 key；对标 Vercel / Next 的环境变量分区；为什么这样设计——密钥一旦进 Git 历史就等于泄露；心智差异：Python 没有 `process.env` 这种全局对象，`os.environ` 可变且无类型，`BaseSettings` 是把它收口成只读类型化对象的手段
- 结构化日志与链路追踪（OpenTelemetry）：日志从 `%(message)s` 字符串升级为 JSON（带 `trace_id` / `span_id` / `drug_id`），`tracer.start_as_current_span()` 创建 span、`with` 退出自动结束，`ConsoleSpanExporter` 把 span 打印到控制台；对标前端 Sentry / OpenTelemetry JS SDK；为什么这样设计——文本日志能看不能查，结构化日志能在日志平台按 `trace_id` 聚合整条请求链路；心智差异：Python 的 span 靠 `with` 上下文管理器自动闭合，JS 靠 `with span` 函数或手动 `end()`，忘记 `end()` 是常见坑
- 健康检查：`/health/live` 只表示进程存活、`/health/ready` 检查依赖（数据库 `SELECT 1`、Redis `PING`），Kubernetes / 负载均衡据后者决定是否转发流量；对标 Next 的 `api/health` 或 Node 的 `terminus`；为什么这样设计——存活与就绪分开，滚动发布时新实例没就绪不接流量，老实例收到 `SIGTERM` 先摘流量再停；心智差异：Python 服务的健康检查通常在同一个 ASGI 进程里跑，一个阻塞的依赖检查会拖慢整个事件循环，所以要带 `timeout`
- 限流熔断：限流用令牌桶 / 滑动窗口（`slowapi` 或 Redis `INCR` + `EXPIRE`）保护上游 LLM 配额，熔断（`pybreaker` / `circuitbreaker`）在上游连续失败后快速失败；对标 Node 的 `bottleneck` / `oposum`；为什么这样设计——医疗问答的 LLM 调用既慢又贵，不限流一个恶意用户就能打爆预算；心智差异：Python 单进程多 worker 下的限流必须放共享存储（Redis），进程内字典在多 worker 间不共享，这是从 Node 单进程迁移时容易忽略的点
- 依赖安全 `pip-audit`：读 `uv.lock` 里的精确版本对照 PyPI 漏洞库（OSV / PyPI Advisory），列出 CVE 与修复版本；对标 `npm audit`；为什么这样设计——`uv.lock` 锁的是精确版本，扫描结果才可复现；心智差异：`pip-audit` 需要 `uv export` 或直接扫当前环境，`uv run pip-audit` 最省事；它不修只报，修复靠 `uv lock --upgrade-package`
- 医疗数据合规（脱敏、最小权限）：脱敏用正则 + 规则（身份证 18 位、手机 11 位、姓名保留姓）在数据进入日志 / LLM / 检索库之前执行；最小权限指每个服务账号只拿到完成工作所需的最少数据库表与 API scope；对标前端「不把患者信息写进埋点」的同一条原则；为什么这样设计——合规要求「可证明没有采集」而不是「承诺不滥用」，脱敏要在代码层强制而不是靠流程；心智差异：Python 的 `re` 与 JS 正则语法接近，但 `str.format` / f-string 的日志更容易不小心把原始文本带进去，结构化日志的字段名设计要显式区分 `raw` 与 `masked`

#### 三、工程落地参考

```python
# druglabel: OpenTelemetry span 打印到控制台 + 患者文本脱敏
import re
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import ConsoleSpanExporter, SimpleSpanProcessor

trace.set_tracer_provider(TracerProvider())
trace.get_tracer_provider().add_span_processor(SimpleSpanProcessor(ConsoleSpanExporter()))  # 👈 只打控制台，不连后端
tracer: trace.Tracer = trace.get_tracer("druglabel")

_ID_CARD: re.Pattern[str] = re.compile(r"\b(\d{6})\d{8}(\d{3}[\dXx])\b")
_PHONE: re.Pattern[str] = re.compile(r"\b(1\d{2})\d{4}(\d{4})\b")

def mask_patient_text(text: str) -> str:
    # 👈 身份证保留前 6 后 4、手机保留前 3 后 4；姓名脱敏需先分词，此处只演示数字类
    masked: str = _ID_CARD.sub(lambda m: f"{m.group(1)}********{m.group(2)}", text)
    return _PHONE.sub(lambda m: f"{m.group(1)}****{m.group(2)}", masked)

def answer(question: str) -> str:
    with tracer.start_as_current_span("answer") as span:  # 👈 with 退出时自动 end()，忘记 end 是常见坑
        span.set_attribute("druglabel.question_length", len(question))
        safe: str = mask_patient_text(question)
        with tracer.start_as_current_span("lookup_drug"):
            drug: str = "阿莫西林胶囊" if "阿莫西林" in safe else "未知"
        return f"{drug}：请遵医嘱，服药期间不宜饮酒"

if __name__ == "__main__":
    print(answer("患者张三，身份证 110101199001011234，吃阿莫西林胶囊能喝酒吗"))
```

#### 四、实践演示与验证

实验目录 `labs/python/phase07-production/01-production-observability-security/`，在 `labs/python/` 下执行 `uv run python phase07-production/01-production-observability-security/main.py`，漏洞扫描单独执行 `uv run pip-audit`。实验要看见的三件事：① 控制台打印出 `answer` span 与嵌套的 `lookup_drug` 子 span，子 span 的 `parent_id` 等于父 span 的 `span_id`；② `pip-audit` 输出扫描的包数量与结果（无漏洞或列出 CVE 与修复版本；网络不可达时记录降级过程）；③ 脱敏函数把「身份证 110101199001011234，手机 13812345678」处理成「110101********1234」「138****5678」，原始号码不出现在输出里。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- OpenTelemetry Python 官方文档：opentelemetry.io/docs/languages/python/ ｜ pip-audit 官方文档：pip-audit.readthedocs.io ｜ PyPA Advisory 数据库：github.com/pypa/advisory-db ｜ FastAPI 官方文档：fastapi.tiangolo.com

**面试核心问**：
- 健康检查的 `/health/live` 与 `/health/ready` 有什么区别？滚动发布时如果只有一个 `/health` 会出什么问题？
- 为什么这样设计：OpenTelemetry 要把「日志」「链路」「指标」做成三件分开的事而不是一个统一的「监控」？`trace_id` 在中间扮演什么角色？
- Python 服务在多 worker 部署下，限流为什么不能放在进程内存里？应该放在哪、用什么数据结构？
- 什么场景不该用 / 容易踩的坑：哪些数据不应该进日志？（提示：原始患者文本、完整身份证、LLM prompt 原文）脱敏应该在数据流的哪个位置做——日志层、服务层还是仓储层？各有什么风险？
- `pip-audit` 扫的是 `uv.lock` 还是已安装环境？为什么 `requirements.txt` 没锁版本时扫描结果不可信？
}}

## 已有笔记

- @labs/python/phase07-production/01-production-observability-security/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段07「生产化与综合项目」的第01篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
