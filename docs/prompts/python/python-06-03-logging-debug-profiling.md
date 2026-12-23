# Python 学习提示词 · 阶段06「工程化、测试与桌面」· 第03篇：日志、配置、调试与性能剖析

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段06 第03篇 ｜ 阶段大纲 `docs/roadmap/python-phase-06-engineering-outline.md` ｜ 实验 `labs/python/phase06-engineering/03-logging-debug-profiling/` ｜ 文章 `docs/articles/14 python/06 工程化、测试与桌面/`

## 〇、开工前置

- **本阶段第一篇（06-01）开工时**：先把本阶段全部 4 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-06-engineering-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段06「工程化、测试与桌面」第03篇《日志、配置、调试与性能剖析》
- 副标题：`print` 调试在前端能凑合，在 Python 服务里不行——`logging` 分级、`pydantic-settings` 读配置、`cProfile` 找慢函数，是三件上线前必须补的功课
- 核心知识点：`logging` 配置与分级、`pydantic-settings` / dotenv、`pdb`/`breakpoint()`、`cProfile`/`line_profiler`、内存剖析（`tracemalloc`）；**`py-spy`（线上 / 无侵入剖析）**；结构化日志可提 `structlog`（可选）
- JS/TS 对照：logging ≈ 结构化日志库；cProfile ≈ Chrome DevTools Profiler 的 Python 版
- 对应菜鸟教程条目：Python3 logging 模块
- 与前后篇的分工：本篇只讲「看不见的东西怎么看见」——`logging` 分级与 handler、`pydantic-settings` 从 `.env.local` 读配置、`breakpoint()` 进 `pdb`、`cProfile` / `line_profiler` 找慢函数、`tracemalloc` 找内存增长；`py-spy` 与 `structlog` 只标注可选。pytest 测试已在 06-02 讲过；OpenTelemetry 链路追踪与生产可观测性留给 07-01，本篇不碰

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase06-engineering/03-logging-debug-profiling/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase06-engineering/03-logging-debug-profiling/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
`uv add pydantic-settings`（配置从仓库根目录 `.env.local` 读，用 `python-dotenv` 兜底亦可）；`logging` / `pdb` / `cProfile` / `tracemalloc` 全是标准库，无需安装。`py-spy` **在 Windows 上受限**（需要管理员权限、对 `uv run` 启动的子进程_attach 不稳定），标注为「可选 / 可能需管理员权限」，主线用 `cProfile` + `line_profiler`（`uv add --dev line-profiler`）+ `tracemalloc` 完成全部实验；`line_profiler` 装不上也不影响主线。无 key、无网络、无 Docker 依赖。

### 本篇实验要看见的三件事
① 同一批 `druglabel` 解析日志，`root` logger 设 `WARNING` 到控制台、文件 handler 设 `DEBUG`，运行后控制台只出现 WARNING 及以上，而 `druglabel.log` 文件里能看到 `DEBUG` 级别的「解析阿莫西林胶囊第 3 段」；② 用 `pydantic-settings` 的 `BaseSettings` 读 `.env.local` 里的 `DRUGLABEL_ENV=dev` 与一个未设置的必填项，后者抛出 `ValidationError` 的中文路径提示，前者正常读入；③ 对批量解析 100 份说明书的脚本跑 `cProfile`，`cumtime` 排名第一的函数名（如 `parse_spec` 或 `re.match`）被打印出来；再用 `tracemalloc` 在解析前后各拍一次快照，`compare_to` 的 top 统计里出现增长最多的文件 / 行号。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段06「工程化、测试与桌面」的第03篇文章，具体如下：
{{
## 知识点范围

### 第 03 篇：日志、配置、调试与性能剖析

**副标题**：`print` 调试在前端能凑合，在 Python 服务里不行——`logging` 分级、`pydantic-settings` 读配置、`cProfile` 找慢函数，是三件上线前必须补的功课

> 本篇只讲「看不见的东西怎么看见」：`logging` 分级与 handler、`pydantic-settings` 读 `.env.local`、`breakpoint()` 进 `pdb`、`cProfile` / `line_profiler` 找慢函数、`tracemalloc` 找内存增长；OpenTelemetry 链路追踪与生产可观测性留给 07-01，`py-spy` / `structlog` 只标注可选

#### 一、使用与实践

- `druglabel` 批量解析说明书时，一份解析失败不该中断整批，也不该只 `print` 一行就消失；用 `logging` 的 `logger.warning("解析失败 drug=%s", drug_id, exc_info=True)` 带堆栈写进文件，事后能追到底是哪一份、第几段出了问题
- 问答服务的 LLM api key、数据库地址、日志级别不能写死在代码里；用 `pydantic-settings` 定义 `Settings` 类，启动时一次性从 `.env.local` 读入并校验类型，缺配置启动即报错，而不是运行到一半才 `KeyError`
- 说明书检索接口偶尔慢到 3 秒，靠加 `print(time.time())` 猜是不行的；`cProfile` 一跑就能看出 80% 时间花在 `re.match` 的某个回溯正则上，`tracemalloc` 前后快照则能定位是哪一行把 100 份说明书全文缓存进了内存没释放

#### 二、设计与原理

- `logging` 配置与分级：`logger = logging.getLogger("druglabel.parser")` 按点分名继承层级，`DEBUG` / `INFO` / `WARNING` / `ERROR` / `CRITICAL` 五级，handler 决定输出到哪（控制台 / 文件 / 轮转），formatter 决定长什么样；对标 pino / winston 这类结构化日志库；为什么这样设计——库代码只管「记录」，应用代码决定「输出到哪、什么级别」，两者解耦；心智差异：Python `logging` 默认用 `%` 延迟格式化（`logger.info("x=%s", x)`），而不是 f-string，因为级别被过滤时格式化不会执行；JS 的 `console.log` 没有层级与 handler 概念，前端常直接用对象字面量打印
- `pydantic-settings` / dotenv：`class Settings(BaseSettings)` 用类型注解声明字段，`model_config = SettingsConfigDict(env_file=".env.local")` 从环境变量与文件读入，自动校验类型、缺必填项抛 `ValidationError`；对标 Zod 的 `z.object(process.env)` + `dotenv`；为什么这样设计——配置是「启动时一次校验、进程内只读」的东西，类型安全能在启动前拦住错误；心智差异：Python 的 `uv` **不会**像 Vite / Next 那样自动加载 `.env.local`，必须显式指定文件或用 `python-dotenv`，这是从 Node 迁移最容易踩的坑
- `pdb` / `breakpoint()`：在代码里写 `breakpoint()` 进入标准库调试器，`n` 单步、`s` 进入、`c` 继续、`p` 打印，退出后自动清理；对标 `debugger` 语句进 Chrome DevTools 或 VS Code 断点；为什么这样设计——标准库自带、不依赖 IDE、在服务器上也能用；心智差异：`pdb` 是命令行交互，没有可视化调用栈，但 `PYTHONBREAKPOINT=0` 可以全局禁用，JS 没有等价开关
- `cProfile` / `line_profiler`：`cProfile` 统计每个函数的调用次数、总耗时、累计耗时（确定性剖析，不是采样）；`line_profiler` 在函数上加 `@profile` 装饰器后按行统计；对标 Chrome DevTools Performance 面板的 JS Profiler；为什么这样设计——先定位「哪个函数」再定位「哪一行」，两层工具分开；心智差异：`cProfile` 有固定开销（通常 10-30%），测出来的数字要相对看，`sort="cumulative"` 与 `sort="tottime"` 看的是不同问题（调用链 vs 自身耗时）
- 内存剖析 `tracemalloc`：`tracemalloc.start()` 后 `take_snapshot()`，`compare_to(old, "lineno")` 列出增长最多的文件与行号；对标 Chrome Memory 面板的 Heap Snapshot 对比；为什么这样设计——Python 的 `gc` 引用计数 + 分代回收不需要前端那种「_detached DOM」思路，泄漏多是「被全局变量 / 缓存持有」而非「忘记 null」；心智差异：`tracemalloc` 只跟踪 Python 层分配，C 扩展（numpy 大数组）的内存在这里看不到，需要换 `memray` / `tracemalloc` 以外的工具
- `py-spy`（可选）与 `structlog`（可选）：`py-spy` 在不改代码、不停进程的前提下采样剖析运行中的 Python 进程，用于线上；`structlog` 输出 JSON 结构化日志便于日志平台检索；对标 Node 的 `--inspect` 远程调试 + `pino` 的 JSON 输出；为什么这样设计——线上不能停服务、不能改代码，只能旁路观测；心智差异：`py-spy` 靠读取进程内存而不是注入，Windows 上权限受限、常需管理员，Linux / macOS 上是默认方案

#### 三、工程落地参考

```python
# druglabel: 日志分级双 handler + pydantic-settings 读配置 + tracemalloc 前后快照
import logging
import tracemalloc
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env.local")  # 👈 uv 不会自动加载 .env.local，必须显式指定
    druglabel_env: str
    log_level: str = "INFO"

def setup_logging(level: str) -> logging.Logger:
    logger: logging.Logger = logging.getLogger("druglabel")
    logger.setLevel(logging.DEBUG)  # 👈 logger 本身放最低，由 handler 决定各自级别
    console: logging.Handler = logging.StreamHandler()
    console.setLevel(getattr(logging, level))
    file_handler: logging.Handler = logging.FileHandler("druglabel.log", encoding="utf-8")
    file_handler.setLevel(logging.DEBUG)  # 👈 文件里留 DEBUG 全量，控制台只看 WARNING 以上
    logger.addHandler(console)
    logger.addHandler(file_handler)
    return logger

def parse_all(labels: list[str], logger: logging.Logger) -> list[int]:
    return [len(s) for s in labels]  # 👈 占位：真实实现是逐段解析说明书

if __name__ == "__main__":
    settings: Settings = Settings()  # 👈 缺必填项在这里就抛 ValidationError，而不是运行到一半
    logger: logging.Logger = setup_logging(settings.log_level)
    tracemalloc.start()
    before: tracemalloc.Snapshot = tracemalloc.take_snapshot()
    sizes: list[int] = parse_all(["阿莫西林胶囊"] * 100, logger)
    after: tracemalloc.Snapshot = tracemalloc.take_snapshot()
    logger.info("解析完成 %d 份", len(sizes))
    for stat in after.compare_to(before, "lineno")[:3]:
        logger.debug("内存增长 %s", stat)
```

#### 四、实践演示与验证

实验目录 `labs/python/phase06-engineering/03-logging-debug-profiling/`，在 `labs/python/` 下执行 `uv run python phase06-engineering/03-logging-debug-profiling/main.py`，剖析用 `uv run python -m cProfile -s cumtime phase06-engineering/03-logging-debug-profiling/main.py`。实验要看见的三件事：① `root` 控制台只出现 WARNING 及以上、`druglabel.log` 文件里出现 DEBUG 级别的「解析阿莫西林胶囊」日志；② `pydantic-settings` 从 `.env.local` 读入 `DRUGLABEL_ENV`，缺必填项时抛出带字段路径的 `ValidationError`；③ `cProfile` 输出里 `cumtime` 最高的函数名被打印出来，`tracemalloc` 的 `compare_to` top 列表给出增长最多的文件与行号。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 logging 模块
- Python 官方文档《logging HOWTO》：docs.python.org/zh-cn/3.12/howto/logging.html ｜ Python 官方文档 `pdb` 模块：docs.python.org/zh-cn/3.12/library/pdb.html ｜ Python 官方文档 `cProfile` / `profile` 模块：docs.python.org/zh-cn/3.12/library/profile.html ｜ Python 官方文档 `tracemalloc` 模块：docs.python.org/zh-cn/3.12/library/tracemalloc.html ｜ pydantic-settings 官方文档：docs.pydantic.dev/latest/concepts/pydantic_settings/

**面试核心问**：
- 为什么 Python 服务里不该用 `print` 调试？`logging` 的 logger / handler / formatter 三者各负责什么？`logger.info("x=%s", x)` 为什么不用 f-string？
- 为什么这样设计：`logging` 要把「记录」和「输出」拆成 logger 与 handler 两层？这样设计让哪些运行时调整成为可能？（提示：不改代码切换日志级别、同一日志同时输出到文件与日志平台）
- `pydantic-settings` 与 `python-dotenv` 有什么区别？为什么配置校验要放在「启动时」而不是「用到时」？`uv run` 会自动加载 `.env.local` 吗？
- 什么场景不该用 / 容易踩的坑：`cProfile` 的结果什么时候会误导你（固定开销、I/O 等待、采样 vs 确定性）？`tracemalloc` 看不到哪些内存？`py-spy` 在 Windows 上为什么受限？
- 线上服务内存持续增长，你会按什么顺序排查？（提示：先看指标趋势 → `tracemalloc` 快照对比 → 定位持有引用的全局缓存 / 闭包）
}}

## 已有笔记

- @labs/python/phase06-engineering/03-logging-debug-profiling/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-06-engineering-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/06 工程化、测试与桌面/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段06「工程化、测试与桌面」的第03篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
