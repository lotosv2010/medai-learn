# AI 工程系列 · 阶段一「Python 学习」公众号文章大纲

> 目标读者：有 10 年前端 / Node.js 经验、Python 零基础，正在系统转型 AI Agent 全栈开发的开发者（含本仓库作者本人）
> 写作原则：**先跑起来、再讲原理、每篇踩一次坑**——语法求快，机制讲透；可迁移概念给「JS/TS ↔ Python」并排对照，Python 独有机制给「笨办法 ↔ Pythonic」并排对照，篇幅留给缩进块、名字绑定、str/bytes、生成器、描述符、GIL、asyncio 显式事件循环这些与 JS 心智真正不同的地方
> 与其他大纲的根本区别：本系列文是 **0 基础新学**（边学边写、每篇配可运行的 Jupyter notebook），不是「整理已学知识」；学习顺序与依赖关系以 `docs/roadmap/ai-agent-fullstack-roadmap.md` 为准，本文件只答「阶段一每一篇怎么讲」
> 背景：有医疗电商前端经验，全系列以虚拟项目「药品说明书助手」（包名 `druglabel`）串联——从一份脏乱的说明书文本开始，逐子阶段做成「清洗 → 解析 → 并发处理 → Web API → 数据分析 → 可安装包」的工具链
> 篇数口径：本阶段 **33 篇**（旧 Python 路线 01 的 9 篇 + 02 的 6 篇 + 03 的 6 篇 + 04 的 6 篇 + 05-01~03 的 3 篇 + 06-01~03 的 3 篇）；路线图与总索引中曾写的「28 篇」为合并时的估算值，篇数以本文件「文章规划总览」为准
> 与阶段零的分工：阶段零 17 篇 TS 文章讲「模型是什么、怎么调用」；本阶段不讲 AI，只把 Python 补齐；阶段二起用 Python 重做阶段零的调用实验并写「与 TS 版的差异」，不在本阶段预告

---

## 系列定位

**「阶段一：Python 学习」**

- 篇数：**33 篇**（1.1 基础语法与运行时 15 篇 + 1.2 并发与系统编程 6 篇 + 1.3 Web 后端与数据库 6 篇 + 1.4 数据处理 3 篇 + 1.5 工程化与测试 3 篇），无独立导读篇、无收口篇，建议周期 9~11 周
- 核心主线：**先把 Python 写顺**（环境 → 语法 → 容器 → 函数 → 模块 → 异常 → OOP）→ **再读懂 Python 独有机制**（生成器 → 装饰器 → 类型系统 → 描述符 → 标准库 → 对象模型 / GIL）→ **然后让它在并发下跑起来**（线程 → 进程 → asyncio → HTTP → 子进程 → 通知）→ **再把它做成服务**（选型 → FastAPI → 数据库 → 缓存 → 认证与流式 → 部署）→ **顺手会处理数据**（爬虫 → Pandas → 可视化）→ **最后把它当工程干**（打包与 CI → pytest → 日志 / 配置 / 剖析）
- 编排原则：按「**一个 Node 开发者写第一个 Python 后端的真实顺序**」排列，每篇只回答一个「此刻真实会踩的坑」；子阶段归属由路线图规定，子阶段内部按依赖重排（类型进阶放装饰器之后、正则标准库收口 1.1、GC / GIL 衔接 1.2）
- **每篇统一的七步闭环主线**（详见下一节）：**从一个你已经会的问题开始 → Python 的写法对照着跑一遍 → 像但不一样：心智差异对照 → 踩一次坑 → 为什么这样设计 + 落到 druglabel → 动手验证与练习 → 小结、面试核心问与参考**
- **三种开篇模式**：A 可迁移概念（JS/TS 代码 ↔ Python 代码并排）、B Python 独有机制（笨办法 ↔ Pythonic 并排）、C 框架 / 工具篇（先跑完整最小示例，再回头拆解）；每篇在总览表标注模式
- 独有形态：**同一个 `druglabel` 包逐篇长大**，**一篇一本 notebook**——1.1 的 15 篇在 notebook 的「落地」cell 里依次长出 `models` → `clean` → `io` → `errors` → `service` → `pipeline` → `decorators` → `typing_ext` → `orm` → `parse` → `cli` 一组函数与类；1.2 用它做并发管道，1.3 把它包成 `druglabel_api` 服务（`scripts/`），1.4 为它采集与分析数据，1.5 把它打成可安装包。读者能在 git log 里看见自己的成长
- 特色：每篇 3 个「面试核心问」，文章内按「💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例」展开；代码全部带类型注解并过 ruff + mypy；每篇一本 notebook 落 `labs/python/notebooks/`，固定「熟悉的代码 → 对照跑一遍 → 踩坑 → 落地 → 验证与练习 → 答案」的 cell 结构；全阶段零 API 费用（无 LLM 调用）
- 示例模型约定：全系列复用 `Drug`（`drug_id` / `name` / `spec` / `form` / `manufacturer`）与 `Instruction`（`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一），1.3 追加 `Prescription` / `PrescriptionItem`；示例数据统一用 3~5 种常见非处方药，剂量数字一律「示例性」，不出现真实患者信息

### 每篇文章的通用主线

**为什么是七步而不是五段**：旧 Python 路线给的是「使用与实践 → 设计与原理 → 工程落地 → 实践演示 → 参考」五段式。对「有经验、零基础」的读者它有两个问题——概念先于代码（读者还没跑过就先读原理），以及没有固定的「踩坑」与「练习」位置（老手学新语言最有价值的两件事）。对照 Python 官方教程、FastAPI 官方教程、MDN 学习区、Hitchhiker's Guide、pytest 文档的做法，本系列改为七步闭环：

| 步 | 回答的问题 | 固定内容 | 固定形态 |
|---|---|---|---|
| **一、从一个你已经会的问题开始** | 这篇解决 druglabel 里的什么问题？在 JS/TS 里我已经会怎么写？ | 1 段场景 + 1 段读者已熟悉的代码（JS/TS 解法，或「用 JS 思路硬写 Python 的笨办法」） | 2~3 段 + 1 个代码块 |
| **二、Python 的写法：对照着跑一遍** | Python 里最小可运行的等价写法是什么？跑起来看到什么？ | 对照代码并排 + notebook 真实输出 | 1 个对照代码块 + 输出 |
| **三、像但不一样：心智差异对照** | 哪些可以直接迁移、哪些是「假朋友」、哪些是 Python 独有？ | 三栏表：可迁移 / 像但不同 / Python 独有，每栏 1~3 行 | 表格 |
| **四、踩一次坑** | 这主题最常见的坑是什么？报错长什么样？ | 1~2 个坑：错误示例 → 真实 Traceback 或非预期输出 → 修正 → 一句原因 | 代码块 + 输出 + 修正 |
| **五、为什么这样设计 + 落到 druglabel** | 为什么 Python 这样设计？边界在哪？在项目里怎么写？ | 设计动机 + 边界（留给哪一篇）+ 1 个带类型注解的完整代码块（首行注释写文件路径） | 2~3 段 + 1 个代码块 |
| **六、动手验证与练习** | 我怎么确认学会了？ | notebook 路径 + 运行命令 + 要看见的三件事 + 1 个「试着改一改」练习（给提示，答案在 notebook 末 cell） | 列表 |
| **七、小结、面试核心问与参考** | 这篇记住什么？面试怎么问？去哪深入？ | 3 条小结（动词开头、一行一条）+ 面试核心问 3 个 + 参考 2~3 条 + 产出物 1 行 | 列表 |

**三种开篇模式**（决定第一步、第二步怎么写）：

| 模式 | 第一步「你熟悉的代码」给什么 | 第二步「对照」怎么并排 | 适用篇目 |
|---|---|---|---|
| **A 可迁移概念** | 对应的 JS/TS 代码（读者已经会写） | JS/TS ↔ Python 同一功能的最小代码并排 | 02、03、04、05、06、07、08、09、14、19、26、32 |
| **B Python 独有机制** | 「没有这个机制时你会怎么写」——用 JS 思路硬写的冗长 Python | 冗长写法 ↔ Pythonic 写法并排（如手写 `Reverse` 类 ↔ `yield`） | 10、11、12、13、15、16、17、18、20、21、23、25 |
| **C 框架 / 工具篇** | 「在 NestJS / Drizzle / Vitest / PM2 里你怎么做同一件事」 | 先给完整可运行最小示例并跑起来（如先打开 `/docs` 看到效果），再回头拆解 | 01、22、23、24、27、28、29、30、31、33 |

**学习流程**：

```
读原理（官方文档 3.13 中文 + 对照 JS/TS）
  → 跑 notebook（labs/python/notebooks/NN-{slug}.ipynb，一篇一本，边改边跑，完成第六步练习）
  → 写文章（docs/articles/14 python/{子阶段}/YYYY-MM-DD-{slug}.md，输出与报错取自 notebook）
```

### 为什么 33 篇、为什么这样排

**为什么是 33 篇而不是路线图曾写的 28**：28 是 2026-12-24 合并路线时按「python 06 只算 3 篇」做的粗估，未逐篇清点。逐篇清点后：python 01 有 9 篇、02 有 6 篇、03 有 6 篇、04 有 6 篇、05-01~03 有 3 篇、06-01~03 有 3 篇，合计 33。本大纲不合并任何两篇——每一篇在旧路线里都已是一个独立技能栈，合并后单篇会超过 8000 字、notebook 臃肿。

**为什么 01-01 不拆成「环境」+「第一个项目」两篇**：uv / ruff / mypy / pyproject 的知识点密度撑不起两篇，第二篇会退化成「敲命令截图」。合并后用一条「`uv init` → `uv add` → ruff / mypy 基线 → `uv run jupyter lab` → 第一个 notebook」的完整链路讲完。

**为什么把 06-01 的最小工具链前移到第 01 篇**：从第 02 篇起每篇代码都要过 ruff + mypy，工具链必须第一天就位；而 CI 与打包发布「有了真实包才有意义」，留在第 31 篇。

**为什么 02-04 类型进阶放在第 12 篇（装饰器之后）而不是紧跟 01-09**：`ParamSpec` 的唯一动机是「给装饰器保留签名」，没写过装饰器就讲它等于背语法；`Protocol` 放在 OOP 进阶前一篇，正好与第 13 篇的继承 / ABC 做「结构类型 vs 名义类型」对照。

**为什么 02-06 正则与标准库放到第 14 篇、02-05 对象模型 / GIL 放到第 15 篇**：前者是 1.1 产出物「文本清洗 CLI」的收口篇，需要前面所有工具就位；后者是 1.2 并发模型的直接前置——「GIL 是什么」讲完，下一篇「threading 怎么办」自然接上。

**为什么 04-03 数据库以 PostgreSQL 为主**：阶段三 RAG 要用 pgvector，`apps/api` 与 `apps/agent` 技术栈已定 PG 16，路线图 2.2 的降级路径也围绕 PG 写。MySQL 保留为驱动与方言对照小节，满足菜鸟教程「MySQL 必学」的覆盖要求。

**为什么不设导读篇、不设收口篇**：导读要讲的「怎么从 JS 迁移到 Python」下沉到第 02 篇的「名字绑定」段——那是第一个真正的差异点；收口要讲的「阶段产出物」分散在 14（清洗 CLI）、18（异步管道）、27（API 服务）、29（数据统计）、31~33（可安装包 + 测试 + CI）五处，每处各有验收。

**快速上手线**：按路线图第五章 C 节，时间紧张时学完 1.1~1.3（第 01~27 篇）即可进阶段二，1.4 / 1.5 可延后；但第 32 篇 pytest 建议不要跳——阶段二起每个实验都要写测试。

### 本机环境与降级路径

| 约束 | 影响篇目 | 处理 |
|---|---|---|
| Windows 10，PowerShell 为主 | 01、03、17、20、27、33 | 编码默认 GBK（第 03 篇讲清）；`multiprocessing` 用 spawn（第 17 篇）；`py-spy` 需管理员权限（第 33 篇）；Nginx / Docker 不要求本机安装 |
| 本机 Python 3.13.12（uv 管理）/ uv 0.10.10 | 全部 | `pyproject` 统一 `requires-python = ">=3.13"`、`.python-version` 固定 3.13；3.13 的 free-threaded / JIT 只作了解（第 15 篇） |
| 无 Docker | 24、25、27 | PostgreSQL 用本地安装的 PG 16（无 pgvector 扩展，第 24 篇只建普通表）；Redis 缺失时降级为进程内 `InMemoryStore`（第 25 篇，沿用阶段零先例）；Dockerfile 只写不构建，宿主机 `uvicorn` 直跑验证（第 27 篇） |
| 本地 PG 无 pgvector | 24 | `Vector` 列类型只作代码示例与预告，实验用普通列替代；阶段三 RAG 再切换到 SQLite / 内存 + 余弦的降级路径 |
| 无 MongoDB | 25 | 实验分两段：缓存 / 锁 / 限流（必做，内存降级可跑）与 MongoDB 文档操作（有环境才跑，无环境读代码） |
| 无外网 SMTP | 21 | `aiosmtpd` 本地调试服务器，零外网依赖 |
| 爬虫目标站点 | 28 | 只采集公开药品说明书页面，遵守 robots 与频率；实验优先用本地保存的 HTML 快照，避免网络波动影响复现 |
| 零 LLM 调用 | 全部 | 本阶段不调任何大模型 API，实验费用 ¥0；阶段二起才有预算概念 |

### 与其他大纲的关系

> 位置说明：本文件是阶段一「Python 学习」的篇目大纲，放在 `docs/plans/` 下按目录编号 `12` 命名，与 `05 node-fullstack` 等系列大纲同级；学习顺序与依赖关系仍以 `docs/roadmap/ai-agent-fullstack-roadmap.md` 为准。后续 AI 阶段（阶段二起）的大纲仍按 `ai-phase-{NN}-{英文 slug}-outline.md` 命名。

| 文件 | 负责什么 |
|---|---|
| `docs/roadmap/ai-agent-fullstack-roadmap.md` | 怎么学：八个阶段的依赖关系、语言 / 技术栈 / 架构 / 框架选型、本机约束与降级路径 |
| `docs/roadmap/python-learning-roadmap.md`（冻结） | 篇目池与菜鸟教程覆盖映射：本大纲的 33 篇全部来自它的 01~04、05-01~03、06-01~03；它的「JS/TS 对照」列是本大纲各篇第三步的起点，本大纲不再复述覆盖映射 |
| 阶段零的三份 TS 大纲（已于 2026-12-24 删除，git 历史可查） | 五段式骨架与「实验区约定」表的结构来源 |
| 本文件 | 阶段一怎么讲 + 怎么练：33 篇细纲、七步闭环主线、`druglabel` 增长路径、notebook 实验设计 |
| `05 node-fullstack-series-outline.md`、`09 miniprogram-series-outline.md`（同目录） | 对照来源：本阶段多处「FastAPI ≈ Hono + Zod」「SSE 与 Node 版逐项对照」的 TS 侧基准 |
| `10 frontend-ops-series-outline.md`（同目录） | 部署通用原理（Nginx / Docker / CI）的归属：第 27、31 篇只讲 Python 侧差异 |
| `docs/prompts/python-prompt.md` | 写作提示词：七步闭环模板与 `druglabel` 案例设定，与本文件「每篇文章的通用主线」保持同一段名 |
| 阶段二及以后的大纲（`ai-phase-02-*.md` 起） | 学完阶段一再定，不提前定稿 |
| `docs/articles/14 python/{子阶段名}/` | 文章归档：本阶段 33 篇正文 + 阶段交付物（开工时建） |

### 贯穿的医疗场景

阶段一开始前，「药品说明书助手」只是阶段零文章里被举例的药名与剂量。本阶段它**第一次变成代码**：

```
1.1 结束时：一个能跑的 CLI（notebook 内直接调用；`uv run druglabel` 要等第 31 篇打包后才可用）
  druglabel clean --input messy.txt   把一份脏乱的说明书文本洗成 Drug / Instruction
  druglabel stats                     输出剂型分布
  外加一个手写描述符迷你 ORM，让读者知道 SQLAlchemy 替自己做了什么

1.2 结束时：一条能扛的管道
  20 份说明书并发抓取与清洗，Semaphore(5) 限流、asyncio.timeout 兜底、单个失败不拖垮整批
  外加一个能发通知、能定时跑的调度器

1.3 结束时：一个能上线的服务
  /drugs /instructions /prescriptions 三个资源 + JWT 保护
  /instructions/{id}/stream SSE 流式输出 + Redis 缓存与限流 + Dockerfile 与 Nginx 配置

1.4 / 1.5 结束时：一份能看的报告与一个能装的包
  厂家 / 剂型 / 价格统计图；uv tool install . 之后在任意目录可用的 druglabel 命令，附带 pytest 与 CI
```

阶段二才让这个服务接上大模型（流式问答、结构化抽取）；阶段三接上 RAG。本阶段结束时，它应该是一个「不会对话、但工程上挑不出毛病」的 Python 后端——这正是「会写 Python」和「能写 AI 应用」之间的那道坎。

---

## 文章规划总览

| 编号 | 标题 | 核心主题 | 覆盖路线图知识点 | 开篇模式 | 实验（notebook） | 状态 |
|---|---|---|---|---|---|---|
| 01 | 环境与工具链：uv、ruff、mypy 与第一个 notebook | Python 3.13 + uv 项目初始化、依赖分组、最小工具链、JupyterLab 启动 | 1.1 环境 / uv / 工具链（含 1.5 最小工具链前移） | C | `notebooks/01-toolchain.ipynb` | ⬜ 待写 |
| 02 | 基础语法：缩进块、名字绑定与 `__name__` | 缩进即块、动态类型与名字绑定、运算符、输入输出、`if __name__ == "__main__"` | 1.1 基础语法 | A | `02-syntax-binding.ipynb` | ⬜ 待写 |
| 03 | 数字、字符串与 `str` vs `bytes` | 数字类型、字符串方法、f-string、切片、`encode` / `decode`、UTF-8 与 Windows GBK | 1.1 数字与字符串 | A | `03-str-bytes.ipynb` | ⬜ 待写 |
| 04 | 容器、推导式与 dataclasses | list / tuple / dict / set、可变 vs 不可变、推导式、`collections`、`enum`、`@dataclass` | 1.1 数据结构 | A | `04-containers-dataclasses.ipynb` | ⬜ 待写 |
| 05 | 条件与循环：`for...in`、`match/case` 与循环的 `else` | if / elif / else、for / while、break / continue / else、match/case | 1.1 条件控制与循环 | A | `05-control-flow.ipynb` | ⬜ 待写 |
| 06 | 函数、作用域与 functools | def、默认参数陷阱、`*args` / `**kwargs`、关键字参数、LEGB、`functools` | 1.1 函数 | A | `06-functions-scope.ipynb` | ⬜ 待写 |
| 07 | 模块、包、文件 I/O 与 `with` | import 机制、`sys.path`、循环导入、`pathlib`、文件读写、`with` 与 `contextlib` | 1.1 模块 / 包 / 标准库 / I/O | A | `07-modules-files-with.ipynb` | ⬜ 待写 |
| 08 | 异常：Traceback 怎么读、`try/except/else/finally` 与异常链 | 异常层级、捕获与转抛、else / finally、`raise...from`、自定义异常 | 1.1 错误和异常 | A | `08-exceptions.ipynb` | ⬜ 待写 |
| 09 | OOP 入门与类型注解入门 | class / `__init__` / 实例属性 vs 类属性、继承、`@property`、基础注解、mypy 跑通第一个类 | 1.1 OOP 入门 / 类型注解入门 | A | `09-oop-typing-intro.ipynb` | ⬜ 待写 |
| 10 | 迭代器与生成器：惰性求值处理大文件 | 可迭代协议、`__iter__` / `__next__`、`yield`、生成器表达式、`itertools` | 1.1 迭代器 / 生成器 | B | `10-iterators-generators.ipynb` | ⬜ 待写 |
| 11 | 闭包与装饰器：函数包装的 `@` 语法糖 | 闭包与晚绑定、装饰器、带参装饰器、`functools.wraps`、叠加顺序 | 1.1 闭包 / 装饰器 | B | `11-closures-decorators.ipynb` | ⬜ 待写 |
| 12 | 类型注解进阶：Generic、Protocol、ParamSpec 与 mypy 严格模式 | `Generic`、`Protocol`、`TypedDict`、`Literal`、`Annotated`、`ParamSpec`、`Self`、mypy strict | 1.1 类型系统进阶 | B | `12-typing-advanced.ipynb` | ⬜ 待写 |
| 13 | dunder、MRO 与描述符：手写一个迷你 ORM | `__repr__` / `__eq__` / `__hash__` / `__call__`、C3 MRO、描述符协议、`__slots__`、元类（了解） | 1.1 dunder / MRO | B | `13-dunder-mro-descriptors.ipynb` | ⬜ 待写 |
| 14 | 正则与文本 / 数据标准库：re、csv、json、datetime、logging、hashlib | 命名分组、`csv.DictReader`、`json`、naive vs aware、`zoneinfo`、logging 初见、`sha256` | 1.1 正则与标准库 | A | `14-regex-stdlib.ipynb` | ⬜ 待写 |
| 15 | 对象模型、GC 与 GIL：一切皆对象的代价 | 对象三要素、引用计数、分代 GC、`weakref`、GIL 及其三个推论 | 1.1 GC / GIL | B | `15-object-model-gil.ipynb` | ⬜ 待写 |
| 16 | threading：GIL 下的多线程还能做什么 | `Thread`、`Lock` / `RLock`、竞态与死锁、`queue.Queue`、`ThreadPoolExecutor` | 1.2 多线程 | B | `16-threading.ipynb` | ⬜ 待写 |
| 17 | multiprocessing：绕开 GIL 的多进程 | fork / spawn、`if __name__` 硬要求、`Pool` / `ProcessPoolExecutor`、进程间通信、pickle 限制 | 1.2 多进程 | B | `17-multiprocessing.ipynb` | ⬜ 待写 |
| 18 | asyncio：事件循环、TaskGroup、Semaphore 与 timeout | 协程惰性、`asyncio.run`、`async with` / `async for`、结构化并发、取消语义、`to_thread` | 1.2 asyncio | B | `18-asyncio.ipynb` | ⬜ 待写 |
| 19 | socket、requests 与 httpx：Python 的 HTTP 客户端 | TCP socket 手写 HTTP、`urllib`、`requests.Session`、`httpx` 同步 / 异步、超时与重试 | 1.2 网络编程 | A | `19-http-clients.ipynb` | ⬜ 待写 |
| 20 | sys、subprocess 与 typer：系统编程与 CLI | `sys`、`subprocess` 与 `shell=True` 注入、pickle 安全边界、`StringIO`、argparse → typer | 1.2 系统与进程编程 | B | `20-subprocess-typer-cli.ipynb` | ⬜ 待写 |
| 21 | 通知与定时任务：smtplib、aiosmtpd 与 APScheduler | 阻塞库进 asyncio、`email.mime` 多部分邮件、本地 mock SMTP、APScheduler 三触发器、多 worker 重复执行 | 1.2 SMTP（了解 → 通知能力） | C | `21-notify-schedule.ipynb` | ⬜ 待写 |
| 22 | WSGI vs ASGI：Flask / FastAPI / Django 选型 | WSGI / ASGI callable、三框架定位、`Depends` vs NestJS IoC、项目结构惯例 | 1.3 Web 框架选型 | C | `22-wsgi-asgi.ipynb` | ⬜ 待写 |
| 23 | FastAPI 核心：路由、Pydantic、Depends 与 lifespan | `BaseModel`、`Annotated` 约束、`Depends` 生成器依赖、`lifespan`、异常处理器、中间件、OpenAPI | 1.3 FastAPI 核心 | C | `23-fastapi-core.ipynb` | ⬜ 待写 |
| 24 | SQLAlchemy 2.0 与 Alembic：异步 ORM 与数据库迁移 | `Mapped[]` 2.0 风格、Session 与 identity map、N+1 与 `selectinload`、异步引擎、Alembic、pgvector 预告 | 1.3 数据库 | C | `24-sqlalchemy-alembic.ipynb` | ⬜ 待写 |
| 25 | MongoDB 与 Redis：文档库、缓存、分布式锁与限流 | pymongo 文档模型、Redis 五大结构三用途、`SET NX PX` 锁、固定窗口限流、`Protocol` 降级 `InMemoryStore` | 1.3 NoSQL | C | `25-redis-mongo.ipynb` | ⬜ 待写 |
| 26 | JWT、SSE 与 WebSocket：认证鉴权与实时通信 | pyjwt / argon2、`OAuth2PasswordBearer`、刷新与黑名单、`StreamingResponse` SSE、WebSocket、背压 | 1.3 认证 / SSE / WebSocket | C | `26-jwt-sse-websocket.ipynb` | ⬜ 待写 |
| 27 | uvicorn、Nginx 与后台任务：部署与异步队列 | worker 模型、Nginx 反代与 `proxy_buffering off`、Dockerfile、`BackgroundTasks` → ARQ、优雅停机、健康检查 | 1.3 部署 / 后台任务 | C | `27-deploy-background-tasks.ipynb` | ⬜ 待写 |
| 28 | 爬虫：httpx + BeautifulSoup、Scrapy 与 Playwright | 请求 → 解析 → 存储、CSS 选择器、Scrapy 架构、Playwright 动态渲染、robots 与合规 | 1.4 爬虫 | C | `28-crawler.ipynb` | ⬜ 待写 |
| 29 | NumPy 与 Pandas：向量化、DataFrame 与 Jupyter | ndarray 与广播、Series / DataFrame、`loc` / `iloc`、groupby / merge、缺失值、CoW、polars / duckdb 了解 | 1.4 NumPy / Pandas | C | `29-numpy-pandas.ipynb` | ⬜ 待写 |
| 30 | matplotlib 与 pyecharts：Python 侧数据可视化 | figure / axes 对象模型、图表类型选择、中文字体、pyecharts 交互 HTML、与前端可视化分工 | 1.4 可视化 | C | `30-visualization.ipynb` | ⬜ 待写 |
| 31 | 工程化深化：pyproject、pre-commit、CI 与打包发布 | 依赖分组、`uv.lock`、pre-commit、GitHub Actions、`uv build`、`py.typed`、`[project.scripts]` | 1.5 工程化 | C | `31-packaging-ci.ipynb` | ⬜ 待写 |
| 32 | pytest：fixture、parametrize、mock 与异步测试 | 测试发现、fixture 作用域与 yield、`parametrize`、assert 重写、mock 打边界、pytest-asyncio、FastAPI 接口测试 | 1.5 pytest | A | `32-pytest.ipynb` | ⬜ 待写 |
| 33 | 日志、配置、调试与性能剖析：logging、pydantic-settings、pdb、cProfile、py-spy | logging 四件套与 dictConfig、`BaseSettings` fail-fast、`breakpoint()`、cProfile / pyinstrument / tracemalloc、py-spy | 1.5 日志 / 配置 / 性能 | C | `33-logging-config-profiling.ipynb` | ⬜ 待写 |

> **压缩预案**：时间紧张时按路线图快速上手线执行——1.1~1.3（第 01~27 篇）必做，1.4 数据处理（第 28~30 篇）与 1.5 工程化（第 31~33 篇）可延后到阶段二之后回补。不建议在 1.1~1.3 内部再合并：第 10~13 篇（生成器 / 装饰器 / 类型进阶 / 描述符）是读 FastAPI、Pydantic、SQLAlchemy 源码的四把钥匙，第 18 篇 asyncio 是阶段二流式调用的直接前置，第 24 篇 SQLAlchemy 是阶段三 pgvector 的直接前置。若一定要压，优先把第 21 篇 SMTP 降为「了解」附篇（不计篇数、不写文章，只在第 20 篇 CLI 里留一节「发通知」）。
>
> **归档位置**：33 篇正文按子阶段落在 `docs/articles/14 python/` 下五个文件夹：`01 基础语法与运行时/`（01~15）、`02 并发与系统编程/`（16~21）、`03 Web 后端与数据库/`（22~27）、`04 数据处理/`（28~30）、`05 工程化与测试/`（31~33），文件名 `YYYY-MM-DD-{slug}.md`（日期在发布当天才补，slug 以本文件「文章规划总览」的 notebook 名为准）。篇目清单与 slug 以本文件为准，阶段文件夹内不再单独维护说明文件；开工时在 `docs/articles/14 python/` 建一个 `README.md` 说明五个子文件夹与篇号的对应。

---

## 各篇详细大纲

### 第 01 篇：环境与工具链：uv、ruff、mypy 与第一个 notebook

**副标题**：npm 生态有 pnpm，Python 有 uv——但「最小工具链」和「能跑的 notebook」要第一天就位

**学习目标**：能独立完成 `uv init` → `uv add` → ruff / mypy 基线 → `uv run jupyter lab` → 跑通第一个 notebook 的完整链路；能说清 uv 与 venv / pip / poetry 的分工；能解释 `pyproject.toml` 与 `package.json` 的对应关系

**前置准备**：Python 3.13（uv 自动下载）、uv 0.10.10（本机已装）；预计 1.5 小时；费用 ¥0

**开篇模式 C（工具篇）**

> 本篇承担「后面 32 篇的地基」：工具链、JupyterLab、notebook 结构。不讲 ruff 的全部规则、不讲 mypy 严格模式（第 12 篇）、不讲 CI 与打包（第 31 篇）。

#### 一、从一个你已经会的问题开始

- 场景：接到「药品说明书助手」这个新项目，第一件事是建目录、装依赖、配 lint——在 Node 里你会 `pnpm init` + `pnpm add` + eslint + vitest，五分钟搞定。Python 里同样的事，命令一个都不一样
- 你熟悉的代码：`package.json` 的 `scripts` / `devDependencies`，以及 `pnpm install` 后的 `node_modules`

#### 二、Python 的写法：对照着跑一遍

- 对照：`uv init` ↔ `pnpm init`；`uv add httpx` / `uv add --dev ruff mypy ipykernel jupyterlab` ↔ `pnpm add` / `pnpm add -D`；`pyproject.toml` 的 `[project.dependencies]` / `[dependency-groups] dev` ↔ `dependencies` / `devDependencies`；`uv.lock` ↔ `pnpm-lock.yaml`
- 跑起来：`uv run python -c "import sys; print(sys.version)"` 看到 3.13.x；`uv run ruff check scripts notebooks` 与 `uv run mypy` 各自通过；`uv run jupyter lab` 能打开并运行 notebook

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 锁文件要提交（`uv.lock` ≈ `pnpm-lock.yaml`） | `pyproject.toml` 同时承担 `package.json` + eslint 配置 + tsconfig 的角色 | 学习项目可以不要 `src/` 和 `[build-system]`：只在 notebook 里写代码、不打包、不被别的项目 import 时，`pyproject.toml` 只承担配置入口的角色 |
| dev 依赖分组（`--dev`） | uv 不需要 `activate`——`uv run` 自动用项目环境 | `uv run` ≈ `pnpm exec` / `npx`，但是「先同步环境再运行」 |

#### 四、踩一次坑

- 坑 1：在项目根目录直接 `python -m pytest` 或 `pip install`，用的是全局 Python 而不是项目环境。真实输出：`ModuleNotFoundError: No module named 'httpx'`（明明 `uv add` 过）。修正：一律 `uv run`。原因：uv 的环境在 `.venv/`，不激活就不生效
- 坑 2：在 notebook 里 `!pip install xxx`，包装到了全局 Python 而不是项目 `.venv`。修正：回到终端 `uv add xxx`，notebook 里只用 `!uv add xxx`（会先同步环境）。原因：`!` 开头的命令继承 kernel 的环境变量，而 `pip` 不认 uv 的锁文件

#### 五、为什么这样设计 + 落到 druglabel

- 为什么 uv 把「虚拟环境 + 依赖 + 锁文件 + 运行」合成一个命令：Python 历史上 venv / pip / pip-tools / poetry / pipx 分散在五个工具里，uv 用 Rust 把它们合成一个，所以不需要 `activate`
- 为什么 ruff + mypy：ruff 一个工具替代 flake8 + isort + black 的 lint 部分；mypy 是类型检查器，Python 的类型注解不在运行时强制（第 09 篇讲为什么这是红利）
- 边界：ruff 规则细节与 `--fix`、pre-commit 留第 31 篇
- 落地：`labs/python/` 的 `pyproject.toml`（`[project]` / `[dependency-groups]` / `[tool.ruff]` / `[tool.mypy]` 四段基线），无 `[build-system]`——学习项目不需要打包

```python
# labs/python/notebooks/01-toolchain.ipynb 的「对照跑一遍」cell：用 tomllib 读本项目 pyproject.toml
import tomllib
from pathlib import Path

project = tomllib.loads(Path("pyproject.toml").read_text(encoding="utf-8"))
print(project["project"]["name"], project["dependency-groups"]["dev"])
```

#### 六、动手验证与练习

- notebook：`labs/python/notebooks/01-toolchain.ipynb`；运行：在 `labs/python/` 下 `uv run jupyter lab`，kernel 选项目 `.venv`（自动识别）
- 要看见的三件事：① `!uv run python -c "import sys; print(sys.version)"` 打印 `3.13.x`；② `!uv run ruff check scripts notebooks` 输出 `All checks passed!`；③ `!uv run jupyter lab` 能启动并打开 notebook
- 试着改一改：把 `[tool.ruff] line-length` 改成 100，写一行 90 字符的代码，看 ruff 是否还报 `E501`（提示：改完要重新运行 cell）

#### 七、小结、面试核心问与参考

- 小结：用 `uv init` 建项目，`uv add` 管依赖，`uv run` 替代 `activate`；`pyproject.toml` 是 Python 项目的唯一配置入口；ruff 管 lint + format，mypy 管类型，两者从第一天就位
- 面试核心问：
  - uv 和 venv / pip / poetry 的区别是什么？为什么 uv 不需要激活虚拟环境？
  - `pyproject.toml` 和 `requirements.txt` 有什么区别？`uv.lock` 为什么要提交？
  - 学习项目为什么可以不要 `src/` 和 `[build-system]`？什么时候必须加回来（被打包、被别的项目 import）？
- 参考：Python 官方文档 3.13（中文）「虚拟环境和包」；uv 官方文档「Projects」与「Using Jupyter within a project」；ruff 官方文档「Tutorial」

**产出物**：`labs/python/`（可运行的 uv 项目 + ruff / mypy 基线 + 第一本 notebook）

---

### 第 02 篇：基础语法：缩进块、名字绑定与 `__name__`

**副标题**：Python 没有 `{}`，没有 `let` / `const`，变量只是「贴在对象上的名字」

**学习目标**：能读懂并写出缩进块、f-string、`input` / `print`；能解释「赋值是名字绑定而非拷贝」；能说清 `if __name__ == "__main__"` 的作用

**前置准备**：第 01 篇的工具链；预计 1.5 小时

**开篇模式 A（可迁移概念）**

> 本篇只讲「写法差异」与第一个真正的心智差异（名字绑定）。可变对象、`is` vs `==` 的深挖留第 04 篇；模块机制留第 07 篇；`__name__` 在多进程里的硬要求留第 17 篇。

#### 一、从一个你已经会的问题开始

- 场景：CLI 要读入一份说明书文本、打印清洗前后的行数——在 Node 里你会 `const fs = require('fs')`、模板字符串、`if (process.argv[1] === __filename)`
- 你熟悉的代码：JS 的块用 `{}`、变量用 `let` / `const`、字符串用反引号

#### 二、Python 的写法：对照着跑一遍

- 对照：`let n = 1` ↔ `n = 1`；`{ ... }` ↔ 缩进四空格；`` `共 ${n} 行` `` ↔ `f"共 {n} 行"`；`process.argv[1] === __filename` ↔ `if __name__ == "__main__":`
- 跑起来：notebook 里依次执行，看到 `print` 输出与 f-string 结果

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| `+ - * /`、比较、`and` / `or` / `not` ↔ `&&` / `\|\|` / `!` | 没有 `let` / `const`——赋值即绑定，同一名字可先后指向不同类型 | 缩进是语法：一个缩进块就是一个作用块，混用 Tab 和空格会报 `TabError` |
| 单行注释 `#` ↔ `//` | 字符串单双引号等价；没有反引号，用 f-string | `__name__`：被直接运行时是 `"__main__"`，被 import 时是模块名 |

#### 四、踩一次坑

- 坑：`a = [1, 2]; b = a; b.append(3)` 然后 `print(a)` 看到 `[1, 2, 3]`。非预期输出：初学者以为 `b = a` 是拷贝。修正：`b = a.copy()` 或 `b = a[:]`。原因：赋值只复制「名字到对象」的绑定，不复制对象（第 04 篇深挖）
- 坑：混用 Tab 与空格缩进，真实报错 `TabError: inconsistent use of tabs and spaces in indentation`。修正：编辑器设为「Tab = 4 空格」，ruff 会自动查出

#### 五、为什么这样设计 + 落到 druglabel

- 为什么用缩进：Python 的设计目标是「可读性优先」，缩进把「视觉结构」和「逻辑结构」强制合一，省掉 `{}` 与分号；代价是复制粘贴时容易破坏结构
- 为什么没有 `let` / `const`：Python 的变量是「名字」，不是「容器」；不可变性由对象（`tuple` / `frozen`）而不是名字保证
- 边界：作用域规则（LEGB）留第 06 篇
- 落地：`scripts/hello.py`——用 `if __name__ == "__main__"` 守卫入口，直接运行时打印版本、被 import 时沉默；notebook 里用 `!uv run python scripts/hello.py` 与 `import hello` 对照两者差异（notebook 不建 `src/` 包，本篇不写 `__main__.py`）

```python
# labs/python/scripts/hello.py：`__name__` 守卫的最小示例（notebook 第 02 篇「落地」cell 创建并运行）
"""直接运行打印版本；被 import 时什么都不做。"""

VERSION = "0.1.0"


def main() -> None:
    print(f"druglabel {VERSION}")


if __name__ == "__main__":
    main()
```

#### 六、动手验证与练习

- notebook：`notebooks/02-syntax-binding.ipynb`
- 要看见的三件事：① `b = a; b.append(3)` 后 `a` 变成 `[1, 2, 3]`，`a.copy()` 后不变；② 故意混用 Tab 缩进的 cell 抛 `TabError`；③ 同一个 `hello.py` 文件，`uv run python scripts/hello.py` 时 `__name__` 是 `"__main__"`，而 `import hello` 时是 `"hello"`——这是 `if __name__ == "__main__"` 守卫的由来
- 试着改一改：把 `main()` 改成接收一个命令行参数并打印（提示：`import sys; sys.argv[1]`，记得处理没有参数时的 `IndexError`）

#### 七、小结、面试核心问与参考

- 小结：用缩进而非花括号组织代码块；把赋值理解为「名字绑定到对象」而不是「拷贝进变量」；用 `if __name__ == "__main__"` 保护入口
- 面试核心问：
  - Python 的变量和 JS 的变量有什么本质区别？`b = a` 之后修改 `b`，`a` 为什么会变？
  - Python 为什么用缩进？混用 Tab 和空格会怎样？
  - `if __name__ == "__main__"` 是做什么的？被 import 时会执行吗？
- 参考：Python 官方文档 3.13（中文）「Python 速览」「更多控制流工具」

**产出物**：`scripts/hello.py`（`__name__` 守卫示例）

---

### 第 03 篇：数字、字符串与 `str` vs `bytes`

**副标题**：JS 的 `string` 永远是文本，Python 有 `str` 和 `bytes` 两种——在 Windows 上不搞清编码，读一个中文说明书文件就会炸

**学习目标**：能区分 `int` / `float` 与 JS `number` 的差异；能熟练使用字符串方法、f-string、切片；能说清 `str` 与 `bytes` 的边界并正确处理 `encode` / `decode` 与 UTF-8 / GBK

**前置准备**：第 02 篇；预计 2 小时

**开篇模式 A（可迁移概念）**

> 本篇讲数字与字符串的写法差异，重点放 `str` / `bytes` 与编码。文件读写的完整 API 留第 07 篇；正则留第 14 篇。

#### 一、从一个你已经会的问题开始

- 场景：读一份 Windows 记事本保存的 GBK 编码说明书，Node 里 `fs.readFileSync(p, 'utf8')` 多半能猜对，Python 里 `open(p).read()` 直接乱码或报错
- 你熟悉的代码：JS 的 `string`、`indexOf`、`slice`、模板字符串；`Buffer` 是二进制但很少直接碰

#### 二、Python 的写法：对照着跑一遍

- 对照：`s.length` ↔ `len(s)`；`s.slice(1)` ↔ `s[1:]`；`s.includes('x')` ↔ `'x' in s`；`s.trim()` ↔ `s.strip()`；`` `${a}-${b}` `` ↔ `f"{a}-{b}"`
- 跑起来：notebook 里 `"说明书".encode("utf-8")` 看到 `b'\xe8\xaf\xb4...'`，再 `.decode("utf-8")` 还原

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 字符串不可变；索引、切片、拼接 | Python 的 `str` 是 Unicode 码点序列，没有「字符编码」概念；JS 字符串是 UTF-16 码元 | `bytes` 是独立的字节序列类型，`str` 和 `bytes` 不能直接拼接（`TypeError`） |
| `Number` 是浮点，Python 有任意精度 `int` | `/` 永远返回 `float`，`//` 才是整数除法 | `encode` / `decode` 必须显式：文本进出的边界处要写 `encoding="utf-8"` |

#### 四、踩一次坑

- 坑 1：`"说明书".encode("utf-8").decode("gbk")` 得到乱码 `璇存槑涔`；或者打开 GBK 文件时报 `UnicodeDecodeError: 'utf-8' codec can't decode byte 0xd2 in position 0: invalid continuation byte`。修正：`open(path, encoding="gbk")` 或统一转存为 UTF-8。原因：Windows 默认编码是 GBK，Python 3.15 之前 `open()` 不写 `encoding` 就用系统默认
- 坑 2：`"2" + 2` 报 `TypeError: can only concatenate str (not "int") to str`，而不是 JS 的 `"22"`。修正：`"2" + str(2)` 或 `int("2") + 2`。原因：Python 不做隐式类型转换

#### 五、为什么这样设计 + 落到 druglabel

- 为什么分 `str` / `bytes`：Python 3 的设计原则是「程序内部只处理 Unicode 文本，边界处显式编解码」，避免 Python 2 时代「字节和文本混用」的混乱
- 为什么 `/` 返回 `float`：避免 `1 / 2 == 0` 这类整数除法陷阱
- 边界：`codecs`、`errors=` 参数、BOM 处理留第 07 篇文件读写
- 落地：`druglabel/clean.py` 的第一版——把一行脏文本按空白切分、去掉首尾空白、统一小写

```python
# labs/python/notebooks/03-str-bytes.ipynb 的「落地」cell（clean.py）：说明书文本清洗的第一版
"""把一行脏文本规范化：去首尾空白、合并连续空白、统一小写。"""

import re


def normalize_line(line: str) -> str:
    """规范化一行说明书文本。"""
    stripped = line.strip()
    if not stripped:
        return ""
    return re.sub(r"\s+", " ", stripped).lower()


def read_text(path: str, encoding: str = "utf-8") -> str:
    """按指定编码读入文本；Windows 记事本文件通常是 gbk。"""
    with open(path, encoding=encoding) as f:
        return f.read()
```

#### 六、动手验证与练习

- notebook：`notebooks/03-str-bytes.ipynb`
- 要看见的三件事：① `"说明书".encode("utf-8")` 与 `.encode("gbk")` 字节不同、长度不同；② 用 `encoding="utf-8"` 读 GBK 文件抛 `UnicodeDecodeError`，改 `"gbk"` 后正常；③ `normalize_line("  阿莫西林  胶囊   ")` 输出 `阿莫西林 胶囊`
- 试着改一改：给 `read_text` 加一个 `errors="replace"` 参数，看读坏文件时是乱码还是报错（提示：思考什么时候该 `replace`，什么时候该直接报错）

#### 七、小结、面试核心问与参考

- 小结：区分 `str`（文本）与 `bytes`（字节），边界处显式 `encode` / `decode`；打开文本文件永远写 `encoding="utf-8"`；记住 `/` 返回 `float`、`//` 返回 `int`
- 面试核心问：
  - `str` 和 `bytes` 有什么区别？什么时候需要 `encode` / `decode`？
  - Windows 上读中文文件乱码，怎么排查和修复？
  - Python 的 `/` 和 `//` 有什么区别？`"2" + 2` 会怎样？
- 参考：Python 官方文档 3.13（中文）「Unicode HOWTO」「Python 速览」

**产出物**：`druglabel/clean.py`（`normalize_line` / `read_text`）

---

### 第 04 篇：容器、推导式与 dataclasses

**副标题**：JS 用 `Array` + `Object` 打天下，Python 有四种容器——选错一种，性能和可读性都差一截

**学习目标**：能根据「有序 / 无序、可变 / 不可变、是否去重」选对 list / tuple / dict / set；能写列表 / 字典 / 集合推导式；能用 `collections`、`enum`、`@dataclass` 建模药品数据并说清 dataclass 与 Pydantic 的边界

**前置准备**：第 03 篇；预计 2.5 小时

**开篇模式 A（可迁移概念）**

> 本篇讲容器选型与数据建模。可变默认参数的坑留第 06 篇；`__eq__` / `__hash__` 的契约留第 13 篇；Pydantic 留第 23 篇。

#### 一、从一个你已经会的问题开始

- 场景：说明书里有「适应症列表」「规格键值对」「厂家集合」，还要一个 `Drug` 对象——在 Node 里你会用数组、对象字面量、`Set`，以及 interface / class
- 你熟悉的代码：`const tags = ['a', 'b']`、`const spec = { size: '24粒' }`、`new Set()`、`interface Drug { ... }`

#### 二、Python 的写法：对照着跑一遍

- 对照：`[1, 2]` ↔ `[1, 2]`（list）；`{a: 1}` ↔ `{"a": 1}`（dict）；`new Set([1])` ↔ `{1}`（set）；`[1, 2]` 不可变版 ↔ `(1, 2)`（tuple）；`arr.map(x => x * 2)` ↔ `[x * 2 for x in arr]`
- 跑起来：notebook 里把三种推导式各写一遍并打印

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| list ≈ Array、dict ≈ Object（但 key 可以是任意可哈希对象） | tuple 是「不可变 list」，但元素本身可变；可作 dict 键 | 推导式（list / dict / set）；`collections.deque` / `Counter` / `defaultdict` |
| `for...of` ↔ `for x in` | `{}` 是空 dict 不是空块；没有对象字面量里的方法简写 | `@dataclass`：自动生成 `__init__` / `__repr__` / `__eq__`；`Enum` / `StrEnum` |

#### 四、踩一次坑

- 坑 1：`matrix = [[0] * 3] * 3` 然后改 `matrix[0][0]`，发现三行全变。非预期输出。修正：`[[0] * 3 for _ in range(3)]`。原因：`* 3` 复制的是「同一个内层 list 的引用」
- 坑 2：`@dataclass class D: x: list = []` 报 `ValueError: mutable default <class 'list'> for field x is not allowed`。修正：`x: list = field(default_factory=list)`。原因：默认值在类定义时求值一次，所有实例共享

#### 五、为什么这样设计 + 落到 druglabel

- 为什么四种容器：list（有序可变）、tuple（有序不可变、可哈希）、dict（键值映射、保序）、set（去重、O(1) 成员检测）——按「需要什么操作」选，不像 JS 只有两个
- 为什么有推导式：把「map + filter」压缩成一行，且比 `map()` 更可读
- 为什么有 dataclass：Python 没有对象字面量，`@dataclass` 让「纯数据类」不用手写 `__init__`；它不校验类型，校验是 Pydantic 的事
- 边界：`frozen=True` 与哈希留第 13 篇
- 落地：`druglabel/models.py`——全系列复用的 `Drug` / `Instruction`

```python
# labs/python/notebooks/04-containers-dataclasses.ipynb 的「落地」cell（models.py）：全系列复用的数据模型
"""药品与说明书的数据模型（阶段一用 dataclass，阶段三后可换成 Pydantic）。"""

from dataclasses import dataclass, field
from enum import StrEnum


class DosageForm(StrEnum):
    """剂型枚举。"""

    TABLET = "片剂"
    CAPSULE = "胶囊"
    GRANULE = "颗粒"
    LIQUID = "口服液"


@dataclass
class Drug:
    """药品。"""

    drug_id: str
    name: str
    spec: str
    form: DosageForm
    manufacturer: str
    tags: list[str] = field(default_factory=list)


@dataclass
class Instruction:
    """说明书，与药品一对一。"""

    instruction_id: str
    drug_id: str
    indications: list[str] = field(default_factory=list)
    dosage: str = ""
    contraindications: list[str] = field(default_factory=list)
    adverse_reactions: list[str] = field(default_factory=list)
    storage: str = ""
```

#### 六、动手验证与练习

- notebook：`notebooks/04-containers-dataclasses.ipynb`
- 要看见的三件事：① `[[0] * 3] * 3` 改一个元素后三行全变，推导式版正常；② `@dataclass` 的 `x: list = []` 抛 `ValueError`，`default_factory` 正常；③ `Drug("D001", "阿莫西林胶囊", "0.25g*24粒", DosageForm.CAPSULE, "示例制药")` 打印出完整 repr
- 试着改一改：给 `Drug` 加一个 `@property def is_otc(self) -> bool`（提示：第 09 篇会讲 property，这里先照猫画虎；或者用 `tags` 里是否含 `"otc"` 判断）

#### 七、小结、面试核心问与参考

- 小结：按「有序 / 可变 / 去重」四选一容器；用推导式替代 `map` + `filter`；用 `@dataclass` 建模纯数据，可变默认值用 `default_factory`
- 面试核心问：
  - list 和 tuple 的区别是什么？tuple 里的元素可以修改吗？
  - `[[0] * 3] * 3` 有什么问题？为什么？
  - dataclass 和 Pydantic `BaseModel` 有什么区别？什么时候用哪个？
- 参考：Python 官方文档 3.13（中文）「数据结构」「`dataclasses`」「`enum`」

**产出物**：`druglabel/models.py`（`DosageForm` / `Drug` / `Instruction`）

---

### 第 05 篇：条件与循环：`for...in`、`match/case` 与循环的 `else`

**副标题**：Python 的 `for` 不是计数循环，是「遍历任何可迭代对象」——而循环还能带 `else`

**学习目标**：能写 `if / elif / else`、`for / while`、`break / continue`；能解释 `for...in` 遍历的是可迭代对象而不是索引；能用 `match/case` 做结构化分支；能说清循环 `else` 的执行时机

**前置准备**：第 04 篇；预计 1.5 小时

**开篇模式 A（可迁移概念）**

> 本篇只讲控制流写法。`range` / `enumerate` / `zip` 的「循环技巧」在这里顺带讲；迭代协议本身留第 10 篇。

#### 一、从一个你已经会的问题开始

- 场景：遍历说明书行号与内容、按剂型分支处理——Node 里你会 `for (let i = 0; ...)`、`for...of` + `entries()`、`switch`
- 你熟悉的代码：`for (const [i, line] of lines.entries())`、`switch (form) { case '片剂': ... }`

#### 二、Python 的写法：对照着跑一遍

- 对照：`for (let i = 0; i < n; i++)` ↔ `for i in range(n)`；`for (const [i, x] of xs.entries())` ↔ `for i, x in enumerate(xs)`；`switch` ↔ `match/case`（3.10+）
- 跑起来：notebook 里用 `enumerate` / `zip` / `reversed` 各遍历一次并打印

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| `if / else if / else` ↔ `if / elif / else` | `for` 没有 C 风格三段式，遍历的是元素；需要索引用 `enumerate` | `for...else` / `while...else`：循环「正常结束」时执行，`break` 则不执行 |
| `break` / `continue` | `match/case` 是模式匹配（可解包、可守卫），不只是常量比较 | `range()` 是惰性对象，不是列表 |

#### 四、踩一次坑

- 坑 1：边遍历 list 边 `remove` 元素，结果跳过了相邻元素。非预期输出。修正：遍历副本 `for x in xs[:]` 或推导式新建列表。原因：遍历依赖索引，删除后索引错位
- 坑 2：`match x: case 1 | 2:` 写成 `case (1 or 2):`。真实报错或永远不匹配。修正：`|` 是「或模式」。原因：`match` 里是模式语法，不是布尔表达式

#### 五、为什么这样设计 + 落到 druglabel

- 为什么 `for` 遍历元素而不是索引：绝大多数循环都是「对每个元素做事」，索引是少数需求；这也让自定义对象只要实现迭代协议就能被 `for`（第 10 篇）
- 为什么有循环 `else`：把「找遍了没找到」这种逻辑从「标志变量」里解放出来，常用于搜索；语义更接近 `try...else`
- 边界：生成器与 `itertools` 留第 10 篇
- 落地：`clean.py` 增加 `parse_sections`——按「适应症 / 用法用量 / 禁忌」标题切分说明书

```python
# labs/python/notebooks/05-control-flow.ipynb 的「落地」cell（clean.py（续））：按章节标题切分说明书
_SECTION_TITLES = ("适应症", "用法用量", "禁忌", "不良反应", "贮藏")


def parse_sections(lines: list[str]) -> dict[str, list[str]]:
    """把说明书行按章节标题切成 {标题: [行]}；标题不在已知列表里的归入空串键。"""
    sections: dict[str, list[str]] = {}
    current = ""
    for raw in lines:
        line = raw.strip()
        if not line:
            continue
        matched = next((t for t in _SECTION_TITLES if line.startswith(t)), "")
        if matched:
            current = matched
            sections.setdefault(current, [])
            continue
        sections.setdefault(current, []).append(line)
    return sections
```

#### 六、动手验证与练习

- notebook：`notebooks/05-control-flow.ipynb`
- 要看见的三件事：① 边遍历边删除导致跳元素，遍历副本后正常；② `for...else` 在有 / 无 `break` 时的两种输出；③ `parse_sections` 对一份示例说明书输出五个章节的字典
- 试着改一改：把 `parse_sections` 改成 `match/case` 实现（提示：`case str() as s if s.startswith(...)` 守卫写法，或回到 `if / elif`）

#### 七、小结、面试核心问与参考

- 小结：用 `enumerate` / `zip` 替代索引循环；遍历时不要修改正在遍历的容器；循环 `else` 在「没 `break`」时执行
- 面试核心问：
  - Python 的 `for` 循环和 JS 的 `for` 有什么本质区别？
  - 边遍历边删除元素会出什么问题？怎么解决？
  - 循环的 `else` 子句什么时候执行？它和 `try...else` 有什么相似之处？
- 参考：Python 官方文档 3.13（中文）「更多控制流工具」

**产出物**：`clean.parse_sections`

---

### 第 06 篇：函数、作用域与 functools

**副标题**：没有 `function` 关键字，没有 `this`，但有「默认值只求值一次」这个面试必问的坑

**学习目标**：能写 `def`、默认参数、`*args` / `**kwargs`、仅位置 / 仅关键字参数；能解释 LEGB 作用域与 `global` / `nonlocal`；能用 `functools.lru_cache` / `partial` / `wraps` / `singledispatch`

**前置准备**：第 05 篇；预计 2 小时

**开篇模式 A（可迁移概念）**

> 本篇讲函数写法与作用域。装饰器留第 11 篇（本篇只用 `functools.wraps` 预热）；lambda 与排序的配合在第 14 篇标准库里顺带用。

#### 一、从一个你已经会的问题开始

- 场景：写一个「清洗 N 行文本，可选大写、可选去重」的函数——Node 里你会用默认参数、剩余参数、对象解构当命名参数
- 你熟悉的代码：`function clean(lines, { upper = false } = {})`、`(...rest) => rest.length`、箭头函数没有 `this`

#### 二、Python 的写法：对照着跑一遍

- 对照：`function f(a, b = 1)` ↔ `def f(a, b=1)`；`(...rest)` ↔ `*args`；`{ upper }` 解构 ↔ `**kwargs` 或仅关键字参数 `def f(*, upper)`；`() => x + 1` ↔ `lambda x: x + 1`
- 跑起来：notebook 里把四种参数形式各调用一次，观察 `TypeError` 的真实报错

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 默认参数、可变参数、命名参数 | 没有函数重载（同名后定义覆盖）；没有 `this`，方法第一个参数 `self` 显式写出 | `/` 和 `*` 分隔符：仅位置参数、仅关键字参数 |
| 箭头函数 ≈ `lambda`（但 lambda 只能是单个表达式） | 作用域是函数级 + 模块级 + 内置（LEGB），没有块级作用域 | `functools`：`lru_cache` / `partial` / `wraps` / `singledispatch` |

#### 四、踩一次坑

- 坑 1：`def append_to(item, target=[])`，两次调用后第二次结果包含第一次的元素。真实输出：`[1]` 然后 `[1, 2]`。修正：`target=None` + `if target is None: target = []`。原因：默认值在函数定义时求值一次（Python 官方教程 4.9.1「重要警告」）
- 坑 2：在函数里给外层变量赋值，期望修改全局变量，实际得到 `UnboundLocalError`。修正：加 `global` 声明，或改成返回值。原因：函数内赋值默认进局部作用域

#### 五、为什么这样设计 + 落到 druglabel

- 为什么默认值只求值一次：函数定义也是「执行一条语句」，默认值是定义时算好的对象；这样调用时零开销，代价是可变默认值会共享
- 为什么没有重载：Python 用「默认参数 + `*args` + `singledispatch`」覆盖同一需求；类型注解可以描述 `@overload`，但那只是给类型检查器看的
- 边界：`ParamSpec` 给装饰器保留签名留第 12 篇
- 落地：`clean.py` 增加 `clean_lines`——带 `upper` / `dedupe` 仅关键字参数与 `lru_cache` 的示例

```python
# labs/python/notebooks/06-functions-scope.ipynb 的「落地」cell（clean.py（续））：批量清洗函数
from collections.abc import Iterable
from functools import lru_cache


def clean_lines(
    lines: Iterable[str],
    *,
    upper: bool = False,
    dedupe: bool = False,
) -> list[str]:
    """批量清洗：去空白、规范化；可选大写、去重（保持顺序）。"""
    cleaned = [normalize_line(line) for line in lines]
    cleaned = [line for line in cleaned if line]
    if upper:
        cleaned = [line.upper() for line in cleaned]
    if dedupe:
        cleaned = list(dict.fromkeys(cleaned))
    return cleaned


@lru_cache(maxsize=256)
def normalize_cached(line: str) -> str:
    """演示 lru_cache：相同输入第二次调用不重新计算。"""
    return normalize_line(line)
```

#### 六、动手验证与练习

- notebook：`notebooks/06-functions-scope.ipynb`
- 要看见的三件事：① 可变默认参数两次调用的输出 `[1]` / `[1, 2]`，`None` 哨兵版正常；② `def f(*, upper)` 用 `f(True)` 调用报 `TypeError: f() takes 0 positional arguments but 1 was given`；③ `normalize_cached.cache_info()` 显示 `hits` 增加
- 试着改一改：把 `clean_lines` 改成用 `functools.partial` 预设 `upper=True` 的版本（提示：`partial(clean_lines, upper=True)`，注意仅关键字参数能用 partial 绑定）

#### 七、小结、面试核心问与参考

- 小结：默认值只求值一次，可变默认值用 `None` 哨兵；用 `/` 和 `*` 约束参数传递方式；作用域是 LEGB，函数内赋值默认是局部变量
- 面试核心问：
  - Python 的可变默认参数为什么会共享？怎么修复？
  - `*args` 和 `**kwargs` 分别接收什么？`/` 和 `*` 在函数签名里是什么意思？
  - 函数里修改全局变量会报什么错？`global` 和 `nonlocal` 的区别？
- 参考：Python 官方文档 3.13（中文）「更多控制流工具」「`functools`」

**产出物**：`clean.clean_lines` / `clean.normalize_cached`

---

### 第 07 篇：模块、包、文件 I/O 与 `with`

**副标题**：Python 的 `import` 是运行时语句，不是编译期声明——这让循环导入成为可能，也让 `__name__` 有了第二个用途

**学习目标**：能组织多文件包（`__init__.py`、相对导入）；能解释 `sys.path` 与 `sys.modules` 缓存；能识别并修复循环导入；能用 `pathlib` 读写文件；能用 `with` 与 `@contextmanager` 管理资源

**前置准备**：第 06 篇；预计 2.5 小时

**开篇模式 A（可迁移概念）**

> 本篇讲模块机制与文件 I/O。异常处理留第 08 篇（本篇的 `with` 只讲「自动关闭」）；`__init__.py` 的「包级 API 收口」用法在第 31 篇打包时再讲。

#### 一、从一个你已经会的问题开始

- 场景：`druglabel` 长到三个文件了，要拆成包、互相引用、读说明书文件——Node 里你会 `import` / `export`、`fs.promises.readFile`、`try/finally` 关文件
- 你熟悉的代码：`import { normalizeLine } from './clean.js'`、ESM 的静态导入、`fs.readFileSync`

#### 二、Python 的写法：对照着跑一遍

- 对照：`import x from './x.js'` ↔ `from druglabel.clean import normalize_line`；`export` ↔ 顶层定义即导出；`fs.readFileSync(p, 'utf8')` ↔ `Path(p).read_text(encoding='utf-8')`；`try { } finally { fs.closeSync() }` ↔ `with open(p) as f:`
- 跑起来：notebook 里 `import sys` 后打印 `sys.path`（观察 notebook 自动把工作目录加进来）、`with` 读文件

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 文件即模块；包用目录组织 | `import` 是运行时语句（可以在函数里、`if` 里）；首次导入后缓存在 `sys.modules`，之后同名导入拿缓存 | `__init__.py` 标记包；相对导入 `from . import x`；`sys.path` 决定查找顺序 |
| `export default` ≈ 包的 `__init__.py` 收口 | 没有「具名 / 默认导出」之分，顶层都是公开的；`_` 前缀表私有 | `with` 语句 + `@contextmanager`：异常安全的资源管理 |

#### 四、踩一次坑

- 坑 1：`a.py` 顶部 `import b`，`b.py` 顶部 `import a`，运行时报 `ImportError: cannot import name 'x' from partially initialized module 'a'`。修正：把导入下沉到函数内，或用 `TYPE_CHECKING` 守卫类型导入。原因：模块在首次导入时执行，互相等待对方执行完
- 坑 2：`open(p).read()` 不关闭文件，Windows 上第二次写入报 `PermissionError`。修正：`with open(p) as f`。原因：文件句柄是有限资源，`with` 保证离开块时关闭

#### 五、为什么这样设计 + 落到 druglabel

- 为什么 `import` 是语句：让「按需导入」「延迟导入」成为可能，代价是循环导入需要约定（依赖方向单向）
- 为什么有 `with`：资源清理不该靠人记得写 `finally`；任何实现 `__enter__` / `__exit__` 的对象都能用 `with`（第 13 篇讲协议）
- 边界：`contextlib` 的 `suppress` / `ExitStack` 在第 08 篇异常后顺带讲
- 落地：`druglabel/io.py`——`read_lines` / `write_json`，并整理包的 `__init__.py`

```python
# labs/python/notebooks/07-modules-files-with.ipynb 的「落地」cell（io.py）：文件读写统一入口
"""说明书文件读写：文本按行读、结构化数据按 JSON 写。"""

import json
from collections.abc import Iterator
from pathlib import Path
from typing import Any


def read_lines(path: Path, encoding: str = "utf-8") -> Iterator[str]:
    """逐行读取文本文件（惰性），自动去除行尾换行。"""
    with path.open(encoding=encoding) as f:
        for line in f:
            yield line.rstrip("\n")


def write_json(path: Path, data: Any, encoding: str = "utf-8") -> None:
    """把结构化数据写成 UTF-8 JSON，保留中文。"""
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding=encoding) as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
```

#### 六、动手验证与练习

- notebook：`notebooks/07-modules-files-with.ipynb`
- 要看见的三件事：① `"druglabel.clean" in sys.modules` 在导入后为 `True`，再次 `import` 不重新执行模块；② 两文件互相导入复现 `ImportError`，改成函数内导入后正常；③ `write_json` 写出的文件中文不被转义成 `\uXXXX`
- 试着改一改：用 `@contextmanager` 写一个 `temp_dir()` 上下文管理器，离开时自动删除临时目录（提示：`tempfile.mkdtemp()` + `shutil.rmtree()` 放在 `yield` 之后）

#### 七、小结、面试核心问与参考

- 小结：把 `import` 当作运行时语句，模块只执行一次并缓存；包用 `__init__.py`，依赖方向保持单向避免循环导入；文件与资源一律用 `with`
- 面试核心问：
  - Python 的 `import` 和 ESM 的 `import` 有什么区别？循环导入是怎么发生的，怎么解决？
  - `sys.path` 是什么？`import` 一个模块时 Python 按什么顺序查找？
  - `with` 语句做了什么？自定义对象怎样才能用 `with`？
- 参考：Python 官方文档 3.13（中文）「模块」「输入和输出」「`contextlib`」

**产出物**：`druglabel/io.py` + 整理后的 `__init__.py`

---

### 第 08 篇：异常：Traceback 怎么读、`try/except/else/finally` 与异常链

**副标题**：Python 用异常做流程控制，`else` 和 `finally` 各管一段——而 Traceback 是从下往上读的

**学习目标**：能读懂 Traceback 并定位到出错行；能写 `try / except / else / finally` 并说清各块执行时机；能用 `raise...from` 保留异常链；能定义业务异常并在边界处转换

**前置准备**：第 07 篇；预计 2 小时

**开篇模式 A（可迁移概念）**

> 本篇讲异常语法与读错。`with` 已在第 07 篇；`logging.exception` 留第 33 篇；FastAPI 的异常处理器留第 23 篇。

#### 一、从一个你已经会的问题开始

- 场景：读说明书文件可能不存在、格式可能错——Node 里你会 `try { } catch (e) { }`、`throw new Error`、`finally`
- 你熟悉的代码：`try { ... } catch (e) { console.error(e.stack) }`、自定义 `class NotFoundError extends Error`

#### 二、Python 的写法：对照着跑一遍

- 对照：`try/catch` ↔ `try/except`；`catch (e)` ↔ `except OSError as e`；`throw new Error()` ↔ `raise ValueError()`；`finally` ↔ `finally`；没有 `else` ↔ Python 有 `else`
- 跑起来：notebook 里故意 `1 / 0`、`int("abc")`、`open("不存在.txt")`，看三种 Traceback

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| try / catch / finally 结构；自定义异常类 | 异常类型是类，`except` 按继承匹配（`except Exception` 能接住几乎所有）；没有 `catch (e)` 的「类型判断」写法 | `try...else`：没异常时执行，让成功路径不被同一个 `except` 吞掉 |
| `throw` 只能抛 Error 子类（规范上） | 捕获后可以 `raise` 不带参数重新抛出原异常 | `raise NewError() from e` 显式声明因果；Traceback 从下往上读 |

#### 四、踩一次坑

- 坑 1：`except:` 或 `except Exception: pass` 吞掉所有异常，连 `KeyboardInterrupt` 都接不住（它继承 `BaseException`），但真正的 bug 也被隐藏。修正：捕获最窄的异常类型，至少 `logging.exception` 后再 `raise`。原因：裸 `except` 把「预期错误」和「程序 bug」混在一起
- 坑 2：在 `except` 里 `raise NewError()`，丢失了原始异常的 Traceback。修正：`raise NewError() from e`。原因：异常链让排查时能看到「根本原因」

#### 五、为什么这样设计 + 落到 druglabel

- 为什么有 `else`：把「可能出错的代码」和「成功后才做的代码」分开，避免 `except` 误捕获后者
- 为什么用异常而不是返回错误码：Python 的惯用法是 EAFP（先做，错了再处理），不是 LBYL（先检查再做）；这让正常路径更干净
- 边界：`ExceptionGroup` / `except*`（3.11+）只作了解
- 落地：`druglabel/errors.py`——业务异常层级；`io.read_text` 改为抛业务异常

```python
# labs/python/notebooks/08-exceptions.ipynb 的「落地」cell（errors.py）：业务异常层级
"""druglabel 的业务异常：在边界处把库异常转换成带上下文的业务异常。"""


class DruglabelError(Exception):
    """所有业务异常的基类。"""


class FileReadError(DruglabelError):
    """文件读取失败：包含路径与原因。"""

    def __init__(self, path: str, cause: BaseException) -> None:
        super().__init__(f"无法读取文件 {path}: {cause}")
        self.path = path


class ParseError(DruglabelError):
    """说明书解析失败：包含行号。"""

    def __init__(self, line_no: int, line: str) -> None:
        super().__init__(f"第 {line_no} 行无法解析: {line!r}")
        self.line_no = line_no
        self.line = line
```

#### 六、动手验证与练习

- notebook：`notebooks/08-exceptions.ipynb`
- 要看见的三件事：① 三种 Traceback 的最后一行分别是 `ZeroDivisionError` / `ValueError` / `FileNotFoundError`；② `divide(2, 1)` / `divide(2, 0)` / `divide("2", "1")` 三次调用分别走 try / except / finally 三条路径；③ `raise RuntimeError() from e` 的 Traceback 里出现 `The above exception was the direct cause`
- 试着改一改：把 `io.read_lines` 包一层，捕获 `OSError` 后 `raise FileReadError(path, e) from e`（提示：注意 `from e` 与 `__cause__`）

#### 七、小结、面试核心问与参考

- 小结：读 Traceback 从最后一行开始；捕获最窄的异常类型；转换异常时用 `raise...from` 保留因果；用 `else` 隔离成功路径
- 面试核心问：
  - `try/except/else/finally` 各在什么时候执行？`else` 存在的意义是什么？
  - `raise X from e` 和直接 `raise X` 有什么区别？
  - 为什么不推荐 `except Exception: pass`？
- 参考：Python 官方文档 3.13（中文）「错误和异常」

**产出物**：`druglabel/errors.py`

---

### 第 09 篇：OOP 入门与类型注解入门

**副标题**：Python 没有 `private`，类型注解在运行时还在——这两点决定了 Pydantic 和 FastAPI 为什么只可能诞生在 Python

**学习目标**：能写 class / `__init__` / 实例属性 / 类属性 / 继承 / `super()` / `@property`；能区分实例属性与类属性并避开「可变类属性共享」坑；能写基础类型注解并让 mypy 跑通第一个类

**前置准备**：第 08 篇；预计 2.5 小时

**开篇模式 A（可迁移概念）**

> 本篇讲 OOP 写法与注解入门。dunder / MRO / 描述符 / 元类留第 13 篇；`Generic` / `Protocol` 留第 12 篇；dataclass 进阶留第 13 篇。

#### 一、从一个你已经会的问题开始

- 场景：给 `druglabel` 写一个 `InstructionService`，封装「加载、按名搜索、统计剂型」——Node 里你会用 `class`、`#private`、`get` 访问器、TS 的 `private` 与接口
- 你熟悉的代码：`class Service { #items = []; get count() { } static VERSION = '1' }`、TS 的 `private readonly`

#### 二、Python 的写法：对照着跑一遍

- 对照：`constructor()` ↔ `__init__(self)`；`#items` ↔ `self._items`（约定）；`get count()` ↔ `@property def count`；`static VERSION` ↔ 类属性；`extends` ↔ 继承 + `super().__init__()`
- 跑起来：notebook 里实例化、访问 property、调用 mypy

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 类、继承、方法、静态成员 | 没有 `private`：`_x` 是约定，`__x` 触发名称改写避免子类冲突 | 类型注解是元数据，运行时存在（存在 `__annotations__` 里），Pydantic / FastAPI 全靠它做运行时校验 |
| `get` 访问器 ↔ `@property` | 实例属性在 `__init__` 里通过 `self.x = …` 创建；类属性被所有实例共享 | `X \| None` 代替 `Optional[X]`；mypy 基线在本篇升级 |

#### 四、踩一次坑

- 坑：`class Service: items: list = []` 当作「默认空列表」，两个实例互相看见对方的元素（Python 官方教程 9.3.5 的 `Dog.tricks`）。非预期输出。修正：在 `__init__` 里 `self.items: list[str] = []`。原因：类属性是类对象上的一个属性，所有实例通过查找链共享同一个 list
- 坑：`__init__` 忘了 `self.`，写成 `items = []`，实例上根本没有这个属性。真实报错 `AttributeError: 'Service' object has no attribute 'items'`

#### 五、为什么这样设计 + 落到 druglabel

- 为什么没有 `private`：Python 的哲学是「我们都是成年人」，用约定不用强制；`__x` 名称改写只解决「子类不小心覆盖」的问题
- 为什么注解运行时存在：这让「一个 class 既是类型定义又是数据 Schema」成为可能——TS 的类型编译后擦除，所以需要 Zod 单独写 Schema；Python 的 Pydantic 直接从注解生成（第 23 篇）
- 边界：描述符是 `@property` 的底层机制，留第 13 篇
- 落地：`druglabel/service.py`——`InstructionService` 类，带类型注解并通过 mypy

```python
# labs/python/notebooks/09-oop-typing-intro.ipynb 的「落地」cell（service.py）：说明书服务类
"""把「加载 / 搜索 / 统计」封装成服务类，演示类属性、实例属性、property。"""

from collections import Counter
from collections.abc import Iterable

from druglabel.models import DosageForm, Drug


class InstructionService:
    """药品说明书的内存服务。"""

    VERSION = "0.1.0"  # 类属性：所有实例共享

    def __init__(self, drugs: Iterable[Drug] | None = None) -> None:
        self._drugs: list[Drug] = list(drugs or [])  # 实例属性

    @property
    def count(self) -> int:
        """药品数量。"""
        return len(self._drugs)

    def add(self, drug: Drug) -> None:
        self._drugs.append(drug)

    def search(self, keyword: str) -> list[Drug]:
        """按名称或厂家模糊搜索。"""
        key = keyword.lower()
        return [d for d in self._drugs if key in d.name.lower() or key in d.manufacturer.lower()]

    def form_distribution(self) -> dict[DosageForm, int]:
        """剂型分布。"""
        return dict(Counter(d.form for d in self._drugs))
```

#### 六、动手验证与练习

- notebook：`notebooks/09-oop-typing-intro.ipynb`
- 要看见的三件事：① 类属性 `items: list = []` 被两个实例共享，改成 `__init__` 内创建后隔离；② `drug.name = ""` 经 property setter 抛 `ValueError`（练习里实现）；③ mypy 对「声明 `-> int` 却返回 `str`」报错，改正后通过
- 试着改一改：给 `Drug` 的 `name` 加一个 property setter，拒绝空字符串（提示：第 13 篇会讲描述符，这里先用 `@name.setter`）

#### 七、小结、面试核心问与参考

- 小结：实例属性写在 `__init__` 里，可变对象不要放类属性；`_x` 表内部、`@property` 做校验型属性；类型注解在运行时存在，这是 Python 生态的底层红利
- 面试核心问：
  - Python 的实例属性和类属性有什么区别？可变对象作类属性会出什么问题？
  - Python 有 `private` 吗？`_x` 和 `__x` 的区别是什么？
  - Python 的类型注解在运行时存在吗？这和 TS 有什么不同？这个差异催生了哪些框架？
- 参考：Python 官方文档 3.13（中文）「类」

**产出物**：`druglabel/service.py`（`InstructionService`）

---

### 第 10 篇：迭代器与生成器：惰性求值处理大文件

**副标题**：JS 的 Generator 是「可选特性」，Python 的生成器是「标准库的基础设施」——读 10 万行说明书不爆内存靠它

**学习目标**：能实现 `__iter__` / `__next__` 自定义可迭代对象；能用 `yield` 写惰性管道并用 `itertools` 组合；能解释「生成器只能消费一次」

**前置准备**：第 09 篇；预计 2 小时

**开篇模式 B（Python 独有机制）**

> 本篇讲迭代协议与生成器。`async for` / 异步生成器留第 18 篇；`yield` 作为协程雏形的历史只提一句。

#### 一、从一个你已经会的问题开始

- 场景：说明书文件有 10 万行，要「读 → 清洗 → 过滤」三步处理，不想把全部内容放进内存
- 你熟悉的代码：Node 的 `Readable.pipe(Transform)` 流，或 JS 的 `function*` + `yield`（读者可能用过，但多数 Node 项目里不常用）

#### 二、Python 的写法：对照着跑一遍

- 笨办法：手写一个 `Reverse` 类，实现 `__iter__` 与 `__next__`，维护内部索引（Python 官方教程 9.8 的写法）
- Pythonic：函数体里出现 `yield` 就自动成为生成器，自动实现 `__iter__` / `__next__`（9.9 的 `reverse(data)`）——两段代码并排，行数从 10 行降到 3 行
- 跑起来：notebook 里用 `tracemalloc` 对比「list 版本」与「生成器版本」读 10 万行的峰值内存

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| `function*` + `yield` 的暂停 / 恢复语义 | 生成器是「一次性」的，消费完再 `for` 是空的；`done: true` ↔ `StopIteration` | `itertools`：`islice` / `chain` / `groupby` / `batched`（3.12）；生成器表达式 `(x for x in ...)` |
| `for...of` 消费可迭代对象 ↔ `for...in` | 可迭代（Iterable）与迭代器（Iterator）是两个概念；`for` 背后调用 `iter()` 再 `next()` | `yield` 可接收值：`send()` / `throw()` / `close()`（协程的雏形） |

#### 四、踩一次坑

- 坑：把生成器当 list 用两次——第一次 `for` 有结果，第二次为空；或者 `len(gen)` 报 `TypeError: object of type 'generator' has no len()`。修正：需要多次遍历时先 `list(gen)` 物化，或用一个工厂函数每次生成新的。原因：生成器是迭代器，遍历到底就结束
- 坑：在 `__next__` 里忘了 `raise StopIteration`，`for` 变成死循环。修正：索引到末尾必须抛 `StopIteration`

#### 五、为什么这样设计 + 落到 druglabel

- 为什么把生成器做成语言级特性：惰性求值让「处理无限或超大序列」成为可能，内存占用与数据规模无关；`for` 协议统一了所有容器的遍历方式
- 为什么生成器只能消费一次：它保存的是「执行到哪」的状态，不是数据；要多次消费就该用容器
- 边界：`async for` 留第 18 篇
- 落地：`druglabel/pipeline.py`——`read → clean → parse → filter` 四段生成器管道 + 内存对照脚本

```python
# labs/python/notebooks/10-iterators-generators.ipynb 的「落地」cell（pipeline.py）：生成器管道
"""四段生成器管道：整条链只在最终消费时计算一次。"""

from collections.abc import Iterator
from pathlib import Path

from druglabel.clean import normalize_line
from druglabel.io import read_lines


def parse_tagged(lines: Iterator[str], tag: str) -> Iterator[str]:
    """只保留以 tag 开头的行，并去掉 tag 前缀。"""
    for line in lines:
        if line.startswith(tag):
            yield line[len(tag):].strip()


def filter_nonempty(lines: Iterator[str]) -> Iterator[str]:
    """过滤空行。"""
    for line in lines:
        if line:
            yield line


def clean_pipeline(path: Path) -> Iterator[str]:
    """读 → 规范化 → 过滤空行，三步惰性串联。"""
    return filter_nonempty(normalize_line(line) for line in read_lines(path))
```

#### 六、动手验证与练习

- notebook：`notebooks/10-iterators-generators.ipynb`
- 要看见的三件事：① 读 10 万行，list 版本峰值内存数十 MB、生成器版本 KB 级（`tracemalloc` 打印）；② 生成器第二次 `for` 输出为空；③ `itertools.groupby` 按 `manufacturer` 分组后输出每个厂家的药品数
- 试着改一改：给管道加第四段 `batched(n=100)`，让下游按批处理（提示：`itertools.batched` 是 3.12 新增，接收可迭代对象）

#### 七、小结、面试核心问与参考

- 小结：区分可迭代对象与迭代器；用 `yield` 写惰性管道，内存与数据规模无关；生成器只能消费一次，需要多次遍历先物化
- 面试核心问：
  - 可迭代对象和迭代器有什么区别？`for...in` 循环背后做了什么？
  - 生成器为什么省内存？它和 `function*` 的区别是什么？
  - 生成器为什么只能遍历一次？工程上怎么处理「需要遍历两次」？
- 参考：Python 官方文档 3.13（中文）「类」的迭代器 / 生成器小节、「`itertools`」

**产出物**：`druglabel/pipeline.py`

---

### 第 11 篇：闭包与装饰器：函数包装的 `@` 语法糖

**副标题**：TS 的 Decorator 是「类的元编程」，Python 的装饰器是「任何函数都能包一层」——`@` 只是 `f = deco(f)` 的糖

**学习目标**：能解释闭包的 cell 与晚绑定；能写不带参 / 带参 / 叠加三种装饰器并用 `functools.wraps` 保留元信息；能说出装饰器叠加顺序

**前置准备**：第 06 篇 LEGB、第 10 篇；预计 2 小时

**开篇模式 B（Python 独有机制）**

> 本篇讲闭包与装饰器。类作为装饰器（`__call__`）留第 13 篇；`ParamSpec` 给装饰器保留签名留第 12 篇；FastAPI 的 `@app.get` 是「注册」不是「包装」，第 23 篇点明。

#### 一、从一个你已经会的问题开始

- 场景：给 `normalize_line` 加「计时」和「重试」两个横切功能，不想改函数本身——Node 里你会手写高阶函数 `const timed = (fn) => async (...a) => { ... }`，或者用 NestJS 的装饰器（但那只用于类）
- 你熟悉的代码：JS 高阶函数包装、TC39 装饰器只用于类与方法

#### 二、Python 的写法：对照着跑一遍

- 笨办法：手写 `timed(normalize_line)` 然后到处替换调用
- Pythonic：`@timed` 一行搞定，等价于 `normalize_line = timed(normalize_line)`；带参版本 `@retry(times=3)` 是三层函数
- 跑起来：notebook 里给三个函数加装饰器，打印耗时与重试日志

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 高阶函数、函数是一等公民 | `@deco` 是语法糖，可用于任何函数；TC39 装饰器只用于类 / 方法 | `functools.wraps` 是必选项：不加会丢 `__name__` / `__doc__` |
| 闭包捕获外层变量 | 闭包捕获的是 cell 不是值；循环里定义闭包会晚绑定（`var` 的行为），Python 没有 `let` 的块级版本，要用默认参数 `lambda i=i:` 或 `functools.partial` | 带参装饰器是三层函数；叠加顺序自下而上 `@a @b` ≡ `a(b(f))` |

#### 四、踩一次坑

- 坑 1：`[lambda: i for i in range(3)]` 三个函数都打印 `2`（Hitchhiker's Guide「Late Binding Closures」）。非预期输出。修正：`lambda i=i: i`。原因：闭包在调用时才查找 `i`，此时循环已结束
- 坑 2：装饰器不加 `@wraps(func)`，被装饰函数的 `__name__` 变成 `wrapper`，文档、调试、序列化全出问题。修正：`@functools.wraps(func)`。原因：包装函数是另一个函数，元信息要手动复制

#### 五、为什么这样设计 + 落到 druglabel

- 为什么装饰器是「任意函数的」：Python 的函数是普通对象，「接收函数返回函数」是最自然的横切方式；不需要像 TS 那样引入类装饰器的元编程层
- 为什么叠加顺序自下而上：`@a @b` 先把 `f` 包进 `b`，再把结果包进 `a`，所以调用时 `a` 最外层
- 边界：类作为装饰器留第 13 篇
- 落地：`druglabel/decorators.py`——`timing` / `retry(times, delay)` / `cache(ttl)` 三个装饰器

```python
# labs/python/notebooks/11-closures-decorators.ipynb 的「落地」cell（decorators.py）：横切功能装饰器
"""计时与重试：演示不带参装饰器与带参装饰器。"""

import time
from collections.abc import Callable
from typing import TypeVar

T = TypeVar("T")


def timing(func: Callable[[], T]) -> Callable[[], T]:
    """打印函数耗时（不带参装饰器）。"""

    def wrapper() -> T:
        start = time.perf_counter()
        result = func()
        print(f"{func.__name__} 耗时 {time.perf_counter() - start:.3f}s")
        return result

    return wrapper


def retry(times: int, delay: float = 0.1) -> Callable[[Callable[[], T]], Callable[[], T]]:
    """失败后重试（带参装饰器：三层函数）。"""

    def decorator(func: Callable[[], T]) -> Callable[[], T]:
        def wrapper() -> T:
            last: Exception | None = None
            for _ in range(times):
                try:
                    return func()
                except Exception as exc:  # noqa: BLE001 - 演示用，第 08 篇讲过要记日志
                    last = exc
                    time.sleep(delay)
            raise last  # type: ignore[misc]

        return wrapper

    return decorator
```

#### 六、动手验证与练习

- notebook：`notebooks/11-closures-decorators.ipynb`
- 要看见的三件事：① 不加 `wraps` 的包装函数 `__name__` 是 `wrapper`，加后恢复原名；② 循环里创建 3 个闭包全打印 `2`，改默认参数后打印 `0 1 2`；③ `@a @b` 的打印顺序是「b 进入 → a 进入 → 函数 → a 退出 → b 退出」
- 试着改一改：把 `timing` 改成通用版本，支持任意签名的函数（提示：用 `*args, **kwargs`；第 12 篇会用 `ParamSpec` 让它保留精确类型）

#### 七、小结、面试核心问与参考

- 小结：`@deco` 就是 `f = deco(f)`；带参装饰器是三层函数；永远加 `functools.wraps`；循环里的闭包用默认参数固定值
- 面试核心问：
  - Python 装饰器的本质是什么？`@` 做了什么？
  - `functools.wraps` 的作用是什么？不加会怎样？
  - 带参数的装饰器为什么要三层函数？装饰器叠加顺序是怎样的？
- 参考：Python 官方文档 3.13（中文）「`functools`」；Hitchhiker's Guide「Common Gotchas」

**产出物**：`druglabel/decorators.py`

---

### 第 12 篇：类型注解进阶：Generic、Protocol、ParamSpec 与 mypy 严格模式

**副标题**：TS 的 `interface` 对应的不是 `class`，是 `Protocol`——以及为什么 Python 需要 `ParamSpec` 而 TS 不需要

**学习目标**：能写 `Generic[T]` 的容器与 `Protocol` 结构类型；能用 `TypedDict` / `Literal` / `Annotated` 给 JSON 建模；能用 `ParamSpec` 给第 11 篇的装饰器保留签名；能打开 mypy `strict = true` 并修复全部报错

**前置准备**：第 09 篇、第 11 篇；预计 2.5 小时

**开篇模式 B（Python 独有机制）**

> 本篇讲类型系统进阶。Pydantic 对 `Annotated` 的消费留第 23 篇；`TypeVarTuple` 只需了解。

#### 一、从一个你已经会的问题开始

- 场景：给 `InstructionService` 抽一个 `Repository` 接口，让内存实现和将来的数据库实现可互换——TS 里你会写 `interface Repository<T> { get(id: string): T | undefined }`，用 `implements` 约束
- 你熟悉的代码：`interface`、`implements`、`Pick` / `Record` / `Parameters<typeof fn>`

#### 二、Python 的写法：对照着跑一遍

- 笨办法：用抽象基类 `ABC` + `@abstractmethod` 定义接口，实现类必须显式继承
- Pythonic：`class Repository(Protocol[T])`，任何有同名方法的类自动满足，不需要 `implements`
- 跑起来：notebook 里一个未继承 `Protocol` 的类通过类型检查；`ParamSpec` 版装饰器让 mypy 对错误参数报错

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 泛型、结构类型、字面量类型 | `Protocol` ≈ `interface`（结构类型）；`class Base` 继承是名义类型，与 TS `extends` 不同 | `list[int]` 在运行时是真实对象；`TypeVar` 可加 bound / 协变逆变约束 |
| `Record<string, T>` ≈ `TypedDict`；`'a' \| 'b'` ≈ `Literal["a", "b"]`；`as const` ≈ `Final` | TS 的 `Parameters<T>` 推导更强，Python 需要 `ParamSpec` 才能保留 `*args, **kwargs` 的精确类型 | `Annotated[int, Field(ge=0)]`：类型检查器只看 `int`，Pydantic 读取元数据；`Self`（3.11）、`@override`（3.12） |

#### 四、踩一次坑

- 坑：装饰器用 `*args: Any, **kwargs: Any`，mypy 对被装饰函数的错误参数不再报错。修正：`P = ParamSpec("P")` + `Callable[P, T]`。原因：`Any` 把参数类型信息抹掉了
- 坑：`mypy --strict` 对 1.1 项目报出十几处错误（缺注解、隐式 Optional、返回 Any）。修正：逐条补注解。原因：strict 是一组开关的打包，报错本身就是学习清单

#### 五、为什么这样设计 + 落到 druglabel

- 为什么 `Protocol` 是结构类型：Python 的鸭子类型传统——「有这个方法就能用」；`Protocol` 把这个运行时事实变成静态检查，让第三方库不用为了「实现接口」而继承你的基类
- 为什么注解运行时存在：`Annotated` 让「类型 + 约束」写在同一处，Pydantic 不需要另一套 Schema 语言
- 边界：`TypeVarTuple` / `NotRequired` 只作了解
- 落地：`druglabel/typing_ext.py`——`Repository[T]` 协议 + `ParamSpec` 版 `retry` + mypy strict 配置

```python
# labs/python/notebooks/12-typing-advanced.ipynb 的「落地」cell（typing_ext.py）：泛型协议与保留签名的装饰器
"""Repository 协议 + ParamSpec 版 retry：阶段三的 RAG 仓库也遵循同一接口。"""

from collections.abc import Callable
from typing import Protocol, TypeVar

T = TypeVar("T")


class Repository(Protocol[T]):
    """仓库协议：任何有这两个方法的对象都满足，不需要显式继承。"""

    def get(self, item_id: str) -> T | None: ...

    def add(self, item: T) -> None: ...


class InMemoryRepository:
    """内存实现：没有写 implements，但静态满足 Repository[Drug]。"""

    def __init__(self) -> None:
        self._data: dict[str, object] = {}

    def get(self, item_id: str) -> object | None:
        return self._data.get(item_id)

    def add(self, item: object) -> None:
        self._data[getattr(item, "drug_id", str(id(item)))] = item
```

#### 六、动手验证与练习

- notebook：`notebooks/12-typing-advanced.ipynb`
- 要看见的三件事：① 未继承 `Protocol` 的 `InMemoryRepository` 被赋给 `Repository[Drug]` 类型变量时 mypy 不报错；② `ParamSpec` 版 `retry` 装饰后，mypy 对「错误类型参数」报错，`Any` 版报不出来；③ `mypy --strict src` 对 1.1 项目报出 N 处错误，按清单修复后通过
- 试着改一改：把 `Repository` 改成带 `bound=HasId` 的版本，要求 `T` 必须有 `drug_id` 属性（提示：再定义一个 `HasId(Protocol)`）

#### 七、小结、面试核心问与参考

- 小结：`Protocol` 提供结构类型，不需要 `implements`；`ParamSpec` 让装饰器保留精确签名；`Annotated` 把约束写进类型注解；mypy strict 是学习清单
- 面试核心问：
  - `Protocol` 和 `ABC` 抽象类有什么区别？各适合什么场景？
  - Python 的类型注解运行时存在，这带来什么能力？和 TS 的根本区别是什么？
  - `ParamSpec` 解决什么问题？装饰器不用它会丢失什么？
- 参考：Python 官方文档 3.13（中文）「`typing`」；mypy 官方文档「The mypy command line」

**产出物**：`druglabel/typing_ext.py` + `[tool.mypy] strict = true`

---

### 第 13 篇：dunder、MRO 与描述符：手写一个迷你 ORM

**副标题**：Python 的「运算符重载」不是黑魔法，是 `__eq__` / `__hash__` / `__getitem__` 几个方法——ORM 的 `Model.objects.filter()` 靠的就是描述符

**学习目标**：能实现 `__repr__` / `__eq__` / `__hash__` / `__call__`；能画出菱形继承的 MRO；能写一个描述符实现「字段校验」，并说出它和 `@property` 的区别

**前置准备**：第 09 篇、第 12 篇；预计 3 小时（1.1 最重的一篇）

**开篇模式 B（Python 独有机制）**

> 本篇讲 dunder / MRO / 描述符。Pydantic / SQLAlchemy 的具体描述符实现留第 23 / 24 篇对照；`__new__` vs `__init__` 作面试点提及。

#### 一、从一个你已经会的问题开始

- 场景：想让 `drug.name = ""` 时自动校验、让两个 `Drug` 能按值比较、让 `Service` 实例能像函数一样调用——Node 里你会用 `Proxy`、`Object.defineProperty`、`Symbol.toPrimitive`
- 你熟悉的代码：`class Drug { equals(other) { } }` 手写比较；`Proxy` 拦截属性访问

#### 二、Python 的写法：对照着跑一遍

- 笨办法：每个字段写一个 `@property` + setter 做校验
- Pythonic：写一个 `Field` 描述符，在多个类、多个字段上复用——这就是 ORM 的 `Column`
- 跑起来：notebook 里 `{drug1, drug2}` 集合去重、`D.__mro__` 打印、`drug.name = ""` 抛 `ValueError`

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 运算符 / 相等比较可以自定义 | `__eq__` 与 `__hash__` 有契约：重写 `__eq__` 会把 `__hash__` 置 `None`，实例不可哈希 | dunder 协议：`__len__` / `__getitem__` / `__call__` 是框架接入点 |
| `Proxy` 拦截属性 ↔ 描述符 `__get__` / `__set__` | JS 类不支持多继承，只有 `implements`；Python 有多继承 + C3 MRO | `super()` 不是「调用父类」而是「调用 MRO 中的下一个」；`__slots__` 省内存；元类是「类的类」 |

#### 四、踩一次坑

- 坑：定义了 `__eq__` 但没定义 `__hash__`，`{drug1}` 报 `TypeError: unhashable type: 'Drug'`。修正：同时定义 `__hash__`，或 `@dataclass(frozen=True, eq=True)` 自动生成。原因：值相等语义下，哈希也必须一致，Python 保守地禁用哈希
- 坑：菱形继承 `D(B, C)` 里 `B` 和 `C` 都 `super().__init__()`，以为会调用两次 `A.__init__`，实际只调用一次。原因：`super()` 按 MRO 顺序 `D → B → C → A` 链式调用

#### 五、为什么这样设计 + 落到 druglabel

- 为什么有描述符：`@property` 只能写一次用一个，描述符是「可复用的 property」，ORM / Pydantic 用它在类定义时收集字段、在访问时校验
- 为什么 MRO 是 C3：多继承时方法查找必须「保持局部优先级 + 单调」，C3 线性化是唯一满足这两条规则的算法
- 边界：元类只需读懂，不要求手写
- 落地：`druglabel/orm.py`——`Field` 描述符 + `Model` 基类 + `Drug(Model)` 映射到内存 dict，为第 24 篇 SQLAlchemy 提供「先手写、后框架」的对照

```python
# labs/python/notebooks/13-dunder-mro-descriptors.ipynb 的「落地」cell（orm.py）：手写迷你 ORM 的核心——描述符
"""用描述符实现字段校验：理解 SQLAlchemy / Pydantic 替你做了什么。"""

from collections.abc import Callable
from typing import Any


class Field:
    """字段描述符：读取时返回存储值，赋值时先校验。"""

    def __init__(self, validator: Callable[[Any], bool] | None = None) -> None:
        self.validator = validator
        self._name: str | None = None

    def __set_name__(self, owner: type, name: str) -> None:
        self._name = f"_{name}"

    def __get__(self, instance: Any, owner: type) -> Any:
        if instance is None:
            return self
        return getattr(instance, self._name or "", None)

    def __set__(self, instance: Any, value: Any) -> None:
        if self.validator and not self.validator(value):
            raise ValueError(f"{(self._name or '')[1:]} 校验失败: {value!r}")
        setattr(instance, self._name or "", value)
```

#### 六、动手验证与练习

- notebook：`notebooks/13-dunder-mro-descriptors.ipynb`
- 要看见的三件事：① `Drug` 不写 `__hash__` 时 `{drug}` 报 `TypeError: unhashable type`，`frozen=True` 后可入集合；② 菱形继承 `D(B, C)` 的 `D.__mro__` 顺序是 `D → B → C → A`；③ 手写 `Field` 后 `drug.name = ""` 触发校验抛 `ValueError`
- 试着改一改：给 `Field` 加一个 `type_` 参数，赋值时检查 `isinstance`（提示：`bool` 是 `int` 子类，这个坑第 33 篇会再遇到）

#### 七、小结、面试核心问与参考

- 小结：dunder 是框架的接入点；`__eq__` 与 `__hash__` 必须同时定义；`super()` 按 MRO 调用下一个；描述符是可复用的 property
- 面试核心问：
  - Python 支持多继承吗？MRO 是怎么确定的？`super()` 到底调用了谁？
  - 什么是描述符？`@property` 和描述符是什么关系？
  - 重写 `__eq__` 为什么会影响 `__hash__`？怎么处理？
- 参考：Python 官方文档 3.13（中文）「类」「数据模型」；python-patterns.guide

**产出物**：`druglabel/orm.py`

---

### 第 14 篇：正则与文本 / 数据标准库：re、csv、json、datetime、logging、hashlib

**副标题**：`re` 比 `RegExp` 多了「命名分组」，`datetime` 比 `Date` 多了一个「坑」——naive 时间

**学习目标**：能写带命名分组的正则抽取说明书字段并预编译；能用 `csv.DictReader` / `json` 读写数据；能说清 naive vs aware 并用 `zoneinfo` 处理时区；能让 logging 输出带级别的日志；会用 `hashlib.file_digest`

**前置准备**：第 03 篇编码、第 10 篇生成器；预计 2.5 小时

**开篇模式 A（可迁移概念）**

> 本篇是 1.1 产出物「文本清洗 CLI」的收口篇。logging 的完整配置留第 33 篇；`logging.exception` 回指第 08 篇。

#### 一、从一个你已经会的问题开始

- 场景：从一段脏说明书里抽出「适应症 / 用法用量 / 禁忌」三段，存成 CSV 与 JSON，记录处理时间——Node 里你会用 `RegExp` 命名分组、`Date`、`console.log`、`crypto.createHash`
- 你熟悉的代码：`/(?<name>\w+)/u`、`new Date()`、`JSON.stringify`、`crypto.createHash('sha256')`

#### 二、Python 的写法：对照着跑一遍

- 对照：`/(?<a>\w+)/` ↔ `r"(?P<a>\w+)"`；`new Date()` ↔ `datetime.now()`；`JSON.stringify(x, null, 2)` ↔ `json.dumps(x, indent=2, ensure_ascii=False)`；`createHash` ↔ `hashlib.sha256`
- 跑起来：notebook 里正则抽出三段、写 CSV / JSON、打印 aware 时间

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 正则、JSON、哈希 | 命名分组语法 `(?P<name>...)`；`re.match` 只匹配开头，`re.search` 任意位置，`re.fullmatch` 整串 | `re.compile` 预编译 + `re.VERBOSE` 写可注释的多行正则；`csv.DictReader` 直接出 dict |
| `Date` ↔ `datetime` | JS `Date` 永远是 UTC 时间戳；Python `datetime.now()` 是 naive（无时区），与 aware 比较抛 `TypeError` | `zoneinfo`（3.9+）替代 `pytz`；`logging` 是标准库自带 |

#### 四、踩一次坑

- 坑 1：`datetime.now() < datetime.now(tz=ZoneInfo("Asia/Shanghai"))` 报 `TypeError: can't compare offset-naive and offset-aware datetimes`。修正：统一用 `datetime.now(tz)`。原因：naive 时间「代表哪个时区」完全取决于程序，Python 拒绝猜测
- 坑 2：`json.dumps({"name": "阿莫西林"})` 输出 `"阿..."`。非预期输出。修正：`ensure_ascii=False`。原因：JSON 默认 ASCII 转义
- 坑 3：`logging.basicConfig` 没调用，`logging.info` 什么都不输出。原因：默认级别 WARNING。修正：`basicConfig(level=logging.INFO)`

#### 五、为什么这样设计 + 落到 druglabel

- 为什么有 naive / aware：naive 时间在「本地、单时区」场景更轻；aware 是「绝对时间点」；Python 不替你决定 naive 代表哪个时区
- 为什么 logging 默认 WARNING：库作者不该替应用决定输出级别（第 33 篇讲「为库配置日志」）
- 边界：`dictConfig` / handler / 轮转留第 33 篇
- 落地：`druglabel/parse.py`——正则抽取 + CSV / JSON 读写 + aware 时间戳 + logger

```python
# labs/python/notebooks/14-regex-stdlib.ipynb 的「落地」cell（parse.py）：正则抽取与结构化输出
"""从脏文本中抽取说明书字段，输出 CSV / JSON。"""

import json
import logging
import re
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

logger = logging.getLogger(__name__)

_SECTION_RE = re.compile(
    r"^(?P<title>适应症|用法用量|禁忌|不良反应|贮藏)[:：]\s*(?P<body>.+)$",
    re.MULTILINE,
)
_TZ = ZoneInfo("Asia/Shanghai")


def extract_sections(text: str) -> dict[str, str]:
    """用命名分组抽取章节：返回 {标题: 正文}。"""
    return {m.group("title"): m.group("body").strip() for m in _SECTION_RE.finditer(text)}


def now_iso() -> str:
    """aware 时间的 ISO 字符串（带时区偏移）。"""
    return datetime.now(tz=_TZ).isoformat(timespec="seconds")


def save_json(path: Path, data: dict[str, str]) -> None:
    """保存为 UTF-8 JSON，保留中文。"""
    logger.info("写入 %s", path)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
```

#### 六、动手验证与练习

- notebook：`notebooks/14-regex-stdlib.ipynb`
- 要看见的三件事：① 命名分组正则从一段脏说明书里抽出「适应症 / 用法用量 / 禁忌」三段；② naive 与 aware `datetime` 比较抛 `TypeError`；③ `json.dumps` 不加 `ensure_ascii=False` 时中文变 `\uXXXX`
- 试着改一改：用 `hashlib.file_digest` 计算一份说明书文件的 sha256，并用它做「文件去重」（提示：`with open(p, "rb") as f: hashlib.file_digest(f, "sha256").hexdigest()`）

#### 七、小结、面试核心问与参考

- 小结：用 `(?P<name>...)` 命名分组；`re.match` / `search` / `fullmatch` 三者范围不同；时间统一用 aware；`json.dumps` 加 `ensure_ascii=False`；logging 用 `getLogger(__name__)`
- 面试核心问：
  - Python 正则的命名分组怎么用？`re.match` 和 `re.search` 的区别？
  - naive 和 aware datetime 有什么区别？混用会怎样？
  - `logging.getLogger(__name__)` 为什么是惯用法？库代码为什么不该配置 root logger？
- 参考：Python 官方文档 3.13（中文）「`re`」「`datetime`」「`logging` HOWTO」

**产出物**：`druglabel/parse.py`（1.1 产出物「药品说明书文本清洗 CLI」的解析层）

---

### 第 15 篇：对象模型、GC 与 GIL：一切皆对象的代价

**副标题**：JS 的 GC 你看不见，Python 的引用计数你能「数」——以及 GIL 为什么决定了下一子阶段的整个走向

**学习目标**：能用 `id` / `sys.getrefcount` / `weakref` 观察对象生命周期；能解释循环引用为何需要分代 GC；能说清 GIL 在什么情况下释放，并推导出「threading 只适合 I/O 密集」

**前置准备**：第 09 篇；预计 2 小时

**开篇模式 B（Python 独有机制）**

> 本篇只讲「对象模型 + GIL 是什么」；threading / multiprocessing / asyncio 的具体选型留 1.2 三篇。

#### 一、从一个你已经会的问题开始

- 场景：想知道一个 `Drug` 对象什么时候被释放、为什么两个线程跑 CPU 计算不比单线程快——Node 里你不会问这个问题（V8 的 GC 不可观察，`worker_threads` 是真并行）
- 你熟悉的代码：`global.gc()`（启动时要加 flag）、`WeakRef`（ES2021，很少用）

#### 二、Python 的写法：对照着跑一遍

- 笨办法：靠猜——「应该被释放了吧」
- Pythonic：`sys.getrefcount(obj)` 看引用数、`weakref.ref(obj)` 观察对象是否存活、`gc.collect()` 手动触发回收
- 跑起来：notebook 里两个线程各跑 1000 万次加法，耗时约等于单线程的 2 倍而非减半

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 垃圾回收、`WeakRef` ↔ `weakref` | V8 是分代 + 标记清除，开发者无法观察；CPython 是引用计数 + 分代 GC，引用计数可读 | 小整数（-5~256）与短字符串被缓存，`a is b` 在这些值上为 `True` 但不可依赖 |
| `===` 对对象比引用 ↔ `is` | Node 单线程 + 事件循环，没有「多线程共享内存」选项；CPython 有真线程但共享 GIL | GIL：保护引用计数与解释器状态的全局锁；I/O 等待与 C 扩展计算时释放 |

#### 四、踩一次坑

- 坑：两个线程各跑纯 Python 计算，期望耗时减半，实际约等于单线程（甚至更慢）。非预期输出。原因：GIL 让同一时刻只有一个线程执行字节码。修正：CPU 密集用多进程（第 17 篇）。这是本系列最重要的「非预期输出」之一
- 坑：用 `is` 比较两个字符串或数字是否相等，在小值上碰巧为 `True`，换个大值就 `False`。修正：值比较永远用 `==`

#### 五、为什么这样设计 + 落到 druglabel

- 为什么引用计数 + 分代 GC 双轨：引用计数释放及时、开销分散；循环引用计数永远不为 0，所以需要分代 GC 兜底
- 为什么有 GIL：CPython 的对象模型（含引用计数）不是线程安全的，一把全局锁比「每个对象一把细粒度锁」实现简单且单线程更快；代价是多核无法并行执行字节码（3.13 free-threaded 构建是实验性替代）
- GIL 的三个推论：CPU 密集用多进程；I/O 密集用多线程或协程；多线程是「并发」不是「并行」
- 落地：`druglabel/memory_probe.py`——引用计数观察 + 循环引用 GC 演示 + GIL 线程耗时对照表

```python
# labs/python/notebooks/15-object-model-gil.ipynb 的「落地」cell（memory_probe.py）：对象生命周期与 GIL 观察
"""观察引用计数、循环引用回收与 GIL 对多线程的影响。"""

import gc
import sys
import threading
import time
import weakref


class Node:
    def __init__(self) -> None:
        self.partner: "Node | None" = None


def demo_cycle() -> int:
    """两个互相引用的对象，del 后引用计数不为 0，gc.collect 才回收。"""
    a, b = Node(), Node()
    a.partner, b.partner = b, a
    ref = weakref.ref(a)
    del a, b
    return 0 if ref() is None else gc.collect()


def cpu_bound(n: int = 5_000_000) -> None:
    """纯 Python 计算：GIL 下多线程不会更快。"""
    total = 0
    for i in range(n):
        total += i


def time_threads(count: int) -> float:
    """count 个线程各跑一次 cpu_bound，返回墙钟时间。"""
    threads = [threading.Thread(target=cpu_bound) for _ in range(count)]
    start = time.perf_counter()
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    return time.perf_counter() - start
```

#### 六、动手验证与练习

- notebook：`notebooks/15-object-model-gil.ipynb`
- 要看见的三件事：① `sys.getrefcount(drug)` 在多一个引用后加 1、删引用后减 1；② 互相引用的两个对象 `del` 后 weakref 仍存活，`gc.collect()` 后 `ref()` 返回 `None`；③ `time_threads(1)` 与 `time_threads(2)` 耗时接近，而非 1:2
- 试着改一改：把 `cpu_bound` 改成 `time.sleep` 模拟 I/O，再看 `time_threads(2)` 是否接近 `time_threads(1)`（提示：I/O 等待时 GIL 释放，这正是第 16 篇的起点）

#### 七、小结、面试核心问与参考

- 小结：引用计数可观察，循环引用靠分代 GC；值比较用 `==`，`is` 只用来比 `None`；GIL 让 CPU 密集多线程无益，I/O 密集仍可用
- 面试核心问：
  - Python 的内存管理模型是什么？引用计数和分代 GC 各解决什么问题？
  - GIL 是什么？为什么有 GIL 多线程还有用？
  - 什么情况下 GIL 会释放？这对 NumPy / 文件 I/O 意味着什么？
- 参考：Python 官方文档 3.13（中文）「`gc`」「`weakref`」；术语表「global interpreter lock」；C API「Thread State and the Global Interpreter Lock」

**产出物**：`druglabel/memory_probe.py`

---

### 第 16 篇：threading：GIL 下的多线程还能做什么

**副标题**：Node 的 `worker_threads` 是「真并行」，Python 的 `threading` 是「并发不并行」——但它仍是 I/O 密集的第一选择

**学习目标**：能写带 `Lock` / `RLock` / `Event` 的线程协作；能用 `queue.Queue` 做生产者消费者；能用 `ThreadPoolExecutor` 并发处理 20 份说明书并统计耗时

**前置准备**：第 15 篇 GIL；预计 2.5 小时；实验目录 `labs/python/`（全系列共用）

**开篇模式 B（Python 独有机制）**

> 本篇讲线程与锁。HTTP 请求用 `urllib.request` 占位（第 19 篇换 httpx）；asyncio 留第 18 篇；多进程留第 17 篇。

#### 一、从一个你已经会的问题开始

- 场景：20 份说明书文本要并发清洗（每份之间有模拟 I/O 等待），希望总耗时接近单份——Node 里你会 `Promise.all` 或 `worker_threads`
- 你熟悉的代码：`Promise.all(items.map(process))`、`new Worker()`、`Atomics`（很少用）

#### 二、Python 的写法：对照着跑一遍

- 笨办法：串行处理 20 份，总耗时 = 单份 × 20
- Pythonic：`ThreadPoolExecutor(max_workers=5)` 并发处理，I/O 密集场景总耗时接近单份 × 4
- 跑起来：notebook 里打印串行与线程池的墙钟时间对比

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 线程池、生产者消费者队列 | Python 线程是 OS 级真线程但共享 GIL；Node 主线程单线程，`worker_threads` 是真并行但不共享内存（要 `SharedArrayBuffer`）——两端是「共享但不能并行」与「能并行但不共享」的镜像 | `Lock` / `RLock` / `Semaphore` / `Event` / `Condition` 一整套同步原语；`with lock:` 自动释放 |
| `Promise.allSettled` ≈ `as_completed` | JS 没有内置锁，`Atomics` 是唯一同步原语 | `queue.Queue` 自带锁语义，生产者消费者不用手写锁 |

#### 四、踩一次坑

- 坑 1：10 个线程各执行 `counter += 1` 十万次，无锁版本结果小于 100 万。非预期输出。修正：`with lock:` 或用 `queue.Queue`。原因：`+=` 是「读-改-写」三步，线程间交错
- 坑 2：两个线程按不同顺序加两把锁，程序卡死。真实现象：永不返回。修正：固定加锁顺序，或给 `acquire(timeout=)`。原因：死锁的四个必要条件之一是「循环等待」

#### 五、为什么这样设计 + 落到 druglabel

- 为什么线程共享 GIL 还有用：I/O 等待时 GIL 释放，其他线程可以跑；所以线程池适合「等文件 / 等网络」的任务
- 为什么 `queue.Queue` 是推荐做法：手写锁容易死锁；队列把「互斥 + 通知」封装好，文档自己也推荐它
- 边界：`asyncio` 是「不需要多个 OS 线程的第三条路」，留第 18 篇
- 落地：`scripts/fetch_pool.py`——`ThreadPoolExecutor` 并发处理 + 耗时对照 + 竞态 / 死锁演示

```python
# labs/python/notebooks/16-threading.ipynb 的「落地」cell（fetch_pool.py）：线程池并发处理说明书
"""串行 vs 线程池处理 20 份说明书，对比墙钟时间。"""

import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from druglabel.clean import clean_lines
from druglabel.io import read_lines


def process_one(path: Path) -> int:
    """模拟一份带 I/O 等待的处理：读文件 + 清洗。"""
    time.sleep(0.05)  # 模拟磁盘 / 网络等待
    return len(clean_lines(read_lines(path)))


def main() -> None:
    paths = sorted(Path("data").glob("*.txt"))[:20]
    start = time.perf_counter()
    serial = sum(process_one(p) for p in paths)
    serial_time = time.perf_counter() - start

    start = time.perf_counter()
    with ThreadPoolExecutor(max_workers=5) as pool:
        parallel = sum(pool.map(process_one, paths))
    parallel_time = time.perf_counter() - start

    print(f"串行 {serial_time:.2f}s，线程池 {parallel_time:.2f}s，行数一致: {serial == parallel}")


if __name__ == "__main__":
    main()
```

#### 六、动手验证与练习

- notebook：`labs/python/notebooks/16-threading.ipynb`；运行：`!uv run python scripts/fetch_pool.py`
- 要看见的三件事：① 10 个线程无锁 `+=` 结果小于 100 万，加锁后正确；② 串行 vs 线程池的墙钟时间对比（I/O 密集有线程收益）；③ 两个线程按不同顺序加两把锁产生死锁，用固定顺序修复
- 试着改一改：把 `time.sleep(0.05)` 换成纯 CPU 计算（第 15 篇的 `cpu_bound`），再看线程池是否还有收益（提示：这是 GIL 的边界）

#### 七、小结、面试核心问与参考

- 小结：GIL 下线程适合 I/O 密集，不适合 CPU 密集；共享状态用 `Lock` 或直接用 `queue.Queue`；避免死锁靠固定加锁顺序
- 面试核心问：
  - Python 多线程在 GIL 下还有意义吗？什么场景有用？
  - `Lock` 和 `RLock` 的区别？什么情况需要 `RLock`？
  - 怎么避免死锁？`queue.Queue` 为什么是线程安全的？
- 参考：Python 官方文档 3.13（中文）「`threading`」「`queue`」「`concurrent.futures`」

**产出物**：`scripts/fetch_pool.py` + 竞态 / 死锁演示

---

### 第 17 篇：multiprocessing：绕开 GIL 的多进程

**副标题**：`child_process.fork` 在 Windows 上没有——Python 的 `multiprocessing` 把 fork / spawn 的差异藏在了 `if __name__` 后面

**学习目标**：能写 `Process` / `Pool` / `ProcessPoolExecutor` 并解释 Windows 下 spawn 的序列化成本；能用 `Queue` / `Pipe` 做进程间通信；能说出「哪些对象能跨进程传」

**前置准备**：第 16 篇；预计 2 小时

**开篇模式 B（Python 独有机制）**

> 本篇讲多进程。`subprocess` 启动外部命令留第 20 篇；pickle 的安全边界在第 20 篇讲，这里只讲「能不能序列化」。

#### 一、从一个你已经会的问题开始

- 场景：第 15 篇看到 CPU 密集任务多线程没有收益，现在想让 4 核机器真的用满——Node 里你会 `worker_threads` + `SharedArrayBuffer` 或 `cluster`
- 你熟悉的代码：`child_process.fork()`、`cluster.fork()`、IPC 通道 `process.send`

#### 二、Python 的写法：对照着跑一遍

- 笨办法：继续用线程池跑 CPU 密集，耗时不变
- Pythonic：`ProcessPoolExecutor(max_workers=4)` 耗时接近 1/4
- 跑起来：notebook 用 `!uv run python scripts/cpu_pool.py` 捕获输出

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 进程池、进程间通信 | 三种启动方式：fork（Unix 默认，快）、spawn（Windows / macOS 默认，重新 import 主模块）、forkserver；`child_process.fork` 不要求 `if __name__` | `if __name__ == "__main__"` 在 spawn 下是硬要求：子进程重新导入主模块，没有保护会无限递归创建子进程 |
| `process.send` ↔ `Queue` / `Pipe` | 跨进程只能传可 pickle 对象（lambda、打开的文件句柄不行） | `Manager` 提供跨进程共享 dict / list；`shared_memory` 零拷贝 |

#### 四、踩一次坑

- 坑 1：去掉 `if __name__` 保护，Windows 下报 `RuntimeError: An attempt has been made to start a new process before the current process has finished its bootstrapping phase`。修正：把进程创建放在 `if __name__ == "__main__":` 里。原因：spawn 重新 import 主模块，顶层代码会再跑一遍
- 坑 2：`Pool.map(lambda x: x * 2, ...)` 报 `PicklingError: Can't pickle <function <lambda>>`。修正：改成模块顶层函数。原因：子进程需要通过 pickle 拿到函数，lambda 不能序列化

#### 五、为什么这样设计 + 落到 druglabel

- 为什么多进程能绕开 GIL：每个进程有独立的解释器与 GIL；代价是进程创建开销与数据必须序列化
- 为什么 Windows 用 spawn：Windows 没有 `fork` 系统调用；spawn 通用但慢，所以 Python 文档建议「把进程创建放在入口保护下」
- 边界：`chunksize` 调度开销、`max_tasks_per_child` 只提一句
- 落地：`scripts/cpu_pool.py`——说明书文本 CPU 密集解析的进程池版 + 耗时对照

```python
# labs/python/notebooks/17-multiprocessing.ipynb 的「落地」cell（cpu_pool.py）：进程池处理 CPU 密集任务
"""串行 vs 进程池：CPU 密集任务在多进程下耗时接近 1/N。"""

import time
from concurrent.futures import ProcessPoolExecutor

from druglabel.memory_probe import cpu_bound


def main() -> None:
    start = time.perf_counter()
    for _ in range(4):
        cpu_bound(3_000_000)
    serial = time.perf_counter() - start

    start = time.perf_counter()
    with ProcessPoolExecutor(max_workers=4) as pool:
        list(pool.map(cpu_bound, [3_000_000] * 4))
    parallel = time.perf_counter() - start

    print(f"串行 {serial:.2f}s，4 进程 {parallel:.2f}s")


if __name__ == "__main__":
    main()
```

#### 六、动手验证与练习

- notebook：`notebooks/17-multiprocessing.ipynb`
- 要看见的三件事：① 纯 Python 计算 4 份任务，单进程 / 4 进程耗时接近 1:4（与第 15 篇 GIL 实验形成对照）；② 去掉 `if __name__` 保护后 Windows 下报 `RuntimeError`；③ 传 lambda 给 `Pool.map` 报 pickle 错误，改顶层函数后正常
- 试着改一改：把 `cpu_bound` 改成接收一个大 list 参数，观察「参数序列化开销」是否吃掉并行收益（提示：数据要在进程间 pickle 传递，大对象应该放 `shared_memory` 或让子进程自己读）

#### 七、小结、面试核心问与参考

- 小结：CPU 密集用多进程，每个进程各有 GIL；Windows 下 spawn 是默认，入口必须用 `if __name__` 保护；跨进程只传可 pickle 对象
- 面试核心问：
  - `multiprocessing` 的 fork 和 spawn 有什么区别？Windows 用哪个？
  - 为什么多进程代码需要 `if __name__ == "__main__"`？
  - 进程间怎么通信？哪些对象不能跨进程传递？
- 参考：Python 官方文档 3.13（中文）「`multiprocessing`」「`concurrent.futures`」

**产出物**：`scripts/cpu_pool.py`

---

### 第 18 篇：asyncio：事件循环、TaskGroup、Semaphore 与 timeout

**副标题**：`async/await` 语法两端几乎一样，但 Python 多了 `async with` / `async for` / 结构化并发，少了「Promise 随处可建」的随意

**学习目标**：能写 `async def` + `asyncio.run`，用 `TaskGroup` 并发、`Semaphore` 限流、`asyncio.timeout` 超时；能解释协程「不调用不运行」与「取消」的语义；能用 `to_thread` 把阻塞函数丢进线程池

**前置准备**：第 10 篇生成器、第 16 篇；`httpx` 依赖；预计 3 小时（1.2 最重的一篇）

**开篇模式 B（Python 独有机制）**

> 本篇讲并发原语。`StreamingResponse` 的异步生成器留第 26 篇；LLM 流式调用留阶段二；本篇 HTTP 用 `asyncio.sleep` 与本地慢接口模拟。

#### 一、从一个你已经会的问题开始

- 场景：20 份说明书要「限流 5 并发、每个最多等 1 秒、单个失败不拖垮整批」——Node 里你会 `Promise.allSettled` + 手写信号量 + `AbortController`
- 你熟悉的代码：`async function` 调用立即返回 Promise；`Promise.all` 不会取消其他 Promise；事件循环由运行时隐式提供

#### 二、Python 的写法：对照着跑一遍

- 笨办法：`gather(return_exceptions=True)` + 手动计数限流 + 手动 `wait_for` 取消
- Pythonic：`async with asyncio.TaskGroup() as tg` + `Semaphore(5)` + `asyncio.timeout(1)` 三件套
- 跑起来：notebook 用 `!uv run python scripts/pipeline.py` 捕获「串行 vs 并发」墙钟时间与取消日志

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| `async/await` 语法、事件循环、`Promise.all` ≈ `gather` | JS `async function` 调用立刻执行并返回 Promise；Python 调用协程函数只得到协程对象，必须 `await` / `create_task` / `asyncio.run` 才运行 | `async with` / `async for` / `@asynccontextmanager`（JS 没有的语法） |
| `AbortController` ≈ 取消 | `Promise.all` 一个失败不取消其他；`TaskGroup` 一个失败自动取消其余（结构化并发） | `Semaphore` / `asyncio.timeout` / `to_thread`；`anyio` 是 FastAPI 内部使用的跨后端实现 |

#### 四、踩一次坑

- 坑 1：`async def main(): ...` 然后直接 `main()` 不 `await`，什么都不发生，只有一条 `RuntimeWarning: coroutine 'main' was never awaited`。修正：`asyncio.run(main())`。原因：协程是惰性的
- 坑 2：在事件循环里调用阻塞函数（`time.sleep` / `requests.get`），其他所有协程都被卡住。非预期输出：另一个 `asyncio.sleep` 任务的完成时间被推迟。修正：`await asyncio.to_thread(blocking_fn)`。原因：事件循环是单线程的，阻塞调用不让出控制权

#### 五、为什么这样设计 + 落到 druglabel

- 为什么协程是惰性的：让「创建」和「调度」分离，`TaskGroup` 才能在作用域内统一管理任务生命周期
- 为什么 `TaskGroup` 优于 `gather`：一个失败自动取消其余、退出时隐式等待全部——这就是结构化并发，避免「取消了但还在跑」的经典坑
- 边界：`CancelledError` 继承 `BaseException`，`except Exception` 接不到它，要「传播不要吞」
- 落地：`scripts/pipeline.py`——`TaskGroup` + `Semaphore(5)` + `asyncio.timeout` 的说明书批量处理管道，即 1.2 产出物

```python
# labs/python/notebooks/18-asyncio.ipynb 的「落地」cell（pipeline.py）：结构化并发的批量处理管道
"""20 份说明书：限流 5 并发、单份超时 1 秒、单个失败不拖垮整批。"""

import asyncio
import random
import time
from pathlib import Path

from druglabel.clean import clean_lines
from druglabel.io import read_lines


async def process_one(path: Path, sem: asyncio.Semaphore) -> int:
    async with sem:
        async with asyncio.timeout(1.0):
            await asyncio.sleep(random.uniform(0.05, 0.2))  # 模拟 I/O
            return len(clean_lines(read_lines(path)))


async def main() -> None:
    paths = sorted(Path("data").glob("*.txt"))[:20]
    sem = asyncio.Semaphore(5)
    results: list[int] = []
    start = time.perf_counter()
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(process_one(p, sem)) for p in paths]
    results = [t.result() for t in tasks]
    print(f"处理 {len(results)} 份，耗时 {time.perf_counter() - start:.2f}s")


if __name__ == "__main__":
    asyncio.run(main())
```

#### 六、动手验证与练习

- notebook：`notebooks/18-asyncio.ipynb`
- 要看见的三件事：① 20 个模拟 I/O 任务串行 vs `TaskGroup` 并发，墙钟时间差距明显；② `Semaphore(5)` 下并发数峰值为 5（打印进行中计数）；③ `TaskGroup` 内一个任务抛异常后，其余任务收到 `CancelledError` 并退出，输出「已取消 N 个」
- 试着改一改：把 `asyncio.timeout(1.0)` 改成 0.01 让一半任务超时，观察 `ExceptionGroup` 里装了哪些异常（提示：`except* TimeoutError`）

#### 七、小结、面试核心问与参考

- 小结：协程不调用不运行，入口用 `asyncio.run`；`TaskGroup` 提供结构化并发；用 `Semaphore` 限流、`asyncio.timeout` 兜底；阻塞函数用 `to_thread`
- 面试核心问：
  - Python 协程和 JS 的 `async/await` 有什么本质区别？为什么要 `asyncio.run`？
  - `TaskGroup` 解决了 `gather` 的什么问题？
  - `Semaphore` 怎么限流？取消一个 Task 时其他任务会怎样？
- 参考：Python 官方文档 3.13（中文）「`asyncio`」的「协程与任务」「用 asyncio 开发」

**产出物**：`scripts/pipeline.py`（1.2 产出物「带限流 / 取消的异步说明书处理管道」）

---

### 第 19 篇：socket、requests 与 httpx：Python 的 HTTP 客户端

**副标题**：`axios` 的位置在 Python 里被 `requests` 和 `httpx` 分掉了——前者同步老项目，后者同步 + 异步且与 FastAPI 生态同源

**学习目标**：能用 `socket` 写一个最小 TCP 客户端理解「HTTP 之下」；能用 `requests.Session` 做连接复用与重试；能用 `httpx` 同步 / 异步两种客户端，并养成「永远显式 timeout」的习惯

**前置准备**：第 18 篇；`httpx` / `requests`；预计 2 小时

**开篇模式 A（可迁移概念）**

> 本篇讲 HTTP 客户端。FastAPI 服务端留 1.3；LLM SDK 的 HTTP 层留阶段二。

#### 一、从一个你已经会的问题开始

- 场景：药品说明书助手要从「国家药品监督管理局」式的公开接口拉取说明书 JSON——Node 里你会 `fetch` 或 `axios`，带 timeout 与重试
- 你熟悉的代码：`fetch(url, { signal: AbortSignal.timeout(5000) })`、`axios.get(url, { timeout: 5000 })`

#### 二、Python 的写法：对照着跑一遍

- 对照：`fetch` ↔ `httpx.get`（同步）/ `httpx.AsyncClient`（异步）；`axios` ↔ `requests`；`AbortSignal.timeout` ↔ `timeout=5.0`
- 跑起来：notebook 里用 `socket` 手写一次 `GET / HTTP/1.1` 请求本地服务，打印原始响应报文

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| HTTP 客户端、JSON 自动解析、超时 | `requests.get()` **默认不超时**（会无限等待），与 `fetch` 相反；`httpx` 默认 5 秒 | `socket` 标准库直接暴露 TCP，可手写 HTTP 看清「它是文本协议」 |
| 连接池 / 会话复用 | 同步客户端不能在事件循环里用（会阻塞） | `httpx` 同时提供 `Client` 与 `AsyncClient`；`AsyncClient` 必须 `async with` 才能正确关闭连接池 |

#### 四、踩一次坑

- 坑：`requests.get(url)` 不写 timeout，接口挂起时程序永远不返回。真实现象：Ctrl+C 才能中断。修正：`requests.get(url, timeout=5.0)`。原因：requests 文档明确说「不设置 timeout 你的程序可能会永远失去响应」
- 坑：在 `async def` 路由里调用 `requests.get()`，整个事件循环被阻塞。修正：换 `httpx.AsyncClient`。原因：同步阻塞调用不让出控制权（第 18 篇）

#### 五、为什么这样设计 + 落到 druglabel

- 为什么本系列选 httpx：同步 + 异步双模、HTTP/2、与 FastAPI / openai SDK 同一生态；requests 只在维护老项目时用
- 为什么 timeout 要显式：网络不可靠是常态，默认无限等待会把「慢」变成「挂死」
- 边界：重试用 `httpx.HTTPTransport(retries=)`，退避策略留阶段二 LLM 调用
- 落地：`scripts/http_probe.py`——socket 手写 HTTP + `httpx` 同步 / 异步对比

```python
# labs/python/notebooks/19-http-clients.ipynb 的「落地」cell（http_probe.py）：三种 HTTP 客户端对照
"""socket 手写 HTTP → requests 同步 → httpx 异步，看同一个接口的三种拿法。"""

import asyncio
import socket

import httpx


def raw_get(host: str, port: int, path: str = "/") -> str:
    """用 socket 发一个最简 HTTP/1.1 GET，返回原始响应文本。"""
    with socket.create_connection((host, port), timeout=5) as s:
        s.sendall(f"GET {path} HTTP/1.1\r\nHost: {host}\r\nConnection: close\r\n\r\n".encode())
        chunks = []
        while data := s.recv(4096):
            chunks.append(data)
    return b"".join(chunks).decode("iso-8859-1")


async def fetch_many(urls: list[str]) -> list[int]:
    """httpx 异步并发：复用一个 AsyncClient 的连接池。"""
    async with httpx.AsyncClient(timeout=5.0) as client:
        responses = await asyncio.gather(*(client.get(u) for u in urls))
    return [r.status_code for r in responses]
```

#### 六、动手验证与练习

- notebook：`notebooks/19-http-clients.ipynb`
- 要看见的三件事：① `raw_get` 打印的状态行与头部（看到 `HTTP/1.1 200 OK`）；② `requests.get(url, timeout=0.001)` 抛 `Timeout`，不写 timeout 则一直挂（用 Ctrl+C 中断演示）；③ `httpx.AsyncClient` 并发 10 个请求比同步 `httpx.Client` 快一个数量级
- 试着改一改：给 `fetch_many` 加 `Semaphore(3)` 限流，并把超时的请求单独记录（提示：`asyncio.timeout` 包住 `client.get`）

#### 七、小结、面试核心问与参考

- 小结：新项目用 `httpx`（同步 / 异步双模）；永远显式 `timeout`；`AsyncClient` 用 `async with` 复用连接池；事件循环里不碰 `requests`
- 面试核心问：
  - `requests` 和 `httpx` 有什么区别？什么场景选哪个？
  - 为什么 `requests.get()` 一定要传 timeout？不传会怎样？
  - 在 FastAPI 的 async 路由里能用 `requests` 吗？为什么？
- 参考：httpx 官方文档「QuickStart」；requests 官方文档「超时」

**产出物**：`scripts/http_probe.py`

---

### 第 20 篇：sys、subprocess 与 typer：系统编程与 CLI

**副标题**：`child_process.exec("cmd " + input)` 的命令注入漏洞，在 Python 里叫 `shell=True`——以及为什么 CLI 工具链用 typer 不用 argparse

**学习目标**：能安全地调用外部命令（列表参数、`capture_output`、`check`）；能说清 pickle 的安全边界；能用 typer 写一个多子命令的 `druglabel` CLI

**前置准备**：第 17 篇（pickle 预告）、第 14 篇 argparse 对照；`typer`；预计 2 小时

**开篇模式 B（Python 独有机制）**

> 本篇讲系统编程与 CLI。CLI 打包成入口点留第 31 篇；本篇的 typer 应用只在 notebook 里定义并直接调用（`app` 对象传入参数列表运行），不配 `[project.scripts]`。

#### 一、从一个你已经会的问题开始

- 场景：`druglabel` 要调用外部工具、要把命令行做成 `clean` / `stats` / `hash` 三个子命令——Node 里你会 `execFile` / `exec`、`commander` / `yargs`
- 你熟悉的代码：`child_process.exec("ls " + dir)`、`execFile("ls", [dir])`、`commander.program.command('clean')`

#### 二、Python 的写法：对照着跑一遍

- 对照：`execFile(cmd, args)` ↔ `subprocess.run([cmd, *args])`；`exec(cmdString)` ↔ `subprocess.run(cmd, shell=True)`（危险）；`commander` ↔ `typer`
- 跑起来：notebook 里对 typer `app` 传入 `["--help"]` 运行，看 typer 自动生成的帮助

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 子进程调用、CLI 框架 | Node 的 `exec` 同样危险，`execFile` 安全；Python 文档把 `shell=True` 的风险写得更醒目 | `subprocess.run(..., check=True)` 非零退出抛 `CalledProcessError`；`capture_output=True` 一次拿到 stdout / stderr |
| `process.argv` ↔ `sys.argv` | argparse 是标准库但冗长；typer 基于类型注解自动生成参数 | 「类型即参数」：`def main(name: str, limit: int = 10, verbose: bool = False)` 自动变成 `--name` / `--limit` / `--verbose` |

#### 四、踩一次坑

- 坑 1：`subprocess.run(f"echo {user_input}", shell=True)`，`user_input = "x; rm -rf data"` 时命令被拼接执行。修正：列表参数 `subprocess.run(["echo", user_input])`。原因：`shell=True` 把整条字符串交给 shell 解释，元字符会被解析
- 坑 2：`pickle.loads(untrusted_bytes)` 执行了任意代码。真实现象：一个带 `__reduce__` 的恶意对象在反序列化时运行了 `os.system`。修正：跨服务一律 JSON / msgpack。原因：pickle 文档明确警告「绝对不要对不信任来源的数据解封」

#### 五、为什么这样设计 + 落到 druglabel

- 为什么 typer 是「类型即参数」：与 FastAPI 同一思路——注解在运行时存在，框架读取注解生成 CLI；这是「注解运行时存在」红利的第二个例子
- 为什么 pickle 不安全：它设计目的是「信任来源的内部序列化」，不是数据交换格式
- 边界：入口点打包留第 31 篇
- 落地：notebook「落地」cell 里定义 typer `app`——`clean` / `stats` / `hash` 三个子命令，并在 notebook 内直接调用

```python
# labs/python/notebooks/20-subprocess-typer-cli.ipynb 的「落地」cell：typer 多子命令 CLI（notebook 内定义、直接调用）
"""druglabel 命令行：clean / stats / hash。"""

import hashlib
from pathlib import Path

import typer

# clean_lines / read_lines 来自第 04 / 07 篇的「落地」cell，本 notebook 顶部先执行它们

app = typer.Typer(help="药品说明书助手")


@app.command()
def clean(input: Path, output: Path | None = None, upper: bool = False) -> None:
    """清洗一份说明书文本。"""
    lines = clean_lines(read_lines(input), upper=upper)
    target = output or input.with_suffix(".clean.txt")
    target.write_text("\n".join(lines), encoding="utf-8")
    typer.echo(f"已写入 {target}（{len(lines)} 行）")


@app.command()
def hash(input: Path) -> None:
    """计算文件 sha256（演示安全调用与 file_digest）。"""
    with input.open("rb") as f:
        typer.echo(hashlib.file_digest(f, "sha256").hexdigest())
```

#### 六、动手验证与练习

- notebook：`notebooks/20-subprocess-typer-cli.ipynb`
- 要看见的三件事：① `subprocess.run(f"echo {bad}", shell=True)` 与列表参数版本的行为差异（用 `echo` 代替真实删除）；② `pickle.loads` 执行一个带 `__reduce__` 的对象打印「已被执行」；③ notebook 内对 `app` 传入 `["clean", "--input", "x.txt", "--verbose"]` 直接调用，输出帮助与结果，`--help` 由 typer 自动生成
- 试着改一改：给 `clean` 命令加一个 `--dry-run` 选项（提示：`dry_run: bool = False`，typer 会自动变成 `--dry-run` / `--no-dry-run`）

#### 七、小结、面试核心问与参考

- 小结：调用外部命令用列表参数，不用 `shell=True`；pickle 不用于不可信数据；typer 让类型注解自动变成 CLI 参数
- 面试核心问：
  - `subprocess` 里 `shell=True` 有什么风险？怎么安全调用外部命令？
  - 为什么不能用 pickle 反序列化不可信数据？
  - typer 相比 argparse 有什么优势？它的参数是怎么来的？
- 参考：Python 官方文档 3.13（中文）「`subprocess`」「`pickle`」；typer 官方文档

**产出物**：notebook「落地」cell 里的 typer `app`（三个子命令，notebook 内直接调用）

---

### 第 21 篇：通知与定时任务：smtplib、aiosmtpd 与 APScheduler

**副标题**：发邮件本身五分钟就学会——难的是「本地怎么测」「阻塞库怎么进 asyncio」「定时任务在多 worker 下为什么会跑两遍」

**学习目标**：能用 `smtplib` + `email.mime` 构造带附件的邮件；能用 `aiosmtpd` 本地调试服务器零成本验证；能说清 `APScheduler` 的三种触发器与「阻塞任务怎么办」

**前置准备**：第 18 篇 `to_thread`；`aiosmtpd` / `apscheduler`；预计 1.5 小时

**开篇模式 C（工具篇）**

> 本篇定位「通知能力」：协议层手写一遍 + 本地验证。Celery / ARQ 的任务队列留第 27 篇；logging 预告留第 33 篇。

#### 一、从一个你已经会的问题开始

- 场景：药品召回时要给药房发通知邮件、要每天定时跑一次「说明书同步」——Node 里你会 `nodemailer`（Promise 风格）+ `node-cron`
- 你熟悉的代码：`nodemailer.sendMail({}).then()`、`cron.schedule('0 9 * * *', job)`

#### 二、Python 的写法：对照着跑一遍

- 对照：`nodemailer` ↔ `smtplib` + `email.mime`（阻塞）；`node-cron` ↔ `APScheduler`
- 先跑起来：`python -m aiosmtpd -n -l localhost:8025` 起一个只打印不投递的 SMTP 服务器，notebook 发一封「药品召回通知」看控制台
- 跑起来：notebook 里 `BackgroundScheduler` 每 2 秒触发一次任务

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| SMTP 协议、定时任务三要素（触发器 / 执行器 / 存储） | `nodemailer` 是 Promise 风格不存在「阻塞」心智；`smtplib` 是阻塞的，在 asyncio 服务里要 `asyncio.to_thread` | `aiosmtpd` 本地调试服务器（与阶段零「mock-provider」同一思路）；`email.mime` 多部分邮件 |
| `cron.schedule` ↔ `scheduler.add_job(fn, "cron", hour=9)` | `APScheduler` 有 `BackgroundScheduler`（线程）与 `AsyncIOScheduler`（事件循环）之分 | 多 worker 部署下定时任务会重复执行，需要分布式锁（第 25 篇 Redis 锁回指） |

#### 四、踩一次坑

- 坑 1：直接在 `async def` 里调 `smtplib.SMTP().sendmail()`，另一个 `asyncio.sleep` 任务的完成时间被推迟了相同的秒数。非预期输出。修正：`await asyncio.to_thread(send_mail, ...)`。原因：阻塞调用卡住了事件循环
- 坑 2：`uvicorn --workers 2` 部署后，每天 9 点的任务执行了两次。修正：用 Redis 锁（第 25 篇）或单独的调度进程。原因：每个 worker 进程都有自己的调度器

#### 五、为什么这样设计 + 落到 druglabel

- 为什么本篇还要学 smtplib：生产邮件走第三方服务，但「理解协议 + 本地可测」是工程能力；`aiosmtpd` 让实验零外网依赖
- 为什么 APScheduler 要分同步 / 异步：调度器必须和应用的「调度模型」匹配，否则任务跑在错误的线程 / 循环里
- 边界：Celery / ARQ 留第 27 篇
- 落地：`scripts/notify.py`（构造 + 本地发送）+ `scripts/scheduler_demo.py`

```python
# labs/python/notebooks/21-notify-schedule.ipynb 的「落地」cell（notify.py）：用本地 aiosmtpd 验证邮件构造
"""构造一封带附件的药品召回通知，发给本地 aiosmtpd（不投递，只打印）。"""

from email.mime.application import MIMEApplication
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from pathlib import Path
from smtplib import SMTP


def build_recall_mail(to: str, attachment: Path) -> MIMEMultipart:
    """构造多部分邮件：正文 + 附件。"""
    msg = MIMEMultipart()
    msg["Subject"] = "药品召回通知（示例）"
    msg["From"] = "noreply@example.com"
    msg["To"] = to
    msg.attach(MIMEText("请查收附件中的召回清单。", "plain", "utf-8"))
    part = MIMEApplication(attachment.read_bytes(), _subtype="pdf")
    part.add_header("Content-Disposition", "attachment", filename=attachment.name)
    msg.attach(part)
    return msg


def send_local(msg: MIMEMultipart, host: str = "localhost", port: int = 8025) -> None:
    """发送到本地调试服务器。"""
    with SMTP(host, port) as smtp:
        smtp.send_message(msg)
```

#### 六、动手验证与练习

- notebook：`notebooks/21-notify-schedule.ipynb`
- 要看见的三件事：① `aiosmtpd` 控制台打印出一封「药品召回通知」邮件的完整 MIME 报文；② 直接在 `async def` 里调 `smtplib` 导致另一个任务延迟（打印时间差），改 `to_thread` 后消除；③ `BackgroundScheduler` 每 2 秒触发一次任务，`pause` / `shutdown` 后停止
- 试着改一改：把 `BackgroundScheduler` 换成 `AsyncIOScheduler`，并让任务本身是 `async def`（提示：`scheduler.add_job(async_job, "interval", seconds=2)`，`AsyncIOScheduler` 要拿到事件循环）

#### 七、小结、面试核心问与参考

- 小结：`smtplib` 是阻塞的，在 asyncio 里用 `to_thread`；本地测试用 `aiosmtpd`；APScheduler 选对同步 / 异步调度器；多 worker 下定时任务要加锁
- 面试核心问：
  - `smtplib` 是阻塞的，在 asyncio 服务里怎么用？
  - 本地开发怎么测试邮件发送而不真的发出去？
  - APScheduler 的触发器有哪几种？多 worker 部署下定时任务会出什么问题？
- 参考：Python 官方文档 3.13（中文）「`smtplib`」「`email.mime`」；APScheduler 3.x 文档；aiosmtpd 文档

**产出物**：`scripts/notify.py` + `scheduler_demo.py`

---

### 第 22 篇：WSGI vs ASGI：Flask / FastAPI / Django 选型

**副标题**：Express 对应 Flask，Hono + Zod 对应 FastAPI，NestJS 全家桶对应 Django——但 WSGI 与 ASGI 的分界线是「有没有事件循环」

**学习目标**：能说清 WSGI callable 与 ASGI callable 的签名差异；能画出「Nginx → uvicorn / gunicorn → 应用」的请求链路；能根据项目特征给出三框架选型依据

**前置准备**：第 18 篇 asyncio；`fastapi` / `flask` / `uvicorn`；预计 2 小时；实验目录 `labs/python/`（全系列共用）

**开篇模式 C（框架篇）**

> 本篇讲选型与协议分界。FastAPI 核心留第 23 篇；部署留第 27 篇；Django / Flask 只做对照不深入。

#### 一、从一个你已经会的问题开始

- 场景：要给药品说明书助手选后端框架——Node 里你在 Express（中间件链）、Hono（轻量 + 类型）、NestJS（全家桶）之间选过
- 你熟悉的代码：`app.get('/drugs', handler)`、NestJS 的 Module / Controller / Service / Guard

#### 二、Python 的写法：对照着跑一遍

- 先跑起来：同一个 `/drugs` 接口用 Flask 和 FastAPI 各写一遍（≤ 20 行），FastAPI 自动生成 `/docs` 能交互
- 跑起来：notebook 用 `!uv run python scripts/flask_vs_fastapi.py` 启动后，`httpx` 请求两个接口并打印
- 再拆解：WSGI 是同步 callable `(env, start_response) → iterable[bytes]`；ASGI 是 `async (scope, receive, send)`，原生支持 WebSocket / SSE / 长连接

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 路由装饰器、中间件、自动 JSON | Node HTTP 服务器天然异步，没有「同步框架接口」这一层；Python 有 WSGI（同步）与 ASGI（异步）两套协议 | Flask ≈ Express（中间件链）、FastAPI ≈ Hono + Zod（类型驱动）、Django ≈ NestJS + TypeORM + 鉴权模块 |
| NestJS 的 IoC 容器 ↔ `Depends` | FastAPI 没有 IoC 容器，`Depends` 是「函数级 DI」，更轻更直观 | Django 4.x 也支持 ASGI 但生态仍偏同步 |

#### 四、踩一次坑

- 坑：在 WSGI（Flask + gunicorn 同步 worker）里写 `async def` 路由或 SSE 长连接，要么被忽略要么占死 worker。修正：长连接 / 流式用 ASGI（FastAPI + uvicorn）。原因：WSGI 一个请求占一个线程直到响应完成，没有事件循环
- 坑：`gunicorn` 默认同步 worker 跑 FastAPI，`async` 路由全部变成同步阻塞。修正：`gunicorn -k uvicorn.workers.UvicornWorker`。原因：gunicorn 需要指定 ASGI worker 类

#### 五、为什么这样设计 + 落到 druglabel

- 为什么本系列选 FastAPI：与 AI 生态同源（openai SDK / LangChain / PydanticAI 都是 async + Pydantic）；`Depends` 让横切关注点变成声明；自动 OpenAPI 对接前端 TS 类型生成
- 为什么还要知道 WSGI：大量存量 Python 服务是 Flask / Django 同步版，接手时要能判断「能不能直接加流式接口」
- 边界：Django / Flask 只做对照；项目结构惯例（`routers/` / `schemas/` / `models/` / `dependencies.py`）在第 23 篇落地
- 落地：`scripts/wsgi_min.py`（手写 WSGI callable 用 `wsgiref` 跑起来）+ `scripts/flask_vs_fastapi.py` + 一张选型决策表

```python
# labs/python/notebooks/22-wsgi-asgi.ipynb 的「落地」cell（wsgi_min.py）：手写一个 WSGI callable
"""看清「WSGI 就是个函数」：用标准库 wsgiref 跑起来。"""

from wsgiref.simple_server import make_server


def app(environ: dict[str, object], start_response: callable) -> list[bytes]:  # type: ignore[type-arg]
    """最小 WSGI 应用：忽略路径，永远返回 200 + 一行文本。"""
    start_response("200 OK", [("Content-Type", "text/plain; charset=utf-8")])
    return [b"hello from WSGI\n"]


if __name__ == "__main__":
    with make_server("", 8001, app) as server:
        print("Serving on http://127.0.0.1:8001")
        server.serve_forever()
```

#### 六、动手验证与练习

- notebook：`labs/python/notebooks/22-wsgi-asgi.ipynb`
- 要看见的三件事：① 手写 WSGI callable 用 `wsgiref` 跑起来返回 `200` + 文本；② 同一个接口 Flask 与 FastAPI 代码并排对比，FastAPI 自动生成 `/docs`；③ `uvicorn --workers 2` 启动后打印两个 worker pid
- 试着改一改：把 WSGI callable 改成读取 `environ["PATH_INFO"]` 并在 `/drugs` 返回 JSON（提示：需要 `json.dumps` 并设置 `Content-Type: application/json`）

#### 七、小结、面试核心问与参考

- 小结：WSGI 同步、ASGI 异步，分界线是事件循环；Flask ≈ Express、FastAPI ≈ Hono + Zod、Django ≈ NestJS；本系列选 FastAPI 因为与 AI 生态同源
- 面试核心问：
  - WSGI 和 ASGI 有什么区别？ASGI 解决了 WSGI 的什么局限？
  - FastAPI 的依赖注入和 NestJS 的 IoC 有什么不同？
  - 什么项目该选 Flask / FastAPI / Django？给出判断依据。
- 参考：FastAPI 官方文档「第一步」；PEP 3333（WSGI）；ASGI 规范

**产出物**：`scripts/wsgi_min.py` + `flask_vs_fastapi.py` + 选型决策表

---

### 第 23 篇：FastAPI 核心：路由、Pydantic、Depends 与 lifespan

**副标题**：Zod 的角色由 Pydantic 承担，NestJS 的 Guard / Interceptor 由 `Depends` 承担——而 OpenAPI 文档是免费的

**学习目标**：能用 `BaseModel` 定义请求 / 响应模型并用 `Annotated` 加约束；能写带 `Depends` 的路由完成「数据库会话 + 当前用户」注入；能用 `lifespan` 管理启动 / 关闭；能自定义异常处理器与中间件

**前置准备**：第 12 篇 `Annotated` / `TypedDict`、第 13 篇描述符、第 22 篇；`fastapi` / `uvicorn` / `pydantic-settings`；预计 3 小时

**开篇模式 C（框架篇）**

> 本篇讲 FastAPI 核心。数据库留第 24 篇；认证留第 26 篇；后台任务留第 27 篇。

#### 一、从一个你已经会的问题开始

- 场景：`/drugs` 接口要校验请求体、注入数据库会话、启动时建连接池——NestJS 里你会 DTO + class-validator、`@Inject()`、Guard、`onModuleInit`
- 你熟悉的代码：`@Body() dto: CreateDrugDto`、`@UseGuards(AuthGuard)`、`OnModuleInit`

#### 二、Python 的写法：对照着跑一遍

- 先跑起来：一个 `main.py`（`/drugs` GET / POST），`uv run fastapi dev` 后打开 `/docs` 点一下
- 跑起来：POST 一个缺字段的 JSON，响应 `422` 且 `detail` 数组精确指出字段与原因
- 再拆解：`DrugCreate(BaseModel)` ↔ DTO；`Annotated[str, Field(min_length=1)]` ↔ `@IsString() @MinLength(1)`；`Depends(get_db)` ↔ `@Inject()` + Guard 的合体

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 路由装饰器、DTO 校验、中间件、自动 OpenAPI | Pydantic「先写 class、Schema 从注解生成」；Zod「先写 Schema、推导 TS 类型」——方向相反 | `Depends` 是函数级 DI：每请求调用一次、生成器依赖在响应后自动关闭；没有全局 IoC 容器 |
| `OnModuleInit` / `OnModuleDestroy` ↔ `lifespan` | `@app.on_event` 已废弃；`lifespan` 是 `@asynccontextmanager` + `yield`，`yield` 前启动、后关闭 | Pydantic v2 Rust 内核（pydantic-core）比 v1 快 5~50 倍 |

#### 四、踩一次坑

- 坑 1：`get_db` 依赖用 `yield` 但忘了 `try/finally`，路由抛异常时会话没关闭、连接池泄漏。修正：`try: yield db finally: db.close()`。原因：FastAPI 把异常抛回依赖的 `yield` 位置，不捕获就不会执行到关闭
- 坑 2：`response_model` 没设，接口把 `password_hash` 等内部字段原样返回。非预期输出。修正：`@app.get("/users", response_model=UserRead)`，`UserRead` 不含敏感字段。原因：FastAPI 用 `response_model` 做输出过滤

#### 五、为什么这样设计 + 落到 druglabel

- 为什么 Pydantic 从 class 生成 Schema：因为注解运行时存在（第 09 篇），一个 class 既是类型又是校验器，不需要 Zod 那样再推导一遍
- 为什么 `Depends` 是函数级：没有容器就没有「注册表」的概念，依赖关系直接从函数签名读出来，测试时用 `dependency_overrides` 替换
- 为什么 `lifespan` 替代 `on_event`：上下文管理器让「启动 / 关闭」在同一个函数里成对出现，不会忘记关闭
- 边界：数据库会话的真实实现留第 24 篇；JWT 留第 26 篇
- 落地：`druglabel_api/main.py`——`/drugs` CRUD + `DrugCreate` / `DrugRead` 模型 + `get_db` 占位依赖 + `lifespan` + 自定义异常处理器

```python
# labs/python/notebooks/23-fastapi-core.ipynb 的「落地」cell（main.py）：FastAPI 应用的骨架
"""药品说明书助手的 Web API：路由、模型、依赖、lifespan、异常处理器。"""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, Request
from fastapi.responses import JSONResponse

from druglabel.errors import DruglabelError
from druglabel_api.schemas import DrugCreate, DrugRead
from druglabel_api.store import InMemoryDrugStore, get_store


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """启动时建存储，关闭时清理（这里用内存实现，第 24 篇换数据库）。"""
    app.state.store = InMemoryDrugStore()
    yield
    await app.state.store.aclose()


app = FastAPI(title="druglabel API", lifespan=lifespan)


@app.exception_handler(DruglabelError)
async def druglabel_error_handler(request: Request, exc: DruglabelError) -> JSONResponse:
    """把业务异常统一映射成 400。"""
    return JSONResponse(status_code=400, content={"detail": str(exc)})


@app.get("/drugs", response_model=list[DrugRead])
async def list_drugs(store: InMemoryDrugStore = Depends(get_store)) -> list[DrugRead]:
    return [DrugRead.model_validate(d) for d in await store.list()]


@app.post("/drugs", response_model=DrugRead, status_code=201)
async def create_drug(payload: DrugCreate, store: InMemoryDrugStore = Depends(get_store)) -> DrugRead:
    return DrugRead.model_validate(await store.add(payload.to_drug()))
```

#### 六、动手验证与练习

- notebook：`labs/python/notebooks/23-fastapi-core.ipynb`
- 要看见的三件事：① POST 一个缺字段的 JSON，响应 `422` 且 `detail` 数组精确指出字段与原因；② `Depends(get_db)` 的生成器在响应返回后打印「会话已关闭」；③ `/openapi.json` 自动包含 `DrugCreate` schema，`/docs` 可交互
- 试着改一改：给 `DrugCreate.name` 加 `Field(min_length=1, max_length=50)`，分别发空串和 51 字符的请求，看 `422` 的 `detail` 变化

#### 七、小结、面试核心问与参考

- 小结：Pydantic 从 class 生成 Schema，`Annotated` 写约束；`Depends` 是函数级 DI，生成器依赖用 `try/finally`；`lifespan` 管启动 / 关闭；`response_model` 做输出过滤
- 面试核心问：
  - Pydantic 和 Zod 的使用方式有什么根本差异？为什么会有这个差异？
  - FastAPI 的 `Depends` 是怎么工作的？生成器依赖什么时候关闭？
  - `lifespan` 解决了什么问题？为什么 `on_event` 被废弃？
- 参考：FastAPI 官方文档「第一步」「依赖项」「使用 yield 的依赖项」「处理错误」

**产出物**：`druglabel_api/main.py` + `schemas.py` + `store.py`（内存实现）

---

### 第 24 篇：SQLAlchemy 2.0 与 Alembic：异步 ORM 与数据库迁移

**副标题**：Drizzle / Prisma 的 Python 对应物叫 SQLAlchemy——但它的 `Session` 有「identity map」这件事，Prisma 不告诉你

**学习目标**：能用 `DeclarativeBase` + `Mapped[]` 定义模型与一对多关系；能用 `async_sessionmaker` 做 CRUD 与事务；能识别并修复 N+1（`selectinload`）；能用 Alembic 生成与应用迁移；能说出 pgvector 类型如何接入

**前置准备**：第 13 篇手写 ORM（对照）、第 18 篇 async、第 23 篇 `get_db`；`sqlalchemy[asyncio]` / `alembic` / `asyncpg`（降级 `aiosqlite`）；本地 PG 16 或 SQLite；预计 3.5 小时

**开篇模式 C（框架篇）**

> 本篇讲 ORM 与迁移。MySQL 驱动 / 方言差异作对照小节；向量检索留阶段三；Redis 缓存留第 25 篇。

#### 一、从一个你已经会的问题开始

- 场景：`Drug` / `Instruction` / `Prescription` 要落库，有事务、有关系、有迁移——Node 里你会用 Drizzle（函数式 `select()`）或 Prisma（独立 schema 语言 + migrate）
- 你熟悉的代码：`db.select().from(drugs)`、`include: { instruction: true }`、`prisma migrate dev`

#### 二、Python 的写法：对照着跑一遍

- 先跑起来：`alembic upgrade head` 建好四张表，notebook 里 `echo=True` 看 SQL
- 跑起来：访问 `instruction.drug` 触发 N+1（1 + N 条查询），加 `selectinload` 后变成 2 条
- 再拆解：`Mapped[str]` + `mapped_column` ↔ Drizzle 的 `pgTable()` + 类型；`select()` 函数式 API 与 Drizzle 惊人相似

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 定义模型、`select()` 查询、迁移工具 | Prisma 的 `include` 默认批量加载，所以 N+1 更少见；SQLAlchemy 默认 `select` 懒加载，异步下直接报错 | `Session` 有 identity map：同一主键在同一 Session 内是同一个 Python 对象；`flush` vs `commit` |
| `prisma migrate` ↔ `alembic upgrade head` | Alembic `--autogenerate` 检测不到表 / 列重命名（会变成 add + drop），要手改 | 异步引擎 `create_async_engine` + `async_sessionmaker`；`lazy="raise"` 强制显式加载 |

#### 四、踩一次坑

- 坑 1：异步 Session 下访问未加载的关系属性，报 `sqlalchemy.exc.MissingGreenlet`（或「IO-on-attribute access」相关错误）。修正：查询时 `options(selectinload(Instruction.drug))`，或声明 `lazy="raise"` 让问题早暴露。原因：异步下不允许「访问属性时隐式发 SQL」
- 坑 2：`alembic revision --autogenerate` 把「列重命名」生成成「删一列 + 加一列」，`upgrade` 后数据丢失。修正：手改迁移文件为 `op.alter_column(..., new_column_name=...)`。原因：autogenerate 只比较表 / 列集合，不推断重命名意图

#### 五、为什么这样设计 + 落到 druglabel

- 为什么 SQLAlchemy 2.0 改成 `Mapped[]` 风格：与 Python 类型系统对齐，一个注解同时表达「数据库类型」和「Python 类型」
- 为什么有 identity map：一个请求里多次拿同一行数据应该是同一个对象，避免「改了 A 忘了 B」；代价是 Session 不是线程安全的
- 为什么本机用 SQLite 也能学：异步 API 与 PG 完全一致，阶段三切 PG + pgvector 时只改连接串和列类型
- 边界：`Vector(1024)` 列类型只作预告；连接池大小计算留第 27 篇部署
- 落地：`druglabel_api/db.py` + `models.py`（四表 + 关系）+ Alembic 配置 + 首个迁移

```python
# labs/python/notebooks/24-sqlalchemy-alembic.ipynb 的「落地」cell（db.py）：异步引擎与会话
"""SQLAlchemy 2.0 异步引擎：本机无 pgvector 时用 SQLite，阶段三切 PG 只改 URL。"""

from collections.abc import AsyncIterator
from pathlib import Path

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

DB_URL = f"sqlite+aiosqlite:///{Path(__file__).parent / 'druglabel.db'}"

engine = create_async_engine(DB_URL, echo=False)
SessionMaker = async_sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    """所有 ORM 模型的基类。"""


async def get_db() -> AsyncIterator[AsyncSession]:
    """FastAPI 依赖：每请求一个会话，响应后关闭。"""
    async with SessionMaker() as session:
        yield session
```

#### 六、动手验证与练习

- notebook：`labs/python/notebooks/24-sqlalchemy-alembic.ipynb`
- 要看见的三件事：① `echo=True` 打印的 SQL 里，访问 `instruction.drug` 触发 N+1，加 `selectinload` 后变成 2 条；② `alembic revision --autogenerate` 生成含 `create_table("drugs", ...)` 的迁移文件，`upgrade head` 后可查到表；③ 不用 `await session.commit()` 时退出会话后另一连接查不到数据
- 试着改一改：把 `Instruction.drug` 的 `lazy` 改成 `"raise"`，再在查询里故意不加 `selectinload`，看报错信息（提示：这正是第 23 篇 `get_db` 依赖要配合的东西）

#### 七、小结、面试核心问与参考

- 小结：`Mapped[]` + `select()` 是 2.0 风格；Session 有 identity map，`flush` 发 SQL 不提交、`commit` 提交；异步下用 `selectinload` 预加载；Alembic autogenerate 不识别重命名
- 面试核心问：
  - SQLAlchemy 的 `Session` 是什么？`flush` 和 `commit` 有什么区别？
  - 什么是 N+1 问题？SQLAlchemy 里怎么解决？异步下为什么懒加载会报错？
  - Alembic 的迁移流程是怎样的？为什么迁移文件要进仓库？
- 参考：SQLAlchemy 2.0「Unified Tutorial」「Asynchronous I/O」；Alembic「Auto Generating Migrations」

**产出物**：`druglabel_api/db.py` + `models.py` + Alembic 配置 + 首个迁移

---

### 第 25 篇：MongoDB 与 Redis：文档库、缓存、分布式锁与限流

**副标题**：MongoDB 适合存「说明书原始 JSON」，Redis 适合做「缓存 + 锁 + 限流」——本机没有 Docker 时 Redis 怎么办

**学习目标**：能用 `pymongo` 做文档 CRUD、索引与聚合管道；能用 `redis-py async` 做缓存 / 过期 / `SET NX PX` 分布式锁 / 令牌桶限流；能在无 Redis 时降级到进程内 dict 并保持接口不变

**前置准备**：第 18 篇 async、第 23 篇 `Depends`、第 12 篇 Protocol；`pymongo` / `redis`；本机无 Docker → 降级 `InMemoryStore`；预计 2.5 小时

**开篇模式 C（框架篇）**

> 本篇讲文档库与缓存。Redis 作为会话存储留第 26 篇；作为 ARQ broker 留第 27 篇。

#### 一、从一个你已经会的问题开始

- 场景：`/drugs/{id}` 第一次查询 50ms，希望第二次 5ms；多 worker 下定时任务要抢锁；接口要限流——Node 里你会 ioredis / node-redis
- 你熟悉的代码：`redis.set(key, val, "EX", 60)`、`SET NX PX` 锁、`INCR` + `EXPIRE` 限流

#### 二、Python 的写法：对照着跑一遍

- 先跑起来：`InMemoryStore` 版本的缓存接口先跑通（本机无 Redis 也能做）
- 跑起来：第二次请求 `/drugs/D001` 从缓存返回耗时 < 5ms
- 再拆解：`redis.asyncio.Redis` ↔ ioredis；`SET key token NX PX 30000` + Lua 释放 ↔ 同一套模式

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| Redis 五大数据结构、`EX` 过期、分布式锁模式 | node-redis / ioredis API 几乎同名；Python 侧用 `redis.asyncio` 配合事件循环 | `Protocol[Store]` + `RedisStore` / `InMemoryStore` 双实现——第 12 篇 Protocol 的直接应用 |
| MongoDB 文档模型、索引、聚合管道 | pymongo 是裸驱动，没有 Mongoose 那层 Schema | 缓存穿透 / 击穿 / 雪崩三件事的概念层与 Node 系列一致 |

#### 四、踩一次坑

- 坑 1：用 `SETNX` + `EXPIRE` 两步加锁，`SETNX` 成功后进程崩溃，`EXPIRE` 没执行，锁永远不释放。修正：`SET key token NX PX 30000` 一条命令。原因：两步操作不是原子的
- 坑 2：释放锁时直接 `DEL`，删掉了别的客户端刚拿到的锁。修正：Lua 脚本「比较 token 再删」。原因：持锁方可能因为阻塞超过有效期，锁已被别人获取

#### 五、为什么这样设计 + 落到 druglabel

- 为什么用 Protocol 降级：本机没有 Docker 不该阻塞学习；接口不变，实验 A 用内存版必跑通，实验 B 有 Redis 才跑
- 为什么分布式锁要 token：锁的「所有权」要能被验证，否则任何人都能释放任何锁
- 边界：Redis 作为会话存储留第 26 篇；作为 ARQ broker 留第 27 篇
- 落地：`druglabel_api/cache.py`（`Store` Protocol + 双实现）+ `locker.py` + `ratelimit.py` + `mongo_repo.py`

```python
# labs/python/notebooks/25-redis-mongo.ipynb 的「落地」cell（cache.py）：缓存抽象与双实现
"""Store 协议 + Redis / 内存双实现：本机无 Redis 时实验照样跑。"""

import time
from typing import Protocol


class Store(Protocol):
    """缓存存储协议：第 12 篇 Protocol 的直接应用。"""

    async def get(self, key: str) -> str | None: ...

    async def set(self, key: str, value: str, ttl: int | None = None) -> None: ...


class InMemoryStore:
    """进程内实现：带 TTL 的 dict。"""

    def __init__(self) -> None:
        self._data: dict[str, tuple[str, float | None]] = {}

    async def get(self, key: str) -> str | None:
        item = self._data.get(key)
        if item is None:
            return None
        value, expires = item
        if expires is not None and time.monotonic() > expires:
            del self._data[key]
            return None
        return value

    async def set(self, key: str, value: str, ttl: int | None = None) -> None:
        self._data[key] = (value, time.monotonic() + ttl if ttl else None)
```

#### 六、动手验证与练习

- notebook：`labs/python/notebooks/25-redis-mongo.ipynb`
- 要看见的三件事：① 第二次请求 `/drugs/D001` 从缓存返回耗时 < 5ms（首次 > 50ms），TTL 递减；② 两个「进程」（两个协程模拟）同时抢锁，只有一个拿到 token，另一个等待；③ 第 11 次请求触发 `429`（每分钟 10 次的固定窗口限流）
- 试着改一改：把 `InMemoryStore.set` 的 TTL 改成毫秒，看 `get` 是否在正确时间过期（提示：注意 `time.monotonic()` 的单位）

#### 七、小结、面试核心问与参考

- 小结：缓存 / 锁 / 限流用 Redis 三件事；`SET NX PX` 一条命令加锁，Lua 比较释放；用 Protocol 让内存实现与 Redis 实现可互换
- 面试核心问：
  - 缓存穿透、击穿、雪崩分别是什么？怎么防？
  - Redis 分布式锁怎么实现？为什么要用 token + Lua 脚本释放？
  - Redis 限流有哪几种实现？固定窗口有什么问题？
- 参考：Redis 官方文档「SET」「Distributed Locks」；redis-py 文档；pymongo 文档

**产出物**：`druglabel_api/cache.py` + `locker.py` + `ratelimit.py` + `mongo_repo.py`

---

### 第 26 篇：JWT、SSE 与 WebSocket：认证鉴权与实时通信

**副标题**：JWT 两端一样，但 Python 的 SSE 是「异步生成器直接返回」，WebSocket 是「一个 `async def` 里 `await` 收发」——没有 `ws.on("message")`

**学习目标**：能用 `pyjwt` 签发 / 校验 JWT，用 `argon2-cffi` 哈希密码；能用 `Depends(get_current_user)` 做路由保护；能用 `StreamingResponse` 实现 SSE 并处理心跳与断线；能写 WebSocket 端点并与 SSE 做选型

**前置准备**：第 23 篇 Depends、第 25 篇 Redis（会话 / 黑名单）；`pyjwt` / `argon2-cffi` / `python-multipart` / `websockets`；预计 3 小时

**开篇模式 C（框架篇）**

> 本篇讲认证与实时通信。LLM 流式输出留阶段二（本篇 SSE 内容用「模拟逐字输出说明书」）；CORS 中间件留第 27 篇。

#### 一、从一个你已经会的问题开始

- 场景：`/prescriptions` 要登录才能访问；`/instructions/{id}/stream` 要逐字推送；`/ws` 要双向通信——Node 里你会 `jsonwebtoken` + `bcrypt`、`res.write()` 手动 SSE、`ws` 库的事件回调
- 你熟悉的代码：`jwt.sign()` / `jwt.verify()`、`res.write("data: ...\n\n")`、`ws.on("message", ...)`

#### 二、Python 的写法：对照着跑一遍

- 先跑起来：`curl -N http://127.0.0.1:8000/instructions/D001/stream` 逐块收到 `data:` 行
- 跑起来：不带 token 访问 `/prescriptions` 返回 `401`；带过期 token 返回 `401` 且 detail 为「token expired」
- 再拆解：`OAuth2PasswordBearer(tokenUrl="token")` 只是从 `Authorization` 头取 token；`StreamingResponse(gen(), media_type="text/event-stream")` 的 `gen` 是 `async` 生成器

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| JWT 签发 / 校验、`exp` 自动校验、SSE 协议格式 | Node 用 `res.write()` + 手动 flush；Python 直接把异步生成器交给 `StreamingResponse` | `Depends(get_current_user)` 一行保护路由；`async for msg in websocket.iter_text()` 替代事件回调 |
| WebSocket 双向通信 | `ws` 库是事件回调风格；Python 是 `async def` 里循环 `await` | 密码哈希用 `argon2-cffi` / `pwdlib`（`passlib` 已停更、`python-jose` 有 CVE 历史） |

#### 四、踩一次坑

- 坑 1：`jwt.decode(token, key)` 不指定 `algorithms`，攻击者把算法改成 `none` 绕过校验。修正：`jwt.decode(token, key, algorithms=["HS256"])`。原因：不限定算法会允许算法混淆
- 坑 2：SSE 经 Nginx 后被缓冲成一次性到达，或者 60 秒无数据被断开。修正：Nginx 加 `proxy_buffering off` + `proxy_read_timeout 3600s`；服务端每 15 秒发 `: ping\n\n` 心跳。原因：Nginx 默认缓冲响应、默认 60 秒读超时

#### 五、为什么这样设计 + 落到 druglabel

- 为什么 SSE 用异步生成器：Python 的 `yield` 天然表达「产生一段、等消费者、再产生」，比手写 `write` + `flush` 更不容易出错
- 为什么 SSE 适合 AI 流式输出：单向、基于 HTTP、穿透代理容易；WebSocket 留给「用户中途打断 / 补充」的双向场景
- 边界：真实的 LLM 流式留阶段二；CORS / HTTPS 留第 27 篇
- 落地：`druglabel_api/auth.py` + `stream.py` + `ws.py`

```python
# labs/python/notebooks/26-jwt-sse-websocket.ipynb 的「落地」cell（stream.py）：SSE 流式输出说明书
"""用异步生成器实现 SSE：模拟逐字输出（阶段二换成 LLM 流式）。"""

import asyncio
from collections.abc import AsyncIterator

from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()


async def sse_lines(text: str, chunk: int = 4) -> AsyncIterator[str]:
    """把文本按块推送，每块前加 `data: `，块间加心跳间隔。"""
    for i in range(0, len(text), chunk):
        yield f"data: {text[i : i + chunk]}\n\n"
        await asyncio.sleep(0.05)
    yield "data: [DONE]\n\n"


@app.get("/instructions/{drug_id}/stream")
async def stream_instruction(drug_id: str) -> StreamingResponse:
    """SSE 端点：返回 text/event-stream。"""
    sample = "阿莫西林胶囊用于敏感菌所致的感染。用法用量：口服，一次 0.5g，每 6~8 小时 1 次。"
    return StreamingResponse(sse_lines(sample), media_type="text/event-stream")
```

#### 六、动手验证与练习

- notebook：`labs/python/notebooks/26-jwt-sse-websocket.ipynb`
- 要看见的三件事：① 不带 token 访问 `/prescriptions` 返回 `401`，带过期 token 返回 `401` 且 detail 为「token expired」；② `curl -N` 连接 `/instructions/D001/stream` 逐块收到 `data:` 行，每 15 秒收到 `: ping`；③ 用 `websocat` 连接 `/ws` 发送药品 ID，收到流式回复，Ctrl+C 后服务端打印「客户端断开，已取消」
- 试着改一改：给 `sse_lines` 加「客户端断开时停止生成」（提示：捕获 `asyncio.CancelledError` 后打印日志并 `raise`）

#### 七、小结、面试核心问与参考

- 小结：`jwt.decode` 必须指定 `algorithms`；`Depends(get_current_user)` 保护路由；SSE 用异步生成器 + `StreamingResponse`，记得心跳与 Nginx `proxy_buffering off`；WebSocket 用 `async for` 收发
- 面试核心问：
  - JWT 怎么做注销？过期后怎么刷新？
  - SSE 和 WebSocket 怎么选？AI 流式输出为什么选 SSE？
  - SSE 的心跳有什么作用？客户端断开时服务端怎么感知？
- 参考：PyJWT 文档「Usage」；FastAPI 官方文档「安全性」「服务器发送事件」「WebSockets」

**产出物**：`druglabel_api/auth.py` + `stream.py` + `ws.py`

---

### 第 27 篇：uvicorn、Nginx 与后台任务：部署与异步队列

**副标题**：PM2 的位置在 Python 里是 gunicorn / uvicorn 的 worker 模型，BullMQ 的位置是 ARQ / Celery——而「本机没有 Docker」只影响验证方式，不影响学会

**学习目标**：能说清 uvicorn / gunicorn / uWSGI 的定位差异与 worker 数计算；能写 Nginx 反代配置与多阶段 Dockerfile；能用 `BackgroundTasks` 做轻量后台任务，并说出什么时候该换 ARQ；能实现优雅停机与健康检查

**前置准备**：第 23~26 篇的 `druglabel_api`；`uvicorn[standard]` / `arq`（Redis 可降级）；预计 3 小时

**开篇模式 C（框架篇）**

> 本篇讲部署与后台任务，是 1.3 产出物「处方 / 药品 API 服务」的收口篇。Kubernetes 部署留《13 前端运维》；OTel 可观测留阶段六。

#### 一、从一个你已经会的问题开始

- 场景：服务要跑在生产机器上，多进程、反代、HTTPS、后台任务、优雅停机——Node 里你会 PM2 cluster + Nginx + BullMQ
- 你熟悉的代码：`pm2 start app.js -i max`、Nginx `proxy_pass`、BullMQ `Queue.add()`

#### 二、Python 的写法：对照着跑一遍

- 先跑起来：`uv run uvicorn druglabel_api.main:app --workers 2`，日志打印父进程 + 两个 worker pid
- 跑起来：`curl -N` 经 SSE 端点收到流（本机无 Nginx 则用配置文件讲解）
- 再拆解：gunicorn master + uvicorn worker ≈ PM2 cluster；`BackgroundTasks` ≈ 轻量后台任务；ARQ ≈ BullMQ（asyncio + Redis）

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 多进程 worker、反向代理、健康检查、优雅停机 | PM2 cluster ≈ gunicorn + uvicorn worker；`workers = 2 × CPU + 1` 是同步时代经验值，async 服务通常等于 CPU 数 | uvicorn 单进程多协程；gunicorn 管多 uvicorn worker；uWSGI 是 WSGI 时代方案只作对比 |
| BullMQ ≈ ARQ（asyncio + Redis broker） | `BackgroundTasks` 是进程内的，重启即丢；BullMQ 从一开始就是独立 worker | Dockerfile 用 uv 官方镜像 `uv sync --frozen --no-dev`；本机无 Docker → 宿主机直跑验证 |

#### 四、踩一次坑

- 坑 1：SSE 经 Nginx 被缓冲成一次性到达。修正：`proxy_buffering off`（或上游返回 `X-Accel-Buffering: no`）。原因：Nginx 默认缓冲上游响应
- 坑 2：`BackgroundTasks` 里的任务在进程重启后消失，用户没收到邮件。修正：关键任务用 ARQ（独立 worker + Redis broker）。原因：`BackgroundTasks` 和应用同进程

#### 五、为什么这样设计 + 落到 druglabel

- 为什么 async 服务 worker 数 ≈ CPU 数：每个 worker 一个事件循环，I/O 密集场景一个 worker 就能吃满大量连接；worker 太多反而浪费内存（每个进程独立加载模型 / 数据）
- 为什么后台任务要分级：进程内（`BackgroundTasks`）→ 定时（APScheduler）→ 独立 worker（ARQ / Celery）；「长任务阻塞请求」是引入队列的触发条件
- 边界：Kubernetes / HTTPS 证书管理留《13 前端运维》
- 落地：`Dockerfile` + `nginx.conf` + `/health` 端点 + `BackgroundTasks` 与 ARQ 的对照示例

```dockerfile
# labs/python/Dockerfile：uv 多阶段构建（本机只写不构建）
FROM ghcr.io/astral-sh/uv:python3.13-bookworm-slim AS builder
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project
COPY src ./src
RUN uv sync --frozen --no-dev

FROM python:3.13-slim-bookworm
WORKDIR /app
COPY --from=builder /app/.venv ./.venv
ENV PATH="/app/.venv/bin:$PATH"
COPY src ./src
EXPOSE 8000
CMD ["uvicorn", "druglabel_api.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### 六、动手验证与练习

- notebook：`labs/python/notebooks/27-deploy-background-tasks.ipynb`
- 要看见的三件事：① `uvicorn --workers 2` 启动后打印两个 worker pid，`kill -TERM` 后日志显示「Finished server process」且在途请求完成；② `curl -N` 经 SSE 端点收到流，`proxy_buffering off` 缺失时（用配置对比讲解）流被缓冲；③ `BackgroundTasks` 的任务在响应后打印「开始 / 完成」，进程重启后未完成的任务消失——引出 ARQ
- 试着改一改：把「发送召回通知」改成一个 ARQ 任务，用 `arq worker` 启动独立 worker 并观察任务执行（提示：本机无 Redis 时 ARQ 实验改为读代码 + 讲解，BackgroundTasks 版本照跑）

#### 七、小结、面试核心问与参考

- 小结：uvicorn 跑应用、gunicorn 管多 worker；Nginx 反代 SSE 要关缓冲并加长读超时；`BackgroundTasks` 进程内、重启即丢，关键任务用 ARQ；优雅停机靠 `lifespan` 关闭阶段
- 面试核心问：
  - uvicorn 和 gunicorn 的关系是什么？worker 数怎么定？
  - SSE 场景下 Nginx 需要哪些特殊配置？
  - `BackgroundTasks` 和 Celery / ARQ 有什么区别？什么时候需要任务队列？
- 参考：FastAPI 官方文档「服务器工作进程」「部署概念」「后台任务」；Nginx 文档「`ngx_http_proxy_module`」；ARQ 文档

**产出物**：`Dockerfile` + `nginx.conf` + `/health` 端点 + `BackgroundTasks` / ARQ 对照（1.3 产出物「处方 / 药品 API 服务」收口）

---

### 第 28 篇：爬虫：httpx + BeautifulSoup、Scrapy 与 Playwright

**副标题**：从 `fetch` + `cheerio` 到 Scrapy 的「调度器 + 管道」，中间隔着一个「反爬与合规」——医疗数据采集先讲边界再讲技术

**学习目标**：能用 `httpx` + `BeautifulSoup` 抓取并解析静态页面；能读懂 Scrapy 的 Spider / Item / Pipeline 并写一个最小爬虫；能用 Playwright 处理动态渲染；能说清 robots 协议、频率控制与医疗合规红线

**前置准备**：第 14 篇正则、第 19 篇 httpx；`beautifulsoup4` / `lxml` / `scrapy` / `playwright`；预计 3 小时；实验目录 `labs/python/`（全系列共用）

**开篇模式 C（工具篇）**

> 本篇讲数据采集。Scrapy 只到「读懂并写最小 Spider」；分布式爬虫（scrapy-redis）了解；数据分析留第 29 篇。

#### 一、从一个你已经会的问题开始

- 场景：需要几份公开药品说明书页面做数据源——Node 里你会 `fetch` / `cheerio`、`puppeteer`
- 你熟悉的代码：`const $ = cheerio.load(html); $('.title').text()`、`page.waitForSelector()`

#### 二、Python 的写法：对照着跑一遍

- 先跑起来：`httpx.get()` 拿到本地保存的 HTML 快照，`BeautifulSoup(html, "lxml").select(".title")` 抽出三列
- 跑起来：Scrapy 最小 Spider 输出 item 并经 Pipeline 去重，日志显示 `item_scraped_count`
- 再拆解：`soup.select("css")` ↔ `cheerio` / `querySelector`；Scrapy 的 Spider 定义 `start_urls` + `parse`，引擎负责调度 / 去重 / 重试

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| HTTP 请求 + CSS 选择器解析 | `BeautifulSoup(html, "lxml")` 要显式选解析器，lxml 更快；`select()` 由 Soup Sieve 提供 | Scrapy 是「框架不是库」：Spider / Item / Pipeline 三层，Twisted 异步内核 |
| `puppeteer` ↔ Playwright for Python | Playwright 用 `async_playwright()` + `page.goto` + 自动等待；浏览器二进制首次安装慢 | `urllib.robotparser` 解析 robots；`asyncio.Semaphore` 控制并发频率 |

#### 四、踩一次坑

- 坑 1：用 `httpx` 直接请求 JS 渲染的页面，拿到的 HTML 里目标元素是空的。非预期输出。修正：Playwright 打开页面后 `wait_for_selector` 再取。原因：内容是浏览器端渲染的
- 坑 2：爬取速度过快被目标站点封 IP，或者抓到了不该抓的患者数据。修正：`Semaphore` + `sleep` 限频，只采公开说明书页面。原因：合规是医疗场景红线

#### 五、为什么这样设计 + 落到 druglabel

- 为什么先讲合规再讲技术：医疗数据采集的边界（只采公开说明书、不碰患者数据、不绕登录）比技术选型更重要
- 为什么 Scrapy 值得学：它是「调度 + 去重 + 重试 + 管道」的完整工程模板，手写爬虫迟早要重造这些轮子
- 边界：分布式爬虫了解；数据落地后的分析留第 29 篇
- 落地：`scripts/bs4_scraper.py` + `scrapy_mini/`（Spider + Pipeline）+ `scripts/playwright_demo.py`；数据落 CSV 供第 29 篇

```python
# labs/python/notebooks/28-crawler.ipynb 的「落地」cell（bs4_scraper.py）：静态页面抽取三列
"""从本地保存的公开说明书 HTML 快照中抽出「商品名 / 规格 / 厂家」。"""

from pathlib import Path

from bs4 import BeautifulSoup


def scrape_snapshot(html_path: Path) -> list[dict[str, str]]:
    """解析一份 HTML 快照，返回结构化记录。"""
    soup = BeautifulSoup(html_path.read_text(encoding="utf-8"), "lxml")
    rows: list[dict[str, str]] = []
    for card in soup.select(".drug-card"):
        rows.append(
            {
                "name": (card.select_one(".drug-name") or card).get_text(strip=True),
                "spec": (card.select_one(".drug-spec") or card).get_text(strip=True),
                "manufacturer": (card.select_one(".drug-manufacturer") or card).get_text(strip=True),
            }
        )
    return rows
```

#### 六、动手验证与练习

- notebook：`labs/python/notebooks/28-crawler.ipynb`
- 要看见的三件事：① `BeautifulSoup` 从本地 HTML 快照中抽出三列并输出 CSV；② Scrapy 最小 Spider 输出 item 并经 Pipeline 去重（日志显示 `item_scraped_count`）；③ Playwright 打开一个 JS 渲染的页面，等待元素出现后取到文本，对比 `httpx` 直接请求拿到的空壳
- 试着改一改：给 `bs4_scraper` 加 `robots.txt` 检查（提示：`urllib.robotparser.RobotFileParser().can_fetch("*", url)`）

#### 七、小结、面试核心问与参考

- 小结：静态页用 httpx + BeautifulSoup，动态页用 Playwright，工程化用 Scrapy；抓之前先看 robots、限频；只采公开说明书
- 面试核心问：
  - Scrapy 的架构由哪几部分组成？它和 requests + BeautifulSoup 的区别？
  - 什么情况需要 Playwright？代价是什么？
  - 爬虫的合规边界是什么？医疗数据采集要注意什么？
- 参考：Beautiful Soup 官方文档；Scrapy 官方文档「Overview」；Playwright for Python「Library」

**产出物**：`scripts/bs4_scraper.py` + `scrapy_mini/` + `playwright_demo.py` + 示例 CSV

---

### 第 29 篇：NumPy 与 Pandas：向量化、DataFrame 与 Jupyter

**副标题**：`ndarray` 的广播与 `DataFrame` 的 `groupby` 是 JS 没有的「列式思维」——以及 Jupyter 为什么是数据探索的默认环境

**学习目标**：能解释广播规则并用向量化替代循环；能用 `DataFrame` 做索引 / 切片 / `groupby` / `merge` / `pivot` / 缺失值处理；能在 notebook 里跑 pandas 并保存 CSV；能说出 polars / duckdb 的定位

**前置准备**：第 28 篇产出的 CSV；`numpy` / `pandas` / `matplotlib` / `ipykernel`；预计 3 小时

**开篇模式 C（工具篇）**

> 本篇讲数据处理。可视化留第 30 篇；RAG 的 Embedding 矩阵运算在阶段三用 NumPy 做余弦（降级路径）。

#### 一、从一个你已经会的问题开始

- 场景：有 1 万条药品价格 / 厂家 / 剂型数据，要按厂家统计均价、按剂型分组计数——Node 里你会用 `Array.prototype.reduce` 或 lodash，数据量一大就慢
- 你熟悉的代码：`rows.filter(r => r.price > 100).map(r => r.manufacturer)`、`Object.groupBy()`

#### 二、Python 的写法：对照着跑一遍

- 先跑起来：`pd.read_csv("data/drugs.csv")` 读入，`df.groupby("manufacturer")["price"].agg(["mean", "count"])` 一行出统计表
- 跑起来：100 万行 `for` 循环求和 vs `arr.sum()`，耗时对比约 50:1 以上
- 再拆解：`ndarray` 广播 ↔ `TypedArray`（但 JS 没有广播）；`loc`（标签）/ `iloc`（位置）两种索引

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 表格数据、过滤、分组聚合 | JS 没有内建表结构，通常 `Array<Object>` + lodash；Pandas 是「列式 + 索引」思维 | `ndarray` 同质连续内存 + 广播；释放 GIL（第 15 篇回指）所以 NumPy 计算是真并行 |
| `reduce` / `groupBy` ↔ `groupby().agg()` | `groupby` 是 split-apply-combine，延迟求值；比 UDF 快 | `loc` 标签切片两端包含，`iloc` 位置切片左闭右开；Copy-on-Write（pandas 3.0 默认） |

#### 四、踩一次坑

- 坑 1：`df[df["price"] > 100]["price"] = 100` 链式赋值，原 `df` 没变（旧版会 `SettingWithCopyWarning`，pandas 3.0 起 CoW 默认、链式赋值明确不生效）。修正：`df.loc[df["price"] > 100, "price"] = 100`。原因：中间结果是临时对象
- 坑 2：`df.loc[3]` 与 `df.iloc[3]` 结果不同，因为索引不是 0..n-1 的 RangeIndex。修正：想按位置用 `iloc`，想按标签用 `loc`。原因：Pandas 的索引是数据的一部分，不等于行号

#### 五、为什么这样设计 + 落到 druglabel

- 为什么 NumPy 快：连续内存 + 单一 dtype + 向量化，循环在 C 层执行；广播让「小数组自动扩展到大数组的形状」不需要显式复制
- 为什么 Pandas 是列式思维：每列一个 dtype、有索引，这让「按列聚合」比「按行遍历」快得多
- 边界：Jupyter `.ipynb` 入库但提交前清输出（与实验区约定一致）；polars / duckdb 作了解
- 落地：`scripts/analyze.py`——读 CSV → 清洗 → groupby → 导出统计 JSON（1.4 产出物「药品数据清洗统计」）

```python
# labs/python/notebooks/29-numpy-pandas.ipynb 的「落地」cell（analyze.py）：药品数据清洗统计
"""读 CSV → 清洗 → 按厂家 / 剂型统计 → 导出 JSON。"""

import json
from pathlib import Path

import pandas as pd


def analyze(csv_path: Path, out_path: Path) -> None:
    """统计每个厂家的平均价格与数量，每种剂型的数量。"""
    df = pd.read_csv(csv_path)
    df = df.dropna(subset=["price"])
    by_maker = df.groupby("manufacturer")["price"].agg(["mean", "count"]).round(2)
    by_form = df["form"].value_counts()
    out_path.write_text(
        json.dumps(
            {"by_manufacturer": by_maker.to_dict("index"), "by_form": by_form.to_dict()},
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
```

#### 六、动手验证与练习

- notebook：`labs/python/notebooks/29-numpy-pandas.ipynb`
- 要看见的三件事：① 100 万行 `for` 循环求和 vs `arr.sum()` 耗时对比；② 第 28 篇 CSV 读入后 `groupby("manufacturer")["price"].agg(["mean", "count"])` 输出厂家统计表；③ `df[df["price"] > 100]["price"] = 100` 原表不变，`df.loc[...] = 100` 生效
- 试着改一改：用 `df.merge` 把第 28 篇的 CSV 与一份「厂家 → 地区」映射表做左连接（提示：`how="left"`，与 SQL LEFT JOIN 对应）

#### 七、小结、面试核心问与参考

- 小结：用向量化替代循环；`loc` 按标签、`iloc` 按位置；赋值用单次 `.loc[行, 列]`；`groupby` 是 split-apply-combine
- 面试核心问：
  - NumPy 的广播是什么？为什么向量化比循环快？
  - `loc` 和 `iloc` 的区别？链式赋值为什么不生效？
  - Pandas 的 `groupby` 和 SQL 的 `GROUP BY` 有什么关系？polars 相比 Pandas 有什么优势？
- 参考：NumPy 官方文档「Broadcasting」；pandas 官方文档「10 minutes to pandas」「Group by」

**产出物**：`scripts/analyze.py`（1.4 产出物「药品数据清洗统计」）

---

### 第 30 篇：matplotlib 与 pyecharts：Python 侧数据可视化

**副标题**：ECharts 的 Python 版叫 pyecharts——但 matplotlib 的「figure / axes」对象模型是前端图表库不教的那一课

**学习目标**：能用 matplotlib 画出折线 / 柱状 / 散点 / 饼图并解决中文乱码；能根据数据关系选图表类型；能用 pyecharts 生成交互 HTML；能说清 Python 侧可视化与前端可视化的分工

**前置准备**：第 29 篇 Pandas；`matplotlib` / `pyecharts`；预计 2 小时

**开篇模式 C（工具篇）**

> 本篇讲 Python 侧出图。产品级图表由前端 ECharts / 生成式 UI 负责（阶段八）；前端专题「可视化」讲设计原则，本篇不重复。

#### 一、从一个你已经会的问题开始

- 场景：把第 29 篇的厂家统计表变成一张图——Node 里你会在前端用 ECharts（配置驱动：一个 option 对象）
- 你熟悉的代码：`echarts.init(el).setOption({ xAxis, series })`

#### 二、Python 的写法：对照着跑一遍

- 先跑起来：`fig, ax = plt.subplots(); ax.bar(...)` 生成 `top10_manufacturers.png`
- 跑起来：pyecharts 的 `Bar().add_xaxis().add_yaxis().render("price_trend.html")` 在浏览器可交互
- 再拆解：matplotlib 是「对象驱动」（Figure / Axes），ECharts 是「配置驱动」——心智方向相反

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 柱状 / 折线 / 散点 / 饼图的选型原则 | ECharts 是配置驱动（option 对象）；matplotlib 是对象驱动（`fig` / `ax`） | `pyplot` 全局状态是便捷也是坑；OO 风格（`fig, ax = plt.subplots()`）适合可复用脚本 |
| pyecharts ≈ ECharts 的 Python 封装 | pyecharts 适合「后端出图」，产品级图表仍由前端 ECharts 负责 | 中文字体要手动配置 `rcParams["font.sans-serif"]`，否则显示方块 |

#### 四、踩一次坑

- 坑 1：柱状图中文显示方块。真实现象：标题和标签全是「□」。修正：`plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei"]; plt.rcParams["axes.unicode_minus"] = False`。原因：matplotlib 默认字体不含 CJK 字符
- 坑 2：`plt.plot()` 画了多次，所有线叠在同一张图上。修正：每次 `fig, ax = plt.subplots()` 新建，或 `plt.clf()`。原因：pyplot 维护「当前 figure」全局状态

#### 五、为什么这样设计 + 落到 druglabel

- 为什么 matplotlib 用对象模型：一张图可以有多个子图、多个坐标系，对象模型让「在哪画」显式化；pyplot 只是快捷方式
- 为什么 Python 侧还要出图：分析阶段快速看结果、报告出静态图；产品级图表由前端做
- 边界：Streamlit / Gradio 这类「Python 写 UI」留阶段六按需；本篇只出静态图与 HTML
- 落地：`scripts/plot_report.py`——4 张静态图 + 1 个 pyecharts HTML

```python
# labs/python/notebooks/30-visualization.ipynb 的「落地」cell（plot_report.py）：厂家统计出图
"""把第 29 篇的统计结果画成柱状图，并解决中文字体。"""

from pathlib import Path

import matplotlib
import pandas as pd

matplotlib.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei"]
matplotlib.rcParams["axes.unicode_minus"] = False
matplotlib.use("Agg")  # 无显示环境下也能保存


def plot_top_manufacturers(csv_path: Path, out_png: Path) -> None:
    """厂家数量 Top 10 柱状图。"""
    df = pd.read_csv(csv_path)
    top = df["manufacturer"].value_counts().head(10)
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.bar(top.index, top.values)
    ax.set_title("厂家数量 Top 10")
    ax.set_ylabel("药品数")
    fig.tight_layout()
    fig.savefig(out_png, dpi=120)
```

#### 六、动手验证与练习

- notebook：`labs/python/notebooks/30-visualization.ipynb`
- 要看见的三件事：① 不设字体的柱状图中文显示方块，设置后正常；② 第 29 篇的厂家统计表生成 `top10_manufacturers.png`，`tight_layout()` 前后标签重叠对比；③ pyecharts 生成的 `price_trend.html` 在浏览器打开可交互（悬停显示数值）
- 试着改一改：把柱状图改成横向条形图并按数量排序（提示：`ax.barh` + `sort_values()`）

#### 七、小结、面试核心问与参考

- 小结：matplotlib 用 `fig, ax = plt.subplots()` 的 OO 风格；中文字体要手动配；pyecharts 生成 HTML 可嵌前端；产品级图表由前端负责
- 面试核心问：
  - matplotlib 的 figure 和 axes 是什么关系？`pyplot` 全局状态有什么问题？
  - 数据可视化中怎么选择图表类型？举一个「用错图」的例子。
  - pyecharts 和前端直接用 ECharts 有什么分工？
- 参考：matplotlib 官方文档「Quick start guide」；pyecharts GitHub README

**产出物**：`scripts/plot_report.py`（4 张静态图 + 1 个 pyecharts HTML）

---

### 第 31 篇：工程化深化：pyproject、pre-commit、CI 与打包发布

**副标题**：第 01 篇装好了工具链，本篇回答「怎么让它自动跑」——pre-commit 守本地、GitHub Actions 守远端、`uv build` 守发布

**学习目标**：能配置依赖分组与 `uv.lock` 提交策略；能写 `.pre-commit-config.yaml`（ruff + ruff-format）；能写一个 Python CI 工作流（lint → type → test）；能用 `uv build` 构建 wheel 并通过 `uv tool install .` 本地安装验证

**前置准备**：第 01 篇工具链、第 32 篇 pytest（建议学习顺序 32 → 31，写作编号不变）；预计 2.5 小时；实验目录 `labs/python/`（全系列共用）

**开篇模式 C（工具篇）**

> 本篇讲 CI 与打包。语义化版本与 CHANGELOG 自动化不展开；私有 PyPI / 公司镜像只提一句。

#### 一、从一个你已经会的问题开始

- 场景：提交前自动 lint、推送后自动测试、打一个别人能 `npm install` 的包——Node 里你会 husky + lint-staged + GitHub Actions + `npm publish`
- 你熟悉的代码：`.husky/pre-commit`、`.github/workflows/ci.yml`、`npm publish`

#### 二、Python 的写法：对照着跑一遍

- 先跑起来：在第 31 篇新建的独立小包目录（`labs/python/packaging/druglabel/`，带 `src/` 与 `[build-system]`）里 `uv build` 产出 `.whl` + `.tar.gz`；`uv tool install .` 后任意目录 `druglabel --help` 可用
- 跑起来：提交一个有 lint 错误的文件被 pre-commit 拦截并自动修复
- 再拆解：`[dependency-groups] dev` ↔ `devDependencies`；`.pre-commit-config.yaml` ↔ husky + lint-staged；`[project.scripts] druglabel = "druglabel.cli:app"` ↔ `bin` 字段

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 锁文件提交、CI 三步（lint → type → test）、入口点 | husky 管钩子、lint-staged 管暂存区；pre-commit 框架两件事一起做，且为每个 hook 建隔离环境 | `py.typed` 标记「本包带类型」，否则 mypy 对下游忽略注解（PEP 561） |
| `bin` 字段 ↔ `[project.scripts]` | `uv build` 先构建 sdist 再从 sdist 构建 wheel；uv 0.12+ 默认 build backend 是 `uv_build` | `uv tool install .` 把当前项目装成全局 CLI（≈ `npm link` 的正式版） |

#### 四、踩一次坑

- 坑 1：发布后下游项目 `mypy` 报 `Module has no attribute`，因为包里没有 `py.typed`。修正：包目录下建 `py.typed` 空文件 + 确认 build backend 包含它。原因：PEP 561 规定类型检查器只对带 `py.typed` 的包读取行内类型
- 坑 2：CI 里 `uv sync` 没加 `--frozen`，lock 文件被重新解析导致构建不可复现。修正：`uv sync --frozen`。原因：CI 应该只按锁文件安装

#### 五、为什么这样设计 + 落到 druglabel

- 为什么 CI 顺序是 lint → type → test：前两步快、失败早，不浪费测试时间
- 为什么需要 `py.typed`：Python 包默认不承诺「类型是稳定的」，标记后下游才敢依赖
- 边界：发布到 PyPI 只演示到 `--repository testpypi` 或本地安装；本篇的打包对象是这个独立小包，不是 `labs/python/` 学习项目本身（它无 `src/`、无 `[build-system]`，不打包）
- 落地：`labs/python/packaging/druglabel/` 独立小包的 `.pre-commit-config.yaml` + `.github/workflows/ci.yml` + `py.typed` + 构建产物（1.5 产出物「可安装的 Python 包 + 测试 + CI」的打包部分）

```yaml
# labs/python/packaging/druglabel/.github/workflows/ci.yml：Python CI 三步
name: ci
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: astral-sh/setup-uv@v5
        with:
          python-version: "3.13"
      - run: uv sync --frozen
      - run: uv run ruff check .
      - run: uv run ruff format --check .
      - run: uv run mypy src
      - run: uv run pytest --cov=druglabel
```

#### 六、动手验证与练习

- notebook：`labs/python/notebooks/31-packaging-ci.ipynb`
- 要看见的三件事：① 提交一个有 lint 错误的文件被 pre-commit 拦截并自动修复；② `uv build` 产出 wheel，`uv tool install .` 后 `druglabel --help` 在任意目录可用；③ 推送分支后 GitHub Actions（或本地 `act`）各 job 依次通过，覆盖率报告上传
- 试着改一改：给 CI 加一个 Python 3.14 矩阵，观察 mypy 是否报新问题（提示：`strategy.matrix.python-version: ["3.13", "3.14"]`）

#### 七、小结、面试核心问与参考

- 小结：依赖分组 ≈ devDependencies，锁文件必须提交；pre-commit ≈ husky + lint-staged；CI 用 `uv sync --frozen`；发布带 `py.typed` 与 `[project.scripts]`
- 面试核心问：
  - `pyproject.toml` 的依赖分组和 `requirements.txt` 有什么区别？`uv.lock` 为什么要提交？
  - `py.typed` 文件的作用是什么？
  - Python 项目的 CI 通常包含哪些步骤？和前端 CI 有什么对应关系？
- 参考：uv 官方文档「Projects / Build」「Tools」；pre-commit 官方文档；PEP 561

**产出物**：`labs/python/packaging/druglabel/` 独立小包的完整工程化配置（pre-commit + CI + `py.typed` + 构建产物）

---

### 第 32 篇：pytest：fixture、parametrize、mock 与异步测试

**副标题**：Vitest 的 `beforeEach` 在 pytest 里叫 fixture，但 fixture 是「按名字注入、带作用域、可组合」的——以及 `assert` 被重写成「能告诉你差在哪」的魔法

**学习目标**：能写 fixture（function / session 作用域、`conftest.py`、`yield` 清理）；能用 `parametrize` 做数据驱动；能用 `monkeypatch` / `pytest-mock` 打桩；能测 `async` 函数与 FastAPI 接口（`TestClient` / `httpx.AsyncClient`）；能读覆盖率报告

**前置准备**：第 08 篇异常、第 18 篇 async、第 23 篇 FastAPI；`pytest` / `pytest-asyncio` / `pytest-cov` / `pytest-mock` / `httpx`；预计 3 小时

**开篇模式 A（可迁移概念）**

> 本篇讲测试。契约测试留阶段二；hypothesis 属性测试只提一句。建议学习顺序 32 → 31。

#### 一、从一个你已经会的问题开始

- 场景：给 `clean_lines` 和 `/drugs` 写测试——Node 里你会 vitest 的 `beforeEach` / `afterEach`、`it.each`、`vi.mock`、`describe`
- 你熟悉的代码：`beforeEach(() => { db = createDb() })`、`it.each([[1, 2]])("...", (a, b) => {})`、`vi.spyOn(module, "fn")`

#### 二、Python 的写法：对照着跑一遍

- 对照：`beforeEach` ↔ `@pytest.fixture`；`it.each` ↔ `@pytest.mark.parametrize`；`vi.mock` ↔ `monkeypatch.setattr` / `mocker.patch`；`expect(x).toBe(y)` ↔ `assert x == y`
- 跑起来：故意让一个 `assert result == expected` 失败，看 pytest 打印的 `+` / `-` diff

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 测试发现约定、断言、参数化、mock | fixture 按参数名自动注入、有作用域、可组合；Vitest 的全局钩子没有注入能力 | `assert` 被 AST 重写，失败时打印两边 diff（`expect` 是 matcher 链，能力相同机制不同） |
| `describe` ↔ 测试类 / 模块 | `conftest.py` 是「不用 import 的共享 fixture」 | `pytest-asyncio` 的 `asyncio_mode = "auto"`；FastAPI `TestClient`（同步）与 `httpx.AsyncClient` + `ASGITransport`（真异步）二选一 |

#### 四、踩一次坑

- 坑 1：mock 打在了「内部函数」上，重构后测试全挂。修正：只打边界（HTTP / DB / 时间），不打内部函数。原因：内部实现会变，边界不会
- 坑 2：`async def test_x()` 没加 `@pytest.mark.asyncio` 也没配 `asyncio_mode = "auto"`，pytest 直接跳过并警告 `async def functions are not natively supported`。修正：配置 `asyncio_mode = "auto"`。原因：pytest 本身不认识协程

#### 五、为什么这样设计 + 落到 druglabel

- 为什么 fixture 是「按名注入」：依赖关系直接从测试函数签名读出来，和 FastAPI 的 `Depends` 是同一思路
- 为什么 assert 重写可行：pytest 在导入时改写测试模块的 AST，把 `assert` 变成带 introspection 的代码——Python 可以「改写模块导入过程」，JS 做不到
- 边界：hypothesis 只提一句
- 落地：`tests/`——fixture + parametrize + mock + 异步 + 接口测试各一组，覆盖率报告（1.5 产出物的测试部分）

```python
# labs/python/notebooks/32-pytest.ipynb 的「落地」cell（test_clean.py）：fixture / parametrize / mock 三件套
"""clean_lines 的测试：演示 parametrize、yield fixture 与 monkeypatch。"""

from collections.abc import Iterator

import pytest

from druglabel.clean import clean_lines, normalize_line


@pytest.fixture
def sample_lines() -> list[str]:
    """每个测试各得一份新列表。"""
    return ["  阿莫西林 ", "", "  布洛芬  "]


@pytest.mark.parametrize(
    ("upper", "expected"),
    [(False, ["阿莫西林", "布洛芬"]), (True, ["阿莫西林".upper(), "布洛芬".upper()])],
)
def test_clean_lines(sample_lines: list[str], upper: bool, expected: list[str]) -> None:
    assert clean_lines(sample_lines, upper=upper) == expected


def test_normalize_is_called(monkeypatch: pytest.MonkeyPatch, sample_lines: list[str]) -> None:
    """用 monkeypatch 打桩：验证 normalize_line 对每一行各调用一次。"""
    calls: list[str] = []
    monkeypatch.setattr("druglabel.clean.normalize_line", lambda s: calls.append(s) or s)
    clean_lines(sample_lines)
    assert len(calls) == len(sample_lines)
```

#### 六、动手验证与练习

- notebook：`labs/python/notebooks/32-pytest.ipynb`
- 要看见的三件事：① `assert result == expected` 失败时输出带 `+` / `-` 的 diff；② session 作用域 fixture 的数据库连接只建一次（打印 id），function 作用域每次不同；③ `pytest --cov=druglabel --cov-report=term-missing` 输出每行未覆盖的行号
- 试着改一改：给 `/drugs` 写一个接口测试，先用 `TestClient`，再换成 `httpx.AsyncClient` + `ASGITransport`（提示：异步版需要 `asyncio_mode = "auto"`）

#### 七、小结、面试核心问与参考

- 小结：fixture 按名注入、有作用域、`yield` 后清理；`parametrize` 做数据驱动；mock 只打边界；异步测试要 `pytest-asyncio`
- 面试核心问：
  - pytest 的 fixture 有什么作用域？`yield` fixture 怎么做清理？
  - mock 应该打在哪一层？举一个例子。
  - FastAPI 接口测试怎么写？`TestClient` 和 `httpx.AsyncClient` 有什么区别？
- 参考：pytest 官方文档「Get Started」「How to use fixtures」；pytest-asyncio「Modes」；FastAPI「异步测试」

**产出物**：`labs/python/tests/`（覆盖率报告；第 32 篇开工时再建）

---

### 第 33 篇：日志、配置、调试与性能剖析：logging、pydantic-settings、pdb、cProfile、py-spy

**副标题**：`console.log` 在 Python 里叫 `print`——而生产代码里它一次都不该出现；配置不该散在 `os.getenv` 里，性能问题不该靠猜

**学习目标**：能用 `dictConfig` 配置带级别 / 格式 / 文件轮转的日志；能用 `pydantic-settings` 从 `.env` 读配置并校验类型；能用 `breakpoint()` / `pdb` 调试；能用 `cProfile` / `pyinstrument` / `tracemalloc` 定位慢函数与内存热点；能说清 `py-spy` 为什么能「无侵入」剖析线上进程

**前置准备**：第 14 篇 logging 初见、第 29 篇 NumPy（剖析对象）；`pydantic-settings` / `pyinstrument` / `py-spy`；预计 2.5 小时

**开篇模式 C（工具篇）**

> 本篇讲可观测与调试，是 1.5 收口、阶段二前置。OpenTelemetry 链路追踪留阶段六；本篇只到「单进程剖析」。

#### 一、从一个你已经会的问题开始

- 场景：线上接口变慢、本地想断点、配置散落在环境变量里——Node 里你会 pino / winston、`dotenv` + zod、`debugger` / `node --inspect`、`node --cpu-prof` / clinic.js
- 你熟悉的代码：`logger.info({ reqId })`、`z.object({}).parse(process.env)`、`node --inspect`

#### 二、Python 的写法：对照着跑一遍

- 先跑起来：`logging.basicConfig(level=logging.INFO)` 看到 `INFO` 行，`dictConfig` 后控制台简短、文件带时间戳
- 跑起来：`pyinstrument scripts/analyze.py` 输出调用树，一眼看到 `groupby` 占 70% 耗时
- 再拆解：`getLogger(__name__)` 层级 ↔ pino 子 logger；`BaseSettings` ↔ `zod.parse(process.env)`；`breakpoint()` ↔ `debugger`

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 结构化日志、环境变量配置、断点调试、CPU 剖析 | `logging` 是标准库自带但配置繁琐（logger / handler / formatter / filter 四件套）；pino 是「一个实例 + 子 logger」 | `getLogger(__name__)` 形成点分层级，子 logger 继承父配置；库代码只 `getLogger` 不 `basicConfig` |
| `dotenv` + zod ↔ `pydantic-settings` | `pydantic-settings` 缺必填字段时启动即失败（fail fast），错误信息指出字段名 | `py-spy` 采样剖析器：不改代码、不暂停进程，`py-spy top --pid` 实时看火焰图（Windows 需管理员） |

#### 四、踩一次坑

- 坑 1：库代码里调用 `logging.basicConfig()`，应用无法再配置日志级别。修正：库只 `getLogger(__name__).addHandler(NullHandler())`。原因：处理器配置是应用的权利（Python 文档「为库配置日志」）
- 坑 2：`Settings()` 读不到 `DATABASE_URL` 时用了默认值 `""`，连到错误的库。修正：必填字段不设默认，让它 `ValidationError`。原因：fail fast 比「带病运行」安全

#### 五、为什么这样设计 + 落到 druglabel

- 为什么 `getLogger(__name__)` 是惯用法：模块路径天然形成层级，应用可以按包名调级别（`druglabel.parse` DEBUG、`druglabel` INFO）
- 为什么 `py-spy` 能无侵入：它是外部采样器，通过读目标进程的内存栈而不是在进程内插桩，所以生产环境也能用
- 边界：OTel 留阶段六
- 落地：`druglabel/logging_setup.py` + `settings.py` + `scripts/profile_analyze.py`（三件套剖析脚本）

```python
# labs/python/notebooks/33-logging-config-profiling.ipynb 的「落地」cell（settings.py）：类型安全的配置
"""用 pydantic-settings 读配置：缺必填字段直接启动失败。"""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """应用配置：环境变量 > .env 文件 > 默认值。"""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    database_url: str  # 必填：缺失时抛 ValidationError 并指出字段名
    log_level: str = "INFO"
    debug: bool = False
```

#### 六、动手验证与练习

- notebook：`labs/python/notebooks/33-logging-config-profiling.ipynb`
- 要看见的三件事：① `dictConfig` 后同一日志在控制台是简短格式、在文件里带时间戳与模块名，`druglabel.log` 超过 1MB 时轮转；② `Settings()` 在缺少 `DATABASE_URL` 时抛 `ValidationError` 并指出字段名；③ `pyinstrument` 跑第 29 篇的 `analyze.py` 输出调用树，`groupby` 占比最高
- 试着改一改：用 `tracemalloc` 对比 `list(read_lines(p))` 与生成器管道的峰值内存（提示：`tracemalloc.start()` → 跑代码 → `get_traced_memory()`）

#### 七、小结、面试核心问与参考

- 小结：日志用 `getLogger(__name__)` + `dictConfig`，库不配 root logger；配置用 `pydantic-settings` fail fast；断点用 `breakpoint()`；剖析用 cProfile / pyinstrument / tracemalloc，线上用 py-spy
- 面试核心问：
  - 为什么生产代码不能用 `print`？`getLogger(__name__)` 有什么好处？
  - `pydantic-settings` 相比 `os.getenv` 有什么优势？
  - 线上 Python 进程 CPU 飙高，你怎么排查？`py-spy` 的原理是什么？
- 参考：Python 官方文档 3.13（中文）「`logging` HOWTO」「`pdb`」「`profile`」「`tracemalloc`」；pyinstrument / py-spy GitHub

**产出物**：`druglabel/logging_setup.py` + `settings.py` + `scripts/profile_analyze.py`（1.5 产出物收口）

---

## 实验区约定（`labs/python/`）

| 约定 | 内容 |
|---|---|
| 目录 | `labs/python/` 全系列共用一个 uv 项目：`notebooks/`（一篇一本，全部学习代码都在这里）、`scripts/`（需要独立进程的实验入口）；`data/`（1.4）、`tests/`（1.5）写到时再建 |
| 依赖 | 独立 `pyproject.toml`，不进 npm workspace、不走 pnpm scripts；统一 `uv add` / `uv run`；`requires-python = ">=3.13"` |
| kernel | 不需要注册：在 `labs/python/` 下 `uv run jupyter lab`，自动使用项目 `.venv`；notebook 里直接写函数、直接调用，没有 `import druglabel` 这一步 |
| notebook 结构 | 固定七个 cell：标题与问题 → 你熟悉的代码 → Python 对照跑一遍 → 踩坑（故意报错 + 修正）→ 落地 druglabel → 要看见的三件事 + 练习题面 → 练习答案 + 参考 |
| 独立进程篇目 | 17、18、20、21、22~27、28（Playwright / Scrapy）：实现在 `scripts/*.py`，notebook 用 `!uv run python scripts/xxx.py` 驱动并捕获输出，避免 Windows spawn 卡在内核 |
| 输出清除 | `.ipynb` 入库但提交前清输出：`uv run jupyter nbconvert --clear-output --inplace notebooks/*.ipynb`，或 `uv tool install nbstripout && nbstripout --install --attributes .gitattributes`（二选一，README 说明）；`.ipynb_checkpoints/` 进 `.gitignore` |
| 质量 | 一次性学习脚手架，不进 mypy / ruff 强制门槛；notebook「落地」cell 与 `scripts/` 代码仍带类型注解并过 ruff + mypy，为阶段末搬进 `apps/api` / `apps/agent` 做准备 |
| 归档 | 文章进 `docs/articles/14 python/{子阶段}/`；**不建 `docs/notes/` 笔记层**；`.venv/`、`__pycache__/`、`*.egg-info/` 进 `.gitignore` |
| 费用 | 全阶段零 API 费用（不调 LLM）；外部依赖（Redis / MongoDB / SMTP / 爬虫目标）均有本地降级 |

---

## 面试高频专题

| 辨析对比 | 核心区别 | 对应篇章 |
|---|---|---|
| 名字绑定 vs 变量赋值 | `b = a` 只复制「名字到对象」的绑定，不复制对象 | 02、04 |
| `str` vs `bytes` | 文本（Unicode 码点）vs 字节序列；边界处必须显式 encode / decode | 03 |
| `list` vs `tuple` | 可变槽位 vs 不可变槽位（但元素本身可变）；tuple 可哈希可作键 | 04 |
| 可变默认参数 vs `None` 哨兵 | 定义时求值一次、所有调用共享 vs 每次调用在函数体内创建 | 06 |
| ESM import vs Python import | 静态分析 + 异步加载 vs 运行时语句 + `sys.modules` 单例缓存 | 07 |
| `try/except/else/finally` | `else` 只在无异常时执行，让成功路径不被同一 `except` 吞掉 | 08 |
| 名义类型（class 继承）vs 结构类型（Protocol） | 必须显式继承 vs 有同名方法即可匹配 | 12、13 |
| `@property` vs 描述符 | 前者是后者的特例；描述符可复用于多个字段（ORM 的 `Column`） | 13 |
| naive vs aware datetime | 无时区 vs 带时区，两者不可直接比较；JS `Date` 永远是 UTC 时间戳 | 14 |
| `is` vs `==` | 同一对象 vs 值相等；小整数缓存让 `is` 偶然为真但不可依赖 | 15 |
| threading vs multiprocessing vs asyncio | 共享内存并发（GIL 限制）vs 独立进程并行（序列化成本）vs 单线程协程切换（I/O 密集） | 15~18 |
| `TaskGroup` vs `Promise.all` | 一个失败自动取消其余 vs 其余 Promise 继续运行 | 18 |
| Pydantic `BaseModel` vs dataclass | 运行时校验 + 解析 vs 纯数据容器、不校验 | 04、23 |
| `Session.flush` vs `Session.commit` | 发 SQL 不提交事务 vs 提交事务 | 24 |
| `BackgroundTasks` vs ARQ / Celery | 进程内、重启即丢 vs 独立 worker、持久化、可重试 | 27 |
| pytest fixture vs Vitest `beforeEach` | 按名注入 + 作用域 + 可组合 vs 全局钩子、无注入 | 32 |

---

## 参考资源池

- **官方文档**：Python 官方文档 3.13（中文，docs.python.org/zh-cn/3.13/）——教程、`typing` / `asyncio` / `threading` / `multiprocessing` / `logging` / `re` / `datetime` / `contextlib` / `functools` / `dataclasses` / `gc` 各模块页；PEP 8（风格）、PEP 484（类型提示）、PEP 561（py.typed）、PEP 3333（WSGI）
- **框架与库文档**：FastAPI（教程 + 高级）、Pydantic v2、pydantic-settings、SQLAlchemy 2.0（统一教程 + asyncio 扩展）、Alembic、httpx、typer、redis-py、pymongo、PyJWT、APScheduler 3.x、aiosmtpd、ARQ、pandas / NumPy、matplotlib、pyecharts、Beautiful Soup、Scrapy、Playwright for Python
- **规范与科普**：ASGI 规范、WHATWG Server-Sent Events（回指阶段零）、Redis「Distributed Locks」、CPython C API「Thread State and the Global Interpreter Lock」与术语表 GIL 词条
- **工具**：uv（Projects / Build / Tools / Jupyter 集成）、ruff、mypy、pytest / pytest-asyncio、pre-commit、nbstripout、pyinstrument / py-spy / tracemalloc
- **本项目对照**：`docs/roadmap/ai-agent-fullstack-roadmap.md`（现行主线）、`docs/roadmap/python-learning-roadmap.md`（篇目池与菜鸟教程覆盖映射）、`docs/prompts/python-prompt.md`（写作提示词与 `druglabel` 案例设定）、同目录 `05 node-fullstack-series-outline.md` 与 `09 miniprogram-series-outline.md`（TS 侧对照基准）、同目录 `10 frontend-ops-series-outline.md`（部署通用原理）、`docker-compose.yml`（仓库根，pgvector / redis 服务，有 Docker 环境时可复用）

---

*更新时间：2026-12-25（一致性修订：实验区统一为 `labs/python/` 单 uv 项目——第 02 篇落地改为 `scripts/hello.py`、第 20 篇 typer 改为 notebook 内直接调用、第 31 篇打包对象改为独立小包 `packaging/druglabel/`；总览表 notebook 列去掉多余的 `notebooks/` 前缀；「质量」行去掉 `src/` 表述）｜ 2026-12-24（阶段一大纲定稿并移入 `docs/plans/12 python-learning-series-outline.md`：33 篇——逐篇清点旧 Python 路线 01~04、05-01~03、06-01~03 的实际篇数，修正路线图「28 篇」的估算口径；子阶段归属按路线图不动，子阶段内部重排：06-01 最小工具链前移至第 01 篇、02-04 类型进阶放第 12 篇、02-06 正则标准库收口第 14 篇、02-05 对象模型 / GIL 衔接 1.2 放第 15 篇、04-03 数据库改以 PostgreSQL 为主、03-06 SMTP 改为「通知与定时任务」；每篇主线从旧五段式改为「七步闭环」——从一个你已经会的问题开始 → Python 的写法对照着跑一遍 → 心智差异对照 → 踩一次坑 → 为什么这样设计 + 落到 druglabel → 动手验证与练习 → 小结 / 面试 / 参考，并按篇目类型分 A 可迁移 / B 独有机制 / C 框架工具三种开篇模式；示例代码改为每篇一本 Jupyter notebook，落在 `labs/python/notebooks/`，入库但清除输出；`druglabel` 的函数与类在 notebook「落地」cell 里逐篇长大，产出物分散在 14 / 18 / 27 / 29 / 31~33 五处验收）*
