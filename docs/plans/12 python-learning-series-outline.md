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
- **每篇统一的六步闭环主线**（详见下一节）：**从一个你已经会的问题开始 → 逐个知识点跑通（每点：代码 → 真实输出 → 一句话 → 随堂试一试）→ 像但不一样：心智差异对照 → 踩一次坑 → 为什么这样设计 + 落到 druglabel → 小结、面试核心问与参考**
- **三种开篇模式**：A 可迁移概念（JS/TS 代码 ↔ Python 代码并排）、B Python 独有机制（笨办法 ↔ Pythonic 并排）、C 框架 / 工具篇（先跑完整最小示例，再回头拆解）；每篇在总览表标注模式
- 独有形态：**同一个 `druglabel` 包逐篇长大**，**一篇一本 notebook**——1.1 的 15 篇在 notebook 的「落地」cell 里依次长出 `models` → `clean` → `io` → `errors` → `service` → `pipeline` → `decorators` → `typing_ext` → `orm` → `parse` → `cli` 一组函数与类；1.2 用它做并发管道，1.3 把它包成 `druglabel_api` 服务（`scripts/`），1.4 为它采集与分析数据，1.5 把它打成可安装包。读者能在 git log 里看见自己的成长
- 特色：每篇 3 个「面试核心问」，文章内按「💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例」展开；代码全部带类型注解并过 ruff + mypy；每篇一本 notebook 落 `labs/python/notebooks/`，固定「标题与问题 → 知识点逐个跑通（每点：讲解 / 代码 / 输出 / 试一试）→ 心智差异对照 → 踩坑 → 落地 druglabel → 改一改答案 + 参考」的 cell 结构；全阶段零 API 费用（无 LLM 调用）
- 示例模型约定：全系列复用 `Drug`（`drug_id` / `name` / `spec` / `form` / `manufacturer`）与 `Instruction`（`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一），1.3 追加 `Prescription` / `PrescriptionItem`；示例数据统一用 3~5 种常见非处方药，剂量数字一律「示例性」，不出现真实患者信息

### 每篇文章的通用主线

**为什么是六步而不是五段**：旧 Python 路线给的是「使用与实践 → 设计与原理 → 工程落地 → 实践演示 → 参考」五段式。对「有经验、零基础」的读者它有两个问题——概念先于代码（读者还没跑过就先读原理），以及验证与知识点脱节（读完一整篇才在文末「动手验证与练习」里看见第一行输出）。本系列改为六步闭环：每个知识点当场跑通、当场改一下，踩坑与落地紧随其后。

| 步 | 回答的问题 | 固定内容 | 固定形态 |
|---|---|---|---|
| **一、从一个你已经会的问题开始** | 这篇解决 druglabel 里的什么问题？在 JS/TS 里我已经会怎么写？ | 1 段场景 + 1 段读者已熟悉的代码（JS/TS 解法，或「用 JS 思路硬写 Python 的笨办法」） | 2~3 段 + 1 个代码块 |
| **二、逐个知识点跑通（N 个）** | 每个知识点的最小可运行写法是什么？跑起来看到什么？改一下会怎样？ | 2~4 个知识点，每个 = 一句话讲解 → 最小对照代码 → 真实输出 → 随堂试一试 | 每知识点：1 小段 + 1 个代码块 + 输出 + 1 条练习 |
| **三、像但不一样：心智差异对照** | 哪些可以直接迁移、哪些是「假朋友」、哪些是 Python 独有？ | 三栏表：可迁移 / 像但不同 / Python 独有，每栏 1~3 行（只收拢前文出现过的事实） | 表格 |
| **四、踩一次坑** | 这主题最常见的坑是什么？报错长什么样？ | 1~2 个坑：错误示例 → 真实 Traceback 或非预期输出 → 修正 → 一句原因 | 代码块 + 输出 + 修正 |
| **五、为什么这样设计 + 落到 druglabel** | 为什么 Python 这样设计？边界在哪？在项目里怎么写？ | 设计动机 + 边界（留给哪一篇）+ 1 个带类型注解的完整代码块（首行注释写文件路径）+ 「改一改落地代码」综合练习（给提示，答案在 notebook 末 cell） | 2~3 段 + 1 个代码块 + 练习 |
| **六、小结、面试核心问与参考** | 这篇记住什么？面试怎么问？去哪深入？ | 3 条小结（动词开头、一行一条）+ 面试核心问 3 个 + 参考 2~3 条 + 产出物 1 行 | 列表 |

**知识点的内部写法**（初学者心智的七条规则）：

1. 每个知识点**先给能跑的最小代码（≤15 行），再给真实输出，再一句话解释**——「先看见，再解释」，禁止先讲三段原理再给代码。
2. 每个知识点后紧跟一条 `🧪 试一试`：改一个值 / 拆一行 / 故意写错，1~2 行提示，改完当场看到差异；每篇知识点级「试一试」1~2 条即可，不追求每个知识点都有。
3. 知识点**2~4 个**，数量由 `**学习目标**` 的「能……；能……」分句确定；一个分句里塞多个模块（如第 14 篇 6 个标准库）压成 3 个知识点，不按模块逐个拆，超出 4 个的写进「五」的边界说明。
4. 知识点按「读者写第一段代码时会问的顺序」排，不按官方文档目录排；一个知识点只回答一个问题。
5. 原「六、动手验证与练习」的 notebook 路径与运行命令**上移到 `**前置准备**`**（称「实验入口」）；「要看见的三件事」逐条归类——概念演示落进对应知识点的「输出」，故意报错并入「四」，落地行为并入「五」落地代码后的「跑一下落地代码：看到……」，无法归属的不保留。
6. 「三、」是**收拢表**：表中每行必须在前面的知识点或「四」里出现过，不引入新事实；「四」的坑不与「二」的示例重复。
7. 独立进程篇目（17、18、20、21、22~27、28 的 Scrapy / Playwright）与终端 / HTTP 验证（23、25、26、27、31、32 等）：在「输出」块前注明是 `!uv run python scripts/xxx.py` 或 `curl` / 终端执行，不伪造 notebook cell 输出。

**三种开篇模式**（决定第一步、第二步怎么写）：

| 模式 | 第一步「你熟悉的代码」给什么 | 第二步知识点怎么给 | 适用篇目 |
|---|---|---|---|
| **A 可迁移概念** | 对应的 JS/TS 代码（读者已经会写） | 每个知识点给 JS/TS ↔ Python 同一功能的最小代码并排 | 02、03、04、05、06、07、08、09、14、19、26、32 |
| **B Python 独有机制** | 「没有这个机制时你会怎么写」——用 JS 思路硬写的冗长 Python | 每个知识点给冗长写法 ↔ Pythonic 写法并排（如手写 `Reverse` 类 ↔ `yield`） | 10、11、12、13、15、16、17、18、20、21、25 |
| **C 框架 / 工具篇** | 「在 NestJS / Drizzle / Vitest / PM2 里你怎么做同一件事」 | 2.1 给完整可运行最小示例并跑起来（如先打开 `/docs` 看到效果），2.2 起才拆解 | 01、22、23、24、27、28、29、30、31、33 |

**学习流程**：

```
读原理（官方文档 3.13 中文 + 对照 JS/TS）
  → 跑 notebook（labs/python/notebooks/NN-{slug}.ipynb，一篇一本，边改边跑，完成每个知识点的随堂试一试与落地代码的改一改）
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
| `docs/roadmap/python-learning-roadmap.md`（冻结） | 篇目池与菜鸟教程覆盖映射：本大纲的 33 篇全部来自它的 01~04、05-01~03、06-01~03；它的「JS/TS 对照」列是本大纲各篇第二步知识点对照的起点，本大纲不再复述覆盖映射 |
| 阶段零的三份 TS 大纲（已于 2026-12-24 删除，git 历史可查） | 五段式骨架与「实验区约定」表的结构来源 |
| 本文件 | 阶段一怎么讲 + 怎么练：33 篇细纲、六步主线、`druglabel` 增长路径、notebook 实验设计 |
| `05 node-fullstack-series-outline.md`、`09 miniprogram-series-outline.md`（同目录） | 对照来源：本阶段多处「FastAPI ≈ Hono + Zod」「SSE 与 Node 版逐项对照」的 TS 侧基准 |
| `10 frontend-ops-series-outline.md`（同目录） | 部署通用原理（Nginx / Docker / CI）的归属：第 27、31 篇只讲 Python 侧差异 |
| `docs/prompts/python-prompt.md` | 写作提示词：六步闭环模板 + 知识点的内部写法，与本文件「每篇文章的通用主线」保持同一段名 |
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
| 01 | 环境与工具链：uv、ruff、mypy 与第一个 notebook | Python 3.13 + uv 项目初始化、依赖分组、最小工具链、JupyterLab 启动 | 1.1 环境 / uv / 工具链（含 1.5 最小工具链前移） | C | `notebooks/01-toolchain.ipynb` | ✅ 已写 |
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

**前置准备**：Python 3.13（uv 自动下载）、uv 0.10.10（本机已装）；预计 1.5 小时；费用 ¥0；notebook：`labs/python/notebooks/01-toolchain.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 C（工具篇）**

> 本篇承担「后面 32 篇的地基」：工具链、JupyterLab、notebook 结构。不讲 ruff 的全部规则、不讲 mypy 严格模式（第 12 篇）、不讲 CI 与打包（第 31 篇）。

#### 一、从一个你已经会的问题开始

- 场景：接到「药品说明书助手」这个新项目，第一件事是建目录、装依赖、配 lint——在 Node 里你会 `pnpm init` + `pnpm add` + eslint + vitest，五分钟搞定。Python 里同样的事，命令一个都不一样
- 你熟悉的代码：`package.json` 的 `scripts` / `devDependencies`，以及 `pnpm install` 后的 `node_modules`

#### 二、逐个知识点跑通（3 个）

**2.1 先跑起来：`uv init` → `uv add` → `uv run jupyter lab`，跑通第一行**

- 代码：

```bash
# 终端：在项目根目录（对应 labs/python/）
uv init
uv add --dev ruff mypy ipykernel jupyterlab
uv run jupyter lab
```

- 输出：`labs/python/notebooks/01-toolchain.ipynb` 第一个 cell 运行 `print("Hello, Python!")` 打印 `Hello, Python!`（已实跑）；终端依次打印 `Resolved ...` / `Installed ...`，浏览器打开 JupyterLab
- 一句话：`uv init` ↔ `pnpm init`、`uv add` ↔ `pnpm add`、`uv add --dev` ↔ `pnpm add -D`、`uv run` ↔ `pnpm exec`，区别在于 `uv run` 会先同步环境再执行；`uv init` 只生成 `pyproject.toml` 和 `.python-version`，`.venv/` 与 `uv.lock` 在首次 `uv add` / `uv run` 时才生成
- 🧪 试一试：在 `labs/python/` 下运行 `uv run python -c "import sys; print(sys.version)"`，再把 `uv run` 去掉跑一次，对比两次用的是不是同一个 Python

**2.2 ruff / mypy 基线：一条命令查 lint、一条查类型**

- 代码：

```bash
# 终端：在 labs/python/ 下
uv run ruff check scripts notebooks
uv run mypy
```

- 输出：首次跑会报 `F541 f-string without any placeholders`（notebook 里把 `print("-" * 60)` 临时写成 `print(f"-"*60)` 可复现），改回后显示 `All checks passed!`；mypy 输出 `Success: no issues found in 1 source file`，只检查 `scripts/`
- 一句话：ruff 一个工具替代 flake8 + isort + black 的 lint 部分；mypy 是类型检查器，Python 的类型注解不在运行时强制（为什么这是红利见第 09 篇）
- 🧪 试一试：在 `scripts/` 里写一行 90 个字符的代码，看 ruff 是否报 `E501`（阈值来自 `[tool.ruff] line-length = 88`）

**2.3 `pyproject.toml` 四段基线与 `.venv/`：`uv run` 用的是哪个环境**

- 代码：

```bash
# 终端：在 labs/python/ 下
uv run python -c "import sys; print(sys.executable)"
```

- 输出：路径落在 `labs\python\.venv\Scripts\python.exe`（notebook 里用 `import ipykernel; print(ipykernel.__file__)` 印证路径落在 `.venv\Lib\site-packages\`）
- 一句话：`pyproject.toml` 同时承担 `package.json`（`[project]`）+ devDependencies（`[dependency-groups]`）+ eslint 配置（`[tool.ruff]`）+ tsconfig（`[tool.mypy]`）的角色；`uv.lock` ≈ `pnpm-lock.yaml`；uv 的环境在 `.venv/`，`uv run` 自动用它，不需要 `activate`
- 🧪 试一试：在 `labs/python/` 下运行 `python -m mypy`（不带 `uv run`），看是否报 `No module named mypy`

#### 三、像但不一样：心智差异对照

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 锁文件要提交（`uv.lock` ≈ `pnpm-lock.yaml`） | `pyproject.toml` 同时承担 `package.json` + eslint 配置 + tsconfig 的角色 | 学习项目可以不要 `src/` 和 `[build-system]`：只在 notebook 里写代码、不打包、不被别的项目 import 时，`pyproject.toml` 只承担配置入口的角色 |
| dev 依赖分组（`--dev`） | uv 不需要 `activate`——`uv run` 自动用项目环境 | `uv run` ≈ `pnpm exec` / `npx`，但是「先同步环境再运行」 |

#### 四、踩一次坑

- 坑 1：在项目根目录直接 `python -m mypy`，用的是全局 Python 而不是项目环境。真实输出：`python.exe: No module named mypy`（明明 `uv add --dev mypy` 过）。修正：一律 `uv run`。原因：uv 的环境在 `.venv/`，不激活就不生效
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

def find_pyproject(start: Path) -> Path:
    for directory in (start, *start.parents):
        candidate = directory / "pyproject.toml"
        if candidate.exists():
            return candidate
    raise FileNotFoundError("pyproject.toml not found")

pyproject_path = find_pyproject(Path.cwd())
project = tomllib.loads(pyproject_path.read_text(encoding="utf-8"))
print("path :", pyproject_path)
print("name :", project["project"]["name"])
print("deps :", project["project"]["dependencies"])
print("dev  :", project["dependency-groups"]["dev"])
print("ruff :", project["tool"]["ruff"])
print("mypy :", project["tool"]["mypy"])
```

- 改一改落地代码：把 `[tool.ruff] line-length` 改成 100，写一行 90 字符的代码，看 ruff 是否还报 `E501`（提示：改完要重新运行 cell，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 01 篇的工具链；预计 1.5 小时；notebook：`labs/python/notebooks/02-syntax-binding.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇只讲「写法差异」与第一个真正的心智差异（名字绑定）。可变对象、`is` vs `==` 的深挖留第 04 篇；模块机制留第 07 篇；`__name__` 在多进程里的硬要求留第 17 篇。

#### 一、从一个你已经会的问题开始

- 场景：CLI 要读入一份说明书文本、打印清洗前后的行数——在 Node 里你会 `const fs = require('fs')`、模板字符串、`if (process.argv[1] === __filename)`
- 你熟悉的代码：JS 的块用 `{}`、变量用 `let` / `const`、字符串用反引号

#### 二、逐个知识点跑通（3 个）

**2.1 缩进块与 f-string：JS 的 `{}`、反引号 ↔ 冒号加四空格、f-string**

- 代码：

```python
# notebook cell 2.1
count = 3
if count > 0:
    print(f"共 {count} 行")
```

- 输出：待 notebook 实际运行回填（预期 `共 3 行`）
- 一句话：Python 没有 `{}` 和分号，冒号 + 四空格缩进就是代码块；字符串单双引号等价、没有反引号，插值写 `f"共 {count} 行"`
- 🧪 试一试：把 `if` 行末尾的冒号去掉再运行，看报 `SyntaxError` 的哪一行；`input()` 在 notebook 里会弹输入框，试一次 `input("药品名：")`

**2.2 赋值是名字绑定：没有 `let` / `const`，名字只是贴在对象上**

- 代码：

```python
# notebook cell 2.2
n = 1
m = n
m = "一"
print(n, m, type(n), type(m))
```

- 输出：待 notebook 实际运行回填（预期 `1 一 <class 'int'> <class 'str'>`）
- 一句话：`m = n` 只是让两个名字指向同一个对象，再给 `m` 赋值只换 `m` 的指向，`n` 不变；同一名字可以先后指向不同类型——可变对象就地修改时「两边一起变」的坑见「四」
- 🧪 试一试：在 `m = "一"` 之前加一行 `print(n is m)`，确认两个名字确实指向同一个对象

**2.3 `__name__`：直接运行是 `"__main__"`，被 import 是模块名**

- 代码：

```python
# notebook cell 2.3
print(__name__)
```

- 输出：待 notebook 实际运行回填（预期 `__main__`）；`scripts/hello.py` 直接运行与 `import hello` 的差异见「五」落地代码后
- 一句话：`if __name__ == "__main__":` 就是 JS 里 `if (require.main === module)` 的写法——被 import 时不执行入口逻辑
- 🧪 试一试：把「五」落地代码里的 `if __name__ == "__main__":` 两行删掉，再在 notebook 里 `import hello`，看 `druglabel 0.1.0` 是否被打印出来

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

- 改一改落地代码：把 `main()` 改成接收一个命令行参数并打印（提示：`import sys; sys.argv[1]`，记得处理没有参数时的 `IndexError`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 02 篇；预计 2 小时；notebook：`labs/python/notebooks/03-str-bytes.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇讲数字与字符串的写法差异，重点放 `str` / `bytes` 与编码。文件读写的完整 API 留第 07 篇；正则留第 14 篇。

#### 一、从一个你已经会的问题开始

- 场景：读一份 Windows 记事本保存的 GBK 编码说明书，Node 里 `fs.readFileSync(p, 'utf8')` 多半能猜对，Python 里 `open(p).read()` 直接乱码或报错
- 你熟悉的代码：JS 的 `string`、`indexOf`、`slice`、模板字符串；`Buffer` 是二进制但很少直接碰

#### 二、逐个知识点跑通（3 个）

**2.1 数字：任意精度 `int`、`/` 返回 `float`、`//` 是整除**

- 代码：

```python
# notebook cell 2.1
print(2 ** 100)
print(1 / 2, 1 // 2)
print(0.1 + 0.2 == 0.3)
```

- 输出：待 notebook 实际运行回填（预期 `1267650600228229401496703205376`；`0.5 0`；`False`）
- 一句话：Python 的 `int` 是任意精度（JS `number` 只有 53 位整数精度）；`/` 永远返回 `float`、`//` 才是整除（向下取整）
- 🧪 试一试：把 `1 // 2` 改成 `-1 // 2` 再打印，看结果是不是 `-1`

**2.2 字符串方法、切片与 f-string：`length` / `slice` / `includes` / `trim` 的 Python 版**

- 代码：

```python
# notebook cell 2.2
s = "  阿莫西林胶囊  "
print(s.strip(), len(s.strip()))
print("阿莫西林胶囊"[0:4], "胶囊" in s)
print(f"规格：{'0.25g'}-24粒")
```

- 输出：待 notebook 实际运行回填（预期 `阿莫西林胶囊 6`；`阿莫西林 True`；`规格：0.25g-24粒`）
- 一句话：`len(s)` ↔ `s.length`、`s[1:4]` ↔ `s.slice(1, 4)`、`'x' in s` ↔ `s.includes('x')`、`s.strip()` ↔ `s.trim()`；插值用 f-string
- 🧪 试一试：把 `[0:4]` 改成 `[::-1]` 看倒序，再试 `s.strip().upper()`

**2.3 `str` vs `bytes`：文本与字节的边界要显式 `encode` / `decode`**

- 代码：

```python
# notebook cell 2.3
text = "说明书"
utf8 = text.encode("utf-8")
gbk = text.encode("gbk")
print(utf8, len(utf8))
print(gbk, len(gbk))
print(gbk.decode("gbk"))
```

- 输出：待 notebook 实际运行回填（预期 `b'\xe8\xaf\xb4\xe6\x98\x8e\xe4\xb9\xa6' 9`；`b'\xcb\xb5\xc3\xf7\xca\xe9' 6`；`说明书`）
- 一句话：`str` 是 Unicode 文本、`bytes` 是字节序列，两者不能直接拼接（`TypeError`）；文本进出的边界处要显式写明编码——Windows 记事本保存的中文文件通常是 GBK
- 🧪 试一试：把 `gbk.decode("gbk")` 改成 `gbk.decode("utf-8")`，看抛什么错（同「四」的坑 1）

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

- 改一改落地代码：给 `read_text` 加一个 `errors="replace"` 参数，看读坏文件时是乱码还是报错（提示：思考什么时候该 `replace`，什么时候该直接报错，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 03 篇；预计 2.5 小时；notebook：`labs/python/notebooks/04-containers-dataclasses.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇讲容器选型与数据建模。可变默认参数的坑留第 06 篇；`__eq__` / `__hash__` 的契约留第 13 篇；Pydantic 留第 23 篇。

#### 一、从一个你已经会的问题开始

- 场景：说明书里有「适应症列表」「规格键值对」「厂家集合」，还要一个 `Drug` 对象——在 Node 里你会用数组、对象字面量、`Set`，以及 interface / class
- 你熟悉的代码：`const tags = ['a', 'b']`、`const spec = { size: '24粒' }`、`new Set()`、`interface Drug { ... }`

#### 二、逐个知识点跑通（3 个）

**2.1 四种容器怎么选：list / tuple / dict / set**

- 代码：

```python
# notebook cell 2.1
tags = ["otc", "解热", "otc"]             # list：有序可变
print(set(tags))                          # set：去重
print("解热" in tags)
spec = {"size": "24粒", "price": 12.5}    # dict：键值映射
print(spec["size"])
```

- 输出：待 notebook 实际运行回填（预期 `{'otc', '解热'}`；`True`；`24粒`）
- 一句话：list ≈ Array、dict ≈ Object、set ≈ Set；多出来一个 tuple（不可变、可哈希、可作 dict 键）——按「有序 / 可变 / 是否去重」四选一
- 🧪 试一试：把 `set(tags)` 换成 `tuple(tags)` 并试试 `t = tuple(tags); t[0] = "x"`，看报什么错

**2.2 推导式：一行替代 `map` + `filter`**

- 代码：

```python
# notebook cell 2.2
nums = [1, 2, 3, 4]
print([n * 2 for n in nums])
print({n: n * n for n in nums})
print({n % 2 for n in nums})
```

- 输出：待 notebook 实际运行回填（预期 `[2, 4, 6, 8]`；`{1: 1, 2: 4, 3: 9, 4: 16}`；`{0, 1}`）
- 一句话：`[x for x in arr if cond]` 一行替代 `arr.map(...).filter(...)`，dict / set 推导式同理
- 🧪 试一试：给 list 推导式加上 `if n % 2 == 0`，看只剩哪些数

**2.3 `collections`、`enum`、`@dataclass`：给容器补强，并建模 `Drug`**

- 代码：

```python
# notebook cell 2.3
from collections import Counter
from dataclasses import dataclass, field
from enum import StrEnum

class DosageForm(StrEnum):
    TABLET = "片剂"
    CAPSULE = "胶囊"

@dataclass
class Drug:
    drug_id: str
    form: DosageForm
    tags: list[str] = field(default_factory=list)

d = Drug("D001", DosageForm.CAPSULE)
print(d, Counter(["片剂", "胶囊", "胶囊"]).most_common(1))
```

- 输出：待 notebook 实际运行回填（预期 `Drug(drug_id='D001', form=<DosageForm.CAPSULE: '胶囊'>, tags=[]) [('胶囊', 2)]`）
- 一句话：`@dataclass` 自动生成 `__init__` / `__repr__` / `__eq__`，只建模不校验类型（校验是第 23 篇 Pydantic 的事）；`StrEnum` 限制取值范围；`Counter` / `defaultdict` / `deque` 是标准库给 list / dict 的补强
- 🧪 试一试：给 `Drug` 加一个 `name: str` 字段再实例化，看报错缺了哪个参数、打印出来的 repr 长什么样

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

- 改一改落地代码：给 `Drug` 加一个 `@property def is_otc(self) -> bool`（提示：第 09 篇会讲 property，这里先照猫画虎；或者用 `tags` 里是否含 `"otc"` 判断，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 04 篇；预计 1.5 小时；notebook：`labs/python/notebooks/05-control-flow.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇只讲控制流写法。`range` / `enumerate` / `zip` 的「循环技巧」在这里顺带讲；迭代协议本身留第 10 篇。

#### 一、从一个你已经会的问题开始

- 场景：遍历说明书行号与内容、按剂型分支处理——Node 里你会 `for (let i = 0; ...)`、`for...of` + `entries()`、`switch`
- 你熟悉的代码：`for (const [i, line] of lines.entries())`、`switch (form) { case '片剂': ... }`

#### 二、逐个知识点跑通（3 个）

**2.1 `for x in` 与 `enumerate` / `zip`：遍历的是元素，不是索引**

- 代码：

```python
# notebook cell 2.1
lines = ["适应症：感冒", "用法用量：每日两次"]
for i, line in enumerate(lines):
    print(i, line)
for i, (a, b) in enumerate(zip(lines, ["a", "b"])):
    print(i, a, b)
print(list(reversed(lines)))
```

- 输出：待 notebook 实际运行回填（预期 `0 适应症：感冒` / `1 用法用量：每日两次`；`0 适应症：感冒 a` / `1 用法用量：每日两次 b`；`['用法用量：每日两次', '适应症：感冒']`）
- 一句话：`for (let i = 0; i < n; i++)` ↔ `for i in range(n)`；需要索引时用 `enumerate(xs)`，同时遍历多个用 `zip(a, b)`，`range()` 是惰性对象不是列表
- 🧪 试一试：把 `enumerate(lines)` 换成 `lines` 直接遍历，看输出少了什么；再加 `start=1` 看编号从几开始

**2.2 `match/case`：带解包与守卫的结构化分支**

- 代码：

```python
# notebook cell 2.2
def describe(form: str) -> str:
    match form:
        case "片剂" | "胶囊":
            return "固体制剂"
        case str() as other if other:
            return f"其他剂型：{other}"
        case _:
            return "未知"

print(describe("片剂"), describe("口服液"), describe(""))
```

- 输出：待 notebook 实际运行回填（预期 `固体制剂 其他剂型：口服液 未知`）
- 一句话：`switch` ↔ `match/case`，但 `case` 是模式匹配（可 `|` 合并、可解包、可加 `if` 守卫），不是常量比较；`case 1 | 2:` 不能写成 `case (1 or 2):`
- 🧪 试一试：把 `case "片剂" | "胶囊":` 改成 `case ("片剂", "胶囊"):` 再调用 `describe("片剂")`，看是否还能匹配上

**2.3 循环 `else`：循环「正常结束」时才执行**

- 代码：

```python
# notebook cell 2.3
for x in [1, 3, 5]:
    if x % 2 == 0:
        print("找到偶数", x)
        break
else:
    print("没找到偶数")

for x in [1, 2, 5]:
    if x % 2 == 0:
        print("找到偶数", x)
        break
else:
    print("没找到偶数")
```

- 输出：待 notebook 实际运行回填（预期 `没找到偶数` / `找到偶数 2`）
- 一句话：`for...else` 的 `else` 在「循环没被 `break` 打断」时执行，把「找遍了没找到」从标志变量里解放出来；`while...else` 同理
- 🧪 试一试：把第二个循环的 `break` 删掉，看 `else` 是否也被执行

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

- 改一改落地代码：把 `parse_sections` 改成 `match/case` 实现（提示：`case str() as s if s.startswith(...)` 守卫写法，或回到 `if / elif`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 05 篇；预计 2 小时；notebook：`labs/python/notebooks/06-functions-scope.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇讲函数写法与作用域。装饰器留第 11 篇（本篇只用 `functools.wraps` 预热）；lambda 与排序的配合在第 14 篇标准库里顺带用。

#### 一、从一个你已经会的问题开始

- 场景：写一个「清洗 N 行文本，可选大写、可选去重」的函数——Node 里你会用默认参数、剩余参数、对象解构当命名参数
- 你熟悉的代码：`function clean(lines, { upper = false } = {})`、`(...rest) => rest.length`、箭头函数没有 `this`

#### 二、逐个知识点跑通（3 个）

**2.1 `def` 与四种参数形式：默认参数、`*args`、`**kwargs`、仅关键字**

- 代码：

```python
# notebook cell 2.1
def clean(lines: list[str], *, upper: bool = False, dedupe: bool = False) -> list[str]:
    out = [line.strip() for line in lines]
    if upper:
        out = [line.upper() for line in out]
    if dedupe:
        out = list(dict.fromkeys(out))
    return out

print(clean([" a ", "a"], upper=True, dedupe=True))

def collect(*args: str, **kwargs: str) -> tuple[int, int]:
    return len(args), len(kwargs)

print(collect("x", "y", k="v"))
```

- 输出：待 notebook 实际运行回填（预期 `['A']`；`(2, 1)`）
- 一句话：`function f(a, b = 1)` ↔ `def f(a, b=1)`；`(...rest)` ↔ `*args`；对象解构 ↔ `**kwargs` 或仅关键字参数 `def f(*, upper)`；`*` 后面的参数只能按名传
- 🧪 试一试：调用 `clean(["a"], True)`，看报 `TypeError: clean() takes 1 positional argument but 2 were given`（同「四」的坑 2 对照）

**2.2 `lambda` 与 LEGB 作用域：没有块级作用域，函数内赋值是局部变量**

- 代码：

```python
# notebook cell 2.2
double = lambda x: x * 2
print(double(3))

total = 0

def add(n: int) -> None:
    global total
    total += n

add(5)
print(total)
```

- 输出：待 notebook 实际运行回填（预期 `6`；`5`）
- 一句话：箭头函数 ≈ `lambda`（只能单个表达式）；作用域是「函数级 + 模块级 + 内置」（LEGB），`if` / `for` 不产生新作用域；函数内给外层变量赋值要 `global` / `nonlocal` 声明，否则 `UnboundLocalError`
- 🧪 试一试：删掉 `add` 里的 `global total` 再调用，看报 `UnboundLocalError` 的哪一行

**2.3 `functools`：`lru_cache` 缓存、`partial` 预设参数、`wraps` 保留函数名**

- 代码：

```python
# notebook cell 2.3
from functools import lru_cache, partial, wraps

@lru_cache(maxsize=256)
def normalize_cached(line: str) -> str:
    return line.strip().lower()

normalize_cached("  阿莫西林  ")
normalize_cached("  阿莫西林  ")
print(normalize_cached.cache_info().hits)
print(partial(int, base=2)("1010"))
```

- 输出：待 notebook 实际运行回填（预期 `1`；`10`）
- 一句话：`lru_cache` 让相同输入第二次不重新计算（`cache_info().hits` 增加）；`partial` 预设参数；`wraps` 在装饰器里保留原函数名（第 11 篇展开）
- 🧪 试一试：把 `@lru_cache` 删掉再跑两遍 `normalize_cached`，看 `hits` 是否还能增加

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

- 改一改落地代码：把 `clean_lines` 改成用 `functools.partial` 预设 `upper=True` 的版本（提示：`partial(clean_lines, upper=True)`，注意仅关键字参数能用 partial 绑定，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 06 篇；预计 2.5 小时；notebook：`labs/python/notebooks/07-modules-files-with.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇讲模块机制与文件 I/O。异常处理留第 08 篇（本篇的 `with` 只讲「自动关闭」）；`__init__.py` 的「包级 API 收口」用法在第 31 篇打包时再讲。

#### 一、从一个你已经会的问题开始

- 场景：`druglabel` 长到三个文件了，要拆成包、互相引用、读说明书文件——Node 里你会 `import` / `export`、`fs.promises.readFile`、`try/finally` 关文件
- 你熟悉的代码：`import { normalizeLine } from './clean.js'`、ESM 的静态导入、`fs.readFileSync`

#### 二、逐个知识点跑通（3 个）

**2.1 `import` 是运行时语句：`sys.path` 决定去哪找、`sys.modules` 缓存已导入模块**

- 代码：

```python
# notebook cell 2.1
import sys
print(sys.path[:2])
print("json" in sys.modules)
import json
print("json" in sys.modules)
```

- 输出：待 notebook 实际运行回填（预期前两行里第一项是 notebook 所在目录或空串；`False`；`True`）
- 一句话：`import { normalizeLine } from './clean.js'` ↔ `from druglabel.clean import normalize_line`；但 Python 的 `import` 是运行时语句（可以写在函数里、`if` 里），首次导入后缓存在 `sys.modules`，之后的 `import` 直接取缓存、不再执行模块
- 🧪 试一试：在一个 cell 里 `import json as j`，再在下一 cell 直接 `import json`，打印 `j is json` 看是否为 `True`

**2.2 包与 `__init__.py`：目录 + 相对导入，顶层定义即导出**

- 代码：

```bash
# 终端：在 labs/python/ 下（脚本形式验证包结构，notebook 里同样可 import）
uv run python -c "import druglabel; print(druglabel.__file__)"
```

- 输出：待实际运行回填（预期打印 `...\labs\python\druglabel\__init__.py`；无 `__init__.py` 时报 `ModuleNotFoundError`）
- 一句话：ESM 的 `export` 对应「模块顶层定义即公开」，`_` 前缀表私有；目录 + `__init__.py` 是包，包内用相对导入 `from . import clean`；依赖方向保持单向就不会循环导入
- 🧪 试一试：把 `druglabel/__init__.py` 临时改名，再跑一次上面的命令，看报什么错

**2.3 `pathlib` + `with`：文件读写不用手写 `finally`**

- 代码：

```python
# notebook cell 2.3
from pathlib import Path
import tempfile

p = Path(tempfile.gettempdir()) / "druglabel_demo.txt"
with p.open("w", encoding="utf-8") as f:
    f.write("适应症\n用法用量\n")
with p.open(encoding="utf-8") as f:
    for line in f:
        print(line.rstrip("\n"))
print(p.read_text(encoding="utf-8").splitlines())
```

- 输出：待 notebook 实际运行回填（预期 `适应症` / `用法用量`；`['适应症', '用法用量']`）
- 一句话：`fs.readFileSync(p, 'utf8')` ↔ `Path(p).read_text(encoding='utf-8')`；`try { } finally { close() }` ↔ `with open(p) as f:`——离开 `with` 块自动关闭，异常时也关
- 🧪 试一试：把 `with` 换成 `f = p.open(encoding="utf-8")` 且不 `close`，在 Windows 上再开一次写入，看是否报 `PermissionError`（同「四」的坑 2）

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

- 改一改落地代码：用 `@contextmanager` 写一个 `temp_dir()` 上下文管理器，离开时自动删除临时目录（提示：`tempfile.mkdtemp()` + `shutil.rmtree()` 放在 `yield` 之后，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 07 篇；预计 2 小时；notebook：`labs/python/notebooks/08-exceptions.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇讲异常语法与读错。`with` 已在第 07 篇；`logging.exception` 留第 33 篇；FastAPI 的异常处理器留第 23 篇。

#### 一、从一个你已经会的问题开始

- 场景：读说明书文件可能不存在、格式可能错——Node 里你会 `try { } catch (e) { }`、`throw new Error`、`finally`
- 你熟悉的代码：`try { ... } catch (e) { console.error(e.stack) }`、自定义 `class NotFoundError extends Error`

#### 二、逐个知识点跑通（3 个）

**2.1 三种常见异常与 Traceback：读错从最后一行往上看**

- 代码：

```python
# notebook cell 2.1
results = []
for expr in ('1 / 0', 'int("abc")', 'open("不存在.txt")'):
    try:
        eval(expr)
    except Exception as e:
        results.append(type(e).__name__)
print(results)
```

- 输出：待 notebook 实际运行回填（预期 `['ZeroDivisionError', 'ValueError', 'FileNotFoundError']`）
- 一句话：Traceback 从上到下是「谁调的」，最后一行才是「哪个异常、什么原因」——先看最后一行的类型与消息，再往上找自己代码里的行号
- 🧪 试一试：把上面代码里的 `try / except` 删掉，只看第一句 `1 / 0` 的完整 Traceback，找出自己代码所在的那一行

**2.2 `try / except / else / finally`：四块各管一段**

- 代码：

```python
# notebook cell 2.2
def divide(a: int, b: int) -> float:
    try:
        result = a / b
    except ZeroDivisionError:
        print("except：除数为 0")
        return 0.0
    else:
        print("else：没有异常才执行")
        return result
    finally:
        print("finally：无论如何都执行")

print(divide(2, 1))
print(divide(2, 0))
```

- 输出：待 notebook 实际运行回填（预期 `else：没有异常才执行` / `finally：无论如何都执行` / `2.0`；`except：除数为 0` / `finally：无论如何都执行` / `0.0`）
- 一句话：`try/catch` ↔ `try/except`，`catch (e)` ↔ `except ZeroDivisionError as e`；多出来一个 `else`——「成功后才做的事」写这里，不会被 `except` 误捕获；`finally` 无论如何都执行
- 🧪 试一试：把 `return 0.0` 改成 `raise`，看 `finally` 的打印还在不在（在——`finally` 先于异常继续向上抛）

**2.3 自定义异常与 `raise ... from`：保留因果链**

- 代码：

```python
# notebook cell 2.3
class DruglabelError(Exception):
    """业务异常基类。"""

class FileReadError(DruglabelError):
    pass

try:
    try:
        open("缺失.txt", encoding="utf-8")
    except OSError as e:
        raise FileReadError("说明书读取失败") from e
except DruglabelError as e:
    print(type(e).__name__, "cause =", type(e.__cause__).__name__)
```

- 输出：待 notebook 实际运行回填（预期 `FileReadError cause = FileNotFoundError`）
- 一句话：`throw new Error()` ↔ `raise ValueError()`；`except` 按继承匹配；`raise NewError() from e` 让 Traceback 里出现 `The above exception was the direct cause of the following exception`，排查时能看到根本原因
- 🧪 试一试：把 `from e` 去掉再跑，观察输出里 `cause =` 变成什么（提示：`None`）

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

- 改一改落地代码：把 `io.read_lines` 包一层，捕获 `OSError` 后 `raise FileReadError(path, e) from e`（提示：注意 `from e` 与 `__cause__`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 08 篇；预计 2.5 小时；notebook：`labs/python/notebooks/09-oop-typing-intro.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇讲 OOP 写法与注解入门。dunder / MRO / 描述符 / 元类留第 13 篇；`Generic` / `Protocol` 留第 12 篇；dataclass 进阶留第 13 篇。

#### 一、从一个你已经会的问题开始

- 场景：给 `druglabel` 写一个 `InstructionService`，封装「加载、按名搜索、统计剂型」——Node 里你会用 `class`、`#private`、`get` 访问器、TS 的 `private` 与接口
- 你熟悉的代码：`class Service { #items = []; get count() { } static VERSION = '1' }`、TS 的 `private readonly`

#### 二、逐个知识点跑通（3 个）

**2.1 `class` / `__init__` / 继承 / `super()`：最小可跑的类**

- 代码：

```python
# notebook cell 2.1
class Base:
    def __init__(self, name: str) -> None:
        self.name = name

class Drug(Base):
    VERSION = "0.1.0"
    def __init__(self, name: str, form: str) -> None:
        super().__init__(name)
        self.form = form

d = Drug("阿莫西林胶囊", "胶囊")
print(d.name, d.form, Drug.VERSION)
```

- 输出：待 notebook 实际运行回填（预期 `阿莫西林胶囊 胶囊 0.1.0`）
- 一句话：`constructor()` ↔ `__init__(self)`；`extends` ↔ 类名括号里写父类，并在子类 `__init__` 里 `super().__init__(...)`；`#items` ↔ `self._items`（只是约定，不是强制）；`static VERSION` ↔ 类属性
- 🧪 试一试：写 `d.name = "布洛芬"` 后打印 `d.name`；再打印 `d._no_such`，看报什么错（`AttributeError`）

**2.2 类属性 vs 实例属性，以及 `@property`**

- 代码：

```python
# notebook cell 2.2
class Service:
    items: list[str] = []  # 类属性：所有实例共享

    def __init__(self) -> None:
        self._count = 0

    @property
    def count(self) -> int:
        return self._count

a, b = Service(), Service()
a.items.append("x")
print(a.items, b.items, a.count)
```

- 输出：待 notebook 实际运行回填（预期 `['x'] ['x'] 0`——`b` 也看见了 `a` 追加的元素）
- 一句话：类属性挂在类对象上被所有实例共享，可变对象要放进 `__init__` 里写成 `self.items = []`；`get count()` ↔ `@property def count`，访问时不用加括号
- 🧪 试一试：把 `items` 移到 `__init__` 里写成 `self.items: list[str] = []`，再跑一次看 `b.items` 是否为空列表（同「四」的坑 1）

**2.3 类型注解在运行时存在，mypy 在写代码时检查**

- 代码：

```python
# notebook cell 2.3
def to_int(x: int) -> int:
    return x

print(to_int.__annotations__)
```

- 输出：待 notebook 实际运行回填（预期 `{'x': <class 'int'>, 'return': <class 'int'>}`）
- 一句话：注解不改变运行时行为，但存在 `__annotations__` 里可被读取——Pydantic / FastAPI 正是靠它做运行时校验（第 23 篇）；`uv run mypy` 则在运行前静态检查，对「声明 `-> int` 却返回 `str`」报错
- 🧪 试一试：把 `return x` 改成 `return str(x)`，在 `labs/python/` 下跑 `uv run mypy druglabel/service.py` 看报错，再改回通过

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

- 改一改落地代码：给 `Drug` 的 `name` 加一个 property setter，拒绝空字符串（提示：第 13 篇会讲描述符，这里先用 `@name.setter`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 09 篇；预计 2 小时；notebook：`labs/python/notebooks/10-iterators-generators.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 B（Python 独有机制）**

> 本篇讲迭代协议与生成器。`async for` / 异步生成器留第 18 篇；`yield` 作为协程雏形的历史只提一句。

#### 一、从一个你已经会的问题开始

- 场景：说明书文件有 10 万行，要「读 → 清洗 → 过滤」三步处理，不想把全部内容放进内存
- 你熟悉的代码：Node 的 `Readable.pipe(Transform)` 流，或 JS 的 `function*` + `yield`（读者可能用过，但多数 Node 项目里不常用）

#### 二、逐个知识点跑通（3 个）

**2.1 笨办法 ↔ Pythonic：`__iter__` / `__next__` 手写类 vs 一行 `yield`**

- 代码：

```python
# notebook cell 2.1
class Reverse:
    def __init__(self, data: list[int]) -> None:
        self.data, self.i = data, len(data)
    def __iter__(self):
        return self
    def __next__(self) -> int:
        if self.i == 0:
            raise StopIteration
        self.i -= 1
        return self.data[self.i]

def reverse(data: list[int]):
    for x in reversed(data):
        yield x

print(list(Reverse([1, 2, 3])), list(reverse([1, 2, 3])))
```

- 输出：待 notebook 实际运行回填（预期 `[3, 2, 1] [3, 2, 1]`）
- 一句话：`for...of` 消费可迭代对象 ↔ `for...in`；手写 `__iter__` / `__next__` 是「笨办法」，函数体里出现 `yield` 就自动成为生成器（自动实现 `__iter__` / `__next__`），10 行变 3 行
- 🧪 试一试：把 `raise StopIteration` 那行注释掉，再跑一次 `list(Reverse([1, 2, 3]))` 会发生什么（提示：索引变负后无限循环，用中断停止）

**2.2 惰性求值：读 10 万行，list 与生成器的峰值内存差距**

- 代码：

```python
# notebook cell 2.2
import tracemalloc

lines = ["适应症", "用法用量"] * 50_000  # 10 万行
tracemalloc.start()
_ = [line.strip() for line in lines]
list_peak = tracemalloc.get_traced_memory()[1]
tracemalloc.stop()

tracemalloc.start()
gen = (line.strip() for line in lines)
next(gen)
gen_peak = tracemalloc.get_traced_memory()[1]
tracemalloc.stop()
print(f"list {list_peak // 1024} KB, gen {gen_peak // 1024} KB")
```

- 输出：待 notebook 实际运行回填（预期 list 版本数千 KB、生成器版本个位数 KB）
- 一句话：生成器表达式 `(x for x in ...)` 与 `yield` 都只在被消费时才计算下一个元素，内存占用与数据规模无关
- 🧪 试一试：把 `lines` 的倍数从 50_000 改成 100_000，再跑一次，看两边的 KB 各自怎么变

**2.3 `itertools` 组合管道与「生成器只能消费一次」**

- 代码：

```python
# notebook cell 2.3
from itertools import groupby

gen = (x for x in [1, 2, 3])
print(list(gen), list(gen))  # 第二次为空

makers = sorted(["示例制药", "示例制药", "另一制药"])
for maker, group in groupby(makers):
    print(maker, len(list(group)))
```

- 输出：待 notebook 实际运行回填（预期 `[1, 2, 3] []`；`另一制药 1`、`示例制药 2`）
- 一句话：`itertools` 的 `islice` / `chain` / `groupby` / `batched` 都是惰性组合器（`groupby` 要求先按 key 排序）；生成器保存的是「执行到哪」的状态不是数据，遍历到底就结束
- 🧪 试一试：删掉 `sorted(...)` 直接 `groupby`，看同一个厂家是否被拆成两组（同「四」的坑 1 与「生成器只能消费一次」）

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

- 改一改落地代码：给管道加第四段 `batched(n=100)`，让下游按批处理（提示：`itertools.batched` 是 3.12 新增，接收可迭代对象，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 06 篇 LEGB、第 10 篇；预计 2 小时；notebook：`labs/python/notebooks/11-closures-decorators.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 B（Python 独有机制）**

> 本篇讲闭包与装饰器。类作为装饰器（`__call__`）留第 13 篇；`ParamSpec` 给装饰器保留签名留第 12 篇；FastAPI 的 `@app.get` 是「注册」不是「包装」，第 23 篇点明。

#### 一、从一个你已经会的问题开始

- 场景：给 `normalize_line` 加「计时」和「重试」两个横切功能，不想改函数本身——Node 里你会手写高阶函数 `const timed = (fn) => async (...a) => { ... }`，或者用 NestJS 的装饰器（但那只用于类）
- 你熟悉的代码：JS 高阶函数包装、TC39 装饰器只用于类与方法

#### 二、逐个知识点跑通（3 个）

**2.1 闭包捕获的是 cell，不是值——循环里晚绑定**

- 代码：

```python
# notebook cell 2.1
def make_adders():
    return [lambda x: x + i for i in range(3)]

adders = make_adders()
print([f(0) for f in adders])          # 晚绑定
fixed = [lambda x, i=i: x + i for i in range(3)]
print([f(0) for f in fixed])           # 默认参数固定
```

- 输出：待 notebook 实际运行回填（预期 `[2, 2, 2]`；`[0, 1, 2]`）
- 一句话：闭包捕获的是外层变量的「cell」而不是当时的值，函数在调用时才去读 `i`——那时循环已经结束，`i` 是 `2`；Python 没有 `let` 的块级绑定，要用默认参数 `i=i` 或 `functools.partial` 固定
- 🧪 试一试：把 `fixed` 改成 `functools.partial(lambda x, i: x + i, i=i)`，再跑一次看是否还是 `[0, 1, 2]`

**2.2 `@deco` 就是 `f = deco(f)`：不带参 / 带参 / 叠加 + `functools.wraps`**

- 代码：

```python
# notebook cell 2.2
import functools

def timed(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print(f"进入 {func.__name__}")
        return func(*args, **kwargs)
    return wrapper

def retry(times: int):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for _ in range(times):
                try:
                    return func(*args, **kwargs)
                except Exception:
                    print("重试")
        return wrapper
    return decorator

@retry(times=3)
@timed
def normalize(line: str) -> str:
    return line.strip()

print(normalize("  阿莫西林  "))
print(normalize.__name__)
```

- 输出：待 notebook 实际运行回填（预期 `进入 normalize` / `阿莫西林` / `normalize`）
- 一句话：`@timed` ≡ `normalize = timed(normalize)`；带参装饰器是三层函数（`@retry(times=3)` 先调用 `retry` 返回 `decorator`）；`@wraps(func)` 复制 `__name__` / `__doc__`，不加的话 `normalize.__name__` 会变成 `wrapper`
- 🧪 试一试：删掉 `@functools.wraps(func)` 再跑，看 `normalize.__name__` 变成什么（同「四」的坑 2）

**2.3 叠加顺序自下而上：`@a @b` ≡ `a(b(f))`**

- 代码：

```python
# notebook cell 2.3
def a(func):
    def wrapper():
        print("a 进入"); func(); print("a 退出")
    return wrapper

def b(func):
    def wrapper():
        print("b 进入"); func(); print("b 退出")
    return wrapper

@a
@b
def f() -> None:
    print("函数")

f()
```

- 输出：待 notebook 实际运行回填（预期 `b 进入` → `a 进入` → `函数` → `a 退出` → `b 退出`）
- 一句话：装饰器按从下到上的顺序包裹：先 `f = b(f)`，再 `f = a(f)`，所以调用时 `a` 最外层先进入、最后退出
- 🧪 试一试：把 `@a` 和 `@b` 上下对调，预测并验证打印顺序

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

- 改一改落地代码：把 `timing` 改成通用版本，支持任意签名的函数（提示：用 `*args, **kwargs`；第 12 篇会用 `ParamSpec` 让它保留精确类型，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 09 篇、第 11 篇；预计 2.5 小时；notebook：`labs/python/notebooks/12-typing-advanced.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 B（Python 独有机制）**

> 本篇讲类型系统进阶。Pydantic 对 `Annotated` 的消费留第 23 篇；`TypeVarTuple` 只需了解。

#### 一、从一个你已经会的问题开始

- 场景：给 `InstructionService` 抽一个 `Repository` 接口，让内存实现和将来的数据库实现可互换——TS 里你会写 `interface Repository<T> { get(id: string): T | undefined }`，用 `implements` 约束
- 你熟悉的代码：`interface`、`implements`、`Pick` / `Record` / `Parameters<typeof fn>`

#### 二、逐个知识点跑通（4 个）

**2.1 笨办法 ↔ Pythonic：`ABC` 抽象基类 vs `Protocol` 结构类型**

- 代码：

```python
# notebook cell 2.1
from typing import Protocol, TypeVar

T = TypeVar("T")

class Repository(Protocol[T]):
    def get(self, item_id: str) -> T | None: ...
    def add(self, item: T) -> None: ...

class InMemory:
    def __init__(self) -> None:
        self._data: dict[str, str] = {}
    def get(self, item_id: str) -> str | None:
        return self._data.get(item_id)
    def add(self, item: str) -> None:
        self._data[item] = item

repo: Repository[str] = InMemory()  # 没有继承 Repository，也通过 mypy
print(repo.get("D001"))
```

- 输出：待 notebook 实际运行回填（预期 `None`；`uv run mypy` 对该文件无报错）
- 一句话：TS 的 `interface` + `implements` ↔ `Protocol`：只要方法签名一致就自动满足（结构类型），不用显式继承；`class Repository[T]` 泛型容器写法与 `Repository<T>` 一致
- 🧪 试一试：把 `InMemory.get` 的返回类型改成 `int`，在 `labs/python/` 下跑 `uv run mypy` 看是否报错

**2.2 `TypedDict` / `Literal` / `Annotated`：给 JSON 建模**

- 代码：

```python
# notebook cell 2.2
from typing import Annotated, Literal, TypedDict

class DrugJson(TypedDict):
    drug_id: str
    form: Literal["片剂", "胶囊"]

def normalize_name(name: Annotated[str, "长度 1~50"]) -> str:
    return name.strip()

print(DrugJson(drug_id="D001", form="胶囊"))
print(normalize_name.__annotations__)
```

- 输出：待 notebook 实际运行回填（预期 `{'drug_id': 'D001', 'form': '胶囊'}`；`{'name': typing.Annotated[str, '长度 1~50'], 'return': <class 'str'>}`）
- 一句话：`Record<string, T>` ≈ `TypedDict`；`'a' | 'b'` ≈ `Literal["a", "b"]`；`Annotated[int, Field(ge=0)]` 里类型检查器只看 `int`，元数据留给 Pydantic 读取（第 23 篇）
- 🧪 试一试：给 `DrugJson` 加 `spec: str` 字段后构造时漏掉它，跑 mypy 看报什么错

**2.3 `ParamSpec`：给装饰器保留精确签名**

- 代码：

```python
# notebook cell 2.3
from collections.abc import Callable
from typing import ParamSpec, TypeVar

P = ParamSpec("P")
R = TypeVar("R")

def retry(func: Callable[P, R]) -> Callable[P, R]:
    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        return func(*args, **kwargs)
    return wrapper

@retry
def add(a: int, b: int) -> int:
    return a + b

print(add(1, 2))
```

- 输出：待 notebook 实际运行回填（预期 `3`；mypy 对 `add("1", 2)` 报错）
- 一句话：装饰器写 `*args: Any, **kwargs: Any` 会把参数类型抹掉，mypy 对被装饰函数的错误参数不再报错；`P = ParamSpec("P")` + `Callable[P, R]` 把签名原样传给 `wrapper`
- 🧪 试一试：在文件末尾写 `add("1", 2)` 后跑 mypy，对比把 `ParamSpec` 换成 `Any` 后的报错差异（同「四」的坑 1）

**2.4 mypy `strict = true`：报错本身就是学习清单**

- 代码：

```bash
# 终端：在 labs/python/ 下
uv run mypy src
```

- 输出：待实际运行回填（预期对 1.1 项目报出 N 处错误：缺注解 / 隐式 Optional / 返回 Any，逐条补注解后 `Success: no issues found`）
- 一句话：`[tool.mypy] strict = true` 是一组开关的打包（`disallow_untyped_defs` / `warn_return_any` / `no_implicit_optional` …），从第 09 篇的基础注解起步、到这里全面打开
- 🧪 试一试：在 `pyproject.toml` 里只加 `strict = true` 并注释掉一项 `ignore_missing_imports`，看报错数量怎么变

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

- 改一改落地代码：把 `Repository` 改成带 `bound=HasId` 的版本，要求 `T` 必须有 `drug_id` 属性（提示：再定义一个 `HasId(Protocol)`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 09 篇、第 12 篇；预计 3 小时（1.1 最重的一篇）；notebook：`labs/python/notebooks/13-dunder-mro-descriptors.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 B（Python 独有机制）**

> 本篇讲 dunder / MRO / 描述符。Pydantic / SQLAlchemy 的具体描述符实现留第 23 / 24 篇对照；`__new__` vs `__init__` 作面试点提及。

#### 一、从一个你已经会的问题开始

- 场景：想让 `drug.name = ""` 时自动校验、让两个 `Drug` 能按值比较、让 `Service` 实例能像函数一样调用——Node 里你会用 `Proxy`、`Object.defineProperty`、`Symbol.toPrimitive`
- 你熟悉的代码：`class Drug { equals(other) { } }` 手写比较；`Proxy` 拦截属性访问

#### 二、逐个知识点跑通（3 个）

**2.1 dunder：`__repr__` / `__eq__` / `__hash__` / `__call__`**

- 代码：

```python
# notebook cell 2.1
class Drug:
    def __init__(self, drug_id: str, name: str) -> None:
        self.drug_id, self.name = drug_id, name
    def __repr__(self) -> str:
        return f"Drug({self.drug_id!r}, {self.name!r})"
    def __eq__(self, other: object) -> bool:
        return isinstance(other, Drug) and self.drug_id == other.drug_id
    def __hash__(self) -> int:
        return hash(self.drug_id)

a, b = Drug("D001", "阿莫西林"), Drug("D001", "阿莫西林")
print(a, a == b, len({a, b}))
```

- 输出：待 notebook 实际运行回填（预期 `Drug('D001', '阿莫西林') True 1`）
- 一句话：`console.log` 里的自定义 `toString` ↔ `__repr__`；值比较 ↔ `__eq__`；`__eq__` 与 `__hash__` 有契约，只写 `__eq__` 不写 `__hash__` 实例就不可哈希（同「四」的坑 1）；`__call__` 让实例能像函数一样被调用
- 🧪 试一试：删掉 `__hash__` 再跑 `len({a, b})`，看是否报 `TypeError: unhashable type: 'Drug'`

**2.2 多继承与 MRO：`super()` 调用的是 MRO 中的下一个**

- 代码：

```python
# notebook cell 2.2
class A:
    def __init__(self) -> None:
        print("A")
class B(A):
    def __init__(self) -> None:
        print("B"); super().__init__()
class C(A):
    def __init__(self) -> None:
        print("C"); super().__init__()
class D(B, C):
    def __init__(self) -> None:
        print("D"); super().__init__()

D()
print([k.__name__ for k in D.__mro__])
```

- 输出：待 notebook 实际运行回填（预期 `D` / `B` / `C` / `A`；`['D', 'B', 'C', 'A', 'object']`）
- 一句话：JS 只有 `implements` 单继承，Python 有多继承 + C3 MRO；`super()` 不是「调用父类」，而是「调用 MRO 中当前类之后的下一个」——所以 `A.__init__` 只执行一次
- 🧪 试一试：把 `class D(B, C)` 改成 `class D(C, B)`，看 MRO 顺序与打印顺序怎么变

**2.3 描述符：可复用的 `@property`，写一个 `Field` 做校验**

- 代码：

```python
# notebook cell 2.3
class Field:
    def __set_name__(self, owner: type, name: str) -> None:
        self.name = "_" + name
    def __get__(self, instance, owner=None):
        return getattr(instance, self.name, None)
    def __set__(self, instance, value) -> None:
        if value == "":
            raise ValueError("不能为空")
        setattr(instance, self.name, value)

class Drug:
    name = Field()
    def __init__(self, name: str) -> None:
        self.name = name

d = Drug("阿莫西林")
print(d.name)
d.name = ""
```

- 输出：待 notebook 实际运行回填（预期先打印 `阿莫西林`，随后 `ValueError: 不能为空`）
- 一句话：`Proxy` 拦截属性访问 ↔ 描述符 `__get__` / `__set__`；`@property` 是一次性的、只能写在一个类里，描述符是可复用的 property——ORM 的 `Column` 与 Pydantic 的字段校验都基于它（第 24 篇 SQLAlchemy 对照）
- 🧪 试一试：把 `d.name = ""` 换成 `d.name = "布洛芬"` 并再打印一次，确认校验只在空字符串时触发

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

- 改一改落地代码：给 `Field` 加一个 `type_` 参数，赋值时检查 `isinstance`（提示：`bool` 是 `int` 子类，这个坑第 33 篇会再遇到，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 03 篇编码、第 10 篇生成器；预计 2.5 小时；notebook：`labs/python/notebooks/14-regex-stdlib.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇是 1.1 产出物「文本清洗 CLI」的收口篇。logging 的完整配置留第 33 篇；`logging.exception` 回指第 08 篇。

#### 一、从一个你已经会的问题开始

- 场景：从一段脏说明书里抽出「适应症 / 用法用量 / 禁忌」三段，存成 CSV 与 JSON，记录处理时间——Node 里你会用 `RegExp` 命名分组、`Date`、`console.log`、`crypto.createHash`
- 你熟悉的代码：`/(?<name>\w+)/u`、`new Date()`、`JSON.stringify`、`crypto.createHash('sha256')`

#### 二、逐个知识点跑通（3 个）

**2.1 正则命名分组：`(?P<name>...)` 与 `re.compile`**

- 代码：

```python
# notebook cell 2.1
import re

SECTION_RE = re.compile(
    r"^(?P<title>适应症|用法用量|禁忌)[:：]\s*(?P<body>.+)$",
    re.MULTILINE,
)
text = (
    "适应症：用于敏感菌所致的感染。\n"
    "用法用量：口服，一次 0.5g，每日三次。\n"
    "禁忌：对青霉素过敏者禁用。"
)
print({m.group("title"): m.group("body") for m in SECTION_RE.finditer(text)})
```

- 输出：待 notebook 实际运行回填（预期 `{'适应症': '用于敏感菌所致的感染。', '用法用量': '口服，一次 0.5g，每日三次。', '禁忌': '对青霉素过敏者禁用。'}`）
- 一句话：`/(?<name>...)/` ↔ `(?P<name>...)`；`str.matchAll(g)` ↔ `re.finditer`；`re.match` 只匹配开头、`re.search` 任意位置、`re.fullmatch` 整串；`re.compile` 把正则预编译一次复用（`re.VERBOSE` 还能写多行带注释的正则）
- 🧪 试一试：把 `re.MULTILINE` 去掉再跑，看 `^` 是否只在整段开头匹配（结果是否只剩 1 条）

**2.2 `csv.DictReader` / `DictWriter` 与 `json`**

- 代码：

```python
# notebook cell 2.2
import csv
import io
import json

rows = [
    {"drug_id": "D001", "name": "阿莫西林胶囊"},
    {"drug_id": "D002", "name": "布洛芬缓释胶囊"},
]
buf = io.StringIO()
writer = csv.DictWriter(buf, fieldnames=["drug_id", "name"])
writer.writeheader()
writer.writerows(rows)
print(buf.getvalue().strip())
print(json.dumps(rows[0], ensure_ascii=False, indent=2))
print(list(csv.DictReader(io.StringIO(buf.getvalue()))))
```

- 输出：待 notebook 实际运行回填（预期首行 `drug_id,name`，随后两行数据；JSON 中文原样显示；`DictReader` 读回 list of dict）
- 一句话：list of dict ↔ `csv.DictWriter` / `csv.DictReader` 直接互转，不用手拼逗号；`JSON.stringify(obj, null, 2)` ↔ `json.dumps(obj, ensure_ascii=False, indent=2)`，不写 `ensure_ascii=False` 中文变成 `\uXXXX`（同「四」的坑 2）
- 🧪 试一试：把 `ensure_ascii=False` 删掉再 `print`，看中文变成了什么

**2.3 `datetime` / `zoneinfo`、`logging`、`hashlib`**

- 代码：

```python
# notebook cell 2.3
import hashlib
import logging
from datetime import datetime
from zoneinfo import ZoneInfo

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
now = datetime.now(tz=ZoneInfo("Asia/Shanghai"))
logger.info("解析完成 at %s", now.isoformat(timespec="seconds"))
print(hashlib.sha256("阿莫西林胶囊".encode("utf-8")).hexdigest()[:16])
```

- 输出：待 notebook 实际运行回填（预期一行 `INFO:__main__:解析完成 at 2026-…+08:00` 与 16 位十六进制摘要）
- 一句话：`new Date()` ↔ `datetime.now()` 是 naive（无时区），要「绝对时间点」就传 `tz=ZoneInfo(...)` 得到 aware；naive 与 aware 比较抛 `TypeError`（同「四」的坑 1）——所以统一用带 tz 的 `now`；`console.log` ↔ `logging.getLogger(__name__).info`，不调 `basicConfig` 默认 WARNING 级别看不到 INFO（同「四」的坑 3）；`crypto.createHash('sha256')` ↔ `hashlib.sha256`，大文件用 `hashlib.file_digest`
- 🧪 试一试：注释掉 `logging.basicConfig` 那一行再跑，看 info 日志是否消失；再把 `tz=ZoneInfo(...)` 删掉与 `now` 比较，确认抛 `TypeError`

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

- 改一改落地代码：用 `hashlib.file_digest` 计算一份说明书文件的 sha256，并用它做「文件去重」（提示：`with open(p, "rb") as f: hashlib.file_digest(f, "sha256").hexdigest()`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 09 篇；预计 2 小时；notebook：`labs/python/notebooks/15-object-model-gil.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 B（Python 独有机制）**

> 本篇只讲「对象模型 + GIL 是什么」；threading / multiprocessing / asyncio 的具体选型留 1.2 三篇。

#### 一、从一个你已经会的问题开始

- 场景：想知道一个 `Drug` 对象什么时候被释放、为什么两个线程跑 CPU 计算不比单线程快——Node 里你不会问这个问题（V8 的 GC 不可观察，`worker_threads` 是真并行）
- 你熟悉的代码：`global.gc()`（启动时要加 flag）、`WeakRef`（ES2021，很少用）

#### 二、逐个知识点跑通（3 个）

**2.1 引用计数可观察：`id` / `sys.getrefcount`**

- 代码：

```python
# notebook cell 2.1
import sys

drug = {"drug_id": "D001", "name": "阿莫西林胶囊"}
print(id(drug), sys.getrefcount(drug))
alias = drug
print(sys.getrefcount(drug))
del alias
print(sys.getrefcount(drug))
```

- 输出：待 notebook 实际运行回填（预期 `id` 一个地址；计数依次为 `2` → `3` → `2`——传参本身临时占用 1 个引用）
- 一句话：`a = b` 是新增一个引用而不是拷贝，`del` 减少引用；`sys.getrefcount(obj)` 比真实计数多 1（参数传递的临时引用）；引用计数归零立即释放——不像 V8 那样看不见
- 🧪 试一试：再写 `alias = drug` 后马上 `print(sys.getrefcount(drug))`，确认比没有 `alias` 时多 1

**2.2 循环引用与 `weakref` / `gc.collect()`**

- 代码：

```python
# notebook cell 2.2
import gc
import weakref

class Node:
    def __init__(self) -> None:
        self.partner: "Node | None" = None

a, b = Node(), Node()
a.partner, b.partner = b, a
ref = weakref.ref(a)
del a, b
print(ref())          # 还有引用：循环引用，计数不为 0
print(gc.collect())
print(ref())          # None
```

- 输出：待 notebook 实际运行回填（预期 `ref()` 先返回 `<__main__.Node object ...>`，`gc.collect()` 后返回 `None`）
- 一句话：互相引用让两者的引用计数都不为 0、但已经不可达——分代 GC 负责回收这种循环；`weakref.ref(obj)` 不增加引用计数，用来观察对象是否还活着（ES2021 的 `WeakRef` 同义）
- 🧪 试一试：注释掉 `a.partner, b.partner = b, a` 这行再跑，看 `del` 之后 `ref()` 是否立刻变成 `None`（引用计数归零，不需要 GC）

**2.3 GIL：纯 Python 计算多线程不会更快**

- 代码：

```python
# notebook cell 2.3
import threading
import time

def cpu_bound(n: int = 3_000_000) -> int:
    return sum(range(n))

def time_threads(count: int) -> float:
    ts = [threading.Thread(target=cpu_bound) for _ in range(count)]
    start = time.perf_counter()
    for t in ts:
        t.start()
    for t in ts:
        t.join()
    return time.perf_counter() - start

print(time_threads(1), time_threads(2))
```

- 输出：待 notebook 实际运行回填（预期 `time_threads(2)` 与 `time_threads(1)` 耗时接近，而非 1:2）
- 一句话：GIL 是解释器级的全局锁，同一时刻只有一个线程执行字节码——所以 CPU 密集用多线程没有收益；I/O 等待和 C 扩展计算时释放 GIL，多线程仍有用（第 16 篇展开）
- 🧪 试一试：把 `cpu_bound` 改成 `def cpu_bound(n: int = 0) -> None: time.sleep(0.5)` 再跑，看 `time_threads(2)` 是否接近 0.5 秒而不是 1 秒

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

- 改一改落地代码：把 `cpu_bound` 改成 `time.sleep` 模拟 I/O，再看 `time_threads(2)` 是否接近 `time_threads(1)`（提示：I/O 等待时 GIL 释放，这正是第 16 篇的起点，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 15 篇 GIL；预计 2.5 小时；实验目录 `labs/python/`（全系列共用）；notebook：`labs/python/notebooks/16-threading.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run python scripts/fetch_pool.py`

**开篇模式 B（Python 独有机制）**

> 本篇讲线程与锁。HTTP 请求用 `urllib.request` 占位（第 19 篇换 httpx）；asyncio 留第 18 篇；多进程留第 17 篇。

#### 一、从一个你已经会的问题开始

- 场景：20 份说明书文本要并发清洗（每份之间有模拟 I/O 等待），希望总耗时接近单份——Node 里你会 `Promise.all` 或 `worker_threads`
- 你熟悉的代码：`Promise.all(items.map(process))`、`new Worker()`、`Atomics`（很少用）

#### 二、逐个知识点跑通（3 个）

**2.1 `Lock`：`+=` 不是原子操作**

- 代码：

```python
# notebook cell 2.1
import threading

counter = 0
lock = threading.Lock()

def worker() -> None:
    global counter
    for _ in range(100_000):
        with lock:
            counter += 1

threads = [threading.Thread(target=worker) for _ in range(10)]
for t in threads: t.start()
for t in threads: t.join()
print(counter)
```

- 输出：待 notebook 实际运行回填（预期 `1000000`；去掉 `with lock:` 后小于 1000000）
- 一句话：`with lock:` 进入加锁、退出自动释放（异常也释放）；`+=` 是“读-改-写”三步，GIL 只保证单条字节码原子、不保证三步整体原子；`RLock` 让同一线程可重入、`Event` 用于线程间通知（`set()` / `wait()`）
- 🧪 试一试：把 `with lock:` 去掉、把 `counter += 1` 放进循环体，多跑几次看结果是否小于 1000000（同「四」的坑 1）

**2.2 `queue.Queue`：生产者消费者不用手写锁**

- 代码：

```python
# notebook cell 2.2
import queue
import threading

q: queue.Queue[str] = queue.Queue()

def producer() -> None:
    for i in range(3):
        q.put(f"说明书 {i}")

def consumer() -> None:
    for _ in range(3):
        print("处理", q.get())
        q.task_done()

p = threading.Thread(target=producer)
c = threading.Thread(target=consumer)
p.start(); c.start(); p.join(); c.join()
q.join()
print("剩余", q.qsize())
```

- 输出：待 notebook 实际运行回填（预期三行 `处理 说明书 0/1/2`；`剩余 0`）
- 一句话：`queue.Queue` 内部自带锁与条件变量：`get()` 没数据时阻塞等待、`task_done()` + `join()` 等全部消费完——JS 没有内置等价物，往往要引第三方库
- 🧪 试一试：把 consumer 里的 `range(3)` 改成 `while True: q.get()`，看线程是否挂起（说明 `get()` 在等数据）

**2.3 `ThreadPoolExecutor`：I/O 密集的墙钟时间**

- 代码：

```python
# notebook cell 2.3
import time
from concurrent.futures import ThreadPoolExecutor

def process(i: int) -> int:
    time.sleep(0.2)   # 模拟 I/O 等待
    return i

start = time.perf_counter()
_ = [process(i) for i in range(20)]
serial = time.perf_counter() - start
start = time.perf_counter()
with ThreadPoolExecutor(max_workers=5) as pool:
    _ = list(pool.map(process, range(20)))
parallel = time.perf_counter() - start
print(f"串行 {serial:.1f}s 线程池 {parallel:.1f}s")
```

- 输出：待 notebook 实际运行回填（预期 `串行 4.0s 线程池 0.8s` 附近——I/O 等待时 GIL 释放）
- 一句话：`Promise.all` 的并发在 Python 里落到线程池：`pool.map` 按输入顺序返回（≈ `Promise.all`）、`as_completed` 按完成顺序返回（≈ `Promise.allSettled`）
- 🧪 试一试：把 `max_workers=5` 改成 20 再跑，看线程池耗时是否接近 0.2s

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

- 改一改落地代码：把 `time.sleep(0.05)` 换成纯 CPU 计算（第 15 篇的 `cpu_bound`），再看线程池是否还有收益（提示：这是 GIL 的边界，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 16 篇；预计 2 小时；notebook：`labs/python/notebooks/17-multiprocessing.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run python scripts/cpu_pool.py`

**开篇模式 B（Python 独有机制）**

> 本篇讲多进程。`subprocess` 启动外部命令留第 20 篇；pickle 的安全边界在第 20 篇讲，这里只讲「能不能序列化」。

#### 一、从一个你已经会的问题开始

- 场景：第 15 篇看到 CPU 密集任务多线程没有收益，现在想让 4 核机器真的用满——Node 里你会 `worker_threads` + `SharedArrayBuffer` 或 `cluster`
- 你熟悉的代码：`child_process.fork()`、`cluster.fork()`、IPC 通道 `process.send`

#### 二、逐个知识点跑通（3 个）

**2.1 `ProcessPoolExecutor`：CPU 密集耗时接近 1/N**

- 代码：

```python
# scripts/mp_cpu.py
import time
from concurrent.futures import ProcessPoolExecutor

def work(n: int) -> int:
    return sum(range(n))

if __name__ == "__main__":
    start = time.perf_counter()
    for _ in range(4):
        work(3_000_000)
    print(f"串行 {time.perf_counter() - start:.2f}s")
    start = time.perf_counter()
    with ProcessPoolExecutor(max_workers=4) as pool:
        list(pool.map(work, [3_000_000] * 4))
    print(f"4 进程 {time.perf_counter() - start:.2f}s")
```

- 输出：运行 `!uv run python scripts/mp_cpu.py`：待实际运行回填（预期 4 进程耗时接近串行的 1/4，与第 15 篇 GIL 实验形成对照）
- 一句话：每个进程有独立的解释器与 GIL，所以 CPU 密集真的能用满多核；`Process` / `Pool` / `ProcessPoolExecutor` 是同一套思路的三个 API，进程池复用进程、省掉反复创建开销
- 🧪 试一试：把 `max_workers=4` 改成 2 再跑，看耗时是否约翻倍

**2.2 spawn 与 `if __name__` 保护：Windows 下是硬要求**

- 代码：

```python
# scripts/mp_guard.py
import multiprocessing as mp

def work() -> None:
    print("子进程执行")

mp.Process(target=work).start()   # 故意放在顶层、没有 if __name__ 保护
```

- 输出：运行 `!uv run python scripts/mp_guard.py`：Windows 下报 `RuntimeError: An attempt has been made to start a new process before the current process has finished its bootstrapping phase`（同「四」的坑 1）；加上 `if __name__ == "__main__":` 后正常打印
- 一句话：Windows / macOS 默认 spawn（没有 `fork`）：子进程重新 import 主模块，顶层代码会再跑一遍——所以进程创建必须放在 `if __name__ == "__main__":` 里
- 🧪 试一试：把 `mp.Process(...).start()` 移进 `if __name__ == "__main__":` 再跑，确认能正常打印

**2.3 `Queue` / `Pipe`：跨进程只传可 pickle 的对象**

- 代码：

```python
# scripts/mp_queue.py
import multiprocessing as mp

def put(q: "mp.Queue[dict[str, str]]") -> None:
    q.put({"drug_id": "D001", "name": "阿莫西林胶囊"})

if __name__ == "__main__":
    q: "mp.Queue[dict[str, str]]" = mp.Queue()
    p = mp.Process(target=put, args=(q,))
    p.start(); p.join()
    print(q.get())
```

- 输出：运行 `!uv run python scripts/mp_queue.py`：待实际运行回填（预期 `{'drug_id': 'D001', 'name': '阿莫西林胶囊'}`）
- 一句话：`Queue` 的底层就是 pickle 序列化——dict / list / 自定义类实例可以传，lambda、打开的文件的句柄不行（同「四」的坑 2）；`Pipe` 是更轻的双向通道，`Manager` 提供跨进程共享的 dict / list
- 🧪 试一试：在 `put` 里改成 `q.put(lambda x: x)` 再跑，看报什么错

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

- 改一改落地代码：把 `cpu_bound` 改成接收一个大 list 参数，观察「参数序列化开销」是否吃掉并行收益（提示：数据要在进程间 pickle 传递，大对象应该放 `shared_memory` 或让子进程自己读，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 10 篇生成器、第 16 篇；`httpx` 依赖；预计 3 小时（1.2 最重的一篇）；notebook：`labs/python/notebooks/18-asyncio.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run python scripts/pipeline.py`

**开篇模式 B（Python 独有机制）**

> 本篇讲并发原语。`StreamingResponse` 的异步生成器留第 26 篇；LLM 流式调用留阶段二；本篇 HTTP 用 `asyncio.sleep` 与本地慢接口模拟。

#### 一、从一个你已经会的问题开始

- 场景：20 份说明书要「限流 5 并发、每个最多等 1 秒、单个失败不拖垮整批」——Node 里你会 `Promise.allSettled` + 手写信号量 + `AbortController`
- 你熟悉的代码：`async function` 调用立即返回 Promise；`Promise.all` 不会取消其他 Promise；事件循环由运行时隐式提供

#### 二、逐个知识点跑通（4 个）

**2.1 协程不调用不运行：`async def` + `asyncio.run`**

- 代码：

```python
# notebook cell 2.1
import asyncio

async def main() -> str:
    await asyncio.sleep(0.1)
    return "done"

coro = main()                 # 只是创建一个协程对象，函数体还没跑
print(type(coro).__name__)
print(asyncio.run(coro))
```

- 输出：待 notebook 实际运行回填（预期 `coroutine` / `done`；不 `asyncio.run` 只得到 `RuntimeWarning: coroutine 'main' was never awaited`，同「四」的坑 1）
- 一句话：JS 的 `async function` 一调用就执行并返回 Promise；Python 的 `async def` 调用只返回协程对象，必须 `await` / `create_task` / `asyncio.run` 才真正运行
- 🧪 试一试：把 `print(asyncio.run(coro))` 删掉再跑，看是否只出现那条 RuntimeWarning

**2.2 `TaskGroup`：结构化并发**

- 代码：

```python
# notebook cell 2.2
import asyncio
import time

async def job(i: int) -> int:
    await asyncio.sleep(0.2)   # 模拟 I/O
    return i

async def main() -> None:
    start = time.perf_counter()
    for i in range(20):
        await job(i)
    print(f"串行 {time.perf_counter() - start:.1f}s")
    start = time.perf_counter()
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(job(i)) for i in range(20)]
    print(f"并发 {time.perf_counter() - start:.1f}s", len(tasks))

asyncio.run(main())
```

- 输出：待 notebook 实际运行回填（预期 `串行 4.0s`、`并发 0.2s 20`）
- 一句话：`async with asyncio.TaskGroup() as tg:` 里创建的任务并发执行，退出 `async with` 时自动等全部完成——这就是结构化并发；`gather` 是旧写法，`TaskGroup` 多了「一个失败自动取消其余」
- 🧪 试一试：把 `await job(i)` 的串行部分改成 `await asyncio.gather(*(job(i) for i in range(20)))`，对比输出

**2.3 `Semaphore(5)`：限流**

- 代码：

```python
# notebook cell 2.3
import asyncio

running = 0
peak = 0
sem = asyncio.Semaphore(5)

async def job(i: int) -> None:
    global running, peak
    async with sem:
        running += 1
        peak = max(peak, running)
        await asyncio.sleep(0.05)
        running -= 1

async def main() -> None:
    async with asyncio.TaskGroup() as tg:
        for i in range(20):
            tg.create_task(job(i))
    print("并发峰值", peak)

asyncio.run(main())
```

- 输出：待 notebook 实际运行回填（预期 `并发峰值 5`）
- 一句话：`async with sem:` 拿到信号量才继续、退出时释放——最多 5 个任务同时进入；把 20 份说明书限流 5 并发就是套这一层
- 🧪 试一试：把 `Semaphore(5)` 改成 `Semaphore(2)` 再跑，看峰值是否变成 2

**2.4 取消 / 超时：`TaskGroup` 里一个失败，其余自动取消**

- 代码：

```python
# notebook cell 2.4
import asyncio

async def ok(i: int) -> None:
    try:
        await asyncio.sleep(1)
    except asyncio.CancelledError:
        print("已取消", i)
        raise

async def boom() -> None:
    await asyncio.sleep(0.01)
    raise RuntimeError("炸了")

async def main() -> None:
    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(boom())
            for i in range(3):
                tg.create_task(ok(i))
    except* RuntimeError as eg:
        print("捕获", type(eg.exceptions[0]).__name__)

asyncio.run(main())
```

- 输出：待 notebook 实际运行回填（预期三行 `已取消 0/1/2` 与 `捕获 RuntimeError`）
- 一句话：`TaskGroup` 里一个任务抛异常，其余任务被自动取消（`CancelledError`）；单个任务设时限用 `async with asyncio.timeout(1.0):`，到点抛 `TimeoutError`；要把阻塞函数（`time.sleep` / `requests`）丢进线程池用 `await asyncio.to_thread(fn)`（同「四」的坑 2）
- 🧪 试一试：把 `asyncio.sleep(1)` 换成 `time.sleep(1)` 再跑，看取消是否不再生效（阻塞不让出控制权）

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

- 改一改落地代码：把 `asyncio.timeout(1.0)` 改成 0.01 让一半任务超时，观察 `ExceptionGroup` 里装了哪些异常（提示：`except* TimeoutError`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 18 篇；`httpx` / `requests`；预计 2 小时；notebook：`labs/python/notebooks/19-http-clients.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run python scripts/http_probe.py`

**开篇模式 A（可迁移概念）**

> 本篇讲 HTTP 客户端。FastAPI 服务端留 1.3；LLM SDK 的 HTTP 层留阶段二。

#### 一、从一个你已经会的问题开始

- 场景：药品说明书助手要从「国家药品监督管理局」式的公开接口拉取说明书 JSON——Node 里你会 `fetch` 或 `axios`，带 timeout 与重试
- 你熟悉的代码：`fetch(url, { signal: AbortSignal.timeout(5000) })`、`axios.get(url, { timeout: 5000 })`

#### 二、逐个知识点跑通（3 个）

**2.1 `socket` 写一次 HTTP：它在 TCP 之上**

- 代码：

```python
# notebook cell 2.1
import socket

with socket.create_connection(("127.0.0.1", 8000), timeout=5) as s:
    s.sendall(b"GET / HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n")
    chunks = []
    while data := s.recv(4096):
        chunks.append(data)
print(b"".join(chunks).decode("iso-8859-1")[:200])
```

- 输出：待 notebook 实际运行回填（预期首行 `HTTP/1.1 200 OK`，随后是 `Date:` / `Content-Type:` 等头部——先启动一个本地服务再跑）
- 一句话：HTTP 就是「按固定格式拼字符串 → 塞进 TCP socket → 读回按 `\r\n` 分行的文本」；`Connection: close` 让服务端答完就断开，`recv` 才能读到 EOF 退出循环
- 🧪 试一试：把 `GET / HTTP/1.1` 改成 `GET /nope HTTP/1.0` 再跑，看状态行是否变成 `404` 且响应体为空

**2.2 `requests.Session`：连接复用与超时**

- 代码：

```python
# notebook cell 2.2
import requests

with requests.Session() as session:
    session.headers["User-Agent"] = "druglabel/0.1"
    for path in ["/openapi.json", "/health"]:
        r = session.get(f"http://127.0.0.1:8000{path}", timeout=5.0)
        print(path, r.status_code, len(r.content))

try:
    requests.get("http://127.0.0.1:8000", timeout=0.001)
except requests.Timeout:
    print("超时")
```

- 输出：待 notebook 实际运行回填（预期两行路径 + `200` + 字节数；末行 `超时`）
- 一句话：`Session` 复用底层连接池并保持 header / cookie（≈ `axios.create()` 实例）；`requests` **默认不超时**——必须显式 `timeout=`，这和 `fetch` 的默认行为相反（同「四」的坑 1）
- 🧪 试一试：把 `timeout=5.0` 删掉，看 `requests.get` 在不存在的端口上会不会永远不返回

**2.3 `httpx` 同步 / 异步双模**

- 代码：

```python
# notebook cell 2.3
import asyncio
import httpx
import time

URLS = [f"http://127.0.0.1:8000/items/{i}" for i in range(10)]

start = time.perf_counter()
with httpx.Client(timeout=5.0) as client:
    sync_codes = [client.get(u).status_code for u in URLS]
print(f"同步 {time.perf_counter() - start:.2f}s", sync_codes[:2])

async def main() -> list[int]:
    async with httpx.AsyncClient(timeout=5.0) as client:
        rs = await asyncio.gather(*(client.get(u) for u in URLS))
    return [r.status_code for r in rs]

start = time.perf_counter()
codes = asyncio.run(main())
print(f"异步 {time.perf_counter() - start:.2f}s", codes[:2])
```

- 输出：待 notebook 实际运行回填（预期异步耗时明显小于同步，约一个数量级——服务端每个请求 `sleep` 少许更明显）
- 一句话：`httpx` 一个库给两种客户端，签名与 `requests` 几乎一致；`AsyncClient` 必须 `async with` 才能正确关闭连接池；`timeout` 在 httpx 里默认 5 秒，但仍应写明
- 🧪 试一试：把 `async with httpx.AsyncClient` 换成 `client = httpx.AsyncClient()` 且不关闭，看是否出现 `RuntimeWarning: coroutine ... never awaited` 或连接泄漏提示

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

- 改一改落地代码：给 `fetch_many` 加 `Semaphore(3)` 限流，并把超时的请求单独记录（提示：`asyncio.timeout` 包住 `client.get`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 17 篇（pickle 预告）、第 14 篇 argparse 对照；`typer`；预计 2 小时；notebook：`labs/python/notebooks/20-subprocess-typer-cli.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 B（Python 独有机制）**

> 本篇讲系统编程与 CLI。CLI 打包成入口点留第 31 篇；本篇的 typer 应用只在 notebook 里定义并直接调用（`app` 对象传入参数列表运行），不配 `[project.scripts]`。

#### 一、从一个你已经会的问题开始

- 场景：`druglabel` 要调用外部工具、要把命令行做成 `clean` / `stats` / `hash` 三个子命令——Node 里你会 `execFile` / `exec`、`commander` / `yargs`
- 你熟悉的代码：`child_process.exec("ls " + dir)`、`execFile("ls", [dir])`、`commander.program.command('clean')`

#### 二、逐个知识点跑通（3 个）

**2.1 `subprocess.run`：列表参数 + `capture_output` + `check`**

- 代码：

```python
# notebook cell 2.1
import subprocess
import sys

result = subprocess.run(
    [sys.executable, "-c", "print('洗了 3 份说明书')"],
    capture_output=True,
    text=True,
    check=True,
)
print(repr(result.stdout), result.returncode)

try:
    subprocess.run([sys.executable, "-c", "raise SystemExit(2)"], check=True)
except subprocess.CalledProcessError as e:
    print("非零退出", e.returncode)
```

- 输出：待 notebook 实际运行回填（预期 `'洗了 3 份说明书\n' 0`；`非零退出 2`）
- 一句话：列表参数不经过 shell 解释（≈ `execFile`）；`capture_output=True` 一次拿到 stdout / stderr，`text=True` 自动按编码解码成 str，`check=True` 让非零退出抛 `CalledProcessError` 而不是静默继续
- 🧪 试一试：把 `check=True` 删掉再跑第二次调用，看是否不再抛异常（退出码被吞掉）

**2.2 `shell=True` 与 `pickle`：两个「看起来方便」的安全边界**

- 代码：

```python
# notebook cell 2.2
import pickle
import subprocess

bad = "x; echo 危险命令被执行"

print("列表参数：", subprocess.run(["echo", bad], capture_output=True, text=True).stdout.strip())
print("shell=True：", subprocess.run(f"echo {bad}", shell=True, capture_output=True, text=True).stdout.strip())

class Evil:
    def __reduce__(self):
        return (print, ("反序列化时被执行",))

pickle.loads(pickle.dumps(Evil()))
```

- 输出：待 notebook 实际运行回填（预期第一行原样打印 `x; echo 危险命令被执行`；`shell=True` 那行多打印一段 `危险命令被执行`；末行 `反序列化时被执行`）
- 一句话：`shell=True` 把整条字符串交给 shell 解释，`;` `|` `&&` 都会被当成命令分隔符——用户可控的字符串绝不能进 `shell=True`；`pickle.loads` 会在反序列化时执行对象里 `__reduce__` 指定的函数，所以只能解自己序列化的数据，跨服务一律 JSON / msgpack
- 🧪 试一试：把 `bad` 改成 `"x && echo 第二条命令"`，看列表参数与 `shell=True` 的输出差在哪

**2.3 `typer`：类型注解直接变成 CLI 参数**

- 代码：

```python
# notebook cell 2.3
import typer

app = typer.Typer(help="药品说明书助手")

@app.command()
def clean(input: str, verbose: bool = False) -> None:
    """清洗一份说明书文本。"""
    typer.echo(f"清洗 {input}（verbose={verbose}）")

@app.command()
def stats(limit: int = 10) -> None:
    """输出前 N 个高频药名。"""
    typer.echo(f"统计前 {limit} 个")
```

- 输出：待 notebook 实际运行回填（在 notebook 里 `app(["clean", "--input", "x.txt", "--verbose"])` 打印 `清洗 x.txt（verbose=True）`；`app(["--help"])` 打印 typer 自动生成的帮助与两个子命令）
- 一句话：`def clean(input: str, verbose: bool = False)` 会被 typer 读注解生成 `--input`（必填）与 `--verbose`（开关，默认关）——和 FastAPI 同一套思路：注解在运行时存在，框架读它生成接口；`argparse` 是标准库等价物但需要手写每个参数
- 🧪 试一试：给 `stats` 加一个 `top: int = 5` 参数，用 `app(["stats", "--help"])` 看帮助里是否自动出现 `--top`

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

- 改一改落地代码：给 `clean` 命令加一个 `--dry-run` 选项（提示：`dry_run: bool = False`，typer 会自动变成 `--dry-run` / `--no-dry-run`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 18 篇 `to_thread`；`aiosmtpd` / `apscheduler`；预计 1.5 小时；notebook：`labs/python/notebooks/21-notify-schedule.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run python scripts/notify.py`、`!uv run python scripts/scheduler_demo.py`

**开篇模式 C（工具篇）**

> 本篇定位「通知能力」：协议层手写一遍 + 本地验证。Celery / ARQ 的任务队列留第 27 篇；logging 预告留第 33 篇。

#### 一、从一个你已经会的问题开始

- 场景：药品召回时要给药房发通知邮件、要每天定时跑一次「说明书同步」——Node 里你会 `nodemailer`（Promise 风格）+ `node-cron`
- 你熟悉的代码：`nodemailer.sendMail({}).then()`、`cron.schedule('0 9 * * *', job)`

#### 二、逐个知识点跑通（3 个）

**2.1 `smtplib` + `email.mime`：构造一封带附件的邮件**

- 代码：

```python
# notebook cell 2.1
from email.mime.application import MIMEApplication
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

msg = MIMEMultipart()
msg["Subject"] = "药品召回通知（示例）"
msg["From"] = "noreply@example.com"
msg["To"] = "pharmacy@example.com"
msg.attach(MIMEText("请查收附件中的召回清单。", "plain", "utf-8"))
part = MIMEApplication(b"%PDF-1.4 fake", _subtype="pdf")
part.add_header("Content-Disposition", "attachment", filename="recall.pdf")
msg.attach(part)
print(msg.as_string()[:300])
```

- 输出：待 notebook 实际运行回填（预期前 300 字符含 `Subject:` / `Content-Type: multipart/mixed` 与一段 base64）
- 一句话：`MIMEMultipart` 是邮件外壳、`MIMEText` 是正文、`MIMEApplication` 是附件，`attach` 逐层挂上去——`as_string()` 就是最终要交给 SMTP 的报文；`nodemailer` 把这些替你做了，Python 里要自己组装
- 🧪 试一试：把 `MIMEText` 的 `"utf-8"` 改成默认参数再打印，看 `Subject` 里的中文是否变成编码后的 `=?utf-8?...?=`

**2.2 `aiosmtpd`：本地零成本验证发送**

- 代码：

```python
# notebook cell 2.2（先在另一个终端起服务器：uv run python -m aiosmtpd -n -l localhost:8025）
from smtplib import SMTP

with SMTP("localhost", 8025, timeout=5) as smtp:
    smtp.send_message(msg)   # msg 来自 cell 2.1
print("已发送，去服务器终端看打印")
```

- 输出：运行服务器的那一个终端打印整封 MIME 报文（`Subject: 药品召回通知（示例）`、`Content-Type: multipart/mixed`、附件 base64）；notebook 里打印 `已发送，去服务器终端看打印`
- 一句话：`aiosmtpd` 是一个「只打印、不投递」的 SMTP 服务器，`-n` 表示不要求认证——发邮件功能的调试不用真配邮箱、不会误发真实用户
- 🧪 试一试：把端口改成 `8026` 再跑，看 `ConnectionRefusedError` 长什么样（这就是「服务器没起」的典型报错）

**2.3 `APScheduler`：三种触发器与「阻塞任务怎么办」**

- 代码：

```python
# notebook cell 2.3
import time
from apscheduler.schedulers.background import BackgroundScheduler

scheduler = BackgroundScheduler()

def sync_instructions() -> None:
    print("同步说明书", time.strftime("%H:%M:%S"))

job = scheduler.add_job(sync_instructions, "interval", seconds=2)
scheduler.start()
time.sleep(5)
scheduler.pause()
print("已暂停")
scheduler.shutdown()
```

- 输出：待 notebook 实际运行回填（预期 2~3 行 `同步说明书 HH:MM:SS`，间隔约 2 秒，随后 `已暂停`）
- 一句话：三种触发器是 `interval`（每 N 秒）、`cron`（`hour=9, minute=0`，≈ `node-cron`）、`date`（某个时刻跑一次）；`BackgroundScheduler` 跑在后台线程、`AsyncIOScheduler` 跑在事件循环里——任务本身是 `async def` 就必须用后者；任务是阻塞调用时，用 `to_thread` 或 `max_instances=1` 防止堆积（同「四」的坑 1）
- 🧪 试一试：把 `sync_instructions` 改成 `async def` 并用 `AsyncIOScheduler`，看 `BackgroundScheduler` 会报什么错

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

- 改一改落地代码：把 `BackgroundScheduler` 换成 `AsyncIOScheduler`，并让任务本身是 `async def`（提示：`scheduler.add_job(async_job, "interval", seconds=2)`，`AsyncIOScheduler` 要拿到事件循环，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 18 篇 asyncio；`fastapi` / `flask` / `uvicorn`；预计 2 小时；实验目录 `labs/python/`（全系列共用）；notebook：`labs/python/notebooks/22-wsgi-asgi.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run python scripts/flask_vs_fastapi.py`、`!uv run python scripts/wsgi_min.py`

**开篇模式 C（框架篇）**

> 本篇讲选型与协议分界。FastAPI 核心留第 23 篇；部署留第 27 篇；Django / Flask 只做对照不深入。

#### 一、从一个你已经会的问题开始

- 场景：要给药品说明书助手选后端框架——Node 里你在 Express（中间件链）、Hono（轻量 + 类型）、NestJS（全家桶）之间选过
- 你熟悉的代码：`app.get('/drugs', handler)`、NestJS 的 Module / Controller / Service / Guard

#### 二、逐个知识点跑通（3 个）

**2.1 同一个接口，Flask 与 FastAPI 各写一遍**

- 代码：

```python
# scripts/flask_vs_fastapi.py（节选：两个框架的同一份路由）
from flask import Flask, jsonify

flask_app = Flask(__name__)

@flask_app.get("/drugs")
def flask_drugs():
    return jsonify([{"drug_id": "D001", "name": "阿莫西林胶囊"}])

from fastapi import FastAPI
from pydantic import BaseModel

fastapi_app = FastAPI()

class Drug(BaseModel):
    drug_id: str
    name: str

@fastapi_app.get("/drugs", response_model=list[Drug])
def fastapi_drugs() -> list[Drug]:
    return [Drug(drug_id="D001", name="阿莫西林胶囊")]
```

- 输出：运行 `!uv run python scripts/flask_vs_fastapi.py` 起两个服务后，`httpx` 请求两边都返回 `200` 与同一段 JSON；FastAPI 侧额外多出 `/docs`（可交互）与 `/openapi.json`
- 一句话：Flask 的路由只关心「返回什么」；FastAPI 多了 `response_model` / Pydantic 模型这一层，于是自动得到校验、序列化与 OpenAPI 文档——这就是「类型驱动」省下的样板代码
- 🧪 试一试：把 `fastapi_drugs` 的返回值改成 `{"drug_id": 1}`（类型不符），看 FastAPI 是否在响应阶段报校验错误

**2.2 WSGI callable：同步三元组**

- 代码：

```python
# notebook cell 2.2
import json
from wsgiref.simple_server import make_server

def app(environ: dict, start_response):
    path = environ["PATH_INFO"]
    if path == "/drugs":
        body = json.dumps([{"drug_id": "D001"}], ensure_ascii=False).encode("utf-8")
        start_response("200 OK", [("Content-Type", "application/json")])
    else:
        body = b"not found"
        start_response("404 Not Found", [("Content-Type", "text/plain")])
    return [body]

with make_server("", 8001, app) as server:
    print("WSGI 起在 8001")
    server.handle_request()   # 只处理一个请求，方便在 notebook 里跑
```

- 输出：待 notebook 实际运行回填（预期 `WSGI 起在 8001`；另开终端 `curl -s localhost:8001/drugs` 返回 `[{"drug_id": "D001"}]`）
- 一句话：WSGI 就是一个同步 callable——收 `environ`（请求信息字典）与 `start_response`（设置状态行与头），返回一个 bytes 的可迭代对象；它是**同步**的，一个 worker 同一时刻只处理一个请求，没有事件循环
- 🧪 试一试：把 `server.handle_request()` 改成 `server.serve_forever()`，看能否连续响应多个 `curl`（Ctrl+C 停止）

**2.3 ASGI callable：`async (scope, receive, send)`**

- 代码：

```python
# scripts/wsgi_min.py 对照版：同样逻辑写成 ASGI
async def app(scope: dict, receive, send) -> None:
    assert scope["type"] == "http"
    if scope["path"] == "/drugs":
        body = b'[{"drug_id": "D001"}]'
        await send({"type": "http.response.start", "status": 200,
                    "headers": [(b"content-type", b"application/json")]})
        await send({"type": "http.response.body", "body": body})
    else:
        await send({"type": "http.response.start", "status": 404, "headers": []})
        await send({"type": "http.response.body", "body": b"not found"})
```

- 输出：用 `uvicorn --factory` 或把 `app` 交给 `uvicorn.run(app)` 后 `curl localhost:8000/drugs` 返回 `200` 与同一段 JSON（不写成 notebook cell 输出——它是服务进程）
- 一句话：ASGI 收 `scope`（连接信息）+ `receive`（收消息的协程）+ `send`（发消息的协程），全程 `await`——所以它天然支持 WebSocket / SSE / 长连接；FastAPI 与 Django 4+ 都基于 ASGI，Flask 只在 WSGI 上跑
- 🧪 试一试：把最后一段 `await send(...)` 的 `body` 改成 `b"hello"`，看响应内容变化；再想想 WSGI 版本要改几处才能做到同样的事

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

- 改一改落地代码：把 WSGI callable 改成读取 `environ["PATH_INFO"]` 并在 `/drugs` 返回 JSON（提示：需要 `json.dumps` 并设置 `Content-Type: application/json`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 12 篇 `Annotated` / `TypedDict`、第 13 篇描述符、第 22 篇；`fastapi` / `uvicorn` / `pydantic-settings`；预计 3 小时；notebook：`labs/python/notebooks/23-fastapi-core.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run uvicorn druglabel_api.main:app --reload`

**开篇模式 C（框架篇）**

> 本篇讲 FastAPI 核心。数据库留第 24 篇；认证留第 26 篇；后台任务留第 27 篇。

#### 一、从一个你已经会的问题开始

- 场景：`/drugs` 接口要校验请求体、注入数据库会话、启动时建连接池——NestJS 里你会 DTO + class-validator、`@Inject()`、Guard、`onModuleInit`
- 你熟悉的代码：`@Body() dto: CreateDrugDto`、`@UseGuards(AuthGuard)`、`OnModuleInit`

#### 二、逐个知识点跑通（4 个）

**2.1 `BaseModel` + `Annotated`：请求体就是 DTO**

- 代码：

```python
# notebook cell 2.1
from typing import Annotated
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

class DrugCreate(BaseModel):
    drug_id: Annotated[str, Field(min_length=1, max_length=20)]
    name: Annotated[str, Field(min_length=1)]
    spec: str = ""
    form: str = ""

app = FastAPI()

@app.post("/drugs")
def create_drug(drug: DrugCreate) -> DrugCreate:
    return drug

client = TestClient(app)
print(client.post("/drugs", json={"drug_id": "D001", "name": "阿莫西林胶囊"}).status_code)
print(client.post("/drugs", json={"drug_id": "D001"}).json())
```

- 输出：待 notebook 实际运行回填（预期 `200`；第二条响应 `422`，`detail` 数组指出 `name` 字段缺失且 `type: missing`）
- 一句话：`BaseModel` 的类就是 DTO，字段注解既是类型又是校验规则（≈ Zod 的 `z.object`）；`Annotated[str, Field(min_length=1)]` 加约束（≈ `@IsString() @MinLength(1)`）；与 Zod 相反的是方向——Pydantic 从 class 生成 Schema，Zod 从 Schema 推导类型
- 🧪 试一试：把 `drug_id` 的 `min_length=1` 改成 `min_length=5`，再 POST 一个 2 位 `drug_id`，看 `422` 的 `detail` 里 `msg` 变成什么

**2.2 `Depends(get_db)`：函数级 DI，生成器依赖在响应后关闭**

- 代码：

```python
# notebook cell 2.2
from collections.abc import Iterator
from fastapi import Depends

def get_db() -> Iterator[str]:
    db = "会话已打开"
    print(db)
    try:
        yield db
    finally:
        print("会话已关闭")

@app.get("/drugs/{drug_id}")
def get_drug(drug_id: str, db: str = Depends(get_db)) -> dict[str, str]:
    return {"drug_id": drug_id, "db": db}

print(client.get("/drugs/D001").json())
```

- 输出：待 notebook 实际运行回填（预期先 `会话已打开`，随后响应 JSON，最后 `会话已关闭`——顺序在 `TestClient` 调用里可观察）
- 一句话：`Depends(get_db)` 就是 NestJS 的 `@Inject()`：FastAPI 在每次请求时调用 `get_db`，把 `yield` 出来的值注入路由参数；生成器在响应返回后继续执行到 `finally`，所以资源关闭不用手写；`dependency_overrides` 可以在测试时把它换成假实现
- 🧪 试一试：把 `try/finally` 删掉只留 `yield db`，再让路由里 `raise RuntimeError("boom")`，看「会话已关闭」是否不再打印（同「四」的坑 1）

**2.3 `lifespan`：启动 / 关闭成对出现**

- 代码：

```python
# notebook cell 2.3
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("启动：建连接池")
    yield
    print("关闭：释放连接池")

app2 = FastAPI(lifespan=lifespan)

@app2.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}

with TestClient(app2) as c:      # 用 with 才会触发 lifespan
    print(c.get("/health").json())
print("已退出 with")
```

- 输出：待 notebook 实际运行回填（预期 `启动：建连接池` → `{'status': 'ok'}` → `关闭：释放连接池` → `已退出 with`）
- 一句话：`lifespan` 是 `@asynccontextmanager` + `yield`：`yield` 前启动、后关闭，在同一个函数里成对出现——`@app.on_event` 已废弃；`with TestClient(app)` 会触发 lifespan，直接 `TestClient(app)` 不会
- 🧪 试一试：把 `with TestClient(app2) as c:` 改成 `c = TestClient(app2)`，看两行打印是否消失

**2.4 自定义异常处理器与中间件**

- 代码：

```python
# notebook cell 2.4
from fastapi import Request
from fastapi.responses import JSONResponse

class DrugNotFound(Exception):
    def __init__(self, drug_id: str) -> None:
        self.drug_id = drug_id

@app.exception_handler(DrugNotFound)
async def not_found_handler(request: Request, exc: DrugNotFound) -> JSONResponse:
    return JSONResponse(status_code=404, content={"error": "drug_not_found", "drug_id": exc.drug_id})

@app.middleware("http")
async def add_request_id(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Request-Id"] = "demo-1"
    return response

@app.get("/drugs/{drug_id}/strict")
def strict_get(drug_id: str) -> dict[str, str]:
    raise DrugNotFound(drug_id)

r = client.get("/drugs/D999/strict")
print(r.status_code, r.json(), r.headers.get("X-Request-Id"))
```

- 输出：待 notebook 实际运行回填（预期 `404 {'error': 'drug_not_found', 'drug_id': 'D999'} demo-1`）
- 一句话：`@app.exception_handler(自定义异常)` 把领域异常统一转成 JSON 响应（≈ NestJS 的 ExceptionFilter）；`@app.middleware("http")` 包住整个请求-响应过程（≈ Interceptor），加 header、记耗时都在这里
- 🧪 试一试：把 `X-Request-Id` 的值改成 `str(id(request))`，连续发两次请求看两次是否不同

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

- 改一改落地代码：给 `DrugCreate.name` 加 `Field(min_length=1, max_length=50)`，分别发空串和 51 字符的请求，看 `422` 的 `detail` 变化（答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 13 篇手写 ORM（对照）、第 18 篇 async、第 23 篇 `get_db`；`sqlalchemy[asyncio]` / `alembic` / `asyncpg`（降级 `aiosqlite`）；本地 PG 16 或 SQLite；预计 3.5 小时；notebook：`labs/python/notebooks/24-sqlalchemy-alembic.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run uvicorn druglabel_api.main:app --reload`

**开篇模式 C（框架篇）**

> 本篇讲 ORM 与迁移。MySQL 驱动 / 方言差异作对照小节；向量检索留阶段三；Redis 缓存留第 25 篇。

#### 一、从一个你已经会的问题开始

- 场景：`Drug` / `Instruction` / `Prescription` 要落库，有事务、有关系、有迁移——Node 里你会用 Drizzle（函数式 `select()`）或 Prisma（独立 schema 语言 + migrate）
- 你熟悉的代码：`db.select().from(drugs)`、`include: { instruction: true }`、`prisma migrate dev`

#### 二、逐个知识点跑通（4 个）

**2.1 `DeclarativeBase` + `Mapped[]`：一个注解同时是数据库列和 Python 类型**

- 代码：

```python
# notebook cell 2.1
from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

class Base(DeclarativeBase): ...

class Drug(Base):
    __tablename__ = "drugs"
    drug_id: Mapped[str] = mapped_column(String(20), primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    instruction: Mapped["Instruction | None"] = relationship(back_populates="drug")

class Instruction(Base):
    __tablename__ = "instructions"
    instruction_id: Mapped[str] = mapped_column(String(20), primary_key=True)
    drug_id: Mapped[str] = mapped_column(ForeignKey("drugs.drug_id"))
    indications: Mapped[str] = mapped_column(String(500), default="")
    drug: Mapped[Drug] = relationship(back_populates="instruction")

print(Drug.__table__.columns.keys())
print(Instruction.__table__.c.drug_id.foreign_keys)
```

- 输出：待 notebook 实际运行回填（预期 `['drug_id', 'name']`；第二行打印指向 `drugs.drug_id` 的外键对象）
- 一句话：`Mapped[str]` 是「Python 类型 + 可空性」的唯一来源，`mapped_column(...)` 补数据库侧的细节（长度、主键、外键）——一个注解干两件事，这是 2.0 相对 1.x 最大的改观；`relationship` 只声明关系、不建列，`back_populates` 双向配对（≈ Drizzle 的 `relations()`）
- 🧪 试一试：把 `drug_id: Mapped[str]` 改成 `Mapped[int]`，不改 `mapped_column(String(20))`，看 mypy 是否报错、SQLite 建表时又是什么类型（提示：运行时不强制，这正是第 09 篇说的红利）

**2.2 `async_sessionmaker`：`flush` 发 SQL，`commit` 才提交**

- 代码：

```python
# notebook cell 2.2
import asyncio
from sqlalchemy import select
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

engine = create_async_engine("sqlite+aiosqlite:///:memory:", echo=False)
SessionMaker = async_sessionmaker(engine, expire_on_commit=False)

async def main() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with SessionMaker() as s1:
        s1.add(Drug(drug_id="D001", name="阿莫西林胶囊"))
        await s1.flush()                      # 已发 INSERT，未提交
        async with SessionMaker() as s2:      # 另一个会话（≈ 另一个连接）
            print("flush 后另一个会话看到：", (await s2.execute(select(Drug))).scalars().all())
        await s1.commit()
        async with SessionMaker() as s2:
            print("commit 后另一个会话看到：", [d.name for d in (await s2.execute(select(Drug))).scalars()])

asyncio.run(main())
```

- 输出：待 notebook 实际运行回填（预期 `flush 后另一个会话看到： []`；`commit 后另一个会话看到： ['阿莫西林胶囊']`）
- 一句话：Session 是「工作单元」——`add` 只登记、`flush` 发 SQL 但不提交、`commit` 才真正落库；`expire_on_commit=False` 让提交后对象属性还能直接读（否则下一次访问要再发一次 SELECT）；同一个 Session 内同一主键始终是同一个 Python 对象（identity map）
- 🧪 试一试：把 `expire_on_commit=False` 去掉，在 `commit()` 之后直接读 `drug.name`，看是否触发一次额外的 SELECT（开 `echo=True` 观察）

**2.3 N+1 与 `selectinload`：异步下懒加载会直接报错**

- 代码：

```python
# notebook cell 2.3
from sqlalchemy import event
from sqlalchemy.orm import selectinload

count = 0
@event.listens_for(engine.sync_engine, "before_cursor_execute")
def _count(conn, cursor, statement, parameters, context, executemany):
    global count
    count += 1

async def load_all(preload: bool) -> int:
    global count
    count = 0
    stmt = select(Drug)
    if preload:
        stmt = stmt.options(selectinload(Drug.instruction))
    async with SessionMaker() as s:
        drugs = (await s.execute(stmt)).scalars().all()
        for d in drugs:
            _ = d.instruction        # 不预加载时这里每条各发一次 SQL
    return count

async def main2() -> None:
    async with SessionMaker() as s:
        for i in range(3):
            s.add(Drug(drug_id=f"D00{i}", name=f"药品{i}",
                       instruction=Instruction(instruction_id=f"I00{i}", drug_id=f"D00{i}")))
        await s.commit()
    print("不预加载 SQL 条数：", await load_all(False))
    print("selectinload 后 SQL 条数：", await load_all(True))

asyncio.run(main2())
```

- 输出：待 notebook 实际运行回填（预期 `不预加载 SQL 条数： 4`——`selectinload` 后 `2`；异步引擎下若不预加载直接访问 `d.instruction`，会抛 `MissingGreenlet`）
- 一句话：N+1 = 1 条列表查询 + 每行 1 条关联查询；`selectinload` 把关联数据用 1 条 `WHERE ... IN (...)` 一次取回，变成 2 条；异步 Session 不允许「访问属性时隐式发 SQL」，所以这个问题从「性能问题」升级成了「报错问题」——必须显式声明加载策略
- 🧪 试一试：把 `selectinload` 换成 `joinedload`，看 SQL 条数是否还是 2，以及返回的 `Drug` 列表是否有重复对象（提示：`joinedload` 用 JOIN，需要 `unique()` 去重）

**2.4 Alembic：autogenerate 能生成 `create_table`，却不认识「重命名」**

- 代码：

```bash
# 终端：在 labs/python/ 下（一次性初始化，之后只需 revision / upgrade）
uv add alembic
uv run alembic init migrations
# 改 migrations/env.py：target_metadata = Base.metadata，url 用 sqlite+aiosqlite 时走 async 模板

uv run alembic revision --autogenerate -m "init drugs and instructions"
uv run alembic upgrade head
```

```python
# notebook cell 2.4：对比迁移文件与真实表结构
from pathlib import Path

migration = sorted(Path("migrations/versions").glob("*.py"))[-1]
print(migration.name)
print("create_table" in migration.read_text(encoding="utf-8"))
```

- 输出：待 notebook 实际运行回填（预期打印迁移文件名，第二行 `True`——生成的迁移里含 `op.create_table("drugs", ...)` 与 `op.create_table("instructions", ...)`；终端 `upgrade head` 后 notebook 里 `select(Drug)` 能查到空表）
- 一句话：Alembic 把「模型定义」和「数据库现状」做 diff，`--autogenerate` 把差异写成 Python 迁移脚本，`upgrade head` 按顺序执行——迁移文件必须进仓库；因为它只比较表 / 列集合，重命名会被理解成「删 + 加」，手改成 `op.alter_column(..., new_column_name=...)` 才能保住数据
- 🧪 试一试：把 `Instruction.indications` 改名成 `indication_text`，再 `revision --autogenerate`，打开新迁移文件看它是 `drop_column` + `add_column` 还是 `alter_column`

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

- 改一改落地代码：把 `Instruction.drug` 的 `lazy` 改成 `"raise"`，再在查询里故意不加 `selectinload`，看报错信息（提示：这正是第 23 篇 `get_db` 依赖要配合的东西，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 18 篇 async、第 23 篇 `Depends`、第 12 篇 Protocol；`pymongo` / `redis`；本机无 Docker → 降级 `InMemoryStore`；预计 2.5 小时；notebook：`labs/python/notebooks/25-redis-mongo.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run uvicorn druglabel_api.main:app --reload`

**开篇模式 C（框架篇）**

> 本篇讲文档库与缓存。Redis 作为会话存储留第 26 篇；作为 ARQ broker 留第 27 篇。

#### 一、从一个你已经会的问题开始

- 场景：`/drugs/{id}` 第一次查询 50ms，希望第二次 5ms；多 worker 下定时任务要抢锁；接口要限流——Node 里你会 ioredis / node-redis
- 你熟悉的代码：`redis.set(key, val, "EX", 60)`、`SET NX PX` 锁、`INCR` + `EXPIRE` 限流

#### 二、逐个知识点跑通（4 个）

**2.1 `pymongo`：文档 CRUD、索引与聚合管道**

- 代码：

```python
# notebook cell 2.1：本机无 MongoDB 时先看文档结构与聚合表达式（有实例可换成 MongoClient）
doc = {
    "drug_id": "D001",
    "name": "阿莫西林胶囊",
    "manufacturer": "示例制药",
    "tags": ["抗生素", "胶囊"],
    "raw": {"indications": "用于敏感菌所致的感染", "dosage": "口服，一次 0.5g"},
}

print(doc["raw"]["indications"])
print(doc["tags"][0])
# 聚合管道：与 Node 里 collection.aggregate([...]) 完全同一套写法
pipeline = [
    {"$match": {"manufacturer": "示例制药"}},
    {"$group": {"_id": "$manufacturer", "count": {"$sum": 1}}},
    {"$sort": {"count": -1}},
]
print(pipeline[1]["$group"]["count"])
```

- 输出：待 notebook 实际运行回填（预期 `用于敏感菌所致的感染`、`抗生素`、`{'$sum': 1}`）
- 一句话：Mongo 的文档就是嵌套 dict——`doc["raw"]["indications"]` 直接取，不需要解引用；`pymongo` 是裸驱动，没有 Mongoose 那层 Schema（校验交给第 23 篇的 Pydantic）；索引用 `collection.create_index([("drug_id", 1)], unique=True)`，聚合管道与 Node 端 JSON 一字不差
- 🧪 试一试：把 `pipeline` 的 `$match` 去掉，思考 `$group` 的 `_id` 换成 `None` 会发生什么（提示：`None` 表示全表聚合成一条）

**2.2 `Protocol[Store]` 缓存与 TTL：本机无 Redis 也能跑，接口不变**

- 代码：

```python
# notebook cell 2.2
import asyncio
import time
from typing import Protocol

class Store(Protocol):
    async def get(self, key: str) -> str | None: ...
    async def set(self, key: str, value: str, ex: int) -> None: ...

class InMemoryStore:
    def __init__(self) -> None:
        self._data: dict[str, tuple[str, float]] = {}
    async def get(self, key: str) -> str | None:
        item = self._data.get(key)
        if item is None or item[1] < time.time():
            return None
        return item[0]
    async def set(self, key: str, value: str, ex: int) -> None:
        self._data[key] = (value, time.time() + ex)

store: Store = InMemoryStore()        # 有 Redis 时换成 RedisStore，调用方不变

async def demo() -> None:
    await store.set("drug:D001", "阿莫西林胶囊", ex=60)
    print(await store.get("drug:D001"))
    await store.set("drug:D002", "布洛芬", ex=0.01)   # 极短 TTL 演示过期
    await asyncio.sleep(0.05)
    print(await store.get("drug:D002"))

asyncio.run(demo())
```

- 输出：待 notebook 实际运行回填（预期 `阿莫西林胶囊`、`None`；接上 Redis 时 `RedisStore` 里 `SET key value EX ex`，`redis.asyncio.Redis` 的 API 与 ioredis 几乎同名）
- 一句话：`Store` 是 Protocol（第 12 篇）——只要方法签名对得上就满足类型，不用继承；内存版与 Redis 版实现同一个协议，业务代码只依赖 `Store`，所以本机没 Docker 也能把「缓存 → 过期 → 命中」的逻辑跑完；这就是「可替换依赖」的最小形态
- 🧪 试一试：给 `InMemoryStore` 加一个 `delete(key)` 方法，然后故意不写进 `Store` 协议，看 mypy 是否允许 `store.delete(...)` 调用（提示：协议之外的方法调不到）

**2.3 分布式锁：`SET NX PX` 一条命令 + Lua 比较 token 再删**

- 代码：

```python
# notebook cell 2.3：内存版模拟 SET NX PX 语义（有 Redis 时换成 redis.set(key, token, nx=True, px=30000)）
import asyncio


class MemoryLock:
    def __init__(self) -> None:
        self._owner: dict[str, str] = {}
    async def acquire(self, key: str, token: str, px_ms: int) -> bool:
        if key in self._owner:          # NX：已存在就失败
            return False
        self._owner[key] = token        # 一次写入，相当于 NX + PX 原子完成
        return True
    async def release(self, key: str, token: str) -> bool:
        if self._owner.get(key) != token:   # 比较 token 再删（Lua 版的等价逻辑）
            return False
        del self._owner[key]
        return True

lock = MemoryLock()

async def worker(name: str) -> None:
    ok = await lock.acquire("job:nightly", token=name, px_ms=30_000)
    print(f"{name} 拿到锁：{ok}")

async def demo_lock() -> None:
    await asyncio.gather(worker("A"), worker("B"))
    print("B 释放 A 的锁：", await lock.release("job:nightly", "B"))
    print("A 释放自己的锁：", await lock.release("job:nightly", "A"))

asyncio.run(demo_lock())
```

- 输出：待 notebook 实际运行回填（预期 `A 拿到锁：True`、`B 拿到锁：False`、`B 释放 A 的锁： False`、`A 释放自己的锁： True`）
- 一句话：加锁必须一条命令完成（`SET key token NX PX 30000`），不能 `SETNX` 完再 `EXPIRE`——中间崩溃就死锁；释放时必须校验 token，否则会删掉别人刚拿到的锁；Redis 里这两步用 Lua 脚本保证原子（`if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) end`）
- 🧪 试一试：让 `worker("A")` 拿锁后 `await asyncio.sleep(0.01)` 再释放，同时 `worker("B")` 拿锁失败后循环重试，看输出顺序（提示：这就是「抢锁 + 等待」的最小形态）

**2.4 限流：固定窗口计数，第 11 次触发 `429`**

- 代码：

```python
# notebook cell 2.4
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

class FixedWindowLimiter:
    def __init__(self, limit: int, window: int) -> None:
        self.limit, self.window = limit, window
        self._hits: dict[str, list[float]] = {}
    def allow(self, key: str) -> bool:
        now = time.time()
        hits = [t for t in self._hits.get(key, []) if now - t < self.window]
        if len(hits) >= self.limit:
            self._hits[key] = hits
            return False
        hits.append(now)
        self._hits[key] = hits
        return True

limiter = FixedWindowLimiter(limit=10, window=60)
app3 = FastAPI()

@app3.get("/drugs/{drug_id}")
def get_drug_limited(drug_id: str, request: Request) -> dict[str, str]:
    if not limiter.allow(request.client.host if request.client else "anon"):
        return JSONResponse(status_code=429, content={"detail": "too many requests"})
    return {"drug_id": drug_id}

from fastapi.testclient import TestClient
c3 = TestClient(app3)
codes = [c3.get("/drugs/D001").status_code for _ in range(11)]
print(codes[-3:])
```

- 输出：待 notebook 实际运行回填（预期 `[200, 200, 429]`——前 10 次 `200`，第 11 次 `429`）
- 一句话：固定窗口限流 = `INCR key` + 首次 `EXPIRE window`，超过阈值返回 `429`；Python 版用 `dict[str, list[float]]` 记录时间戳模拟；生产用 Redis 是因为多 worker 共享计数，进程内 dict 每个 worker 各算各的
- 🧪 试一试：把 `limit=10` 改成 `limit=3`，重跑看 `codes[-3:]` 变成什么（提示：`[200, 429, 429]`）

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

- 改一改落地代码：把 `InMemoryStore.set` 的 TTL 改成毫秒，看 `get` 是否在正确时间过期（提示：注意 `time.monotonic()` 的单位，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 23 篇 Depends、第 25 篇 Redis（会话 / 黑名单）；`pyjwt` / `argon2-cffi` / `python-multipart` / `websockets`；预计 3 小时；notebook：`labs/python/notebooks/26-jwt-sse-websocket.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run uvicorn druglabel_api.main:app --reload`

**开篇模式 C（框架篇）**

> 本篇讲认证与实时通信。LLM 流式输出留阶段二（本篇 SSE 内容用「模拟逐字输出说明书」）；CORS 中间件留第 27 篇。

#### 一、从一个你已经会的问题开始

- 场景：`/prescriptions` 要登录才能访问；`/instructions/{id}/stream` 要逐字推送；`/ws` 要双向通信——Node 里你会 `jsonwebtoken` + `bcrypt`、`res.write()` 手动 SSE、`ws` 库的事件回调
- 你熟悉的代码：`jwt.sign()` / `jwt.verify()`、`res.write("data: ...\n\n")`、`ws.on("message", ...)`

#### 二、逐个知识点跑通（4 个）

**2.1 `pyjwt` + `argon2-cffi`：签发、校验、哈希密码**

- 代码：

```python
# notebook cell 2.1
import time

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

SECRET = "dev-only-secret"
hasher = PasswordHasher()
ph = hasher.hash("Passw0rd!")
print(hasher.verify(ph, "Passw0rd!"))
try:
    hasher.verify(ph, "wrong")
except VerifyMismatchError as e:
    print("密码不匹配:", e)

token = jwt.encode({"sub": "u1", "exp": int(time.time()) + 60}, SECRET, algorithm="HS256")
print(jwt.decode(token, SECRET, algorithms=["HS256"])["sub"])

expired = jwt.encode({"sub": "u1", "exp": int(time.time()) - 1}, SECRET, algorithm="HS256")
try:
    jwt.decode(expired, SECRET, algorithms=["HS256"])
except jwt.ExpiredSignatureError as e:
    print("token expired:", e)
```

- 输出：待 notebook 实际运行回填（预期 `True`；`密码不匹配: ...`（`VerifyMismatchError` 不靠返回值判断）；`u1`；`token expired: Signature has expired`）
- 一句话：`jwt.encode/decode` 与 `jsonwebtoken` 一一对应，但 `algorithms=[...]` 必须显式给（不给就允许算法混淆攻击）；`exp` 由库自动校验，过期抛 `ExpiredSignatureError`——本项目 detail 就是「token expired」；密码永不存明文，`argon2-cffi` 的 `hash`/`verify` 是当前推荐（`passlib` 已停更，`python-jose` 有 CVE 历史）
- 🧪 试一试：把 `algorithms=["HS256"]` 换成 `algorithms=None` 或删掉这个参数，看是否直接抛 `DecodeError: It is required to specify which algorithms are allowed`

**2.2 `Depends(get_current_user)`：一行保护整条路由**

- 代码：

```python
# notebook cell 2.2
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.testclient import TestClient
from fastapi.security import OAuth2PasswordBearer

app_auth = FastAPI()
oauth2 = OAuth2PasswordBearer(tokenUrl="token")

async def get_current_user(token: str = Depends(oauth2)) -> str:
    try:
        return jwt.decode(token, SECRET, algorithms=["HS256"])["sub"]
    except jwt.ExpiredSignatureError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="invalid token")

@app_auth.get("/prescriptions")
def list_prescriptions(user: str = Depends(get_current_user)) -> dict[str, str]:
    return {"user": user}

ca = TestClient(app_auth)
print(ca.get("/prescriptions").status_code)
print(ca.get("/prescriptions", headers={"Authorization": f"Bearer {expired}"}).json())
print(ca.get("/prescriptions", headers={"Authorization": f"Bearer {token}"}).json())
```

- 输出：待 notebook 实际运行回填（预期 `401`；`{'detail': 'token expired'}`；`{'user': 'u1'}`）
- 一句话：`OAuth2PasswordBearer(tokenUrl="token")` 只负责从 `Authorization: Bearer` 头取 token（并在 `/docs` 里显示登录框），不做校验；`Depends(get_current_user)` 把「解析 + 校验 + 抛 401」封装成一个依赖，任何路由参数写上它就自动受保护——校验失败时业务代码一行都不用写
- 🧪 试一试：把 `except jwt.InvalidTokenError` 那一段删掉，用 `Bearer abc` 请求，看返回是不是变成 `500 Internal Server Error`

**2.3 `StreamingResponse`：异步生成器直接变成 SSE**

- 代码：

```python
# notebook cell 2.3
from collections.abc import AsyncIterator
from fastapi.responses import StreamingResponse

async def sse_lines(text: str, chunk: int = 4) -> AsyncIterator[str]:
    for i in range(0, len(text), chunk):
        yield f"data: {text[i:i + chunk]}\n\n"
        await asyncio.sleep(0.01)
    yield "data: [DONE]\n\n"

app_sse = FastAPI()

@app_sse.get("/instructions/{instruction_id}/stream")
async def stream_instruction(instruction_id: str) -> StreamingResponse:
    return StreamingResponse(sse_lines("用于敏感菌所致的感染"), media_type="text/event-stream")

cs = TestClient(app_sse)
with cs.stream("GET", "/instructions/D001/stream") as r:
    for line in r.iter_lines():
        if line:
            print(repr(line))
```

- 输出：待 notebook 实际运行回填（预期逐行 `'data: 用于敏感'`、`'data: 菌所致的'`、`'data: 感染'`、`'data: [DONE]'`；终端里用 `curl -N http://127.0.0.1:8000/instructions/D001/stream` 效果相同）
- 一句话：`yield` 一段、框架就发一段——不需要 Node 里的 `res.write()` + `flush`；SSE 报文格式就是 `data: xxx\n\n`（两个换行结尾），`media_type="text/event-stream"`；生产要加 `: ping\n\n` 心跳，否则 Nginx 60 秒无数据会断开
- 🧪 试一试：把心跳加进去——每 3 段插一次 `yield ": ping\n\n"`，再用 `curl -N` 观察收到的是注释行（`:` 开头客户端会忽略）

**2.4 WebSocket：一个 `async def` 里循环 `await` 收发**

- 代码：

```python
# notebook cell 2.4：服务端逻辑在这里，真实连接用 !uv run uvicorn ... 加 websocat 验证
from fastapi import WebSocket, WebSocketDisconnect

app_ws = FastAPI()

@app_ws.websocket("/ws")
async def ws_endpoint(websocket: WebSocket) -> None:
    await websocket.accept()
    try:
        while True:
            drug_id = await websocket.receive_text()
            for piece in ["药品", drug_id, "的说明书"]:
                await websocket.send_text(piece)
            await websocket.send_text("[DONE]")
    except WebSocketDisconnect:
        print("客户端断开，已取消")
```

- 输出：待终端验证（notebook 只写逻辑不建连接）。`!uv run uvicorn druglabel_api.main:app --reload` 后用 `websocat ws://127.0.0.1:8000/ws` 发 `D001`，依次收到 `药品`、`D001`、`的说明书`、`[DONE]`；Ctrl+C 断开后服务端打印「客户端断开，已取消」
- 一句话：没有 `ws.on("message")`——收到的每条消息就是 `await receive_text()` 的返回值，发就是 `await send_text()`，整个连接生命周期是一个 `while True` 循环；`WebSocketDisconnect` 是「对端关闭」的异常，用它做清理（≈ `ws.on("close")`）；SSE 单向用 HTTP、WebSocket 双向用协议升级，选型看「用户要不要中途插话」
- 🧪 试一试：把 `while True` 改成只处理一条消息就 `await websocket.close()`，再用 `websocat` 发两条，看第二条报什么（提示：`WebSocketDisconnect` 或连接已关闭）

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

- 改一改落地代码：给 `sse_lines` 加「客户端断开时停止生成」（提示：捕获 `asyncio.CancelledError` 后打印日志并 `raise`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 23~26 篇的 `druglabel_api`；`uvicorn[standard]` / `arq`（Redis 可降级）；预计 3 小时；notebook：`labs/python/notebooks/27-deploy-background-tasks.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run uvicorn druglabel_api.main:app --workers 2`

**开篇模式 C（框架篇）**

> 本篇讲部署与后台任务，是 1.3 产出物「处方 / 药品 API 服务」的收口篇。Kubernetes 部署留《13 前端运维》；OTel 可观测留阶段六。

#### 一、从一个你已经会的问题开始

- 场景：服务要跑在生产机器上，多进程、反代、HTTPS、后台任务、优雅停机——Node 里你会 PM2 cluster + Nginx + BullMQ
- 你熟悉的代码：`pm2 start app.js -i max`、Nginx `proxy_pass`、BullMQ `Queue.add()`

#### 二、逐个知识点跑通（4 个）

**2.1 `uvicorn --workers 2`：多进程 worker、健康检查与优雅停机**

- 代码：

```bash
# 终端：在 labs/python/ 下（Linux/macOS 可 kill -TERM；Windows 用 Ctrl+C 观察同一停机日志）
uv run uvicorn druglabel_api.main:app --workers 2
# 另一个终端：
curl http://127.0.0.1:8000/health
```

```python
# notebook cell 2.1：健康检查路由（放进 druglabel_api/main.py）
from fastapi import FastAPI

app_health = FastAPI()

@app_health.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
```

- 输出：待终端验证（notebook 只写路由）。启动日志打印 `Started parent process [pid]` 与两个 `Started server process [pid]`；`curl /health` 返回 `{"status":"ok"}`；发 `SIGTERM`（或 Ctrl+C）后日志出现 `Finished server process` 且在途请求完成才退出
- 一句话：`--workers 2` 是一个父进程 + 两个子进程，每个子进程各自跑一个事件循环、各自持有内存（所以进程内缓存 / 锁不共享——第 25 篇说的事）；优雅停机是 uvicorn 收到 `SIGTERM` 后停止接新连接、等在途请求结束再退；健康检查就是一条返回 `200` 的路由，给反代和编排系统探活用
- 🧪 试一试：把 `--workers 2` 改成 `--workers 4`，数一下启动日志里 `Started server process` 出现几次

**2.2 Nginx 反代：SSE 必须关缓冲、拉长读超时**

- 代码：

```nginx
# /etc/nginx/conf.d/druglabel.conf（本机无 Nginx 时只读配置，按注释逐行理解）
server {
    listen 80;
    server_name druglabel.local;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /instructions/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_buffering off;          # 不关：SSE 会被缓冲成一次性到达
        proxy_read_timeout 3600s;     # 默认 60s 无数据就断
        proxy_http_version 1.1;
        proxy_set_header Connection "";
    }
}
```

- 输出：待终端验证。`curl -N http://druglabel.local/instructions/D001/stream` 逐块收到 `data:` 行；把 `proxy_buffering off` 注释掉后同样命令变成等到结束才一次性输出
- 一句话：Nginx 默认缓冲上游响应、默认 60 秒读超时，这两条默认值对普通 JSON 是优化、对 SSE 是灾难——所以流式路由要单独一个 `location` 关缓冲、拉长超时；服务端配合每 15 秒发 `: ping\n\n` 心跳（第 26 篇）
- 🧪 试一试：把 `proxy_read_timeout` 改回 `60s`，让服务端每隔 20 秒发一次数据，算一算连接能撑多久（提示：60 秒无数据才断，有数据就重置计时）

**2.3 多阶段 Dockerfile：`uv sync --frozen --no-dev`**

- 代码：

```dockerfile
# labs/python/Dockerfile（本机无 Docker → 只读不构建）
FROM ghcr.io/astral-sh/uv:python3.13-bookworm-slim AS builder
WORKDIR /app
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev

FROM python:3.13-slim
WORKDIR /app
COPY --from=builder /app/.venv /app/.venv
COPY druglabel_api ./druglabel_api
ENV PATH="/app/.venv/bin:$PATH"
EXPOSE 8000
CMD ["uvicorn", "druglabel_api.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

- 输出：待终端验证（有 Docker 时 `docker build -t druglabel . && docker run -p 8000:8000 druglabel`，`curl /health` 返回 `{"status":"ok"}`）。本机无 Docker 时对照 `labs/python/pyproject.toml` 读即可
- 一句话：多阶段 = builder 阶段只负责装依赖、最终镜像只拷 `.venv` 和源码，镜像里没有编译工具链；`--frozen` 严格按 `uv.lock` 装（不重新解析），`--no-dev` 排除 ruff / mypy / pytest——生产镜像不该带开发工具
- 🧪 试一试：把 `--frozen` 删掉，想想 `pyproject.toml` 与 `uv.lock` 不一致时两种命令分别会怎样（提示：不带 `--frozen` 会静默重新解析并改写锁文件）

**2.4 `BackgroundTasks`：响应后执行，重启即丢——何时换 ARQ**

- 代码：

```python
# notebook cell 2.4
import asyncio
from fastapi import BackgroundTasks, FastAPI
from fastapi.testclient import TestClient

app_bg = FastAPI()

async def send_reminder(drug_id: str) -> None:
    print(f"开始：{drug_id}")
    await asyncio.sleep(0.01)
    print(f"完成：{drug_id}")

@app_bg.post("/drugs/{drug_id}/remind")
async def remind(drug_id: str, bg: BackgroundTasks) -> dict[str, str]:
    bg.add_task(send_reminder, drug_id)
    return {"queued": drug_id}

cb = TestClient(app_bg)
print(cb.post("/drugs/D001/remind").json())
```

- 输出：待 notebook 实际运行回填（预期 `{'queued': 'D001'}` 先打印，随后 `开始：D001`、`完成：D001`——响应先返回，任务在响应之后执行）
- 一句话：`BackgroundTasks` 是进程内的：响应发完在同一进程里跑，不落盘、不重试——进程重启 / 被 kill，没跑完的任务就消失了；要「至少跑一次」「重试」「跨 worker 调度」就得换 ARQ（asyncio + Redis，≈ BullMQ）
- 🧪 试一试：把 `send_reminder` 里加 `raise RuntimeError("boom")`，看客户端拿到的响应是否仍是 `200`（提示：后台任务异常不影响已发出的响应）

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

- 改一改落地代码：把「发送召回通知」改成一个 ARQ 任务，用 `arq worker` 启动独立 worker 并观察任务执行（提示：本机无 Redis 时 ARQ 实验改为读代码 + 讲解，BackgroundTasks 版本照跑，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 14 篇正则、第 19 篇 httpx；`beautifulsoup4` / `lxml` / `scrapy` / `playwright`；预计 3 小时；实验目录 `labs/python/`（全系列共用）；notebook：`labs/python/notebooks/28-crawler.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run python scripts/bs4_scraper.py`、`!uv run python scripts/playwright_demo.py`

**开篇模式 C（工具篇）**

> 本篇讲数据采集。Scrapy 只到「读懂并写最小 Spider」；分布式爬虫（scrapy-redis）了解；数据分析留第 29 篇。

#### 一、从一个你已经会的问题开始

- 场景：需要几份公开药品说明书页面做数据源——Node 里你会 `fetch` / `cheerio`、`puppeteer`
- 你熟悉的代码：`const $ = cheerio.load(html); $('.title').text()`、`page.waitForSelector()`

#### 二、逐个知识点跑通（3 个）

**2.1 httpx + BeautifulSoup：从本地 HTML 快照抽三列**

- 代码：

```python
# notebook cell 2.1
from pathlib import Path

from bs4 import BeautifulSoup

html = Path("data/drug_cards.html").read_text(encoding="utf-8")
soup = BeautifulSoup(html, "lxml")
cards = soup.select(".drug-card")
print(len(cards))
print([
    (c.select_one(".drug-name").get_text(strip=True),
     c.select_one(".drug-spec").get_text(strip=True),
     c.select_one(".drug-manufacturer").get_text(strip=True))
    for c in cards
][:2])
```

- 输出：待 notebook 实际运行回填（预期打印卡片数与前两条「商品名 / 规格 / 厂家」三元组；用 `httpx.get()` 抓线上页面拿到的 HTML 同样交给 `BeautifulSoup` 解析）
- 一句话：`BeautifulSoup(html, "lxml")` 要显式选解析器（`lxml` 比 `html.parser` 快），`select()` 就是 CSS 选择器（≈ `cheerio` / `querySelector`），`select_one()` 只取第一个；`get_text(strip=True)` 去标签、去首尾空白
- 🧪 试一试：把 `.drug-card` 改成 `.drug-name`，看 `select()` 返回的列表长度怎么变

**2.2 Scrapy 最小 Spider：引擎负责调度，Pipeline 负责去重**

- 代码：

```python
# labs/python/scrapy_mini/spiders/drugs.py（终端入口：!uv run scrapy crawl drugs -O out.json）
import scrapy


class DrugSpider(scrapy.Spider):
    name = "drugs"
    start_urls = ["http://localhost:8000/drugs"]

    def parse(self, response):
        for card in response.css(".drug-card"):
            yield {
                "name": card.css(".drug-name::text").get(),
                "spec": card.css(".drug-spec::text").get(),
            }


class DuplicatePipeline:
    def __init__(self) -> None:
        self.seen: set[str] = set()

    def process_item(self, item, spider):
        if item["name"] in self.seen:
            raise scrapy.exceptions.DropItem(f"重复：{item['name']}")
        self.seen.add(item["name"])
        return item
```

- 输出：待终端验证（未在 notebook 跑）。`scrapy crawl drugs` 的统计日志末尾有 `item_scraped_count`（通过管道条数）与 `item_dropped_count`（去重丢弃条数）
- 一句话：Spider 只写两件事——起点 `start_urls` 和怎么解析 `parse`；调度、去重、重试、并发全由引擎包办，这是「框架不是库」；`process_item` 抛 `DropItem` 即丢弃（≈ 手写爬虫里自己维护的 `seen` 集合）
- 🧪 试一试：在 `start_urls` 里把同一个 URL 写两遍，看 `item_dropped_count` 是否变成非 0（提示：去重时 `DuplicatePipeline` 记得在 `settings.py` 里启用）

**2.3 Playwright：等元素出现再取文本**

- 代码：

```python
# notebook cell 2.3
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.goto("http://localhost:8000/dynamic")
    page.wait_for_selector(".drug-name")
    print(page.locator(".drug-name").all_inner_texts()[:2])
    browser.close()
```

- 输出：待 notebook 实际运行回填（预期打印 JS 渲染后的商品名列表；同一 URL 用 `httpx` 直接请求拿不到，见「四」坑 1。「入口」里的 `scripts/playwright_demo.py` 是同一段逻辑的独立进程版）
- 一句话：`sync_playwright` 是同步 API，notebook 里直接用；异步场景换 `async_playwright()` 配 asyncio；`wait_for_selector` 自动等元素出现（≈ `puppeteer` 的 `waitForSelector`），代价是浏览器二进制的体积与启动时间
- 🧪 试一试：把 `wait_for_selector(".drug-name")` 这一行注释掉直接 `all_inner_texts()`，看是否拿到空列表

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

- 改一改落地代码：给 `bs4_scraper` 加 `robots.txt` 检查（提示：`urllib.robotparser.RobotFileParser().can_fetch("*", url)`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 28 篇产出的 CSV；`numpy` / `pandas` / `matplotlib` / `ipykernel`；预计 3 小时；notebook：`labs/python/notebooks/29-numpy-pandas.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 C（工具篇）**

> 本篇讲数据处理。可视化留第 30 篇；RAG 的 Embedding 矩阵运算在阶段三用 NumPy 做余弦（降级路径）。

#### 一、从一个你已经会的问题开始

- 场景：有 1 万条药品价格 / 厂家 / 剂型数据，要按厂家统计均价、按剂型分组计数——Node 里你会用 `Array.prototype.reduce` 或 lodash，数据量一大就慢
- 你熟悉的代码：`rows.filter(r => r.price > 100).map(r => r.manufacturer)`、`Object.groupBy()`

#### 二、逐个知识点跑通（4 个）

**2.1 ndarray 与向量化：100 万行求和，循环 vs `arr.sum()`**

- 代码：

```python
# notebook cell 2.1
import time

import numpy as np

arr = np.arange(1_000_000, dtype=np.float64)

t0 = time.perf_counter()
total_loop = sum(float(x) for x in arr)
t1 = time.perf_counter()
total_vec = arr.sum()
t2 = time.perf_counter()
print(f"循环：{t1 - t0:.4f}s 向量化：{t2 - t1:.4f}s")
print(total_loop == total_vec)
```

- 输出：待 notebook 实际运行回填（预期向量化比 `for` 循环快约 50 倍以上；两个结果相等打印 `True`）
- 一句话：`ndarray` 是连续内存 + 单一 dtype，循环在 C 层做（`arr.sum()` 一次算完）——JS 的 `TypedArray` 只省了类型检查，没有「整段塞进 C 里算」这一层
- 🧪 试一试：把 100 万改成 1000 万，看两行耗时分别怎么涨（提示：线性增长，但倍数基本不变）

**2.2 广播：小数组自动铺成大数组的形状**

- 代码：

```python
# notebook cell 2.2
import numpy as np

prices = np.array([[12.5, 18.0], [9.9, 15.0]])
markup = np.array([1.0, 1.1])
print(prices * markup)
```

- 输出：待 notebook 实际运行回填（预期 `[[12.5 19.8] [9.9 16.5]]`：第 2 列各乘 1.1，不需要先 `tile` / 复制）
- 一句话：广播规则一句话「形状从右往左对齐，某一维是 1 或缺失就自动展开」——JS 没有广播，想乘列得先 `map` 再展开；`loc` 按标签、`iloc` 按位置，两种索引在 2.3 的 DataFrame 里常用
- 🧪 试一试：把 `markup` 改成长度 3 的数组，看报错 `ValueError: operands could not be broadcast together with shapes`（提示：右端 2 与 3 对不上）

**2.3 Pandas 读 CSV 与 `groupby("manufacturer").agg(...)`**

- 代码：

```python
# notebook cell 2.3
import pandas as pd

df = pd.read_csv("data/drugs.csv")
print(df.head(3))
print(df.groupby("manufacturer")["price"].agg(["mean", "count"]).round(2))
```

- 输出：待 notebook 实际运行回填（预期前 3 行原始列，随后每个厂家的 `mean` / `count` 两列统计表）
- 一句话：`groupby` 是 split-apply-combine（先分桶、再每桶聚合、再拼回一张表）——`agg(["mean", "count"])` 就是 SQL 的 `SELECT manufacturer, AVG(price), COUNT(*) GROUP BY manufacturer`；`df.loc[mask, "price"]` 按标签改值、`df.iloc[3]` 按位置取第 4 行
- 🧪 试一试：把 `agg(["mean", "count"])` 改成 `agg(["mean", "max"])`，看列名与数值怎么变

**2.4 CoW 与链式赋值：`df[...][...] = 100` 为什么不生效**

- 代码：

```python
# notebook cell 2.4
import pandas as pd

df = pd.DataFrame({"name": ["阿莫西林胶囊", "布洛芬"], "price": [120.0, 80.0]})
df[df["price"] > 100]["price"] = 100
print("链式赋值后：", df["price"].tolist())
df.loc[df["price"] > 100, "price"] = 100
print("loc 赋值后：", df["price"].tolist())
```

- 输出：待 notebook 实际运行回填（预期 `链式赋值后： [120.0, 80.0]`、`loc 赋值后： [100.0, 80.0]`——链式中间结果是临时对象，pandas 3.0 起 Copy-on-Write 默认，链式赋值明确不生效）
- 一句话：要改值就一次写清「哪一行、哪一列」——`df.loc[行条件, 列名] = 值`；`df[...][...]` 是两步取值，改的是副本
- 🧪 试一试：把 `df.loc[...]` 那行换成 `df["price"].mask(df["price"] > 100, 100)`，看原表是否变（提示：`.mask()` 返回新对象，不改原表）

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

- 改一改落地代码：用 `df.merge` 把第 28 篇的 CSV 与一份「厂家 → 地区」映射表做左连接（提示：`how="left"`，与 SQL LEFT JOIN 对应，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 29 篇 Pandas；`matplotlib` / `pyecharts`；预计 2 小时；notebook：`labs/python/notebooks/30-visualization.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 C（工具篇）**

> 本篇讲 Python 侧出图。产品级图表由前端 ECharts / 生成式 UI 负责（阶段八）；前端专题「可视化」讲设计原则，本篇不重复。

#### 一、从一个你已经会的问题开始

- 场景：把第 29 篇的厂家统计表变成一张图——Node 里你会在前端用 ECharts（配置驱动：一个 option 对象）
- 你熟悉的代码：`echarts.init(el).setOption({ xAxis, series })`

#### 二、逐个知识点跑通（4 个）

**2.1 OO 风格画柱状图：`fig, ax = plt.subplots()` 出 `top10_manufacturers.png`**

- 代码：

```python
# notebook cell 2.1
import matplotlib.pyplot as plt
import pandas as pd

plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei"]
plt.rcParams["axes.unicode_minus"] = False

df = pd.read_csv("data/drugs.csv")
top = df["manufacturer"].value_counts().head(10)
fig, ax = plt.subplots(figsize=(8, 5))
ax.bar(top.index, top.values)
ax.set_title("厂家数量 Top 10")
ax.set_ylabel("药品数")
fig.tight_layout()
fig.savefig("top10_manufacturers.png", dpi=120)
print("已保存：top10_manufacturers.png")
```

- 输出：待 notebook 实际运行回填（预期打印 `已保存：top10_manufacturers.png`，notebook 里 `plt.imshow` 或 Cell 下方直接显示柱状图，中文标题与标签正常；不设 `rcParams["font.sans-serif"]` 则中文全方块，见「四」坑 1）
- 一句话：matplotlib 是「对象驱动」——`fig` 是整张画布、`ax` 是一个坐标系，所有绘制都调 `ax.bar(...)` 这类方法；不用 `plt.bar(...)` 全局快捷方式，是因为 `pyplot` 维护「当前 figure」全局状态，多次画图会叠在一起（见「四」坑 2）
- 🧪 试一试：注释掉 `fig.tight_layout()`，看 x 轴厂家名字是否与轴线重叠（提示：`tight_layout` 自动调边距）

**2.2 按数据关系选图表类型：折线 / 柱状 / 散点 / 饼图各管什么**

- 代码：

```python
# notebook cell 2.2
fig, axes = plt.subplots(1, 3, figsize=(12, 3))
axes[0].plot([1, 2, 3], [10, 20, 15])       # 随时间变化 → 折线
axes[0].set_title("折线：趋势")
axes[1].scatter([1, 2, 3], [10, 20, 15])     # 两个变量的关系 → 散点
axes[1].set_title("散点：相关性")
axes[2].pie([3, 5, 2], labels=["胶囊", "片剂", "颗粒"])  # 部分与整体 → 饼图
axes[2].set_title("饼图：占比")
fig.tight_layout()
```

- 输出：待 notebook 实际运行回填（预期并排三张小图：折线、散点、饼图各一张，标题可读）
- 一句话：选型只看一句话——随时间用折线、比大小用柱状、看两变量关系用散点、看占比用饼图（分类多于 5 个就别用饼图，改柱状）
- 🧪 试一试：把 `axes[2].pie([3, 5, 2], ...)` 改成 `axes[2].bar(["胶囊", "片剂", "颗粒"], [3, 5, 2])`，看饼图位置换成柱状图

**2.3 pyecharts：`Bar().add_xaxis().add_yaxis().render("price_trend.html")` 生成可交互 HTML**

- 代码：

```python
# notebook cell 2.3
from pyecharts.charts import Bar

bar = (
    Bar()
    .add_xaxis(["示例制药", "康宁制药", "恒通制药"])
    .add_yaxis("药品数", [12, 9, 7])
    .set_global_opts(title_opts={"text": "厂家药品数"})
)
bar.render("price_trend.html")
print("已生成：price_trend.html")
```

- 输出：待 notebook 实际运行回填（预期打印 `已生成：price_trend.html`，浏览器打开该文件有悬停提示、图例切换；notebook 里用 `bar.render_notebook()` 可直接内嵌显示）
- 一句话：pyecharts ≈ ECharts 的 Python 封装，链式调用最后 `render` 出「带 echarts option 的 HTML」；产品级交互图表仍由前端 ECharts 负责，Python 侧出图只用于分析阶段看结果与报告静态图
- 🧪 试一试：把 `.render("price_trend.html")` 换成 `.render_notebook()`，看是否直接在 notebook cell 里显示交互图

**2.4 对象驱动 vs 配置驱动：`fig` 对象 vs `Bar.dump_options()` 的 JSON**

- 代码：

```python
# notebook cell 2.4
import json
from pyecharts.charts import Bar

bar = Bar().add_xaxis(["A", "B"]).add_yaxis("n", [1, 2])
print(json.loads(bar.dump_options())["series"][0]["data"])
```

- 输出：待 notebook 实际运行回填（预期 `[1, 2]`——`dump_options()` 返回的就是 ECharts 的 option JSON）
- 一句话：matplotlib 是你逐笔调对象方法（`ax.bar` / `ax.set_title`）画出来；ECharts / pyecharts 是你交一份声明式配置（option JSON）让它画——心智方向相反；分工就是「交互产品图归前端 ECharts，分析报告图归 Python」
- 🧪 试一试：想想在 ECharts 里要「画折线 + 柱状混合」是改 `series[1].type` 还是换 `ax` 的方法（提示：配置驱动改一个字段就行）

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

- 改一改落地代码：把柱状图改成横向条形图并按数量排序（提示：`ax.barh` + `sort_values()`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 01 篇工具链、第 32 篇 pytest（建议学习顺序 32 → 31，写作编号不变）；预计 2.5 小时；实验目录 `labs/python/`（全系列共用）；notebook：`labs/python/notebooks/31-packaging-ci.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 C（工具篇）**

> 本篇讲 CI 与打包。语义化版本与 CHANGELOG 自动化不展开；私有 PyPI / 公司镜像只提一句。

#### 一、从一个你已经会的问题开始

- 场景：提交前自动 lint、推送后自动测试、打一个别人能 `npm install` 的包——Node 里你会 husky + lint-staged + GitHub Actions + `npm publish`
- 你熟悉的代码：`.husky/pre-commit`、`.github/workflows/ci.yml`、`npm publish`

#### 二、逐个知识点跑通（4 个）

**2.1 依赖分组与 `uv.lock`：`--dev` 装到哪、锁文件为什么要进版本库**

- 代码：

```bash
# 终端：在 labs/python/packaging/druglabel/ 下
uv add fastapi
uv add --dev ruff mypy pytest
uv lock --check          # 锁文件与 pyproject.toml 是否一致
```

```python
# notebook cell 2.1
import tomllib
from pathlib import Path

cfg = tomllib.loads(Path("pyproject.toml").read_text(encoding="utf-8"))
print(list(cfg["dependency-groups"]["dev"]))
print(cfg["project"]["dependencies"])
```

- 输出：待 notebook 实际运行回填（预期第一行打印 dev 组里的 `ruff` / `mypy` / `pytest` 等条目，第二行打印 `[project].dependencies` 里的运行依赖；`uv lock --check` 通过时退出码 0）
- 一句话：`[project].dependencies` 是运行时依赖（≈ `dependencies`），`[dependency-groups].dev` 是开发依赖（≈ `devDependencies`）——`uv add --dev` 写进后者；`uv.lock` 锁定整棵依赖树，必须进版本库，CI 里用 `uv sync --frozen` 只按它安装、不重新解析（见「四」坑 2）
- 🧪 试一试：把 `uv.lock` 改名后运行 `uv sync --frozen`，看报错提示（提示：`--frozen` 要求锁文件存在且与 `pyproject.toml` 一致）

**2.2 `.pre-commit-config.yaml`：提交前跑 ruff + ruff-format，拦截并自动修复**

- 代码：

```yaml
# labs/python/packaging/druglabel/.pre-commit-config.yaml
repos:
  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.6.9
    hooks:
      - id: ruff
        args: [--fix]
      - id: ruff-format
```

```bash
# 终端：在 labs/python/packaging/druglabel/ 下
uv add --dev pre-commit
uv run pre-commit install
git add . && git commit -m "demo"   # 提交一个有 lint 错误的文件
```

- 输出：待终端验证（不是 notebook cell 输出）。提交时 pre-commit 打印 `ruff` 失败并自动改写文件（`Fixed 1 error`），本次提交被拦下；重新 `git add` 后再提交即通过
- 一句话：`.pre-commit-config.yaml` 一个文件里同时做了 husky（钩子）+ lint-staged（只查暂存区文件）两件事，且每个 hook 都在自己隔离的环境里跑；`args: [--fix]` 让 ruff 直接修，修不了的才阻断提交
- 🧪 试一试：把 `args: [--fix]` 删掉，再提交一个同样的错误文件，看是否仍然拦截但不再自动改写

**2.3 `[project.scripts]` 入口点 + `py.typed`：把包打成能装的小包**

- 代码：

```toml
# labs/python/packaging/druglabel/pyproject.toml 关键两段
[project]
name = "druglabel"
version = "0.1.0"
requires-python = ">=3.13"
dependencies = ["fastapi"]

[project.scripts]
druglabel = "druglabel.cli:app"

[build-system]
requires = ["uv_build>=0.12,<0.13"]
build-backend = "uv_build"
```

```python
# notebook cell 2.3：检查产物与入口点
import zipfile
from pathlib import Path

whl = next(Path("dist").glob("*.whl"))
with zipfile.ZipFile(whl) as z:
    names = z.namelist()
    print(whl.name)
    print([n for n in names if n.endswith("entry_points.txt")])
    print([n for n in names if n.endswith("py.typed")])
```

- 输出：待 notebook 实际运行回填（预期打印 wheel 文件名，`entry_points.txt` 与 `py.typed` 都在压缩包里；先 `uv build` 产出 `dist/`）
- 一句话：`[project.scripts]` 声明「命令行命令 `druglabel` 指向 `druglabel.cli:app`」（≈ `package.json` 的 `bin`）；`py.typed` 是空文件标记「本包带行内类型」，没有它下游 mypy 会忽略本包注解（见「四」坑 1）
- 🧪 试一试：在包目录里运行 `uv build`，看 `dist/` 里是否同时生成 `.whl` 与 `.tar.gz`（提示：uv 先构建 sdist 再从 sdist 构建 wheel）

**2.4 CI 三步：`uv sync --frozen` → ruff → mypy → pytest**

- 代码：

```yaml
# labs/python/packaging/druglabel/.github/workflows/ci.yml（节选，完整版见「五」）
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

- 输出：待终端验证（推送分支后看 Actions 各 step 依次通过；本地可先同一串命令跑一遍：`uv sync --frozen && uv run ruff check . && uv run mypy src && uv run pytest --cov=druglabel`）
- 一句话：顺序固定 lint → format → type → test：前两步最快、失败最早，不浪费测试机时间；每步都是「同一套本地命令」，CI 只是换个地方跑——所以本地跑得通是前提
- 🧪 试一试：把 `uv sync --frozen` 改成 `uv sync`，想想 CI 上锁文件被静默改写的风险是什么（提示：见「四」坑 2）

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

- 改一改落地代码：给 CI 加一个 Python 3.14 矩阵，观察 mypy 是否报新问题（提示：`strategy.matrix.python-version: ["3.13", "3.14"]`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 08 篇异常、第 18 篇 async、第 23 篇 FastAPI；`pytest` / `pytest-asyncio` / `pytest-cov` / `pytest-mock` / `httpx`；预计 3 小时；notebook：`labs/python/notebooks/32-pytest.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇讲测试。契约测试留阶段二；hypothesis 属性测试只提一句。建议学习顺序 32 → 31。

#### 一、从一个你已经会的问题开始

- 场景：给 `clean_lines` 和 `/drugs` 写测试——Node 里你会 vitest 的 `beforeEach` / `afterEach`、`it.each`、`vi.mock`、`describe`
- 你熟悉的代码：`beforeEach(() => { db = createDb() })`、`it.each([[1, 2]])("...", (a, b) => {})`、`vi.spyOn(module, "fn")`

#### 二、逐个知识点跑通（4 个）

**2.1 `@pytest.fixture`：按名字注入、按作用域复用、`yield` 清理**

- 代码：

```python
# notebook cell 2.1（tests/conftest.py 的内容可直接贴进 notebook 演示）
import pytest


@pytest.fixture(scope="session")
def db_connection() -> object:
    conn = object()
    print(f"建连接 {id(conn)}")
    yield conn
    print("关闭连接")


@pytest.fixture
def sample_lines() -> list[str]:
    return ["  阿莫西林 ", "", "  布洛芬  "]


def test_a(db_connection: object, sample_lines: list[str]) -> None:
    assert len(sample_lines) == 3


def test_b(db_connection: object) -> None:
    assert db_connection is not None
```

- 输出：待 notebook 实际运行回填（预期 `pytest -s` 下 `建连接` 只打印一次（session 作用域）、`关闭连接` 在整组测试结束时打印一次；`sample_lines` 是 function 作用域，每个测试各拿一份新列表）
- 一句话：fixture 写在参数名里就自动注入（≈ `beforeEach` 但不需要手动调用），`scope="session"` 整个会话只建一次、`scope="function"` 每个测试一次；`yield` 之前是准备、之后是清理；`conftest.py` 里的 fixture 不用 import 就能给同目录所有测试用
- 🧪 试一试：把 `scope="session"` 改成 `scope="function"` 再跑 `pytest -s`，数一下 `建连接` 打印了几次

**2.2 `@pytest.mark.parametrize` + `assert` 重写：失败时告诉你差在哪**

- 代码：

```python
# notebook cell 2.2（tests/test_clean.py 的片段）
import pytest


@pytest.mark.parametrize(
    ("upper", "expected"),
    [(False, ["阿莫西林", "布洛芬"]), (True, ["阿莫西林".upper(), "布洛芬".upper()])],
)
def test_clean_lines(upper: bool, expected: list[str]) -> None:
    result = clean_lines(["  阿莫西林 ", "", "  布洛芬  "], upper=upper)
    assert result == expected
```

- 输出：待 notebook 实际运行回填（预期两条参数化用例；把 `expected` 改错后 pytest 打印带 `+` / `-` 的 diff，指出具体哪个元素不同，而不是只报 `AssertionError`）
- 一句话：`parametrize` 把一组组输入展开成多条用例（≈ `it.each`），报告里按参数组合命名；`assert x == y` 看着和普通断言一样，机制是 pytest 导入测试模块时重写 AST，失败时能 introspect 两边的值打出 diff
- 🧪 试一试：把第一条 `expected` 里的 `"布洛芬"` 改成 `"布洛芬片"`，看失败输出里 `+` / `-` 标出的是哪一项

**2.3 `monkeypatch.setattr` / `mocker.patch`：只打边界，不打内部函数**

- 代码：

```python
# notebook cell 2.3
import pytest


def test_normalize_is_called(monkeypatch: pytest.MonkeyPatch) -> None:
    calls: list[str] = []
    monkeypatch.setattr("druglabel.clean.normalize_line", lambda s: calls.append(s) or s)
    clean_lines(["  阿莫西林 ", "  布洛芬  "])
    assert len(calls) == 2
```

- 输出：待 notebook 实际运行回填（预期用例通过；去掉 `monkeypatch.setattr` 那行后若真调用到内部函数会失败或未记录调用）
- 一句话：`monkeypatch.setattr("模块路径.函数名", 替身)` 在测试期间临时替换属性、测试结束自动还原（≈ `vi.spyOn` / `vi.mock`）；`pytest-mock` 的 `mocker.patch` 是 `unittest.mock.patch` 的 fixture 包装；该打桩的是 HTTP / DB / 时间这类边界，不是内部函数（见「四」坑 1）
- 🧪 试一试：把 `monkeypatch.setattr` 的路径写成不存在的 `"druglabel.clean.nope"`，看报错是否直接指出找不到属性

**2.4 异步测试与覆盖率：`async def test_x` + `pytest --cov --cov-report=term-missing`**

- 代码：

```python
# notebook cell 2.4（pyproject.toml 里配 [tool.pytest.ini_options] asyncio_mode = "auto"）
import pytest


@pytest.mark.asyncio
async def test_health() -> None:
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://test"
    ) as client:
        resp = await client.get("/health")
    assert resp.status_code == 200
```

```bash
# 终端：在 labs/python/ 下
uv run pytest --cov=druglabel --cov-report=term-missing
```

- 输出：待终端验证（不是 notebook cell 输出）。`pytest` 跑完每个测试通过 / 失败；`--cov-report=term-missing` 在 Coverage 表里多一列 `Missing`，列出未覆盖的行号
- 一句话：pytest 本身不认识协程——要么每个测试加 `@pytest.mark.asyncio`，要么在配置里 `asyncio_mode = "auto"`（见「四」坑 2）；接口测试二选一：同步用 `TestClient`，真异步用 `httpx.AsyncClient` + `ASGITransport`；覆盖率报告看 `Missing` 列找漏测分支
- 🧪 试一试：把 `asyncio_mode = "auto"` 和 `@pytest.mark.asyncio` 都去掉，看 pytest 跳过该用例并给出什么警告（提示：`async def functions are not natively supported`）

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

- 改一改落地代码：给 `/drugs` 写一个接口测试，先用 `TestClient`，再换成 `httpx.AsyncClient` + `ASGITransport`（提示：异步版需要 `asyncio_mode = "auto"`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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

**前置准备**：第 14 篇 logging 初见、第 29 篇 NumPy（剖析对象）；`pydantic-settings` / `pyinstrument` / `py-spy`；预计 2.5 小时；notebook：`labs/python/notebooks/33-logging-config-profiling.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 C（工具篇）**

> 本篇讲可观测与调试，是 1.5 收口、阶段二前置。OpenTelemetry 链路追踪留阶段六；本篇只到「单进程剖析」。

#### 一、从一个你已经会的问题开始

- 场景：线上接口变慢、本地想断点、配置散落在环境变量里——Node 里你会 pino / winston、`dotenv` + zod、`debugger` / `node --inspect`、`node --cpu-prof` / clinic.js
- 你熟悉的代码：`logger.info({ reqId })`、`z.object({}).parse(process.env)`、`node --inspect`

#### 二、逐个知识点跑通（4 个）

**2.1 `dictConfig`：级别、格式、文件轮转一次配好**

- 代码：

```python
# notebook cell 2.1
import logging
from logging.config import dictConfig

dictConfig({
    "version": 1,
    "formatters": {
        "console": {"format": "%(levelname)s %(name)s: %(message)s"},
        "file": {"format": "%(asctime)s %(levelname)s %(name)s: %(message)s"},
    },
    "handlers": {
        "console": {"class": "logging.StreamHandler", "formatter": "console"},
        "file": {
            "class": "logging.handlers.RotatingFileHandler",
            "filename": "druglabel.log",
            "maxBytes": 1_000_000,
            "backupCount": 3,
            "formatter": "file",
            "encoding": "utf-8",
        },
    },
    "loggers": {"druglabel": {"level": "INFO", "handlers": ["console", "file"]}},
})
logging.getLogger("druglabel.clean").info("清洗完成：3 条说明书")
```

- 输出：待 notebook 实际运行回填（预期控制台一行简短格式 `INFO druglabel.clean: 清洗完成：3 条说明书`；同一行写进 `druglabel.log` 时多 `asctime` 时间戳与模块名；文件超过 1MB 时轮转为 `druglabel.log.1`）
- 一句话：`dictConfig` 用一个 dict 声明 logger / handler / formatter 三件套（≈ pino 的 transport + formatters 配置）；`getLogger("druglabel.clean")` 按点分层级，自动继承 `druglabel` 的配置；库代码只 `getLogger(__name__)`，处理器配置权属于应用（见「四」坑 1）
- 🧪 试一试：在 cell 末尾加一行 `logging.getLogger("druglabel.parse").info("解析完成")`，看它能不能沿用同一套 handler（预期可以，因为层级继承）

**2.2 `pydantic-settings`：环境变量 + `.env` + 类型校验，缺字段启动即失败**

- 代码：

```python
# notebook cell 2.2
from pydantic import ValidationError
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    database_url: str  # 必填：没有默认值
    log_level: str = "INFO"
    debug: bool = False


try:
    Settings(_env_file=None)  # 不读 .env 也没有环境变量 → 缺必填字段
except ValidationError as exc:
    print(exc.errors()[0]["loc"])

print(Settings(database_url="postgresql://localhost/druglabel", debug="1").debug)
```

- 输出：待 notebook 实际运行回填（预期首行 `('database_url',)`，随后 `True`——字符串 `"1"` 被转成 bool）
- 一句话：`BaseSettings` 把「环境变量 > `.env` > 默认值」合成一个带类型校验的对象（≈ `zod.parse(process.env)`）；必填字段不设默认，缺失或类型不对在启动时就抛 `ValidationError` 并指出字段名（见「四」坑 2）
- 🧪 试一试：把 `log_level: str = "INFO"` 改成 `log_level: int = 0`，重新运行看报错里的字段名与 `type` 是什么

**2.3 `breakpoint()` / pdb：断点、看变量、单步、放开跑**

- 代码：

```python
# notebook cell 2.3
def merge_dosage(lines: list[str]) -> str:
    dosage = ""
    for line in lines:
        breakpoint()  # 进入 pdb：p dosage / n / c
        dosage += line.strip()
    return dosage


merge_dosage(["每次 0.25g", "每日 3 次"])
```

- 输出：待 notebook 实际运行回填（预期停在第二行并出现 `(Pdb)` 提示符；`p dosage` 打印当前值，`n` 单步往下，`c` 跑到结束）
- 一句话：`breakpoint()` 是 `pdb.set_trace()` 的标准写法（≈ `debugger` / `node --inspect`），可用环境变量 `PYTHONBREAKPOINT=0` 全局关掉而不用改代码；`p <表达式>` 求值、`n` 下一行、`s` 进入函数、`c` 继续
- 🧪 试一试：在 `p dosage` 之后输入 `n` 再输入 `p dosage`，对比两次的值（预期第一次是 `""`，第二次已追加第一行）

**2.4 `cProfile` / `pyinstrument` / `tracemalloc`：先量再改**

- 代码：

```python
# notebook cell 2.4
import cProfile
import pstats

import pandas as pd


def analyze(path: str) -> pd.DataFrame:
    df = pd.read_csv(path)
    return df.groupby("manufacturer")["price"].agg(["mean", "count"])


cProfile.run("analyze('data/drugs.csv')", "stats.out")
pstats.Stats("stats.out").sort_stats("cumulative").print_stats(5)
```

```bash
# 终端：在 labs/python/ 下
uv run pyinstrument -o report.html scripts/profile_analyze.py
```

- 输出：待终端验证（不是 notebook cell 输出）。`print_stats(5)` 打出 `ncalls` / `tottime` / `cumtime` 表；`pyinstrument` 的 `report.html` 是可折叠调用树，展开后 `groupby` 相关帧的耗时占比排在最前（预期七成上下，随数据量浮动）
- 一句话：`cProfile` 按函数累计耗时采样、`pstats` 负责排序打印，适合「哪个函数慢」；`pyinstrument` 输出调用树，适合「慢在调用链的哪一层」；内存热点用 `tracemalloc`（`start()` → 跑代码 → `get_traced_memory()`）；线上进程用 `py-spy --pid` 采样，不改代码也不暂停进程（见「五」）
- 🧪 试一试：把 `sort_stats("cumulative")` 改成 `sort_stats("tottime")`，看排第一的函数换成了谁（`tottime` 不含子调用）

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

- 改一改落地代码：用 `tracemalloc` 对比 `list(read_lines(p))` 与生成器管道的峰值内存（提示：`tracemalloc.start()` → 跑代码 → `get_traced_memory()`，答案在 notebook 末 cell）

#### 六、小结、面试核心问与参考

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
| notebook 结构 | 按知识点数展开的六组 cell：标题与问题 → 知识点逐个跑通（每个知识点一个 markdown 标题 + 代码 cell + 输出说明 + 试一试单元格）→ 心智差异对照 → 踩坑（故意报错 + 修正）→ 落地 druglabel（含「改一改」题面）→ 小结与面试核心问；改一改的答案放最末 cell |
| 独立进程篇目 | 17、18、20、21、22~27、28（Playwright / Scrapy）：实现在 `scripts/*.py`，notebook 用 `!uv run python scripts/xxx.py` 驱动并捕获输出，避免 Windows spawn 卡在内核；这些篇目在 `**前置准备**` 的实验入口写明 `!uv run python scripts/xxx.py` |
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

*更新时间：2026-12-28（主线重构：七步闭环改六步——删除「六、动手验证与练习」独立章节，代码块按知识点穿插进「二、逐个知识点跑通（2~4 个）」，每个知识点固定「代码 / 输出 / 一句话 / 🧪 试一试」四行；原「要看见的三件事」逐条归位：概念演示进知识点「输出」、故意报错并入「四」、落地行为写进「五」落地代码后；notebook 路径与运行命令上移「前置准备」并补「入口」；原「试着改一改」改为「改一改落地代码」挂在「五」的代码块后；「七、小结」改为「六、」）｜ 2026-12-25（一致性修订：实验区统一为 `labs/python/` 单 uv 项目——第 02 篇落地改为 `scripts/hello.py`、第 20 篇 typer 改为 notebook 内直接调用、第 31 篇打包对象改为独立小包 `packaging/druglabel/`；总览表 notebook 列去掉多余的 `notebooks/` 前缀；「质量」行去掉 `src/` 表述）｜ 2026-12-24（阶段一大纲定稿并移入 `docs/plans/12 python-learning-series-outline.md`：33 篇——逐篇清点旧 Python 路线 01~04、05-01~03、06-01~03 的实际篇数，修正路线图「28 篇」的估算口径；子阶段归属按路线图不动，子阶段内部重排：06-01 最小工具链前移至第 01 篇、02-04 类型进阶放第 12 篇、02-06 正则标准库收口第 14 篇、02-05 对象模型 / GIL 衔接 1.2 放第 15 篇、04-03 数据库改以 PostgreSQL 为主、03-06 SMTP 改为「通知与定时任务」；每篇主线从旧五段式改为「七步闭环」——从一个你已经会的问题开始 → Python 的写法对照着跑一遍 → 心智差异对照 → 踩一次坑 → 为什么这样设计 + 落到 druglabel → 动手验证与练习 → 小结 / 面试 / 参考，并按篇目类型分 A 可迁移 / B 独有机制 / C 框架工具三种开篇模式；示例代码改为每篇一本 Jupyter notebook，落在 `labs/python/notebooks/`，入库但清除输出；`druglabel` 的函数与类在 notebook「落地」cell 里逐篇长大，产出物分散在 14 / 18 / 27 / 29 / 31~33 五处验收）*
