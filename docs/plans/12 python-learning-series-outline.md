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
- **每篇统一的分层递进主线**（详见下一节）：**开篇：终点图与问题 → 知识点 1..N（每点五层：定义 → 基本使用 → 高阶用法 → 注意事项 → 面试（简版））→ 线上 / 生产环境最佳用法 → 扩展 → 小结 → 面试核心问 → 参考**
- **三种开篇模式**：A 可迁移概念（JS/TS 代码 ↔ Python 代码并排）、B Python 独有机制（笨办法 ↔ Pythonic 并排）、C 框架 / 工具篇（先跑完整最小示例，再回头拆解）；每篇在总览表标注模式
- 独有形态：**同一个 `druglabel` 包逐篇长大**，**一篇一本 notebook**——1.1 的 15 篇在 notebook 的「落地」cell 里依次长出 `models` → `clean` → `io` → `errors` → `service` → `pipeline` → `decorators` → `typing_ext` → `orm` → `parse` → `cli` 一组函数与类；1.2 用它做并发管道，1.3 把它包成 `druglabel_api` 服务（`scripts/`），1.4 为它采集与分析数据，1.5 把它打成可安装包。读者能在 git log 里看见自己的成长
- 特色：每篇 3 个「面试核心问」，文章内按「💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例」展开；代码全部带类型注解并过 ruff + mypy；每篇一本 notebook 落 `labs/python/notebooks/`，固定「标题与问题 → 知识点逐个跑通（每点：定义 / 基本 / 高阶 / 注意 / 面试）→ 生产最佳用法 → 改一改答案 + 扩展 + 小结与面试」的 cell 结构；全阶段零 API 费用（无 LLM 调用）
- 示例模型约定：全系列复用 `Drug`（`drug_id` / `name` / `spec` / `form` / `manufacturer`）与 `Instruction`（`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一），1.3 追加 `Prescription` / `PrescriptionItem`；示例数据统一用 3~5 种常见非处方药，剂量数字一律「示例性」，不出现真实患者信息

### 每篇文章的通用主线（分层递进主线）

**为什么从「六步闭环」改成「分层递进」**：六步主线把「学什么」和「怎么读」压成同一套固定章节，暴露出三个问题——① 知识点是并列橱窗，每个知识点只给「最小代码 → 一句话」，没有「基本 → 高阶 → 注意」的纵深；② 「像但不一样」「踩一次坑」这类固定收容章节会打断叙事，坑与知识点的代码重复；③ 「为什么这样设计」「落地 druglabel」被压到文末一节，与前面知识点脱节。新主线改为**分层递进**：每个知识点内部按「概述 → 基本使用 → 高阶用法 → 注意事项 → 面试」五层讲透，最后用「线上 / 生产环境最佳用法」把各知识点收口成 druglabel 的产出物。

**篇章骨架（所有篇目固定，7 段）**：

| 段 | 回答的问题 | 固定内容 | 固定形态 |
|---|---|---|---|
| **一、开篇：终点图与问题** | 读完这篇 druglabel 会多会什么？在 JS/TS 里我已经会怎么写？ | 1 段场景（druglabel 里的问题）+ 1 个读者熟悉的 JS/TS 等价代码块 + `本篇终点图`：读完后能跑出什么（真实输出）+ 3 条学习目标复述 + 1 句边界（留给哪篇） | 2~3 段 + 1 个 TS 代码块 + 3 条目标 |
| **二、知识点 1 … N（N = 2~4）** | 每个知识点按「定义 → 会用 → 用深 → 不踩坑 → 面试怎么考」五层讲透 | 见下方「知识点内部的五层」 | 每个知识点：5 个 `#####` 小节，各 1 小段 + 1 个代码块 + 输出 + 🧪 试一试 |
| **三、线上 / 生产环境最佳用法** | 上面这些写法，生产里该怎么用？ | 3~5 条「场景 → 做法 → 一行代码/配置 → 为什么」+ 1 个带类型注解的完整代码块（本篇 druglabel 产出物）+ 实际输出 + 「改一改落地代码」练习（提示，答案在 notebook 末 cell） | 列表 + 1 个代码块 + 输出 + 练习 |
| **四、扩展** | 还没讲但相关、值得继续挖的有哪些？ | 3~5 条「名词 + 一句话 + 留给哪篇/去哪查」，每条不展开（原「边界说明」并入这里） | 列表 |
| **五、小结** | 这篇记住什么？ | 速记表（原「像但不一样」三栏表：可迁移 / 像但不同 / Python 独有）+ 3 条小结（动词开头、一行一条）+ 产出物 1 行 | 表格 + 列表 |
| **六、面试核心问** | 面试怎么问、怎么答？ | 3 问，按 `💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例` 展开（完整版；知识点内的简版只写「考点 + 一行答案 + 佐证代码」，并注明「完整答法见文末」） | 3 组问答 |
| **七、参考** | 去哪深入？ | 2~3 条参考地址（只留链接，正文不用 Markdown 链接）+ 系列导航（上一篇 / 下一篇预告） | 列表 |

**知识点内部的五层**（每个知识点固定五节，标题用问句）：

| 层 | 标题写法（示例） | 内容 | 形态 |
|---|---|---|---|
| **定义 / 概述** | `定义：str 与 bytes 是两种类型` | 1~2 句定义 + 1 段设计动机（为什么 Python 这样设计）+ 与 JS 的 1 句话定位 | 2~3 段，无代码或 1 行对照 |
| **基本使用** | `基本使用：encode / decode 怎么写` | 最小可运行代码（≤15 行）+ 真实输出 + 一句解释（JS 对照并排写在代码前后） | 代码 + 输出 + 🧪 试一试 |
| **高阶用法** | `高阶用法：errors 参数与 BOM` | 进阶但真实会用的写法：参数组合、边界值、与标准库配合 | 代码 + 输出 + 🧪 试一试 |
| **注意事项** | `注意事项：GBK / UTF-8 互解的坑` | 1~2 个坑：错误示例 → 真实 Traceback / 非预期输出 → 修正 → 一句原因 | 代码 + 输出 + 修正 |
| **面试（简版）** | `面试：str 和 bytes 有什么区别` | 1 句考点 + 1 行答案 + 1 个佐证代码块（或 notebook cell 引用）；末尾注 `（完整答法见文末「面试核心问」）` | 1 段 + 1 个代码块 |

**写作原则（10 条）**：

1. **每个知识点先概述后代码**：第一层永远是「定义 / 概述」（2~3 段），再进入「基本使用」代码。
2. **知识点按「读者写第一段代码时会遇到的顺序」排，不按官方文档目录排**；小节标题一律写成问句或动词短语（如「为什么读 Windows 记事本会炸」「字符串怎么切片和格式化」），不用「2.1 数字」这种名词编号标题。
3. **「基本使用」代码 ≤15 行、先看见输出再解释**；每个用法层紧跟 `🧪 试一试`（每知识点 1~2 条即可）。
4. **每个知识点都有「高阶用法」与「注意事项」两层**：高阶层给真实会用的进阶写法（不是冷门 API 罗列）；注意事项层给 1~2 个坑，**坑就地展开**，不再单列「踩一次坑」章节。
5. **知识点数量 2~4 个**，由 `**学习目标**` 的「能……；能……」分句确定；一个分句塞多个模块（如第 14 篇 6 个标准库）压成 3 个知识点，超出 4 个的进「四、扩展」。
6. **JS/TS 对照就地写**：每层的代码旁写 1 行 JS 等价写法（或「JS 里没有对应概念」），不再单独收一张表；速记表只在「五、小结」收拢一次，不引入新事实。
7. **「三、线上 / 生产环境最佳用法」是收口**：把各级知识点的最好写法合成 druglabel 的本篇产出物代码并跑出最终输出；「改一改落地代码」综合练习挂在这里。
8. **面试两处出现、不重复**：知识点内「面试（简版）」只给考点 + 一行答案 + 佐证代码；文末「六、面试核心问」给完整 `💬→✅→🎁→🔧` 三组。正文别的层里不再插面试块。
9. **独立进程篇目与终端 / HTTP 验证**（17、18、20、21、22~27、28 的 Scrapy / Playwright；23、25、26、27、31、32）：在「输出」块前注明 `!uv run python scripts/xxx.py` 或 `curl` / 终端执行，不伪造 notebook cell 输出。
10. **三种开篇模式**（表保留）：A 可迁移概念 → 开篇给 JS/TS 等价代码、知识点各层并排 JS↔Python；B Python 独有机制 → 开篇给「用 JS 思路硬写的笨办法」、各层并排笨办法↔Pythonic；C 框架 / 工具篇 → 第一个知识点「基本使用」先给完整可运行最小示例并跑起来（如打开 `/docs`）。

**三种开篇模式**（决定第一步、第二步怎么写）：

| 模式 | 第一步「你熟悉的代码」给什么 | 第二步知识点怎么给 | 适用篇目 |
|---|---|---|---|
| **A 可迁移概念** | 对应的 JS/TS 代码（读者已经会写） | 每个知识点给 JS/TS ↔ Python 同一功能的最小代码并排 | 02、03、04、05、06、07、08、09、14、19、26、32 |
| **B Python 独有机制** | 「没有这个机制时你会怎么写」——用 JS 思路硬写的冗长 Python | 每个知识点给冗长写法 ↔ Pythonic 写法并排（如手写 `Reverse` 类 ↔ `yield`） | 10、11、12、13、15、16、17、18、20、21、25 |
| **C 框架 / 工具篇** | 「在 NestJS / Drizzle / Vitest / PM2 里你怎么做同一件事」 | 第一个知识点「基本使用」先给完整可运行最小示例并跑起来（如先打开 `/docs` 看到效果），后续知识点才拆解 | 01、22、23、24、27、28、29、30、31、33 |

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
| 本文件 | 阶段一怎么讲 + 怎么练：33 篇细纲、分层递进主线、`druglabel` 增长路径、notebook 实验设计 |
| `05 node-fullstack-series-outline.md`、`09 miniprogram-series-outline.md`（同目录） | 对照来源：本阶段多处「FastAPI ≈ Hono + Zod」「SSE 与 Node 版逐项对照」的 TS 侧基准 |
| `10 frontend-ops-series-outline.md`（同目录） | 部署通用原理（Nginx / Docker / CI）的归属：第 27、31 篇只讲 Python 侧差异 |
| `docs/prompts/python-prompt.md` | 写作提示词：分层递进模板 + 知识点五层写法，与本文件「每篇文章的通用主线」保持同一段名 |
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
| 02 | 基础语法：缩进块、名字绑定与 `__name__` | 缩进即块、动态类型与名字绑定、运算符、输入输出、`if __name__ == "__main__"` | 1.1 基础语法 | A | `02-syntax-binding.ipynb` | ✅ 已写 |
| 03 | 数字、字符串与 `str` vs `bytes` | 数字类型、字符串方法、f-string、切片、`encode` / `decode`、UTF-8 与 Windows GBK | 1.1 数字与字符串 | A | `03-str-bytes.ipynb` | ✅ 已写 |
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

#### 一、开篇：终点图与问题

- 场景：接到「药品说明书助手」这个新项目，第一件事是建目录、装依赖、配 lint——在 Node 里你会 `pnpm init` + `pnpm add` + eslint + vitest，五分钟搞定。Python 里同样的事，命令一个都不一样
- 你熟悉的代码：`package.json` 的 `scripts` / `devDependencies`，以及 `pnpm install` 后的 `node_modules`
- 本篇终点图：读完后 `labs/python/` 是一个可运行的 uv 项目（`pyproject.toml` 四段基线 + `uv.lock` + `.venv/`），`uv run jupyter lab` 能打开并跑通 `01-toolchain.ipynb` 的第一个 cell（打印 `Hello, Python!`），ruff / mypy 基线各一条命令可查
- 学习目标复述：① 独立完成 `uv init` → `uv add` → ruff / mypy 基线 → `uv run jupyter lab` → 跑通第一个 notebook 的完整链路；② 说清 uv 与 venv / pip / poetry 的分工；③ 解释 `pyproject.toml` 与 `package.json` 的对应关系

#### 二、知识点 1：怎么从零建起一个能跑的 Python 项目

##### 定义

- uv 是 Python 的项目与依赖管理工具：`uv init` 建项目骨架，`uv add` 管依赖，`uv run` 在项目环境里执行命令——从建项目到跑通 notebook 是一条连续的命令链
- 为什么这样设计：Python 历史上 venv / pip / pip-tools / poetry / pipx 分散在五个工具里，uv 用 Rust 把它们合成一个，所以不需要 `activate`
- JS 对照：`uv init` ↔ `pnpm init`、`uv add` ↔ `pnpm add`、`uv add --dev` ↔ `pnpm add -D`、`uv run` ↔ `pnpm exec`

##### 基本使用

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

##### 高阶用法

- `uv run --with <包>` 临时把某个包加进这次运行、不写进 `pyproject.toml`；`uv sync --frozen` 严格按 `uv.lock` 同步环境，CI 里用它保证和本地一致
- 项目初始化时显式声明 Python 版本：`uv init --python 3.13` 把版本写进 `.python-version`，避免 CI 与本地跑在不同解释器上

```bash
# 终端：在 labs/python/ 下
# 临时跑一个没装进项目的工具，不污染 pyproject.toml
uv run --with httpx python -c "import httpx; print(httpx.__version__)"
# 严格按锁文件同步环境（CI 用，不允许改动 uv.lock）
uv sync --frozen
```

- 输出：待 notebook 实际运行回填（预期 第一条打印 httpx 的版本号；第二条输出 `Resolved ...` / `Audited ...` 且不改动 `uv.lock`）
- 🧪 试一试：把 `uv sync --frozen` 换成 `uv sync`，看终端是否允许更新 `uv.lock`

##### 注意事项

- 坑：在 notebook 里 `!pip install xxx`，包装到了全局 Python 而不是项目 `.venv`。修正：回到终端 `uv add xxx`，notebook 里只用 `!uv add xxx`（会先同步环境）。原因：`!` 开头的命令继承 kernel 的环境变量，而 `pip` 不认 uv 的锁文件

```bash
# 错误：在 notebook cell 里装包，装到全局 Python，不进 pyproject.toml
# !pip install httpx
# 正确：回到终端用 uv 装，或用 uv add（会先同步环境）
uv add httpx
```

##### 面试（简版）

- 考点：uv 的 `init` / `add` / `run` 分别对应 npm 生态里的什么，为什么 `uv run` 不用 `activate`
- 答案：`uv init` ↔ `pnpm init`、`uv add` ↔ `pnpm add`、`uv add --dev` ↔ `pnpm add -D`、`uv run` ↔ `pnpm exec`，但 `uv run` 会先同步环境再执行；环境在 `.venv/`，`uv run` 自动用它，不需要 `activate`
- 佐证代码：`uv add --dev ruff mypy ipykernel jupyterlab` 之后 `uv run jupyter lab` 打开浏览器，notebook 第一个 cell 打印 `Hello, Python!`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：怎么用一条命令查 lint、一条查类型

##### 定义

- ruff 是 lint + formatter（一个工具替代 flake8 + isort + black 的 lint 部分）；mypy 是静态类型检查器——两者都从项目第一天就位，`uv run` 前缀跑在项目环境里
- 为什么这样设计：ruff 一个工具替代 flake8 + isort + black 的 lint 部分；mypy 是类型检查器，Python 的类型注解不在运行时强制（为什么这是红利见第 09 篇）
- JS 对照：ruff 的 lint 角色 ≈ eslint，mypy 的类型检查角色 ≈ tsc（但 Python 的类型注解运行时不会校验）

##### 基本使用

- 代码：

```bash
# 终端：在 labs/python/ 下
uv run ruff check scripts notebooks
uv run mypy
```

- 输出：首次跑会报 `F541 f-string without any placeholders`（notebook 里把 `print("-" * 60)` 临时写成 `print(f"-"*60)` 可复现），改回后显示 `All checks passed!`；mypy 输出 `Success: no issues found in 1 source file`，只检查 `scripts/`
- 一句话：ruff 一个工具替代 flake8 + isort + black 的 lint 部分；mypy 是类型检查器，Python 的类型注解不在运行时强制（为什么这是红利见第 09 篇）
- 🧪 试一试：在 `scripts/` 里写一行 90 个字符的代码，看 ruff 是否报 `E501`（阈值来自 `[tool.ruff] line-length = 88`）

##### 高阶用法

- 两条检查用 `&&` 串起来当「提交前自检」，CI 里同样这么写；`--statistics` 按规则号聚合命中条数，定位最集中的问题
- `mypy` 默认只查 `scripts/`，想单独查某个文件时把路径传给它；ruff 的 `--fix` 与规则细节留第 31 篇

```bash
# 终端：在 labs/python/ 下
# 一次跑完 lint + 类型检查（CI 里常用这种串联）
uv run ruff check scripts notebooks && uv run mypy
# 只统计每类规则的命中条数，定位最集中的问题
uv run ruff check scripts notebooks --statistics
```

- 输出：待 notebook 实际运行回填（预期 两条命令都通过时依次输出 `All checks passed!` 与 `Success: no issues found in 1 source file`；`--statistics` 无命中时同样打印 `All checks passed!`）
- 🧪 试一试：把 `print(f"-"*60)` 临时写回 notebook 再跑 `uv run ruff check scripts notebooks --statistics`，看 `F541` 是否出现在统计里

##### 注意事项

- 注意：ruff 的检查范围要在命令里显式给出（`scripts notebooks`），漏掉 `notebooks` 时 notebook 里的 `F541` 不会被查出；mypy 同理只检查配置里列出的路径
- 不要用 `python -m ruff` / `python -m mypy` 绕过 `uv run`，那样用的是全局 Python（见知识点 3 的坑）

##### 面试（简版）

- 考点：ruff 与 mypy 各自负责什么，Python 的类型注解为什么「不强制」
- 答案：ruff 负责 lint + format（替代 flake8 / isort / black 的 lint 部分），mypy 负责静态类型检查；Python 的类型注解只给类型检查器看，运行时不会校验
- 佐证代码：`uv run ruff check scripts notebooks` 改回后输出 `All checks passed!`；`uv run mypy` 输出 `Success: no issues found in 1 source file`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：`uv run` 用的到底是哪个环境，`pyproject.toml` 里有什么

##### 定义

- `uv run` 用的是项目根下的 `.venv/`，不需要 `activate`；`pyproject.toml` 是 Python 项目的唯一配置入口，同时承担 `package.json` + eslint 配置 + tsconfig 的角色
- 为什么这样设计：`pyproject.toml` 同时承担 `package.json`（`[project]`）+ devDependencies（`[dependency-groups]`）+ eslint 配置（`[tool.ruff]`）+ tsconfig（`[tool.mypy]`）的角色；`uv.lock` ≈ `pnpm-lock.yaml`；uv 的环境在 `.venv/`，`uv run` 自动用它，不需要 `activate`
- JS 对照：`pyproject.toml` ≈ `package.json` + `.eslintrc` + `tsconfig.json` 三合一，`uv.lock` ≈ `pnpm-lock.yaml`，`.venv/` ≈ `node_modules/`

##### 基本使用

- 代码：

```bash
# 终端：在 labs/python/ 下
uv run python -c "import sys; print(sys.executable)"
```

- 输出：路径落在 `labs\python\.venv\Scripts\python.exe`（notebook 里用 `import ipykernel; print(ipykernel.__file__)` 印证路径落在 `.venv\Lib\site-packages\`）
- 一句话：`pyproject.toml` 同时承担 `package.json`（`[project]`）+ devDependencies（`[dependency-groups]`）+ eslint 配置（`[tool.ruff]`）+ tsconfig（`[tool.mypy]`）的角色；`uv.lock` ≈ `pnpm-lock.yaml`；uv 的环境在 `.venv/`，`uv run` 自动用它，不需要 `activate`
- 🧪 试一试：在 `labs/python/` 下运行 `python -m mypy`（不带 `uv run`），看是否报 `No module named mypy`

##### 高阶用法

- `uv pip list` 可以直接查项目环境里装了哪些包（不激活也能查）；`uv sync` 在 `pyproject.toml` 与 `uv.lock` 不一致时补齐环境
- notebook 里读 `pyproject.toml` 用标准库 `tomllib`（见「三」的落地代码），不需要额外装 `toml` 包

```bash
# 终端：在 labs/python/ 下
# 看当前项目环境里装了哪些包（不激活也能查）
uv pip list
# 按 pyproject.toml 同步环境（补齐缺失、移除多余）
uv sync
```

- 输出：待 notebook 实际运行回填（预期 `uv pip list` 列出 `ruff` / `mypy` / `jupyterlab` / `ipykernel` 等包；`uv sync` 输出 `Resolved ...` / `Audited ...`）
- 🧪 试一试：在 `uv pip list` 的输出里找 `ruff`，再对比 `uv run ruff --version`，确认是同一个环境

##### 注意事项

- 坑：在项目根目录直接 `python -m mypy`，用的是全局 Python 而不是项目环境。真实输出：`python.exe: No module named mypy`（明明 `uv add --dev mypy` 过）。修正：一律 `uv run`。原因：uv 的环境在 `.venv/`，不激活就不生效

```bash
# 错误：直接调全局 python，找不到项目里装的 mypy
python -m mypy
# 正确：一律走 uv run，它会用项目 .venv 并先同步环境
uv run mypy
```

##### 面试（简版）

- 考点：`uv run` 用的是哪个解释器、`pyproject.toml` 与 `package.json` 的对应关系
- 答案：`uv run` 自动使用项目根下的 `.venv/`，不需要 `activate`；`pyproject.toml` 同时承担 `package.json` + devDependencies + eslint 配置 + tsconfig 的角色，`uv.lock` ≈ `pnpm-lock.yaml`
- 佐证代码：`uv run python -c "import sys; print(sys.executable)"` 路径落在 `labs\python\.venv\Scripts\python.exe`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 新项目起步 → 用 uv 而不是手写 venv + pip → `uv init && uv add --dev ruff mypy ipykernel jupyterlab` → 环境、依赖、锁文件由一个工具管理
  - 任何命令入口 → 一律加 `uv run` 前缀 → `uv run ruff check scripts notebooks` → 不激活也能用项目 `.venv`，本地与 CI 一致
  - 装依赖 → 回到终端 `uv add`，不在 notebook 里 `!pip install` → `uv add httpx` → 包写进 `pyproject.toml` 与 `uv.lock`，可复现
  - 锁文件 → 提交 `uv.lock`、只忽略 `.venv/` → `.gitignore` 写 `.venv/` → `uv.lock` ≈ `pnpm-lock.yaml`，保证每个人装到同一组版本
  - 项目配置 → 集中在 `pyproject.toml` 四段 → `[project]` / `[dependency-groups]` / `[tool.ruff]` / `[tool.mypy]` → 一个文件替代 `package.json` + eslint + tsconfig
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

- 跑一下落地代码：在 notebook 里运行该 cell，依次打印 `path` / `name` / `deps` / `dev` / `ruff` / `mypy` 六行（输出待 notebook 实际运行回填）
- 改一改落地代码：把 `[tool.ruff] line-length` 改成 100，写一行 90 字符的代码，看 ruff 是否还报 `E501`（提示：改完要重新运行 cell，答案在 notebook 末 cell）

#### 四、扩展

- ruff 规则细节与 `--fix`、pre-commit：留第 31 篇
- mypy 严格模式（`strict = true`）：留第 12 篇
- CI 与打包（`[build-system]`、`uv build`）：留第 31 篇
- venv / pip / poetry 的历史与对比：Python 官方文档「虚拟环境和包」有完整说明，按需查
- JupyterLab 扩展与内核管理：`uv run jupyter lab` 起来后按需查官方文档

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 锁文件要提交（`uv.lock` ≈ `pnpm-lock.yaml`） | `pyproject.toml` 同时承担 `package.json` + eslint 配置 + tsconfig 的角色 | 学习项目可以不要 `src/` 和 `[build-system]`：只在 notebook 里写代码、不打包、不被别的项目 import 时，`pyproject.toml` 只承担配置入口的角色 |
| dev 依赖分组（`--dev`） | uv 不需要 `activate`——`uv run` 自动用项目环境 | `uv run` ≈ `pnpm exec` / `npx`，但是「先同步环境再运行」 |

- 小结：
  - 用 `uv init` 建项目、`uv add` 管依赖、`uv run` 替代 `activate`
  - 把 `pyproject.toml` 当作 Python 项目的唯一配置入口，四段基线从第一天就位
  - 用 ruff 管 lint + format、mypy 管类型，两者都用 `uv run` 前缀跑在项目环境里

**产出物**：`labs/python/`（可运行的 uv 项目 + ruff / mypy 基线 + 第一本 notebook）

#### 六、面试核心问

**面试核心问 1：uv 和 venv / pip / poetry 的区别是什么？为什么 uv 不需要激活虚拟环境？**

- 💬 面试官：uv 和 venv / pip / poetry 的区别是什么？为什么 uv 不需要激活虚拟环境？
- ✅ 标准答案：Python 历史上虚拟环境（venv）、装包（pip）、依赖锁定（pip-tools / poetry）、工具运行（pipx）分散在多个工具里；uv 用 Rust 把这些合并成一个命令——`uv init` 建项目、`uv add` 管依赖、`uv run` 在项目环境里执行。环境固定在项目根下的 `.venv/`，`uv run` 每次先同步环境再执行，所以不需要 `activate`
- 🎁 加分答案：`uv run` ≈ `pnpm exec`，但多了一步「先同步环境」；`uv init` 只生成 `pyproject.toml` 和 `.python-version`，`.venv/` 与 `uv.lock` 在首次 `uv add` / `uv run` 时才生成
- 🔧 真实案例：在项目根目录直接 `python -m mypy` 报 `python.exe: No module named mypy`，因为用的是全局 Python；改成 `uv run mypy` 就正常

**面试核心问 2：`pyproject.toml` 和 `requirements.txt` 有什么区别？`uv.lock` 为什么要提交？**

- 💬 面试官：`pyproject.toml` 和 `requirements.txt` 有什么区别？`uv.lock` 为什么要提交？
- ✅ 标准答案：`pyproject.toml` 是项目元数据 + 依赖 + 工具配置的唯一入口，同时承担 `package.json`（`[project]`）+ devDependencies（`[dependency-groups]`）+ eslint 配置（`[tool.ruff]`）+ tsconfig（`[tool.mypy]`）的角色；`requirements.txt` 只是一份依赖清单，放不下这些配置。`uv.lock` ≈ `pnpm-lock.yaml`，锁定每个包的精确版本，提交后每个人和 CI 装到的版本一致
- 🎁 加分答案：学习项目可以不要 `src/` 和 `[build-system]`——只在 notebook 里写代码、不打包、不被别的项目 import 时，`pyproject.toml` 只承担配置入口的角色
- 🔧 真实案例：落地代码用 `tomllib` 读本项目 `pyproject.toml`，一次打印出 `name` / `deps` / `dev` / `ruff` / `mypy` 五段内容，说明一个文件就装下了全部配置

**面试核心问 3：学习项目为什么可以不要 `src/` 和 `[build-system]`？什么时候必须加回来（被打包、被别的项目 import）？**

- 💬 面试官：学习项目为什么可以不要 `src/` 和 `[build-system]`？什么时候必须加回来（被打包、被别的项目 import）？
- ✅ 标准答案：`[build-system]` 只在「要把项目打成可安装的包」时才需要；学习项目只在 notebook 里写代码、不打包、不被别的项目 import，`pyproject.toml` 只承担配置入口的角色就够了。等模块要被 `apps/api` 或 `apps/agent` import、或者要发布成包时，才需要 `src/` 布局和 `[build-system]`
- 🎁 加分答案：ruff 和 mypy 的检查范围要显式给出（`uv run ruff check scripts notebooks`、`uv run mypy` 只查 `scripts/`），没有 `src/` 时更要靠命令参数把目录列全
- 🔧 真实案例：首次跑 `uv run ruff check scripts notebooks` 报 `F541 f-string without any placeholders`（`print(f"-"*60)`），改回 `print("-" * 60)` 后显示 `All checks passed!`

#### 七、参考

- uv 官方文档「Projects」：https://docs.astral.sh/uv/guides/projects/
- uv 官方文档「Using Jupyter within a project」：https://docs.astral.sh/uv/guides/integration/jupyter/
- ruff 官方文档「Tutorial」：https://docs.astral.sh/ruff/tutorial/

> 🔖 这是「Python 学习路线」的第 1 篇。下一篇预告：《基础语法：缩进块、名字绑定与 `__name__`》

---

### 第 02 篇：基础语法：缩进块、名字绑定与 `__name__`

**副标题**：Python 没有 `{}`，没有 `let` / `const`，变量只是「贴在对象上的名字」

**学习目标**：能读懂并写出缩进块、f-string、`input` / `print`；能解释「赋值是名字绑定而非拷贝」；能说清 `if __name__ == "__main__"` 的作用

**前置准备**：第 01 篇的工具链；预计 1.5 小时；notebook：`labs/python/notebooks/02-syntax-binding.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇只讲「写法差异」与第一个真正的心智差异（名字绑定）。可变对象、`is` vs `==` 的深挖留第 04 篇；模块机制留第 07 篇；`__name__` 在多进程里的硬要求留第 17 篇。

#### 一、开篇：终点图与问题

- 场景：CLI 要读入一份说明书文本、打印清洗前后的行数——在 Node 里你会 `const fs = require('fs')`、模板字符串、`if (process.argv[1] === __filename)`
- 你熟悉的代码：JS 的块用 `{}`、变量用 `let` / `const`、字符串用反引号
- 本篇终点图：读完后 `scripts/hello.py` 用 `if __name__ == "__main__"` 守卫入口——直接运行打印 `druglabel 0.1.0`、被 `import hello` 时沉默；对应 JS 的 `if (require.main === module) { main() }`
- 学习目标复述：① 读懂并写出缩进块、f-string、`input` / `print`；② 解释「赋值是名字绑定而非拷贝」；③ 说清 `if __name__ == "__main__"` 的作用

#### 二、知识点 1：没有花括号和反引号，Python 的代码块和字符串怎么写

##### 定义

- Python 用「冒号 + 缩进」表示代码块，字符串单双引号等价、没有反引号，插值用 f-string；缩进是语法的一部分而不是格式偏好
- 为什么这样设计：Python 的设计目标是「可读性优先」，缩进把「视觉结构」和「逻辑结构」强制合一，省掉 `{}` 与分号；代价是复制粘贴时容易破坏结构
- JS 对照：`{}` 代码块 ↔ 冒号 + 四空格缩进；反引号模板字符串 ↔ f-string 的 `{}`；`//` ↔ `#`

##### 基本使用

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

##### 高阶用法

- f-string 的调试写法 `f"{count=}"` 会把「表达式 = 值」一起打出来；格式说明符管小数位、千分位、对齐，三元表达式也能直接写在 `{}` 里
- `input()` 永远返回 `str`，拿到数字要自己 `int()` / `float()` 转换——这也是后面「类型转换」反复出现的点

```python
# notebook cell 2.1-高阶
count = 3
price = 12.5
print(f"{count=}")
print(f"{price:,.2f}")
print(f"{'胶囊' if count > 1 else '片剂'}")
```

- 输出：待 notebook 实际运行回填（预期 `count=3`；`12.50`；`胶囊`）
- 🧪 试一试：把 `f"{count=}"` 写成 `f"{count = }"`，看等号两边的空格是否被保留进输出

##### 注意事项

- 坑：混用 Tab 与空格缩进，真实报错 `TabError: inconsistent use of tabs and spaces in indentation`。修正：编辑器设为「Tab = 4 空格」，ruff 会自动查出

```python
# 错误：同一代码块里混用 Tab 与空格（肉眼看不出来）
# if count > 0:
# <Tab>    print("a")
# 正确：统一用 4 个空格，让编辑器把 Tab 转成空格
if count > 0:
    print("a")
```

##### 面试（简版）

- 考点：Python 为什么用缩进、混用 Tab 和空格会怎样
- 答案：缩进把「视觉结构」和「逻辑结构」强制合一，省掉 `{}` 与分号；同一代码块里混用 Tab 和空格会抛 `TabError: inconsistent use of tabs and spaces in indentation`
- 佐证代码：notebook cell 2.1 的 `if count > 0:` + 四空格 `print(f"共 {count} 行")`，去掉冒号即报 `SyntaxError`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：为什么 `b = a` 之后改 `b`，`a` 也会变

##### 定义

- Python 的赋值是「把名字贴到对象上」，不是「把值拷贝进容器」：`m = n` 只是让两个名字指向同一个对象，重新赋值只换该名字的指向，就地修改才会「两边一起变」
- 为什么这样设计：Python 的变量是「名字」，不是「容器」；不可变性由对象（`tuple` / `frozen`）而不是名字保证
- JS 对照：没有 `let` / `const` 的对应物——同一名字可以先后指向不同类型，也不需要 `const` 来阻止重新绑定

##### 基本使用

- 代码：

```python
# notebook cell 2.2
n = 1
m = n
m = "一"
print(n, m, type(n), type(m))
```

- 输出：待 notebook 实际运行回填（预期 `1 一 <class 'int'> <class 'str'>`）
- 一句话：`m = n` 只是让两个名字指向同一个对象，再给 `m` 赋值只换 `m` 的指向，`n` 不变；同一名字可以先后指向不同类型——可变对象就地修改时「两边一起变」的坑见本知识点「注意事项」
- 🧪 试一试：在 `m = "一"` 之前加一行 `print(n is m)`，确认两个名字确实指向同一个对象

##### 高阶用法

- 不可变对象（`int` / `str` / `tuple`）上的 `+=` 是「生成新对象再重新绑定」，所以看起来像拷贝；可变对象（`list` / `dict`）上的 `+=` 是就地修改，所有指向它的名字都会看到变化
- 判断两个名字是否指向同一个对象用 `is`（身份），判断值是否相等用 `==`（第 04 篇深挖）

```python
# notebook cell 2.2-高阶
n = 1
m = n
m += 1
print(n, m, n is m)

xs = [1, 2]
ys = xs
ys += [3]
print(xs, xs is ys)
```

- 输出：待 notebook 实际运行回填（预期 `1 2 False`；`[1, 2, 3] True`）
- 🧪 试一试：把 `ys = xs` 改成 `ys = xs.copy()` 再跑，看 `xs` 是否还是 `[1, 2]`

##### 注意事项

- 坑：`a = [1, 2]; b = a; b.append(3)` 然后 `print(a)` 看到 `[1, 2, 3]`。非预期输出：初学者以为 `b = a` 是拷贝。修正：`b = a.copy()` 或 `b = a[:]`。原因：赋值只复制「名字到对象」的绑定，不复制对象（第 04 篇深挖）

```python
a = [1, 2]
b = a
b.append(3)
print(a)          # [1, 2, 3]：b 和 a 指向同一个 list

c = a.copy()      # 或 c = a[:]
c.append(4)
print(a, c)       # [1, 2, 3] [1, 2, 3, 4]
```

##### 面试（简版）

- 考点：赋值是名字绑定还是拷贝；`b = a` 后修改 `b` 为什么 `a` 会变
- 答案：赋值只复制「名字到对象」的绑定，不复制对象；`b = a` 后两个名字指向同一个可变对象，就地修改会一起变，需要独立副本时用 `a.copy()` 或 `a[:]`
- 佐证代码：cell 2.2 的 `n = 1; m = n; m = "一"` 输出 `1 一 <class 'int'> <class 'str'>`，说明重新绑定不影响 `n`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：`if __name__ == "__main__"` 到底在做什么

##### 定义

- 每个模块都有一个 `__name__`：被直接运行时是 `"__main__"`，被 `import` 时是模块名；`if __name__ == "__main__":` 只在直接运行时执行入口逻辑
- 为什么这样设计：模块被 `import` 时顶层代码会执行一遍，入口逻辑放在 `__name__` 守卫里，才能让「直接运行」与「被 import」走不同分支
- JS 对照：`if __name__ == "__main__":` 就是 JS 里 `if (require.main === module)` 的写法

##### 基本使用

- 代码：

```python
# notebook cell 2.3
print(__name__)
```

- 输出：待 notebook 实际运行回填（预期 `__main__`）；`scripts/hello.py` 直接运行与 `import hello` 的差异见「三」落地代码后
- 一句话：`if __name__ == "__main__":` 就是 JS 里 `if (require.main === module)` 的写法——被 import 时不执行入口逻辑
- 🧪 试一试：把「三」落地代码里的 `if __name__ == "__main__":` 两行删掉，再在 notebook 里 `import hello`，看 `druglabel 0.1.0` 是否被打印出来

##### 高阶用法

- 用 `runpy.run_path(..., run_name="__main__")` 可以在 notebook 里模拟「直接运行」，对照普通 `runpy.run_path`（被 import 的身份）看同一个文件两种身份的输出差异
- 多进程（`spawn` 启动方式）在 Windows 上会重新 import 主模块，入口逻辑必须放进 `__name__` 守卫，否则子进程会递归启动（第 17 篇展开）

```python
# notebook cell 2.3-高阶：用 runpy 模拟两种身份跑同一个文件
import runpy

runpy.run_path("scripts/hello.py", run_name="__main__")  # 直接运行的身份：打印 druglabel 0.1.0
runpy.run_path("scripts/hello.py")                       # 被 import 的身份：什么都不打印
```

- 输出：待 notebook 实际运行回填（预期 第一次打印 `druglabel 0.1.0`，第二次不打印）
- 🧪 试一试：把 `scripts/hello.py` 里的 `if __name__ == "__main__":` 改成 `if True:` 再跑上面两行，看两次是不是都会打印

##### 注意事项

- 注意：`if __name__ == "__main__":` 守卫里的代码在 `import` 时不会执行，但模块顶层的赋值（如 `VERSION = "0.1.0"`）会照常执行——顶层只放定义与常量，副作用放进 `main()`
- 在 notebook 里 `import hello` 之后再改 `scripts/hello.py`，需要重新 import（或重启内核）才能看到变化

##### 面试（简版）

- 考点：`if __name__ == "__main__"` 是做什么的，被 import 时会执行吗
- 答案：`__name__` 在直接运行时是 `"__main__"`、被 import 时是模块名；守卫里的入口逻辑只在直接运行时执行，被 import 时不执行
- 佐证代码：cell 2.3 的 `print(__name__)` 输出 `__main__`；落地 `scripts/hello.py` 直接运行打印 `druglabel 0.1.0`、`import hello` 时沉默
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 脚本入口 → 永远放进 `if __name__ == "__main__":` 守卫 → `if __name__ == "__main__": main()` → 被 import、被多进程重新 import 时不会重复执行
  - 缩进 → 统一 4 空格、编辑器开启 Tab 转空格 → ruff format / ruff check 自动查出混用 → 避免 `TabError`
  - 需要独立副本 → 显式 `copy()` / `[:]` → `c = a.copy()` → 赋值只绑定名字，不复制对象
  - 函数要改外部状态 → 优先返回值，其次 `global` / `nonlocal` → `total = add(total, n)` → 副作用显式，便于测试
  - 输出文本 → 用 f-string 而不是 `+` 拼接 → `f"共 {count} 行"` → 不依赖隐式类型转换（`"2" + 2` 会报 `TypeError`）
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

- 跑一下落地代码：`!uv run python scripts/hello.py` 打印版本、`import hello` 时沉默（输出待 notebook 实际运行回填）
- 改一改落地代码：把 `main()` 改成接收一个命令行参数并打印（提示：`import sys; sys.argv[1]`，记得处理没有参数时的 `IndexError`，答案在 notebook 末 cell）

#### 四、扩展

- 可变对象与 `is` / `==` 的深挖：留第 04 篇
- 模块机制（`import` 路径、`__main__.py`）：留第 07 篇
- `__name__` 在多进程（`spawn`）里的硬要求：留第 17 篇
- 作用域规则（LEGB）：留第 06 篇
- `input()` 的返回值与类型转换：Python 官方文档「Python 速览」的输入输出一节，按需查

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| `+ - * /`、比较、`and` / `or` / `not` ↔ `&&` / `\|\|` / `!` | 没有 `let` / `const`——赋值即绑定，同一名字可先后指向不同类型 | 缩进是语法：一个缩进块就是一个作用块，混用 Tab 和空格会报 `TabError` |
| 单行注释 `#` ↔ `//` | 字符串单双引号等价；没有反引号，用 f-string | `__name__`：被直接运行时是 `"__main__"`，被 import 时是模块名 |

- 小结：
  - 用缩进而非花括号组织代码块，缩进统一 4 空格
  - 把赋值理解为「名字绑定到对象」而不是「拷贝进变量」
  - 用 `if __name__ == "__main__"` 保护入口

**产出物**：`scripts/hello.py`（`__name__` 守卫示例）

#### 六、面试核心问

**面试核心问 1：Python 的变量和 JS 的变量有什么本质区别？`b = a` 之后修改 `b`，`a` 为什么会变？**

- 💬 面试官：Python 的变量和 JS 的变量有什么本质区别？`b = a` 之后修改 `b`，`a` 为什么会变？
- ✅ 标准答案：Python 没有 `let` / `const`，变量是「贴在对象上的名字」——赋值只复制「名字到对象」的绑定，不复制对象本身，同一名字还能先后指向不同类型。`b = a` 之后两个名字指向同一个对象，对可变对象（`list` / `dict`）就地修改时两个名字都会看到变化；需要独立副本时写 `b = a.copy()` 或 `b = a[:]`
- 🎁 加分答案：不可变性由对象（`tuple` / `frozen`）保证，而不是由名字保证；`is` 比较身份、`==` 比较值，第 04 篇会展开
- 🔧 真实案例：`a = [1, 2]; b = a; b.append(3)` 之后 `print(a)` 输出 `[1, 2, 3]`；反过来 `n = 1; m = n; m = "一"` 输出 `1 一 <class 'int'> <class 'str'>`，`n` 不受影响

**面试核心问 2：Python 为什么用缩进？混用 Tab 和空格会怎样？**

- 💬 面试官：Python 为什么用缩进？混用 Tab 和空格会怎样？
- ✅ 标准答案：Python 的设计目标是「可读性优先」，用「冒号 + 缩进」把视觉结构和逻辑结构强制合一，省掉 `{}` 与分号。同一代码块里混用 Tab 与空格会抛 `TabError: inconsistent use of tabs and spaces in indentation`；代价是复制粘贴时容易破坏缩进结构
- 🎁 加分答案：编辑器设为「Tab = 4 空格」即可避免，ruff 的 `E101` / `W191` 系列规则会自动查出；缩进块同时就是一个作用块（作用域规则留第 06 篇）
- 🔧 真实案例：把 `if` 行末尾的冒号去掉再运行，报 `SyntaxError`，指向出错的那一行——缩进与冒号是语法的一部分，不是格式偏好

**面试核心问 3：`if __name__ == "__main__"` 是做什么的？被 import 时会执行吗？**

- 💬 面试官：`if __name__ == "__main__"` 是做什么的？被 import 时会执行吗？
- ✅ 标准答案：每个模块都有 `__name__`，被直接运行时是 `"__main__"`，被 `import` 时是模块名。`if __name__ == "__main__":` 守卫里的入口逻辑只在直接运行时执行，被 import 时不执行——等价于 JS 的 `if (require.main === module)`
- 🎁 加分答案：模块被 import 时顶层代码照样执行，所以顶层只放定义与常量（如 `VERSION = "0.1.0"`），副作用放进 `main()`；多进程 `spawn` 方式在 Windows 上会重新 import 主模块，入口没守卫会递归启动子进程（第 17 篇）
- 🔧 真实案例：`scripts/hello.py` 直接运行 `!uv run python scripts/hello.py` 打印 `druglabel 0.1.0`，`import hello` 时沉默；删掉守卫后 import 也会打印

#### 七、参考

- Python 官方文档 3.13（中文）「Python 速览」：https://docs.python.org/zh-cn/3/tutorial/introduction.html
- Python 官方文档 3.13（中文）「更多控制流工具」：https://docs.python.org/zh-cn/3/tutorial/controlflow.html

> 🔖 这是「Python 学习路线」的第 2 篇。上一篇：《环境与工具链：uv、ruff、mypy 与第一个 notebook》；下一篇预告：《数字、字符串与 `str` vs `bytes`》

---

### 第 03 篇：数字、字符串与 `str` vs `bytes`

**副标题**：JS 的 `string` 永远是文本，Python 有 `str` 和 `bytes` 两种——在 Windows 上不搞清编码，读一个中文说明书文件就会炸

**学习目标**：能区分 `int` / `float` 与 JS `number` 的差异；能熟练使用字符串方法、f-string、切片；能说清 `str` 与 `bytes` 的边界并正确处理 `encode` / `decode` 与 UTF-8 / GBK

**前置准备**：第 02 篇；预计 2 小时；notebook：`labs/python/notebooks/03-str-bytes.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 边界说明：本篇讲数字与字符串的写法差异，重点放 `str` / `bytes` 与编码。文件读写的完整 API 留第 07 篇；正则留第 14 篇。

#### 一、开篇：终点图与问题

- 场景：读一份 Windows 记事本保存的 GBK 编码说明书，Node 里 `fs.readFileSync(p, 'utf8')` 多半能猜对，Python 里 `open(p).read()` 直接乱码或报错
- 你熟悉的代码：JS 的 `string`、`indexOf`、`slice`、模板字符串；`Buffer` 是二进制但很少直接碰
- 本篇终点图：读完后 `druglabel/clean.py` 多出 `normalize_line` / `read_text` 两个函数，`normalize_line("  阿莫西林胶囊   0.25g-24粒 \n")` 跑出 `'阿莫西林胶囊 0.25g-24粒'`；对应 JS 写法 `line.trim().replace(/\s+/g, ' ').toLowerCase()`
- 学习目标复述：① 区分 `int` / `float` 与 JS `number` 的差异；② 熟练使用字符串方法、f-string、切片；③ 说清 `str` 与 `bytes` 的边界并正确处理 `encode` / `decode` 与 UTF-8 / GBK

#### 二、知识点 1：为什么在 Windows 上读说明书会炸

##### 定义

- `str` 是 Unicode 文本（码点序列），`bytes` 是字节序列——两者是两种类型，不能直接拼接或比较；文本进出的边界处必须显式 `encode` / `decode` 并写明编码
- 为什么这样设计：Python 3 的设计原则是「程序内部只处理 Unicode 文本，边界处显式编解码」，避免 Python 2 时代「字节和文本混用」的混乱
- JS 对照：JS 的 `string` 永远是 UTF-16 文本，没有 `bytes` 这种一等公民（只有 `Buffer` / `Uint8Array` 另起炉灶），编码问题被隐藏了

##### 基本使用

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
- JS 对照：`Buffer.from("说明书", "utf8")` / `buf.toString("utf8")`
- 🧪 试一试：把 `gbk.decode("gbk")` 改成 `gbk.decode("utf-8")`，看抛什么错

##### 高阶用法

- `errors=` 参数：`decode(..., errors="replace")` 把非法字节替换成 `�`，`errors="ignore"` 直接丢掉；默认 `strict` 直接抛 `UnicodeDecodeError`
- 不确定编码时先 `open(p, "rb").read()` 拿到原始 `bytes` 再试解码，比猜 `encoding` 更可靠

```python
# notebook cell 2.3-高阶
raw = "说明书".encode("gbk")
print(raw.decode("utf-8", errors="replace"))
print(raw.decode("utf-8", errors="ignore"))
print(raw.decode("gbk"))
```

- 输出：待 notebook 实际运行回填（预期 `replace` 出现 `�`；`ignore` 丢掉非法字节；`gbk` 还原 `说明书`）
- 🧪 试一试：把 `errors="replace"` 改成 `errors="strict"`，看报错原文

##### 注意事项

- 坑 1：`"说明书".encode("utf-8").decode("gbk")` 得到乱码 `璇存槑涔`；或者打开 GBK 文件时报 `UnicodeDecodeError: 'utf-8' codec can't decode byte 0xd2 in position 0: invalid continuation byte`。修正：`open(path, encoding="gbk")` 或统一转存为 UTF-8。原因：Windows 默认编码是 GBK，Python 3.15 之前 `open()` 不写 `encoding` 就用系统默认

```python
# 错误：不写 encoding，用系统默认编码（Windows 是 gbk）
open("instruction.txt").read()
# 正确：显式指定编码
open("instruction.txt", encoding="gbk").read()
```

##### 面试（简版）

- 考点：`str` 与 `bytes` 的区别、什么时候需要 `encode` / `decode`
- 答案：`str` 是 Unicode 文本、`bytes` 是字节序列，两者不能直接拼接；文本进出的边界处要显式编码——读文件写 `encoding="utf-8"`，网络传输用 `encode` / `decode`
- 佐证代码：`"说明书".encode("utf-8")` 输出 `b'\xe8\xaf\xb4\xe6\x98\x8e\xe4\xb9\xa6'`、长度 9；`encode("gbk")` 长度 6
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：字符串怎么切片、查找与格式化

##### 定义

- Python 的 `str` 是不可变的 Unicode 码点序列：索引、切片、`in`、`len()`、`strip()` 都不修改原串，而是返回新串
- 为什么这样设计：不可变字符串可以安全地共享与哈希（能作 dict 的键），也避免了 JS 里「字符串是原始值却像对象」的别扭
- JS 对照：`s.length` ↔ `len(s)`、`s.slice(1, 4)` ↔ `s[1:4]`、`s.includes('x')` ↔ `'x' in s`、`s.trim()` ↔ `s.strip()`；插值 `${}` ↔ f-string 的 `{}`

##### 基本使用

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

##### 高阶用法

- 步长与负索引：`s[::-1]` 倒序、`s[::2]` 隔一个取一个、`s[-1]` 最后一个字符
- 格式说明符：`f"{12.5:.2f}"` 保留两位小数、`f"{name:>8}"` 右对齐、`f"{name!r}"` 调 `repr`
- 常用方法：`split()` / `join()` / `replace()` / `startswith()` / `find()` / `partition()`

```python
# notebook cell 2.2-高阶
name = "阿莫西林胶囊"
print(name[::-1], name[::2], name[-1])
print(f"{12.5:.2f}", f"{name:>8}")
print("a,b,c".split(","), "-".join(["a", "b", "c"]))
```

- 输出：待 notebook 实际运行回填（预期 `囊胶林西莫阿`；`12.50`；`['a', 'b', 'c'] a-b-c`）
- 🧪 试一试：把 `name[::-1]` 改成 `name[1:]` 看结果

##### 注意事项

- 坑 2：`"2" + 2` 报 `TypeError: can only concatenate str (not "int") to str`，而不是 JS 的 `"22"`。修正：`"2" + str(2)` 或 `int("2") + 2`。原因：Python 不做隐式类型转换

```python
print("2" + 2)        # TypeError: can only concatenate str (not "int") to str
print("2" + str(2))   # 22
print(int("2") + 2)   # 4
```

##### 面试（简版）

- 考点：Python 字符串的不可变性与常用方法
- 答案：`str` 不可变，所有方法返回新串；`len` / 切片 / `in` / `strip` / f-string 是 JS 对应 API 的一一映射
- 佐证代码：`"  阿莫西林胶囊  ".strip()` 得到 `'阿莫西林胶囊'`，`len` 为 6
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：整数和浮点数为什么和 JS 不一样

##### 定义

- Python 的 `int` 是任意精度整数（想多大就多大），`float` 是 IEEE 754 双精度浮点；JS 的 `number` 两者合一，整数只有 53 位精度
- 为什么这样设计：`/` 永远返回 `float`、`//` 才是整除（向下取整），避免 `1 / 2 == 0` 这类整数除法陷阱
- JS 对照：`2 ** 100` 在 JS 里是 `1.2676506002282294e+30`，Python 给出精确的 31 位整数

##### 基本使用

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

##### 高阶用法

- 金额 / 剂量比较用 `decimal.Decimal`（十进制精确），浮点比较用 `math.isclose()`；`%` 与 `divmod()` 一次拿到商和余数

```python
# notebook cell 2.1-高阶
from decimal import Decimal
import math

print(Decimal("0.1") + Decimal("0.2"))
print(math.isclose(0.1 + 0.2, 0.3))
print(divmod(7, 3))
```

- 输出：待 notebook 实际运行回填（预期 `0.3`；`True`；`(2, 1)`）
- 🧪 试一试：用 `Decimal("0.1") + Decimal("0.2") == Decimal("0.3")` 看结果

##### 注意事项

- `0.1 + 0.2 == 0.3` 为 `False`（IEEE 754 二进制浮点误差）；金额 / 剂量比较用 `Decimal` 或 `math.isclose`，不要用 `==`

##### 面试（简版）

- 考点：`/` 与 `//` 的区别、`int` 的精度
- 答案：`/` 永远返回 `float`，`//` 是向下取整的整除；`int` 是任意精度，`float` 是 IEEE 754 双精度
- 佐证代码：`1 / 2` 输出 `0.5`，`1 // 2` 输出 `0`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 读外部文本文件 → 永远显式写 `encoding` → `open(path, encoding="utf-8")` → 系统默认编码随平台变化（Windows 是 GBK）
  - 读不确定编码的旧文件 → 先读 `bytes` 再试解码 → `open(path, "rb").read().decode("gbk")` → 避免静默乱码
  - 清洗一行说明书文本 → `strip()` + 正则合并空白 + `lower()` → `re.sub(r"\s+", " ", line.strip()).lower()` → 下游按空白切分才稳定
  - 金额 / 剂量比较 → `Decimal` 或 `math.isclose` → `Decimal("0.1") + Decimal("0.2") == Decimal("0.3")` → 浮点 `==` 不可靠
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

- 跑一下落地代码：`normalize_line("  阿莫西林胶囊   0.25g-24粒 \n")` 输出 `'阿莫西林胶囊 0.25g-24粒'`；空行返回 `''`
- 改一改落地代码：给 `read_text` 加一个 `errors="replace"` 参数，看读坏文件时是乱码还是报错（提示：思考什么时候该 `replace`，什么时候该直接报错，答案在 notebook 末 cell）

#### 四、扩展

- `codecs`：更底层的编解码 API（`codecs.open`、编码注册表），留给按需查官方文档
- BOM 与 `utf-8-sig`：Windows 记事本保存 UTF-8 时可能带 BOM，用 `encoding="utf-8-sig"` 读掉
- 文件读写的完整 API（`pathlib`、`with`、`errors` 细节）：留第 07 篇
- 正则（`re.sub` 的完整用法）：留第 14 篇
- `decimal` / `fractions` / `math` 的数值细节：留第 29 篇 NumPy 之前按需查

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 字符串不可变；索引、切片、拼接 | Python 的 `str` 是 Unicode 码点序列，没有「字符编码」概念；JS 字符串是 UTF-16 码元 | `bytes` 是独立的字节序列类型，`str` 和 `bytes` 不能直接拼接（`TypeError`） |
| `Number` 是浮点，Python 有任意精度 `int` | `/` 永远返回 `float`，`//` 才是整数除法 | `encode` / `decode` 必须显式：文本进出的边界处要写 `encoding="utf-8"` |

- 小结：
  - 区分 `str`（文本）与 `bytes`（字节），边界处显式 `encode` / `decode`
  - 打开文本文件永远写 `encoding="utf-8"`（Windows 旧文件是 `gbk`）
  - 记住 `/` 返回 `float`、`//` 返回 `int`，浮点比较用 `Decimal` 或 `math.isclose`

**产出物**：`druglabel/clean.py`（`normalize_line` / `read_text`）

#### 六、面试核心问

**面试核心问 1：`str` 和 `bytes` 有什么区别？什么时候需要 `encode` / `decode`？**

- 💬 面试官：`str` 和 `bytes` 有什么区别？什么时候需要 `encode` / `decode`？
- ✅ 标准答案：`str` 是 Unicode 文本（码点序列），`bytes` 是字节序列；两者不能直接拼接或比较，必须通过 `encode`（文本 → 字节）和 `decode`（字节 → 文本）转换，并显式指定编码（UTF-8 / GBK）。读文件写 `encoding="utf-8"`、网络收发与哈希摘要输入处都需要显式编解码
- 🎁 加分答案：Python 3 刻意把两者分开，程序内部统一用 `str`、只在边界处编解码；`len(str)` 是码点数、`len(bytes)` 是字节数——UTF-8 下一个中文占 3 字节、GBK 占 2 字节，所以 `len("说明书".encode("utf-8")) == 9`、`len("说明书".encode("gbk")) == 6`
- 🔧 真实案例：读 Windows 记事本保存的说明书文件时 `open(p).read()` 乱码，改成 `open(p, encoding="gbk")` 后正常——问题不在读文件，在边界处没写明编码

**面试核心问 2：Windows 上读中文文件乱码，怎么排查和修复？**

- 💬 面试官：Windows 上读中文文件乱码，怎么排查和修复？
- ✅ 标准答案：先确认文件编码（记事本「另存为」看编码 / 用 `open(p, "rb").read()` 看字节特征），再在 `open()` 里显式写 `encoding="gbk"` 或 `"utf-8"`；读坏了会抛 `UnicodeDecodeError`，乱码则是用错编码解出来的。长期做法是统一转存 UTF-8 并在代码里永远写 `encoding`
- 🎁 加分答案：`errors="replace"` 能把非法字节换成 `�` 让程序不中断，但数据已损坏；`errors="ignore"` 更隐蔽，生产里应让错误显式暴露。Python 3.15 起 `open()` 默认改用 UTF-8（PEP 686），旧代码依赖系统默认编码会失效
- 🔧 真实案例：`"说明书".encode("utf-8").decode("gbk")` 得到乱码 `璇存槑涔`；`open(p, encoding="utf-8")` 读 GBK 文件报 `UnicodeDecodeError: 'utf-8' codec can't decode byte 0xd2 in position 0: invalid continuation byte`

**面试核心问 3：Python 的 `/` 和 `//` 有什么区别？`"2" + 2` 会怎样？**

- 💬 面试官：Python 的 `/` 和 `//` 有什么区别？`"2" + 2` 会怎样？
- ✅ 标准答案：`/` 永远返回 `float`（`1 / 2 == 0.5`），`//` 是向下取整的整除（`1 // 2 == 0`、`-1 // 2 == -1`）；`"2" + 2` 抛 `TypeError: can only concatenate str (not "int") to str`，Python 不做隐式类型转换，要写 `"2" + str(2)` 或 `int("2") + 2`
- 🎁 加分答案：`int` 是任意精度，`2 ** 100` 输出精确的 31 位整数（JS `number` 只有 53 位整数精度，超出就丢精度）；`float` 是 IEEE 754 双精度，`0.1 + 0.2 == 0.3` 为 `False`，金额 / 剂量比较用 `decimal.Decimal` 或 `math.isclose`
- 🔧 真实案例：`0.1 + 0.2` 输出 `0.30000000000000004`；剂量比较写成 `if dose == 0.3` 会漏判，改用 `Decimal`

#### 七、参考

- Python 官方文档 3.13（中文）「Unicode HOWTO」：https://docs.python.org/zh-cn/3/howto/unicode.html
- Python 官方文档 3.13（中文）「Python 速览」：https://docs.python.org/zh-cn/3/tutorial/introduction.html
- Python 官方文档 3.13（中文）「内置类型 · 文本序列类型」：https://docs.python.org/zh-cn/3/library/stdtypes.html#text-sequence-type-str

> 🔖 这是「Python 学习路线」的第 3 篇。上一篇：《基础语法：缩进块、名字绑定与 `__name__`》；下一篇预告：《容器、推导式与 dataclasses》

---

### 第 04 篇：容器、推导式与 dataclasses

**副标题**：JS 用 `Array` + `Object` 打天下，Python 有四种容器——选错一种，性能和可读性都差一截

**学习目标**：能根据「有序 / 无序、可变 / 不可变、是否去重」选对 list / tuple / dict / set；能写列表 / 字典 / 集合推导式；能用 `collections`、`enum`、`@dataclass` 建模药品数据并说清 dataclass 与 Pydantic 的边界

**前置准备**：第 03 篇；预计 2.5 小时；notebook：`labs/python/notebooks/04-containers-dataclasses.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇讲容器选型与数据建模。可变默认参数的坑留第 06 篇；`__eq__` / `__hash__` 的契约留第 13 篇；Pydantic 留第 23 篇。

#### 一、开篇：终点图与问题

- 场景：说明书里有「适应症列表」「规格键值对」「厂家集合」，还要一个 `Drug` 对象——在 Node 里你会用数组、对象字面量、`Set`，以及 interface / class
- 你熟悉的代码：`const tags = ['a', 'b']`、`const spec = { size: '24粒' }`、`new Set()`、`interface Drug { ... }`
- 本篇终点图：读完后 `druglabel/models.py` 多出 `DosageForm`（`StrEnum`）、`Drug`、`Instruction` 三个类型，`Drug("D001", ...)` 不用手写 `__init__` / `__repr__` 就能实例化和打印；对应 JS 里写 `interface Drug { ... }` + 构造函数
- 学习目标复述：① 按「有序 / 无序、可变 / 不可变、是否去重」选对 list / tuple / dict / set；② 写列表 / 字典 / 集合推导式；③ 用 `collections`、`enum`、`@dataclass` 建模药品数据并说清 dataclass 与 Pydantic 的边界

#### 二、知识点 1：四种容器怎么选，tuple 到底什么时候用

##### 定义

- Python 有四种内置容器：list（有序可变）、tuple（有序不可变、可哈希）、dict（键值映射、保序）、set（去重、O(1) 成员检测）——按「需要什么操作」选
- 为什么这样设计：list（有序可变）、tuple（有序不可变、可哈希）、dict（键值映射、保序）、set（去重、O(1) 成员检测）——按「需要什么操作」选，不像 JS 只有两个
- JS 对照：list ≈ `Array`、dict ≈ `Object`（但 key 可以是任意可哈希对象）、set ≈ `Set`；tuple 在 JS 里没有对应物

##### 基本使用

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

##### 高阶用法

- `dict.fromkeys` 去重且保持顺序（比 `set` 更常用，因为下游要稳定顺序）；set 支持 `&` / `|` / `-` 集合运算；tuple 可以解包成多个名字
- 需要「可哈希的只读序列」当 dict 键或放进 set 时用 tuple，list 会直接报 `TypeError: unhashable type: 'list'`

```python
# notebook cell 2.1-高阶
tags = ["otc", "解热", "otc"]
print(list(dict.fromkeys(tags)))          # 去重且保持顺序
print({"otc", "解热"} & {"解热", "处方药"})  # set 交集

point = ("阿莫西林", "0.25g")
name, spec = point                         # tuple 解包
print(name, spec)
```

- 输出：待 notebook 实际运行回填（预期 `['otc', '解热']`；`{'解热'}`；`阿莫西林 0.25g`）
- 🧪 试一试：把 `point` 从 tuple 换成 list 再当 dict 的键用，看报什么错

##### 注意事项

- 坑：`matrix = [[0] * 3] * 3` 然后改 `matrix[0][0]`，发现三行全变。非预期输出。修正：`[[0] * 3 for _ in range(3)]`。原因：`* 3` 复制的是「同一个内层 list 的引用」

```python
matrix = [[0] * 3] * 3        # 三行是同一个 list 的引用
matrix[0][0] = 1
print(matrix)                 # [[1, 0, 0], [1, 0, 0], [1, 0, 0]]

matrix = [[0] * 3 for _ in range(3)]   # 每行独立
matrix[0][0] = 1
print(matrix)                 # [[1, 0, 0], [0, 0, 0], [0, 0, 0]]
```

##### 面试（简版）

- 考点：list 与 tuple 的区别；tuple 里的元素能不能改
- 答案：list 有序可变，tuple 有序不可变、可哈希、可作 dict 键；tuple 本身不可变，但元素如果是可变对象（如 list），元素的内容仍可修改
- 佐证代码：cell 2.1 的 `set(tags)` 去重得到 `{'otc', '解热'}`；`t = tuple(tags); t[0] = "x"` 会抛 `TypeError`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：为什么一行推导式能替代 `map` + `filter`

##### 定义

- 推导式用一行表达式构造 list / dict / set：`[x for x in arr if cond]`，读起来是「对每个元素做什么、满足什么条件」
- 为什么这样设计：把「map + filter」压缩成一行，且比 `map()` 更可读
- JS 对照：`arr.map(...).filter(...)` ↔ `[x for x in arr if cond]`；dict / set 推导式同理

##### 基本使用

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

##### 高阶用法

- 多重 `for` 可以展平嵌套列表；生成器表达式 `(...)` 不建中间列表，适合传给 `sum()` / `any()` 这类聚合函数
- 推导式里还能放条件表达式（`a if cond else b`），但嵌套超过两层就该拆成普通循环

```python
# notebook cell 2.2-高阶
rows = [["片剂", "胶囊"], ["胶囊", "颗粒"]]
print([form for row in rows for form in row])          # 展平
print([n for n in range(10) if n % 2 == 0][:3])
print(sum(n for n in range(10)))                        # 生成器表达式，不建列表
```

- 输出：待 notebook 实际运行回填（预期 `['片剂', '胶囊', '胶囊', '颗粒']`；`[0, 2, 4]`；`45`）
- 🧪 试一试：把 `sum(n for n in range(10))` 改成 `sum([n for n in range(10)])`，用 `sys.getsizeof` 对比两者占用的内存

##### 注意事项

- 注意：推导式是「先建整个结果」，数据量大时用生成器表达式；带副作用的循环（写文件、调接口）不要塞进推导式
- dict 推导式里同名键会覆盖，别用它做「累加」——要累加用普通循环或 `Counter`

##### 面试（简版）

- 考点：推导式的写法与适用场景；和 `map` / `filter` 的关系
- 答案：`[x for x in arr if cond]` 等价于 `arr.map(...).filter(...)`，dict / set 推导式同理；推导式建整个结果，数据量大或要流式处理时用生成器表达式
- 佐证代码：cell 2.2 输出 `[2, 4, 6, 8]` / `{1: 1, 2: 4, 3: 9, 4: 16}` / `{0, 1}`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：不写 `__init__` 怎么建模一个 `Drug`

##### 定义

- `@dataclass` 自动生成 `__init__` / `__repr__` / `__eq__`，只建模不校验类型；`StrEnum` 限制取值范围；`Counter` / `defaultdict` / `deque` 是标准库给 list / dict 的补强
- 为什么这样设计：Python 没有对象字面量，`@dataclass` 让「纯数据类」不用手写 `__init__`；它不校验类型，校验是 Pydantic 的事
- JS 对照：`interface Drug { ... }` + 手写构造函数 ↔ `@dataclass class Drug:`；`enum` ↔ `StrEnum`；运行时校验（zod / io-ts）↔ Pydantic

##### 基本使用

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

##### 高阶用法

- `dataclasses.replace` 基于已有实例生成新实例（改一个字段、其余沿用）；`asdict` 把实例转成嵌套 dict，方便写日志或喂给 JSON
- `StrEnum` 是 `str` 的子类，成员可以直接和字符串比较、直接拼进 f-string

```python
# notebook cell 2.3-高阶
from dataclasses import asdict, replace

d = Drug("D001", DosageForm.CAPSULE)
d2 = replace(d, drug_id="D002")
print(d2)
print(asdict(d2))
print(DosageForm.CAPSULE == "胶囊")
```

- 输出：待 notebook 实际运行回填（预期 `Drug(drug_id='D002', form=<DosageForm.CAPSULE: '胶囊'>, tags=[])`；`asdict` 输出含 `drug_id` / `form` / `tags` 三个键的字典；`True`）
- 🧪 试一试：在 `replace` 里再传 `tags=["otc"]`，看新实例的 `tags` 与 `d.tags` 是不是同一个 list

##### 注意事项

- 坑：`@dataclass class D: x: list = []` 报 `ValueError: mutable default <class 'list'> for field x is not allowed`。修正：`x: list = field(default_factory=list)`。原因：默认值在类定义时求值一次，所有实例共享

```python
# 错误：可变默认值会被所有实例共享（dataclass 直接拒绝）
# @dataclass
# class D:
#     x: list = []
# 正确：用 default_factory，每次实例化生成新 list
@dataclass
class D:
    x: list = field(default_factory=list)
```

##### 面试（简版）

- 考点：`@dataclass` 做了什么；dataclass 与 Pydantic `BaseModel` 的边界
- 答案：`@dataclass` 自动生成 `__init__` / `__repr__` / `__eq__`，只建模不校验类型；需要在运行时校验外部输入（接口、配置文件）时用 Pydantic（第 23 篇）
- 佐证代码：cell 2.3 的 `Drug("D001", DosageForm.CAPSULE)` 打印 `Drug(drug_id='D001', form=<DosageForm.CAPSULE: '胶囊'>, tags=[])`，没有手写 `__init__`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 有序、要增删改 → 用 list → `tags = ["otc", "解热"]` → 可变、可排序、语义最直白
  - 不可变、要作 dict 键 / 放进 set → 用 tuple → `key = (drug_id, form)` → list 不可哈希，直接报 `TypeError`
  - 去重 / 成员检测 → 用 set → `"解热" in set(tags)` → O(1)，list 是 O(n)
  - 键值映射且要稳定顺序 → 用 dict → `dict.fromkeys(tags)` 去重保序 → 3.7+ 保序，下游输出稳定
  - 建模药品数据 → `@dataclass` + `field(default_factory=list)` → `tags: list[str] = field(default_factory=list)` → 可变默认值不能写成 `= []`
  - 构造二维结构 → 用推导式而不是 `*` 复制 → `[[0] * 3 for _ in range(3)]` → `*` 复制的是同一个内层 list 的引用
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

- 跑一下落地代码：notebook 里实例化 `Drug(...)` / `Instruction(...)` 并 `print`，看 `@dataclass` 自动生成的 `__repr__`（输出待 notebook 实际运行回填）
- 改一改落地代码：给 `Drug` 加一个 `@property def is_otc(self) -> bool`（提示：第 09 篇会讲 property，这里先照猫画虎；或者用 `tags` 里是否含 `"otc"` 判断，答案在 notebook 末 cell）

#### 四、扩展

- `frozen=True` 与 `__eq__` / `__hash__` 的契约：留第 13 篇
- 可变默认参数的坑（函数版）：留第 06 篇
- Pydantic `BaseModel`（运行时校验、类型转换）：留第 23 篇
- `collections` 的 `defaultdict` / `deque` / `namedtuple`：Python 官方文档「`collections`」按需查
- `typing` 的 `TypedDict` / `Literal` / 泛型容器：留第 09 篇类型注解部分

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| list ≈ Array、dict ≈ Object（但 key 可以是任意可哈希对象） | tuple 是「不可变 list」，但元素本身可变；可作 dict 键 | 推导式（list / dict / set）；`collections.deque` / `Counter` / `defaultdict` |
| `for...of` ↔ `for x in` | `{}` 是空 dict 不是空块；没有对象字面量里的方法简写 | `@dataclass`：自动生成 `__init__` / `__repr__` / `__eq__`；`Enum` / `StrEnum` |

- 小结：
  - 按「有序 / 可变 / 去重」四选一容器
  - 用推导式替代 `map` + `filter`
  - 用 `@dataclass` 建模纯数据，可变默认值用 `default_factory`

**产出物**：`druglabel/models.py`（`DosageForm` / `Drug` / `Instruction`）

#### 六、面试核心问

**面试核心问 1：list 和 tuple 的区别是什么？tuple 里的元素可以修改吗？**

- 💬 面试官：list 和 tuple 的区别是什么？tuple 里的元素可以修改吗？
- ✅ 标准答案：list 有序可变，可以增删改、支持排序；tuple 有序不可变、可哈希，能作 dict 的键或放进 set。tuple 本身不可变，但如果元素是可变对象（比如 tuple 里放了一个 list），元素的内容仍然可以修改——「不可变」说的是 tuple 的引用不指向别的对象
- 🎁 加分答案：选容器的标准是「有序 / 可变 / 是否去重」三问；需要不可变、可哈希、能作键的只读序列就用 tuple，需要增删改就用 list
- 🔧 真实案例：`t = tuple(tags)` 之后 `t[0] = "x"` 会抛 `TypeError`，说明 tuple 不支持项赋值

**面试核心问 2：`[[0] * 3] * 3` 有什么问题？为什么？**

- 💬 面试官：`[[0] * 3] * 3` 有什么问题？为什么？
- ✅ 标准答案：`* 3` 复制的是「同一个内层 list 的引用」，三行其实指向同一个对象；改 `matrix[0][0]` 会让三行全变。修正：用推导式 `[[0] * 3 for _ in range(3)]`，每一行独立创建
- 🎁 加分答案：这和「赋值是名字绑定而不是拷贝」是同一件事——需要独立副本时要显式复制，二维结构用推导式建
- 🔧 真实案例：`matrix = [[0] * 3] * 3; matrix[0][0] = 1` 之后 `print(matrix)` 得到 `[[1, 0, 0], [1, 0, 0], [1, 0, 0]]`；换成推导式后得到 `[[1, 0, 0], [0, 0, 0], [0, 0, 0]]`

**面试核心问 3：dataclass 和 Pydantic `BaseModel` 有什么区别？什么时候用哪个？**

- 💬 面试官：dataclass 和 Pydantic `BaseModel` 有什么区别？什么时候用哪个？
- ✅ 标准答案：`@dataclass` 自动生成 `__init__` / `__repr__` / `__eq__`，只建模不校验类型，轻量、无额外依赖；Pydantic `BaseModel` 会在构造时校验类型、做类型转换、给出清晰的校验错误。项目内部流转的数据用 dataclass，跨边界（接口入参、配置文件）用 Pydantic
- 🎁 加分答案：dataclass 的可变默认值必须写 `field(default_factory=list)`，直接写 `= []` 会报 `ValueError: mutable default <class 'list'> for field x is not allowed`；`StrEnum` 和 `dataclass` 组合就能把「剂型」的取值范围收住
- 🔧 真实案例：`Drug("D001", DosageForm.CAPSULE)` 打印 `Drug(drug_id='D001', form=<DosageForm.CAPSULE: '胶囊'>, tags=[])`，没写一行 `__init__`；但把 `drug_id` 传成数字不会报错——这正是第 23 篇换 Pydantic 的理由

#### 七、参考

- Python 官方文档 3.13（中文）「数据结构」：https://docs.python.org/zh-cn/3/tutorial/datastructures.html
- Python 官方文档 3.13（中文）「`dataclasses`」：https://docs.python.org/zh-cn/3/library/dataclasses.html
- Python 官方文档 3.13（中文）「`enum`」：https://docs.python.org/zh-cn/3/library/enum.html

> 🔖 这是「Python 学习路线」的第 4 篇。上一篇：《数字、字符串与 `str` vs `bytes`》；下一篇预告：《条件与循环：`for...in`、`match/case` 与循环的 `else`》

---

### 第 05 篇：条件与循环：`for...in`、`match/case` 与循环的 `else`

**副标题**：Python 的 `for` 不是计数循环，是「遍历任何可迭代对象」——而循环还能带 `else`

**学习目标**：能写 `if / elif / else`、`for / while`、`break / continue`；能解释 `for...in` 遍历的是可迭代对象而不是索引；能用 `match/case` 做结构化分支；能说清循环 `else` 的执行时机

**前置准备**：第 04 篇；预计 1.5 小时；notebook：`labs/python/notebooks/05-control-flow.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇只讲控制流写法。`range` / `enumerate` / `zip` 的「循环技巧」在这里顺带讲；迭代协议本身留第 10 篇。

#### 一、开篇：终点图与问题

- 场景：遍历说明书行号与内容、按剂型分支处理——Node 里你会 `for (let i = 0; ...)`、`for...of` + `entries()`、`switch`
- 你熟悉的代码：`for (const [i, line] of lines.entries())`、`switch (form) { case '片剂': ... }`
- 本篇终点图：读完后 `druglabel/clean.py` 多出 `parse_sections(lines)`，把说明书行按「适应症 / 用法用量 / 禁忌」等标题切成 `{标题: [行]}` 的字典；对应 JS 里 `lines.entries()` + `switch` 的分支遍历
- 学习目标复述：① 写 `if / elif / else`、`for / while`、`break / continue`；② 解释 `for...in` 遍历的是可迭代对象而不是索引；③ 用 `match/case` 做结构化分支；④ 说清循环 `else` 的执行时机

#### 二、知识点 1：`for` 为什么不是计数循环，索引去哪了

##### 定义

- Python 的 `for x in xs` 遍历的是「可迭代对象」里的元素，不是索引；需要索引时用 `enumerate(xs)`，同时遍历多个用 `zip(a, b)`，`range(n)` 是惰性对象不是列表
- 为什么这样设计：绝大多数循环都是「对每个元素做事」，索引是少数需求；这也让自定义对象只要实现迭代协议就能被 `for`（第 10 篇）
- JS 对照：`for (let i = 0; i < n; i++)` ↔ `for i in range(n)`；`lines.entries()` ↔ `enumerate(lines)`；`for...of` ↔ `for x in`

##### 基本使用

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

##### 高阶用法

- `enumerate(xs, start=1)` 直接生成从 1 开始的编号，配合 `dict(enumerate(...))` 一行建出「编号 → 内容」的映射
- `zip(a, b, strict=True)` 在两边长度不一致时直接抛 `ValueError`，避免静默截断（Python 3.10+）；`range` 只占常量内存，不要为了「先看一眼」去 `list(range(...))`

```python
# notebook cell 2.1-高阶
lines = ["适应症：感冒", "用法用量：每日两次"]
print(list(enumerate(lines, start=1)))
print(dict(enumerate(lines, start=1)))
try:
    print(list(zip(lines, ["a"], strict=True)))
except ValueError as e:
    print(type(e).__name__, e)
```

- 输出：待 notebook 实际运行回填（预期 `[(1, '适应症：感冒'), (2, '用法用量：每日两次')]`；`{1: '适应症：感冒', 2: '用法用量：每日两次'}`；第三行抛 `ValueError` 并打印其信息）
- 🧪 试一试：把 `strict=True` 去掉，看 `zip(lines, ["a"])` 是不是静默只返回一项

##### 注意事项

- 坑：边遍历 list 边 `remove` 元素，结果跳过了相邻元素。非预期输出。修正：遍历副本 `for x in xs[:]` 或推导式新建列表。原因：遍历依赖索引，删除后索引错位

```python
xs = [1, 2, 2, 3]
for x in xs:            # 错误：边遍历边删，相邻元素被跳过
    if x == 2:
        xs.remove(x)
print(xs)               # [1, 2, 3]

xs = [1, 2, 2, 3]
for x in xs[:]:         # 正确：遍历副本
    if x == 2:
        xs.remove(x)
print(xs)               # [1, 3]
```

##### 面试（简版）

- 考点：Python 的 `for` 与 JS 的 `for` 的本质区别；需要索引怎么办
- 答案：Python 的 `for` 遍历可迭代对象的元素，不是计数循环；需要索引时用 `enumerate(xs)`，同时遍历多个序列用 `zip(a, b)`，要计数循环写 `for i in range(n)`
- 佐证代码：cell 2.1 的 `for i, line in enumerate(lines)` 输出 `0 适应症：感冒` / `1 用法用量：每日两次`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：`match/case` 和 `switch` 差在哪

##### 定义

- `match/case` 是结构化模式匹配：`case` 里可以 `|` 合并多个模式、可以解包序列 / 映射、可以加 `if` 守卫——不是 JS `switch` 那种常量比较
- 为什么这样设计：`match/case` 按「模式」而不是「值」分支，能同时做解包与守卫，避免 JS `switch` 里写一堆 `if` 判断
- JS 对照：`switch (form) { case '片剂': ... }` ↔ `match form: case "片剂": ...`，但 Python 的 `case` 是模式、不需要 `break`、能解包

##### 基本使用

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

##### 高阶用法

- 序列模式 `case ["clean", *paths]:` 能按位置解包命令参数，`*paths` 捕获剩余部分；映射模式 `case {"size": size}:` 按 key 取值
- 顺序很重要：`case _:` 必须放最后，`case str() as other if other:` 这类带守卫的模式要放在更具体的字面量模式之后

```python
# notebook cell 2.2-高阶
def route(command: list[str]) -> str:
    match command:
        case ["clean", *paths]:
            return f"清洗 {len(paths)} 个文件"
        case ["show", drug_id]:
            return f"查看 {drug_id}"
        case _:
            return "未知命令"

print(route(["clean", "a.md", "b.md"]))
print(route(["show", "D001"]))
```

- 输出：待 notebook 实际运行回填（预期 `清洗 2 个文件`；`查看 D001`）
- 🧪 试一试：把 `route(["show", "D001"])` 改成 `route(["show"])`，看落到哪个分支

##### 注意事项

- 坑：`match x: case 1 | 2:` 写成 `case (1 or 2):`。真实报错或永远不匹配。修正：`|` 是「或模式」。原因：`match` 里是模式语法，不是布尔表达式

```python
x = 2
match x:
    # 错误：case (1 or 2) 是布尔表达式求值成 1，只有 x == 1 才匹配
    # case (1 or 2):
    # 正确：| 是「或模式」
    case 1 | 2:
        print("匹配上了")
```

##### 面试（简版）

- 考点：`match/case` 与 `switch` 的差异；`|` 在模式里的含义
- 答案：`match/case` 是结构化模式匹配，`case` 支持 `|` 合并、序列 / 映射解包、`if` 守卫，不需要 `break`，也没有贯穿；`|` 是或模式，不能写成 `(1 or 2)`
- 佐证代码：cell 2.2 的 `describe("片剂")` 输出 `固体制剂`，`describe("口服液")` 走守卫分支输出 `其他剂型：口服液`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：循环后面的 `else` 什么时候执行

##### 定义

- `for...else` / `while...else` 的 `else` 在「循环正常结束、没被 `break` 打断」时执行，把「找遍了没找到」从标志变量里解放出来
- 为什么这样设计：把「找遍了没找到」这种逻辑从「标志变量」里解放出来，常用于搜索；语义更接近 `try...else`
- JS 对照：JS 里没有对应语法，只能用 `found` 标志变量 + 循环后判断

##### 基本使用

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

##### 高阶用法

- `continue` 不影响 `else`——只有 `break` 会跳过它；搜索「说明书里有没有禁忌章节」是典型用法
- `while...else` 同理：条件自然变假时执行 `else`，`break` 则跳过；`try...else` 也是「没走异常分支才执行」的同一思路

```python
# notebook cell 2.3-高阶
lines = ["适应症：感冒", "用法用量：每日两次"]
for i, line in enumerate(lines, start=1):
    if line.startswith("禁忌"):
        print("禁忌在第", i, "行")
        break
else:
    print("没有找到禁忌章节")
```

- 输出：待 notebook 实际运行回填（预期 `没有找到禁忌章节`）
- 🧪 试一试：在 `lines` 里加一行 `"禁忌：尚不明确"`，看 `else` 是否不再执行

##### 注意事项

- 注意：`else` 缩进要和 `for` / `while` 对齐，不要和循环体里的 `if` 对齐——对齐错位会让「没找到」的逻辑永远不执行
- 循环体里用 `return` 退出函数时，`else` 同样不会执行；`else` 只关心「有没有 `break`」

##### 面试（简版）

- 考点：循环 `else` 的执行时机；与 `try...else` 的相似之处
- 答案：`else` 在循环「正常结束、没有被 `break` 打断」时执行；语义上等价于「找遍了没找到」的分支，和 `try...else`（没抛异常才执行）是同一思路
- 佐证代码：cell 2.3 第一个循环输出 `没找到偶数`，第二个循环 `break` 后只输出 `找到偶数 2`、不执行 `else`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 遍历时要行号 → 用 `enumerate` 而不是手写计数器 → `for i, line in enumerate(lines, start=1)` → 不用维护索引变量，也不会漏 `i += 1`
  - 同时遍历多个序列 → `zip(a, b, strict=True)` → `for a, b in zip(lines, expected, strict=True)` → 长度不一致时直接报错，不静默截断
  - 边遍历边删除 → 遍历副本或新建列表 → `for x in xs[:]:` → 删除会让索引错位、跳过相邻元素
  - 多分支且要解包 → `match/case` → `case ["clean", *paths]:` → 比 `if / elif` 链更能表达结构
  - 搜索循环 → 用 `for...else` → `for x in xs: ... else: print("没找到")` → 不用 `found` 标志变量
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

- 跑一下落地代码：在 notebook 里对示例说明书行调用 `parse_sections`，得到 `{标题: [行]}` 的字典（输出待 notebook 实际运行回填）
- 改一改落地代码：把 `parse_sections` 改成 `match/case` 实现（提示：`case str() as s if s.startswith(...)` 守卫写法，或回到 `if / elif`，答案在 notebook 末 cell）

#### 四、扩展

- 生成器与 `itertools`：留第 10 篇
- 迭代协议（`__iter__` / `__next__`）：留第 10 篇
- `match/case` 的完整模式语法（类模式、OR 模式、AS 模式）：Python 官方文档「复合语句 · match」按需查
- `if / elif / else` 与 `and` / `or` / `not` 的短路求值：Python 官方文档「更多控制流工具」按需查

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| `if / else if / else` ↔ `if / elif / else` | `for` 没有 C 风格三段式，遍历的是元素；需要索引用 `enumerate` | `for...else` / `while...else`：循环「正常结束」时执行，`break` 则不执行 |
| `break` / `continue` | `match/case` 是模式匹配（可解包、可守卫），不只是常量比较 | `range()` 是惰性对象，不是列表 |

- 小结：
  - 用 `enumerate` / `zip` 替代索引循环
  - 遍历时不要修改正在遍历的容器
  - 循环 `else` 在「没 `break`」时执行

**产出物**：`clean.parse_sections`

#### 六、面试核心问

**面试核心问 1：Python 的 `for` 循环和 JS 的 `for` 有什么本质区别？**

- 💬 面试官：Python 的 `for` 循环和 JS 的 `for` 有什么本质区别？
- ✅ 标准答案：Python 的 `for x in xs` 遍历的是可迭代对象的元素，不是索引，也没有 C 风格的三段式；需要索引时用 `enumerate(xs)`，同时遍历多个序列用 `zip(a, b)`，计数循环写 `for i in range(n)`。因为遍历的是元素，任何实现了迭代协议的自定义对象都能直接放进 `for`（第 10 篇）
- 🎁 加分答案：`range()` 是惰性对象不是列表，不会一次建出整个序列；`zip(..., strict=True)` 在长度不一致时直接抛 `ValueError`，避免静默截断
- 🔧 真实案例：cell 2.1 用 `enumerate(lines)` 得到 `0 适应症：感冒` / `1 用法用量：每日两次`，用 `enumerate(zip(lines, ["a", "b"]))` 同时拿到行号、行内容和对齐的第二列

**面试核心问 2：边遍历边删除元素会出什么问题？怎么解决？**

- 💬 面试官：边遍历边删除元素会出什么问题？怎么解决？
- ✅ 标准答案：遍历依赖索引，删除元素后后面的元素前移，索引错位，导致相邻元素被跳过、或访问越界。解决：遍历副本 `for x in xs[:]`，或者用推导式新建一个列表，或者倒序遍历
- 🎁 加分答案：更 Python 的做法是不原地改——`[x for x in xs if x != 2]` 一行得到新列表，既不会错位，也符合「遍历时不要修改正在遍历的容器」这条习惯
- 🔧 真实案例：`xs = [1, 2, 2, 3]` 边遍历边 `remove(2)` 之后 `print(xs)` 输出 `[1, 2, 3]`（漏掉一个 2）；改成 `for x in xs[:]` 后输出 `[1, 3]`

**面试核心问 3：循环的 `else` 子句什么时候执行？它和 `try...else` 有什么相似之处？**

- 💬 面试官：循环的 `else` 子句什么时候执行？它和 `try...else` 有什么相似之处？
- ✅ 标准答案：`for...else` / `while...else` 的 `else` 在循环「正常结束、没有被 `break` 打断」时执行；循环体里用 `return` 退出函数或 `break` 跳出，`else` 都不会执行。它和 `try...else`（没有抛异常才执行）是同一思路：描述「没有走异常 / 中断分支」时该做的事
- 🎁 加分答案：`continue` 不影响 `else`；典型用法是「搜索」——找到了就 `break`，循环走完还没找到才进 `else`，不用维护 `found` 标志变量
- 🔧 真实案例：cell 2.3 第一个循环（`[1, 3, 5]` 找偶数）输出 `没找到偶数`，第二个循环（`[1, 2, 5]`）`break` 后输出 `找到偶数 2`，`else` 没有执行

#### 七、参考

- Python 官方文档 3.13（中文）「更多控制流工具」：https://docs.python.org/zh-cn/3/tutorial/controlflow.html
- Python 官方文档 3.13（中文）「复合语句 · match」：https://docs.python.org/zh-cn/3/reference/compound_stmts.html#the-match-statement
- PEP 634 – Structural Pattern Matching: Specification：https://peps.python.org/pep-0634/

> 🔖 这是「Python 学习路线」的第 5 篇。上一篇：《容器、推导式与 dataclasses》；下一篇预告：《函数、作用域与 functools》

---

### 第 06 篇：函数、作用域与 functools

**副标题**：没有 `function` 关键字，没有 `this`，但有「默认值只求值一次」这个面试必问的坑

**学习目标**：能写 `def`、默认参数、`*args` / `**kwargs`、仅位置 / 仅关键字参数；能解释 LEGB 作用域与 `global` / `nonlocal`；能用 `functools.lru_cache` / `partial` / `wraps` / `singledispatch`

**前置准备**：第 05 篇；预计 2 小时；notebook：`labs/python/notebooks/06-functions-scope.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇讲函数写法与作用域。装饰器留第 11 篇（本篇只用 `functools.wraps` 预热）；lambda 与排序的配合在第 14 篇标准库里顺带用。

#### 一、开篇：终点图与问题

- 场景：写一个「清洗 N 行文本，可选大写、可选去重」的函数——Node 里你会用默认参数、剩余参数、对象解构当命名参数
- 你熟悉的代码：`function clean(lines, { upper = false } = {})`、`(...rest) => rest.length`、箭头函数没有 `this`
- 本篇终点图：读完后 `druglabel/clean.py` 多出 `clean_lines(lines, *, upper=False, dedupe=False)` 与带 `@lru_cache` 的 `normalize_cached(line)`；对应 JS 里 `function clean(lines, { upper = false } = {})` + 手写缓存 Map
- 学习目标复述：① 写 `def`、默认参数、`*args` / `**kwargs`、仅位置 / 仅关键字参数；② 解释 LEGB 作用域与 `global` / `nonlocal`；③ 用 `functools.lru_cache` / `partial` / `wraps` / `singledispatch`

#### 二、知识点 1：没有 `function` 关键字，参数怎么传（`*args`、`**kwargs`、仅关键字）

##### 定义

- `def f(a, b=1)` 是默认参数，`*args` 收多余的位置参数、`**kwargs` 收多余的关键字参数；`*` 后面的参数只能按名传（仅关键字参数），`/` 前面的只能按位置传（仅位置参数）
- 为什么这样设计：默认值在函数定义时求值一次——函数定义本身也是「执行一条语句」，默认值是定义时算好的对象；这样调用时零开销，代价是可变默认值会共享；Python 没有重载，用「默认参数 + `*args` + `singledispatch`」覆盖同一需求（类型注解里的 `@overload` 只是给类型检查器看的）
- JS 对照：`function f(a, b = 1)` ↔ `def f(a, b=1)`；`(...rest)` ↔ `*args`；对象解构当命名参数 ↔ `**kwargs` 或仅关键字参数 `def f(*, upper)`

##### 基本使用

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
- 🧪 试一试：调用 `clean(["a"], True)`，看报 `TypeError: clean() takes 1 positional argument but 2 were given`

##### 高阶用法

- `/` 声明仅位置参数、`*` 声明仅关键字参数：`def log(message, /, *, level="INFO")` 强制调用方按约定传参，参数改名也不会破坏调用方
- 调用时用 `*args` / `**kwargs` 把容器展开成参数，和定义端的 `*args` / `**kwargs` 是镜像关系

```python
# notebook cell 2.1-高阶
def log(message: str, /, *, level: str = "INFO") -> str:
    return f"[{level}] {message}"

print(log("开始清洗"))                       # message 位置传，level 关键字传
print(log("开始清洗", level="WARN"))

args = ("x", "y")
print(collect(*args, k="v"))                # 用 * / ** 把容器展开成参数
```

- 输出：待 notebook 实际运行回填（预期 `[INFO] 开始清洗`；`[WARN] 开始清洗`；`(2, 1)`）
- 🧪 试一试：把 `log("开始清洗")` 改成 `log(message="开始清洗")`，看是否报 `TypeError`（`/` 前的参数不能按关键字传）

##### 注意事项

- 坑：`def append_to(item, target=[])`，两次调用后第二次结果包含第一次的元素。真实输出：`[1]` 然后 `[1, 2]`。修正：`target=None` + `if target is None: target = []`。原因：默认值在函数定义时求值一次（Python 官方教程 4.9.1「重要警告」）

```python
# 错误：默认值 [] 在定义时求值一次，所有调用共享同一个 list
def append_to(item, target=[]):
    target.append(item)
    return target

# 正确：用 None 哨兵，每次调用新建
def append_to(item, target=None):
    if target is None:
        target = []
    target.append(item)
    return target
```

##### 面试（简版）

- 考点：`*args` / `**kwargs` 接收什么；`/` 和 `*` 在函数签名里的含义；可变默认参数
- 答案：`*args` 把多余的位置参数收成 tuple，`**kwargs` 把多余的关键字参数收成 dict；`/` 之前的参数只能按位置传，`*` 之后的参数只能按关键字传；可变默认值在定义时求值一次、被所有调用共享，要用 `None` 哨兵
- 佐证代码：cell 2.1 的 `collect("x", "y", k="v")` 输出 `(2, 1)`，说明 `args` 收了 2 个位置参数、`kwargs` 收了 1 个关键字参数
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：为什么函数里给外层变量赋值会报 `UnboundLocalError`

##### 定义

- Python 的作用域是「函数级 + 模块级 + 内置」（LEGB），`if` / `for` 不产生新作用域；函数内给变量赋值默认把它当局部变量，要改外层变量必须用 `global` / `nonlocal` 声明
- 为什么这样设计：Python 没有块级作用域，函数内赋值默认进局部作用域，所以改外层变量要显式声明 `global` / `nonlocal`——这让「谁改了状态」在函数签名和函数体里一眼可见
- JS 对照：`function` 里的 `var` / `let` 有函数级 / 块级作用域，JS 没有 `global` 声明，直接写 `globalThis.total` 或闭包；Python 用 `global` / `nonlocal` 关键字显式声明

##### 基本使用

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

##### 高阶用法

- `nonlocal` 用于嵌套函数里改外层函数的局部变量（闭包计数器）；`global` 只用于模块级变量，生产代码里尽量用返回值代替
- `lambda` 只能写单个表达式；需要多行逻辑就写 `def`，需要给函数起名就写 `def`（`lambda` 只适合当 `sorted(key=...)` 这类一次性参数）

```python
# notebook cell 2.2-高阶
def make_counter():
    count = 0
    def bump() -> int:
        nonlocal count          # 改的是外层函数的 count，不是全局
        count += 1
        return count
    return bump

counter = make_counter()
print(counter(), counter(), counter())
```

- 输出：待 notebook 实际运行回填（预期 `1 2 3`）
- 🧪 试一试：把 `nonlocal count` 删掉再调用 `counter()`，看报什么错

##### 注意事项

- 坑：在函数里给外层变量赋值，期望修改全局变量，实际得到 `UnboundLocalError`。修正：加 `global` 声明，或改成返回值。原因：函数内赋值默认进局部作用域

```python
total = 0

def add_bad(n: int) -> None:
    total += n          # UnboundLocalError: cannot access local variable 'total'

def add_ok(n: int) -> int:
    return total + n    # 更好的做法：改成返回值，由调用方重新赋值
```

##### 面试（简版）

- 考点：函数里修改全局变量会报什么错；`global` 和 `nonlocal` 的区别
- 答案：函数内直接给外层变量赋值会被当成局部变量，读到未赋值前就抛 `UnboundLocalError`；改模块级变量用 `global`，改外层函数的局部变量用 `nonlocal`，更好的做法是改成返回值
- 佐证代码：cell 2.2 里 `add` 写了 `global total` 才让 `total` 从 `0` 变成 `5`；删掉声明即报 `UnboundLocalError`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：`functools` 里哪几个最常用：缓存、预设参数、保留函数名

##### 定义

- `functools` 是标准库的高阶函数工具箱：`lru_cache` 缓存纯函数结果、`partial` 预设参数、`wraps` 在装饰器里保留原函数名、`singledispatch` 做按类型分派
- 为什么这样设计：函数在 Python 里是一等对象，装饰器就是「接收函数、返回函数」的高阶函数；`functools` 把缓存、参数预设、元信息保留、类型分派这些最常用的高阶函数收进标准库，避免每个人重写
- JS 对照：`lru_cache` ↔ 手写 `Map` 记忆化；`partial` ↔ `fn.bind(null, ...)`；`wraps` ↔ 保留 `fn.name` 的包装；`singledispatch` ↔ 按 `typeof` / `instanceof` 分支

##### 基本使用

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

##### 高阶用法

- `lru_cache` 的参数必须可哈希，且只适合纯函数（同样输入永远同样输出）；`cache_info()` 看命中 / 未命中 / 容量，`cache_clear()` 在测试里清缓存
- `singledispatch` 让同一个函数名按第一个参数的类型分派实现，替代一串 `isinstance` 分支；`partial` 可以绑定仅关键字参数（`partial(clean_lines, upper=True)`）

```python
# notebook cell 2.3-高阶
from functools import singledispatch

@singledispatch
def describe(value) -> str:
    return f"未知：{value!r}"

@describe.register
def _(value: int) -> str:
    return f"整数：{value}"

@describe.register
def _(value: list) -> str:
    return f"列表，共 {len(value)} 项"

print(describe(3), describe(["a", "b"]), describe("x"))
```

- 输出：待 notebook 实际运行回填（预期 `整数：3 列表，共 2 项 未知：'x'`）
- 🧪 试一试：给 `describe` 再注册一个 `str` 分支，看 `describe("x")` 的输出是否变了

##### 注意事项

- 注意：`lru_cache` 会把参数和结果一直留在内存里（受 `maxsize` 限制），别用它缓存「每次都不同的请求」或大对象
- `wraps` 只是保留元信息（`__name__` / `__doc__`），不会保留函数签名——签名问题留第 12 篇的 `ParamSpec`

##### 面试（简版）

- 考点：`lru_cache` / `partial` / `wraps` / `singledispatch` 各自解决什么问题
- 答案：`lru_cache` 缓存纯函数结果（相同输入第二次直接命中），`partial` 预设参数，`wraps` 在装饰器里保留原函数名与文档，`singledispatch` 按第一个参数的类型分派实现
- 佐证代码：cell 2.3 两次调用 `normalize_cached("  阿莫西林  ")` 后 `cache_info().hits` 输出 `1`，`partial(int, base=2)("1010")` 输出 `10`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 可选参数带默认值 → 用 `None` 哨兵 + 函数内初始化 → `def append_to(item, target=None):` → 可变默认值在定义时求值一次，会被所有调用共享
  - 布尔开关 / 选项参数 → 用 `*` 强制按关键字传 → `def clean(lines, *, upper=False, dedupe=False)` → 调用处 `clean(lines, True)` 这种位置传参直接报错，语义更清楚
  - 缓存重复计算 → `@lru_cache(maxsize=256)` → 只缓存纯函数、参数可哈希 → 第二次调用直接命中，`cache_info()` 可观测
  - 改外层状态 → 优先返回值，其次 `nonlocal` → `total = add(total, n)` → 副作用显式，便于测试
  - 写装饰器 → 用 `functools.wraps` 保留元信息 → `@wraps(func)` → 不保留的话被装饰函数的 `__name__` 会变成 `wrapper`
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

- 跑一下落地代码：notebook 里依次调用 `clean_lines` 与 `normalize_cached`，观察去重结果与缓存命中（输出待 notebook 实际运行回填）
- 改一改落地代码：把 `clean_lines` 改成用 `functools.partial` 预设 `upper=True` 的版本（提示：`partial(clean_lines, upper=True)`，注意仅关键字参数能用 partial 绑定，答案在 notebook 末 cell）

#### 四、扩展

- 装饰器（`@` 语法、带参装饰器）：留第 11 篇
- `ParamSpec` 给装饰器保留签名：留第 12 篇
- lambda 与排序的配合（`sorted(key=lambda ...)`）：留第 14 篇标准库
- 作用域规则（LEGB）的完整定义：Python 官方文档「Python 作用域和命名空间」按需查
- 函数是一等对象（回调、闭包、高阶函数）：Python 官方文档「更多控制流工具」按需查

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 默认参数、可变参数、命名参数 | 没有函数重载（同名后定义覆盖）；没有 `this`，方法第一个参数 `self` 显式写出 | `/` 和 `*` 分隔符：仅位置参数、仅关键字参数 |
| 箭头函数 ≈ `lambda`（但 lambda 只能是单个表达式） | 作用域是函数级 + 模块级 + 内置（LEGB），没有块级作用域 | `functools`：`lru_cache` / `partial` / `wraps` / `singledispatch` |

- 小结：
  - 记住默认值只求值一次，可变默认值用 `None` 哨兵
  - 用 `/` 和 `*` 约束参数传递方式
  - 作用域是 LEGB，函数内赋值默认是局部变量

**产出物**：`clean.clean_lines` / `clean.normalize_cached`

#### 六、面试核心问

**面试核心问 1：Python 的可变默认参数为什么会共享？怎么修复？**

- 💬 面试官：Python 的可变默认参数为什么会共享？怎么修复？
- ✅ 标准答案：默认值在函数定义时求值一次，所有调用共用同一个对象，所以 `def append_to(item, target=[])` 第二次调用会带上第一次的元素。修复：用 `None` 作哨兵，在函数体里 `if target is None: target = []`，每次调用新建一个
- 🎁 加分答案：这和「赋值是名字绑定而不是拷贝」同源——默认值是一个具体对象，不是每次调用重新构造；dataclass 里同理，必须写 `field(default_factory=list)`（第 04 篇）
- 🔧 真实案例：`append_to(1)` 输出 `[1]`、再 `append_to(2)` 输出 `[1, 2]`；改成 `None` 哨兵后两次分别输出 `[1]` 和 `[2]`

**面试核心问 2：`*args` 和 `**kwargs` 分别接收什么？`/` 和 `*` 在函数签名里是什么意思？**

- 💬 面试官：`*args` 和 `**kwargs` 分别接收什么？`/` 和 `*` 在函数签名里是什么意思？
- ✅ 标准答案：`*args` 把多余的位置参数收成一个 tuple，`**kwargs` 把多余的关键字参数收成一个 dict；`/` 之前的参数只能按位置传（仅位置参数），`*` 之后的参数只能按关键字传（仅关键字参数）。调用时反过来，`*xs` / `**kw` 可以把容器展开成参数
- 🎁 加分答案：`def clean(lines, *, upper=False)` 这种写法把布尔开关钉死成关键字参数，调用处 `clean(lines, True)` 直接报 `TypeError: clean() takes 1 positional argument but 2 were given`，防止位置传错
- 🔧 真实案例：cell 2.1 的 `collect("x", "y", k="v")` 输出 `(2, 1)`——`args` 收了 `("x", "y")`、`kwargs` 收了 `{"k": "v"}`

**面试核心问 3：函数里修改全局变量会报什么错？`global` 和 `nonlocal` 的区别？**

- 💬 面试官：函数里修改全局变量会报什么错？`global` 和 `nonlocal` 的区别？
- ✅ 标准答案：函数内给变量赋值默认把它当局部变量，没赋值就读会抛 `UnboundLocalError`；要改模块级变量用 `global` 声明，要改外层函数的局部变量用 `nonlocal` 声明。更好的做法是把结果 `return` 出去，由调用方重新赋值
- 🎁 加分答案：Python 没有块级作用域（`if` / `for` 不产生新作用域），作用域是「函数级 + 模块级 + 内置」（LEGB）；`nonlocal` 只能指向外层函数作用域，不能指向模块级
- 🔧 真实案例：cell 2.2 里 `add` 写了 `global total` 后 `total` 从 `0` 变成 `5`；删掉 `global total` 再调用就报 `UnboundLocalError`

#### 七、参考

- Python 官方文档 3.13（中文）「更多控制流工具」：https://docs.python.org/zh-cn/3/tutorial/controlflow.html
- Python 官方文档 3.13（中文）「`functools`」：https://docs.python.org/zh-cn/3/library/functools.html
- Python 官方文档 3.13（中文）「Python 作用域和命名空间」：https://docs.python.org/zh-cn/3/tutorial/classes.html#python-scopes-and-namespaces

> 🔖 这是「Python 学习路线」的第 6 篇。上一篇：《条件与循环：`for...in`、`match/case` 与循环的 `else`》；下一篇预告：《模块、包、文件 I/O 与 `with`》

---

### 第 07 篇：模块、包、文件 I/O 与 `with`

**副标题**：Python 的 `import` 是运行时语句，不是编译期声明——这让循环导入成为可能，也让 `__name__` 有了第二个用途

**学习目标**：能组织多文件包（`__init__.py`、相对导入）；能解释 `sys.path` 与 `sys.modules` 缓存；能识别并修复循环导入；能用 `pathlib` 读写文件；能用 `with` 与 `@contextmanager` 管理资源

**前置准备**：第 06 篇；预计 2.5 小时；notebook：`labs/python/notebooks/07-modules-files-with.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

#### 一、开篇：终点图与问题

- 场景：`druglabel` 长到三个文件了，要拆成包、互相引用、读说明书文件——Node 里你会 `import` / `export`、`fs.promises.readFile`、`try/finally` 关文件
- 你熟悉的代码：`import { normalizeLine } from './clean.js'`、ESM 的静态导入、`fs.readFileSync`
- 本篇终点图：读完后 `druglabel/io.py` 多出 `read_lines` / `write_json` 两个函数，并整理好包的 `__init__.py`；JS 里对应 `fs.readFileSync` + `try/finally` 手动关文件，Python 用 `with` 自动关闭
- 学习目标复述：① 能组织多文件包（`__init__.py`、相对导入）；② 能解释 `sys.path` 与 `sys.modules` 缓存；③ 能识别并修复循环导入；④ 能用 `pathlib` 读写文件；⑤ 能用 `with` 与 `@contextmanager` 管理资源

#### 二、知识点 1：`import` 到底是编译期声明还是运行时语句

##### 定义

- Python 的 `import` 是运行时语句：执行到它时才去 `sys.path` 里按顺序找模块，首次导入执行模块顶层代码并缓存进 `sys.modules`，之后的 `import` 直接取缓存、不再执行模块
- 为什么这样设计：让「按需导入」「延迟导入」成为可能，代价是循环导入需要约定（依赖方向单向）
- JS 对照：ESM 的 `import` 在编译期静态解析并提升到模块顶部；Python 的 `import` 可以写在函数里、`if` 里

##### 基本使用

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

##### 高阶用法

- 用 `importlib.import_module()` 在运行时按字符串动态导入，返回的模块对象同样来自 `sys.modules` 缓存
- 别名导入 `import json as j` 与 `import json` 指向同一个模块对象（`j is json` 为 `True`）

```python
# notebook cell 2.1-高阶
import importlib
import sys

import json as j
import json

print(j is json)                                # 同一模块对象：缓存命中
print(importlib.import_module("json") is json)  # 动态导入同样走缓存
print("json" in sys.modules, json.__name__)
```

- 输出：待 notebook 实际运行回填（预期 `True`；`True`；`True json`）
- 🧪 试一试：把 `importlib.import_module("json")` 换成 `importlib.import_module("不存在的模块")`，看抛什么错

##### 注意事项

- 坑 1：`a.py` 顶部 `import b`，`b.py` 顶部 `import a`，运行时报 `ImportError: cannot import name 'x' from partially initialized module 'a'`。修正：把导入下沉到函数内，或用 `TYPE_CHECKING` 守卫类型导入。原因：模块在首次导入时执行，互相等待对方执行完

```python
# 错误：两个模块在顶层互相 import，运行时报 ImportError
# a.py
import b  # noqa: F401
x = 1

# b.py
import a  # noqa: F401  a 还没执行完，x 还不存在

# 修正：把导入下沉到函数内，或让依赖方向单向
def load():
    from . import b
    return b
```

##### 面试（简版）

- 考点：`import` 的执行时机、`sys.modules` 缓存与循环导入
- 答案：Python 的 `import` 是运行时语句，首次导入执行模块顶层代码并缓存进 `sys.modules`，后续导入直接取缓存；循环导入就是两个模块在顶层互相等待对方执行完，靠下沉导入或单向依赖解决
- 佐证代码：notebook cell 2.1 中 `"json" in sys.modules` 首次输出 `False`、`import json` 后输出 `True`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：目录怎么变成一个包

##### 定义

- 目录 + `__init__.py` 就是包；包内用相对导入 `from . import clean`，模块顶层定义即公开，`_` 前缀表私有
- 为什么这样设计：Python 用「包」把命名空间和目录结构一一对应，相对导入依赖「当前模块属于哪个包」，所以模块要按包的方式被导入或运行（`python -m`）
- JS 对照：ESM 的 `export` 对应「模块顶层定义即公开」；`export default` ≈ 包的 `__init__.py` 收口；没有「具名 / 默认导出」之分

##### 基本使用

- 代码：

```bash
# 终端：在 labs/python/ 下（脚本形式验证包结构，notebook 里同样可 import）
uv run python -c "import druglabel; print(druglabel.__file__)"
```

- 输出：待实际运行回填（预期打印 `...\labs\python\druglabel\__init__.py`；无 `__init__.py` 时报 `ModuleNotFoundError`）
- 一句话：ESM 的 `export` 对应「模块顶层定义即公开」，`_` 前缀表私有；目录 + `__init__.py` 是包，包内用相对导入 `from . import clean`；依赖方向保持单向就不会循环导入
- 🧪 试一试：把 `druglabel/__init__.py` 临时改名，再跑一次上面的命令，看报什么错

##### 高阶用法

- 包可以加 `__main__.py` 作为入口，在 `labs/python/` 下用 `uv run python -m druglabel` 运行，相对导入在 `-m` 下正常工作
- 直接用文件路径运行（`uv run python druglabel/__main__.py`）时相对导入会失败，因为模块不属于任何包

```python
# notebook cell 2.2-高阶：druglabel/__main__.py，作为模块运行时的入口
from pathlib import Path

from .io import read_lines

if __name__ == "__main__":
    for line in read_lines(Path("instruction.txt")):
        print(line)
```

- 输出：待 notebook 实际运行回填（预期在 `labs/python/` 下 `uv run python -m druglabel` 逐行打印说明书内容；直接按文件路径运行时报 `ImportError: attempted relative import with no known parent package`）
- 🧪 试一试：分别用 `uv run python -m druglabel` 和 `uv run python druglabel/__main__.py` 跑一次，对比输出

##### 注意事项

- 坑：把 `druglabel/__init__.py` 改名后 `import druglabel` 报 `ModuleNotFoundError`；直接按文件路径运行包内模块也会因为相对导入找不到父包而失败。修正：保留 `__init__.py`，从 `labs/python/` 下用 `import druglabel` 或 `uv run python -m druglabel.clean` 运行。原因：相对导入依赖「当前模块属于哪个包」，`-m` 会先把包挂到 `sys.path` 上

##### 面试（简版）

- 考点：包的结构、`__init__.py` 的作用与相对导入
- 答案：目录 + `__init__.py` 是包，包内模块用相对导入 `from . import clean`；模块顶层定义即公开、`_` 前缀表私有；依赖方向单向就不会循环导入
- 佐证代码：`uv run python -c "import druglabel; print(druglabel.__file__)"` 打印 `druglabel/__init__.py` 的路径
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：文件读写为什么不用手写 `finally`

##### 定义

- `with` 是上下文管理器协议：进入块调用 `__enter__`，离开块（含异常）调用 `__exit__`；`pathlib.Path` 把路径当对象操作，`open` / `read_text` / `write_text` 都是它的方法
- 为什么这样设计：资源清理不该靠人记得写 `finally`；任何实现 `__enter__` / `__exit__` 的对象都能用 `with`（第 13 篇讲协议）
- JS 对照：`try { } finally { close() }` ↔ `with open(p) as f:`；`fs.readFileSync(p, 'utf8')` ↔ `Path(p).read_text(encoding='utf-8')`

##### 基本使用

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

##### 高阶用法

- 用 `contextlib.contextmanager` 把「成对操作」（打开 → 关闭、获取 → 释放）写成 `yield` 函数，就得到自己的 `with`
- `yield` 之前的代码在进入时执行，之后的清理代码在离开时执行（异常路径也执行）

```python
# notebook cell 2.3-高阶：@contextmanager 自定义上下文管理器
from contextlib import contextmanager


@contextmanager
def opened(path: Path, mode: str = "r", encoding: str = "utf-8"):
    f = path.open(mode, encoding=encoding)
    try:
        yield f
    finally:
        f.close()


with opened(p, "w") as f:
    f.write("适应症\n")
```

- 输出：待 notebook 实际运行回填（预期写入成功，`p.read_text(encoding="utf-8")` 得到 `'适应症\n'`）
- 🧪 试一试：在 `with opened(p) as f:` 块里故意写 `1 / 0`，看 `finally` 里的 `f.close()` 是否仍执行

##### 注意事项

- 坑 2：`open(p).read()` 不关闭文件，Windows 上第二次写入报 `PermissionError`。修正：`with open(p) as f`。原因：文件句柄是有限资源，`with` 保证离开块时关闭

```python
# 错误：文件句柄没有关闭，Windows 上再次写入报 PermissionError
f = open("instruction.txt", encoding="utf-8")
print(f.read())

# 正确：离开 with 块自动关闭
with open("instruction.txt", encoding="utf-8") as f:
    print(f.read())
```

##### 面试（简版）

- 考点：`with` 的协议与 `pathlib` 的用法
- 答案：`with` 调用 `__enter__` / `__exit__`，离开块时自动释放资源、异常时也释放；`pathlib.Path` 用对象方法读写文件，`read_text` / `write_text` 对应 `fs.readFileSync` / `writeFileSync`
- 佐证代码：notebook cell 2.3 的 `with p.open(...) as f:` 两次打开同一文件读写成功，`p.read_text(...).splitlines()` 得到 `['适应症', '用法用量']`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 模块互相引用 → 依赖方向保持单向、避免顶层互相 import → `from druglabel.clean import normalize_line` → 循环导入只在运行时才暴露
  - 包内模块导入 → 用相对导入并从包根目录运行 → `uv run python -m druglabel` → 相对导入依赖「当前模块属于哪个包」
  - 读外部文本文件 → 永远显式写 `encoding` → `path.read_text(encoding="utf-8")` → Windows 默认编码是 GBK
  - 写文件 → 先建父目录再 `with` 打开 → `path.parent.mkdir(parents=True, exist_ok=True)` → 目录不存在直接报 `FileNotFoundError`
  - 资源清理 → 一律 `with` 或 `@contextmanager` → `with path.open(encoding="utf-8") as f:` → 异常路径也能关闭句柄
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

- 跑一下落地代码：`read_lines(path)` 返回逐行迭代器（去掉行尾换行，惰性读取）；`write_json(path, data)` 自动创建父目录并写出 `ensure_ascii=False` 的 UTF-8 JSON
- 改一改落地代码：用 `@contextmanager` 写一个 `temp_dir()` 上下文管理器，离开时自动删除临时目录（提示：`tempfile.mkdtemp()` + `shutil.rmtree()` 放在 `yield` 之后，答案在 notebook 末 cell）

#### 四、扩展

> 本篇讲模块机制与文件 I/O。异常处理留第 08 篇（本篇的 `with` 只讲「自动关闭」）；`__init__.py` 的「包级 API 收口」用法在第 31 篇打包时再讲。

- `contextlib` 的 `suppress` / `ExitStack`：异常处理与多资源管理，留第 08 篇异常后顺带讲
- `importlib`：运行时按字符串动态导入模块，按需查官方文档
- `pathlib` 的 `glob` / `rglob`：批量查找文件，按需查官方文档
- `__name__ == "__main__"`：模块作为脚本运行时的入口判断，第 02 篇已讲

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 文件即模块；包用目录组织 | `import` 是运行时语句（可以在函数里、`if` 里）；首次导入后缓存在 `sys.modules`，之后同名导入拿缓存 | `__init__.py` 标记包；相对导入 `from . import x`；`sys.path` 决定查找顺序 |
| `export default` ≈ 包的 `__init__.py` 收口 | 没有「具名 / 默认导出」之分，顶层都是公开的；`_` 前缀表私有 | `with` 语句 + `@contextmanager`：异常安全的资源管理 |

- 小结：
  - 把 `import` 当作运行时语句，模块只执行一次并缓存在 `sys.modules`
  - 用 `__init__.py` 标记包，包内相对导入、依赖方向保持单向避免循环导入
  - 文件与资源一律用 `with`，需要自定义就写 `@contextmanager`

**产出物**：`druglabel/io.py` + 整理后的 `__init__.py`

#### 六、面试核心问

**面试核心问 1：Python 的 `import` 和 ESM 的 `import` 有什么区别？循环导入是怎么发生的，怎么解决？**

- 💬 面试官：Python 的 `import` 和 ESM 的 `import` 有什么区别？循环导入是怎么发生的，怎么解决？
- ✅ 标准答案：ESM 的 `import` 在编译期静态解析、提升到模块顶部；Python 的 `import` 是运行时语句，执行到它时才去 `sys.path` 查找模块，首次导入执行模块顶层代码并缓存进 `sys.modules`。循环导入就是 `a.py` 顶部 `import b`、`b.py` 顶部 `import a`，两个模块互相等待对方执行完，报 `ImportError: cannot import name 'x' from partially initialized module 'a'`
- 🎁 加分答案：因为 `import` 是语句，Python 支持按需导入、延迟导入，可以把导入下沉到函数内，或用 `TYPE_CHECKING` 守卫类型导入；根本办法是保持依赖方向单向。ESM 的静态解析让循环引用大多在加载期就确定，但运行时行为也不同
- 🔧 真实案例：`druglabel` 里 `service.py` 和 `models.py` 互相顶层 import 时，报 `ImportError: cannot import name 'x' from partially initialized module 'a'`，把其中一个导入下沉到函数内后恢复

**面试核心问 2：`sys.path` 是什么？`import` 一个模块时 Python 按什么顺序查找？**

- 💬 面试官：`sys.path` 是什么？`import` 一个模块时 Python 按什么顺序查找？
- ✅ 标准答案：`sys.path` 是一个字符串列表，决定 Python 去哪里找模块；查找顺序依次是脚本所在目录（或 notebook 工作目录 / 空串）、`PYTHONPATH` 环境变量、标准库目录、`site-packages`。找到后模块对象缓存在 `sys.modules`，后续同名导入直接取缓存
- 🎁 加分答案：`sys.path` 在运行时可以修改，但不建议靠改它解决导入问题；包内用相对导入、从包根目录用 `python -m` 运行更稳定。`sys.modules` 是缓存字典，`"json" in sys.modules` 能直接看到模块是否已加载
- 🔧 真实案例：notebook cell 2.1 打印 `sys.path[:2]` 第一项是 notebook 所在目录或空串，`import json` 前后 `"json" in sys.modules` 从 `False` 变成 `True`

**面试核心问 3：`with` 语句做了什么？自定义对象怎样才能用 `with`？**

- 💬 面试官：`with` 语句做了什么？自定义对象怎样才能用 `with`？
- ✅ 标准答案：`with` 进入时调用上下文管理器的 `__enter__`（返回值绑定到 `as` 后面的名字），离开块时无论是否异常都调用 `__exit__`，由它决定是否吞掉异常；文件对象、锁、数据库连接都实现了这套协议。自定义对象实现 `__enter__` / `__exit__` 就能用 `with`，或者用 `@contextmanager` 把 `yield` 函数变成上下文管理器
- 🎁 加分答案：`with` 解决的是「资源清理不该靠人记得写 `finally`」，异常时也会关闭；`@contextmanager` 把 `yield` 之前的代码当进入、之后的代码当退出，写起来比类短
- 🔧 真实案例：`open(p).read()` 不关闭文件，Windows 上第二次写入报 `PermissionError`；改成 `with open(p) as f` 后自动关闭。notebook cell 2.3 用 `with p.open(...) as f:` 读写同一文件成功

#### 七、参考

- Python 官方文档 3.13（中文）「模块」：https://docs.python.org/zh-cn/3/tutorial/modules.html
- Python 官方文档 3.13（中文）「输入和输出」：https://docs.python.org/zh-cn/3/tutorial/inputoutput.html
- Python 官方文档 3.13（中文）「`contextlib` — 为上下文管理器提供的工具」：https://docs.python.org/zh-cn/3/library/contextlib.html

> 🔖 这是「Python 学习路线」的第 7 篇。上一篇：《函数、作用域与 functools》；下一篇预告：《异常：Traceback 怎么读、`try/except/else/finally` 与异常链》

---

### 第 08 篇：异常：Traceback 怎么读、`try/except/else/finally` 与异常链

**副标题**：Python 用异常做流程控制，`else` 和 `finally` 各管一段——而 Traceback 是从下往上读的

**学习目标**：能读懂 Traceback 并定位到出错行；能写 `try / except / else / finally` 并说清各块执行时机；能用 `raise...from` 保留异常链；能定义业务异常并在边界处转换

**前置准备**：第 07 篇；预计 2 小时；notebook：`labs/python/notebooks/08-exceptions.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

#### 一、开篇：终点图与问题

- 场景：读说明书文件可能不存在、格式可能错——Node 里你会 `try { } catch (e) { }`、`throw new Error`、`finally`
- 你熟悉的代码：`try { ... } catch (e) { console.error(e.stack) }`、自定义 `class NotFoundError extends Error`
- 本篇终点图：读完后 `druglabel/errors.py` 多出 `DruglabelError` / `FileReadError` / `ParseError` 三个业务异常类，`io.read_text` 改为在边界处抛业务异常；JS 里对应 `class NotFoundError extends Error` 的层级写法
- 学习目标复述：① 能读懂 Traceback 并定位到出错行；② 能写 `try / except / else / finally` 并说清各块执行时机；③ 能用 `raise...from` 保留异常链；④ 能定义业务异常并在边界处转换

#### 二、知识点 1：读报错为什么从最后一行往上看

##### 定义

- Traceback 是调用栈的展开：从上到下是「谁调的」，最后一行才是「哪个异常、什么原因」；异常类型是类，`except` 按继承匹配
- 为什么这样设计：Python 用异常做流程控制，惯用法是 EAFP（先做，错了再处理），不是 LBYL（先检查再做）；这让正常路径更干净
- JS 对照：`try/catch` 与 `e.stack` 类似，但 JS 的 `throw` 规范上只能抛 `Error` 子类，Python 的 `raise` 可以抛任何异常类

##### 基本使用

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

##### 高阶用法

- 用 `traceback.extract_tb(e.__traceback__)` 把栈帧拆成结构化数据，取最后一帧的 `lineno` / `line` 就能程序化定位出错位置
- 配合 `type(e).__name__` 与 `str(e)`，可以在日志里输出「异常类型 + 消息 + 出错行」

```python
# notebook cell 2.1-高阶：用 traceback 模块拿到结构化栈帧
import traceback

try:
    int("abc")
except ValueError as e:
    frames = traceback.extract_tb(e.__traceback__)
    print(frames[-1].lineno, frames[-1].line)
    print(type(e).__name__, str(e))
```

- 输出：待 notebook 实际运行回填（预期最后一行栈帧的文件名与行号、对应代码行；`ValueError invalid literal for int() with base 10: 'abc'`）
- 🧪 试一试：把 `int("abc")` 改成 `1 / 0`，看异常类型和消息怎么变

##### 注意事项

- 坑：只看 Traceback 第一行会误以为错在最外层调用处；`eval(expr)` 里的报错还会多出 `File "<string>"` 的栈帧，必须往下看到最后一行才能定位到表达式本身。修正：先看最后一行的类型与消息，再自下往上找自己代码里的 `File "...", line N`。原因：Traceback 的顺序是「调用者 → 被调用者」，最内层最后打印

##### 面试（简版）

- 考点：Traceback 的阅读顺序与常见异常类型
- 答案：Traceback 从上到下是调用链，最后一行是异常类型与消息；先看最后一行，再往上找自己代码的行号。常见的有 `ZeroDivisionError` / `ValueError` / `FileNotFoundError`
- 佐证代码：notebook cell 2.1 对 `1 / 0`、`int("abc")`、`open("不存在.txt")` 三类表达式输出 `['ZeroDivisionError', 'ValueError', 'FileNotFoundError']`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：`try / except / else / finally` 四块各在什么时候执行

##### 定义

- `try` 包住可能出错的代码，`except` 按异常类型捕获，`else` 在 `try` 没抛异常时执行，`finally` 无论是否异常都执行
- 为什么这样设计：为什么有 `else`——把「可能出错的代码」和「成功后才做的代码」分开，避免 `except` 误捕获后者
- JS 对照：`try/catch` ↔ `try/except`，`catch (e)` ↔ `except ZeroDivisionError as e`；JS 没有 `else` 块

##### 基本使用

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

##### 高阶用法

- 用 `else` 把「解析成功后的校验」隔离出来，既不被 `except` 误捕获，也能复用 `finally` 做统一清理
- `finally` 里的清理代码在 `return` 或异常继续上抛之前都会执行

```python
# notebook cell 2.2-高阶：else 隔离成功路径，finally 保证清理
def parse_dose(text: str) -> float:
    try:
        value = float(text)
    except ValueError as e:
        raise ValueError(f"剂量格式不对: {text!r}") from e
    else:
        if value <= 0:
            raise ValueError("剂量必须为正")
        return value
    finally:
        print(f"解析结束: {text!r}")


print(parse_dose("0.25"))
```

- 输出：待 notebook 实际运行回填（预期先打印 `解析结束: '0.25'`，再打印 `0.25`）
- 🧪 试一试：把 `else` 里的 `if value <= 0: raise` 挪进 `try`，看 `parse_dose("-1")` 的报错消息变成什么（提示：会被自己的 `except ValueError` 捕获）

##### 注意事项

- 坑 1：`except:` 或 `except Exception: pass` 吞掉所有异常，连 `KeyboardInterrupt` 都接不住（它继承 `BaseException`），但真正的 bug 也被隐藏。修正：捕获最窄的异常类型，至少 `logging.exception` 后再 `raise`。原因：裸 `except` 把「预期错误」和「程序 bug」混在一起

```python
# 错误：吞掉所有异常，bug 也被隐藏
try:
    int("abc")
except Exception:
    pass

# 修正：捕获最窄的异常类型，记录后重新抛出
import logging

try:
    int("abc")
except ValueError:
    logging.exception("解析失败")
    raise
```

##### 面试（简版）

- 考点：`try / except / else / finally` 的执行时机与 `else` 的意义
- 答案：`try` 里的代码按顺序执行，抛异常进 `except`，没异常进 `else`，`finally` 无论如何都执行；`else` 把成功后的逻辑与可能出错的逻辑分开，避免被 `except` 误捕获
- 佐证代码：notebook cell 2.2 中 `divide(2, 1)` 打印 `else：没有异常才执行` / `finally：无论如何都执行` / `2.0`；`divide(2, 0)` 打印 `except：除数为 0` / `finally：无论如何都执行` / `0.0`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：自定义异常为什么要用 `raise ... from` 保留因果链

##### 定义

- 业务异常继承 `Exception`（`class DruglabelError(Exception)`），`except` 按继承匹配；`raise NewError() from e` 把原始异常挂到 `__cause__` 上，Traceback 里显式打印因果
- 为什么这样设计：异常链让排查时能看到「根本原因」——不丢原始异常的 Traceback，调用方只需认业务异常基类
- JS 对照：`throw new Error()` ↔ `raise ValueError()`；JS 里常用 `new Error(msg, { cause: e })`，Python 用 `raise ... from e`

##### 基本使用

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

##### 高阶用法

- `__cause__` 是 `from e` 显式设置的因果，`__context__` 是异常处理过程中自动记录的隐式上下文；`__suppress_context__` 在用了 `from e` 后为 `True`，Traceback 只显示显式因果
- 排查时优先看 `__cause__`，它能告诉你「这个业务异常是从哪个底层异常转过来的」

```python
# notebook cell 2.3-高阶：显式因果 __cause__ vs 隐式上下文 __context__
class DruglabelError(Exception):
    """业务异常基类。"""

try:
    try:
        1 / 0
    except ZeroDivisionError as e:
        raise DruglabelError("计算失败") from e
except DruglabelError as e:
    print(type(e.__cause__).__name__, type(e.__context__).__name__)
    print(e.__suppress_context__)
```

- 输出：待 notebook 实际运行回填（预期 `ZeroDivisionError ZeroDivisionError`；`True`）
- 🧪 试一试：把 `from e` 去掉再跑，看 `__cause__` 与 `__suppress_context__` 变成什么（提示：`None` 与 `False`，此时显示的是隐式 `__context__`）

##### 注意事项

- 坑 2：在 `except` 里 `raise NewError()`，丢失了原始异常的 Traceback。修正：`raise NewError() from e`。原因：异常链让排查时能看到「根本原因」

```python
# 错误：丢失原始异常的因果
try:
    open("缺失.txt", encoding="utf-8")
except OSError:
    raise FileReadError("说明书读取失败")

# 正确：用 from 保留 __cause__
try:
    open("缺失.txt", encoding="utf-8")
except OSError as e:
    raise FileReadError("说明书读取失败") from e
```

##### 面试（简版）

- 考点：自定义异常与 `raise ... from` 的异常链
- 答案：业务异常继承 `Exception` 或业务基类，`except` 按继承匹配；`raise NewError() from e` 把原始异常设为 `__cause__`，Traceback 会显示「直接原因」，排查时能追到根因
- 佐证代码：notebook cell 2.3 输出 `FileReadError cause = FileNotFoundError`；去掉 `from e` 后 `cause =` 变成 `None`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 读外部文件 → 在边界把 `OSError` 转成业务异常 → `raise FileReadError(path, e) from e` → 调用方只需认 `DruglabelError`
  - 解析说明书 → 异常里带上下文（行号、原行） → `raise ParseError(line_no, line) from e` → 日志里能直接定位到哪一行
  - 捕获异常 → 只捕获最窄的类型 → `except FileNotFoundError:` → 避免把程序 bug 当预期错误吞掉
  - 记录异常 → `logging.exception` 后再 `raise` → `logging.exception("读取失败"); raise` → 保留原始 Traceback
  - 禁止静默失败 → 不要 `except Exception: pass` → 改为记录并重新抛出 → bug 不会被隐藏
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

- 跑一下落地代码：`FileReadError(path, e)` 的 `str(e)` 是 `无法读取文件 {path}: {cause}`，`ParseError(line_no, line)` 的 `str(e)` 是 `第 {line_no} 行无法解析: {line!r}`；两者都继承自 `DruglabelError`
- 改一改落地代码：把 `io.read_lines` 包一层，捕获 `OSError` 后 `raise FileReadError(path, e) from e`（提示：注意 `from e` 与 `__cause__`，答案在 notebook 末 cell）

#### 四、扩展

> 本篇讲异常语法与读错。`with` 已在第 07 篇；`logging.exception` 留第 33 篇；FastAPI 的异常处理器留第 23 篇。

- `ExceptionGroup` / `except*`（3.11+）：一次处理多个异常，只作了解，按需查官方文档
- `logging.exception`：把异常连同 Traceback 写进日志，留第 33 篇
- FastAPI 的异常处理器：把业务异常转成 HTTP 响应，留第 23 篇
- `traceback` 模块：`format_exception` / `print_exc` 等结构化输出，按需查官方文档

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| try / catch / finally 结构；自定义异常类 | 异常类型是类，`except` 按继承匹配（`except Exception` 能接住几乎所有）；没有 `catch (e)` 的「类型判断」写法 | `try...else`：没异常时执行，让成功路径不被同一个 `except` 吞掉 |
| `throw` 只能抛 Error 子类（规范上） | 捕获后可以 `raise` 不带参数重新抛出原异常 | `raise NewError() from e` 显式声明因果；Traceback 从下往上读 |

- 小结：
  - 读 Traceback 从最后一行开始，先看异常类型与消息，再往上找自己代码的行号
  - 捕获最窄的异常类型，用 `else` 隔离成功路径、`finally` 做清理
  - 转换异常时用 `raise ... from e` 保留因果链，不要 `except Exception: pass`

**产出物**：`druglabel/errors.py`

#### 六、面试核心问

**面试核心问 1：`try/except/else/finally` 各在什么时候执行？`else` 存在的意义是什么？**

- 💬 面试官：`try/except/else/finally` 各在什么时候执行？`else` 存在的意义是什么？
- ✅ 标准答案：`try` 里的代码按顺序执行；抛异常时进入匹配的 `except`；`try` 没有抛异常才执行 `else`；`finally` 无论是否异常、是否 `return` 都执行。`else` 存在的意义是把「成功后才做的代码」与「可能出错的代码」分开，避免后者被同一个 `except` 误捕获
- 🎁 加分答案：把「解析成功后的校验」放在 `else` 里，抛出的异常不会被自己的 `except` 吃掉；`finally` 里的清理会在 `return` 或异常上抛之前执行
- 🔧 真实案例：notebook cell 2.2 的 `divide(2, 1)` 依次打印 `else：没有异常才执行`、`finally：无论如何都执行`、`2.0`；`divide(2, 0)` 打印 `except：除数为 0`、`finally：无论如何都执行`、`0.0`

**面试核心问 2：`raise X from e` 和直接 `raise X` 有什么区别？**

- 💬 面试官：`raise X from e` 和直接 `raise X` 有什么区别？
- ✅ 标准答案：`raise X from e` 显式把 `e` 设为新异常的 `__cause__`，Traceback 里会显示「The above exception was the direct cause of the following exception」，保留因果链；直接 `raise X` 会隐式把当前异常记为 `__context__`，但 `__cause__` 为 `None`，原始 Traceback 的因果不明确
- 🎁 加分答案：用 `from e` 后 `__suppress_context__` 为 `True`，Traceback 只展示显式因果；排查时看 `e.__cause__` 就能知道业务异常是从哪个底层异常转过来的。工程上在边界处转换异常时应该总是 `from e`
- 🔧 真实案例：notebook cell 2.3 用 `raise FileReadError("说明书读取失败") from e` 后输出 `FileReadError cause = FileNotFoundError`；去掉 `from e` 后 `cause =` 变成 `None`

**面试核心问 3：为什么不推荐 `except Exception: pass`？**

- 💬 面试官：为什么不推荐 `except Exception: pass`？
- ✅ 标准答案：`except Exception: pass` 会把「预期错误」和「程序 bug」混在一起，真正的 bug 也被静默吞掉，排查时没有任何线索；裸 `except:` 更糟，它连继承 `BaseException` 的 `KeyboardInterrupt` 也会接住，程序无法用 Ctrl+C 中断
- 🎁 加分答案：正确做法是捕获最窄的异常类型（如 `except FileNotFoundError:`），至少 `logging.exception` 记录后再 `raise` 重新抛出；`else` 用来隔离成功路径，避免误捕获
- 🔧 真实案例：调试时 `try: ... except Exception: pass` 让 `int("abc")` 的 `ValueError` 无声消失，直到线上才暴露；改成 `except ValueError: logging.exception("解析失败"); raise` 后立刻能看到 Traceback

#### 七、参考

- Python 官方文档 3.13（中文）「错误和异常」：https://docs.python.org/zh-cn/3/tutorial/errors.html
- Python 官方文档 3.13（中文）「内置异常」：https://docs.python.org/zh-cn/3/library/exceptions.html
- Python 官方文档 3.13（中文）「`traceback` — 打印或检索栈回溯」：https://docs.python.org/zh-cn/3/library/traceback.html

> 🔖 这是「Python 学习路线」的第 8 篇。上一篇：《模块、包、文件 I/O 与 `with`》；下一篇预告：《OOP 入门与类型注解入门》

---

### 第 09 篇：OOP 入门与类型注解入门

**副标题**：Python 没有 `private`，类型注解在运行时还在——这两点决定了 Pydantic 和 FastAPI 为什么只可能诞生在 Python

**学习目标**：能写 class / `__init__` / 实例属性 / 类属性 / 继承 / `super()` / `@property`；能区分实例属性与类属性并避开「可变类属性共享」坑；能写基础类型注解并让 mypy 跑通第一个类

**前置准备**：第 08 篇；预计 2.5 小时；notebook：`labs/python/notebooks/09-oop-typing-intro.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

#### 一、开篇：终点图与问题

- 场景：给 `druglabel` 写一个 `InstructionService`，封装「加载、按名搜索、统计剂型」——Node 里你会用 `class`、`#private`、`get` 访问器、TS 的 `private` 与接口
- 你熟悉的代码：`class Service { #items = []; get count() { } static VERSION = '1' }`、TS 的 `private readonly`
- 本篇终点图：读完后 `druglabel/service.py` 多出 `InstructionService` 类（类属性 `VERSION`、实例属性 `_drugs`、`@property count`、`search` / `form_distribution`），带类型注解并通过 mypy；JS 里对应 `class Service { #items = []; get count() { } static VERSION = '1' }`
- 学习目标复述：① 能写 class / `__init__` / 实例属性 / 类属性 / 继承 / `super()` / `@property`；② 能区分实例属性与类属性并避开「可变类属性共享」坑；③ 能写基础类型注解并让 mypy 跑通第一个类

#### 二、知识点 1：`class` 怎么定义、继承怎么用 `super()`

##### 定义

- `class` 定义类，`__init__(self, ...)` 在实例创建后初始化属性，`self` 是实例本身；子类在类名括号里写父类，并在自己的 `__init__` 里调用 `super().__init__(...)`；类属性写在类体里，所有实例共享
- 为什么这样设计：为什么没有 `private`——Python 的哲学是「我们都是成年人」，用约定不用强制；`#items` ↔ `self._items`（只是约定），`__x` 名称改写只解决「子类不小心覆盖」的问题
- JS 对照：`constructor()` ↔ `__init__(self)`；`extends` ↔ 类名括号里写父类；`static VERSION` ↔ 类属性；`#private` ↔ `self._items` 约定

##### 基本使用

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

##### 高阶用法

- 子类覆盖方法后仍可用 `super().方法()` 调父类实现，`__mro__` 能看到方法查找顺序（Capsule → Drug → Base → object）
- 继承链上的 `super()` 是协作式的：它按 MRO 找下一个类，而不是写死父类

```python
# notebook cell 2.1-高阶：覆盖方法后调用父类实现
class Drug(Base):
    def describe(self) -> str:
        return f"{self.name}（{self.form}）"


class Capsule(Drug):
    def describe(self) -> str:
        return super().describe() + " [胶囊剂]"


c = Capsule("阿莫西林胶囊", "胶囊")
print(c.describe())
print(Capsule.__mro__)
```

- 输出：待 notebook 实际运行回填（预期 `阿莫西林胶囊（胶囊） [胶囊剂]`；`__mro__` 依次为 `Capsule → Drug → Base → object`）
- 🧪 试一试：把 `super().describe()` 改成 `Drug.describe(self)`，看结果是否一样（一样，但硬编码父类会破坏协作式继承）

##### 注意事项

- 坑：`__init__` 忘了 `self.`，写成 `items = []`，实例上根本没有这个属性。真实报错 `AttributeError: 'Service' object has no attribute 'items'`

```python
# 错误：items 只是局部变量，没挂到实例上
class Service:
    def __init__(self) -> None:
        items = []

# 正确：用 self. 挂到实例上
class Service:
    def __init__(self) -> None:
        self.items: list[str] = []
```

##### 面试（简版）

- 考点：类定义、`__init__`、继承与 `super()`、`_x` 约定
- 答案：`__init__(self)` 初始化实例属性；子类在类名括号里写父类并在 `__init__` 里 `super().__init__(...)`；Python 没有 `private`，`_x` 是约定、`__x` 触发名称改写
- 佐证代码：notebook cell 2.1 的 `Drug("阿莫西林胶囊", "胶囊")` 输出 `阿莫西林胶囊 胶囊 0.1.0`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：类属性和实例属性有什么区别，为什么 `@property` 能当属性用

##### 定义

- 实例属性在 `__init__` 里通过 `self.x = …` 创建，每个实例各有一份；类属性写在类体里，挂在类对象上被所有实例共享；`@property` 把方法变成「访问时不用加括号」的属性
- 为什么这样设计：类属性是类对象上的一个属性，实例查找属性时先找实例 `__dict__` 再找类，所以类上的可变对象会被所有实例共享——Python 保留这条简单查找链，不自动拷贝默认值
- JS 对照：`get count()` ↔ `@property def count`，访问时不用加括号；`static VERSION` ↔ 类属性；TS 的 `private` ↔ `_x` 约定

##### 基本使用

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

##### 高阶用法

- `@property` 只读属性：不加 setter 时赋值会抛 `AttributeError: property 'count' of 'Service' object has no setter`
- 类属性适合放常量（如 `VERSION`），可变默认值（如 `list`）一律放进 `__init__`

```python
# notebook cell 2.2-高阶：@property 只读计算属性 + 类属性当常量
class Service:
    VERSION = "0.1.0"

    def __init__(self, items: list[str]) -> None:
        self._items = list(items)

    @property
    def count(self) -> int:
        return len(self._items)


s = Service(["阿莫西林胶囊", "布洛芬"])
print(s.count, Service.VERSION)
s.count = 10
```

- 输出：待 notebook 实际运行回填（预期 `2 0.1.0`；再赋值 `s.count = 10` 抛 `AttributeError: property 'count' of 'Service' object has no setter`）
- 🧪 试一试：给 `count` 加 `@count.setter`，让它可以被赋值并校验非负（提示：改一改落地代码里就是给 `name` 加 setter 拒绝空串）

##### 注意事项

- 坑：`class Service: items: list = []` 当作「默认空列表」，两个实例互相看见对方的元素（Python 官方教程 9.3.5 的 `Dog.tricks`）。非预期输出。修正：在 `__init__` 里 `self.items: list[str] = []`。原因：类属性是类对象上的一个属性，所有实例通过查找链共享同一个 list

```python
# 错误：所有实例共享同一个 list
class Service:
    items: list[str] = []

# 正确：每个实例在 __init__ 里创建自己的 list
class Service:
    def __init__(self) -> None:
        self.items: list[str] = []
```

##### 面试（简版）

- 考点：实例属性与类属性的区别、可变类属性共享坑、`@property`
- 答案：实例属性在 `__init__` 里用 `self.x` 创建，每个实例一份；类属性挂在类对象上被所有实例共享，可变对象放类属性会串数据；`@property` 把方法变成属性访问
- 佐证代码：notebook cell 2.2 中 `a.items.append("x")` 后 `print(a.items, b.items, a.count)` 输出 `['x'] ['x'] 0`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：类型注解为什么在运行时还在，mypy 又在什么时候检查

##### 定义

- 类型注解是元数据：不改变运行时行为，但存在 `__annotations__` 里可被读取；`uv run mypy` 在运行前做静态检查
- 为什么这样设计：为什么注解运行时存在——这让「一个 class 既是类型定义又是数据 Schema」成为可能；TS 的类型编译后擦除，所以需要 Zod 单独写 Schema，Python 的 Pydantic 直接从注解生成（第 23 篇）
- JS 对照：TS 的类型在编译后被擦除，运行时拿不到；Python 的注解运行时还在，Pydantic / FastAPI 正是靠它做运行时校验

##### 基本使用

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

##### 高阶用法

- 用 `typing.get_type_hints()` 读取解析后的注解（支持前向引用与字符串注解），比直接读 `__annotations__` 更稳
- 在文件顶部加 `from __future__ import annotations` 后，`__annotations__` 里存的是字符串，要还原成类型得用 `get_type_hints`

```python
# notebook cell 2.3-高阶：运行时读取注解，支持 X | None 写法
from typing import get_type_hints


def find(keyword: str, limit: int | None = None) -> list[str]:
    return []


print(find.__annotations__)
print(get_type_hints(find))
```

- 输出：待 notebook 实际运行回填（预期注解字典含 `'keyword': <class 'str'>`、`'limit': int | None`、`'return': list[str]`）
- 🧪 试一试：在文件顶部加 `from __future__ import annotations` 再打印 `__annotations__`，看注解是否变成字符串

##### 注意事项

- 坑：注解不改变运行时行为——`to_int("abc")` 照样返回 `"abc"`，不会报错；mypy 只做静态检查，漏写注解的函数默认不检查。修正：给函数写全参数与返回值注解，并在 `labs/python/` 下跑 `uv run mypy druglabel/service.py`。原因：注解只是元数据，校验要另找运行时框架（Pydantic，第 23 篇）

```python
# 注解只是声明：运行时不会拦截
def to_int(x: int) -> int:
    return x

print(to_int("abc"))  # 输出 abc，不报错

# 静态检查：声明返回 int 却返回 str，mypy 会报错
def bad(x: int) -> int:
    return str(x)
```

##### 面试（简版）

- 考点：类型注解的运行时存在性、与 TS 的区别、mypy 的作用
- 答案：Python 的注解是运行时元数据，存在 `__annotations__` 里但不改变行为；TS 的类型编译后擦除。mypy 在写代码 / 提交前做静态检查，Pydantic / FastAPI 在运行时读注解做校验
- 佐证代码：notebook cell 2.3 的 `print(to_int.__annotations__)` 输出 `{'x': <class 'int'>, 'return': <class 'int'>}`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 类里放默认值 → 可变对象一律放进 `__init__` → `self.items: list[str] = []` → 类属性共享会串数据
  - 对外暴露只读属性 → `@property` 不加 setter → `@property def count(self) -> int` → 防止外部直接改内部状态
  - 内部属性 → `_` 前缀约定 → `self._drugs` → 告知调用方不要直接访问
  - 类型检查 → 提交前跑 mypy → `uv run mypy druglabel/service.py` → 把类型错误挡在运行前
  - 数据校验 → 用注解 + Pydantic（第 23 篇） → `class Drug(BaseModel)` → 注解在运行时存在才能自动校验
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

- 跑一下落地代码：`InstructionService([...]).count` 返回药品数量；`search("阿莫")` 返回名称或厂家包含关键字的 `Drug` 列表；`form_distribution()` 返回 `dict[DosageForm, int]` 剂型分布
- 改一改落地代码：给 `Drug` 的 `name` 加一个 property setter，拒绝空字符串（提示：第 13 篇会讲描述符，这里先用 `@name.setter`，答案在 notebook 末 cell）

#### 四、扩展

> 本篇讲 OOP 写法与注解入门。dunder / MRO / 描述符 / 元类留第 13 篇；`Generic` / `Protocol` 留第 12 篇；dataclass 进阶留第 13 篇。

- 描述符：`@property` 的底层机制，留第 13 篇
- dunder / MRO / 元类：属性查找与类创建的高级机制，留第 13 篇
- `Generic` / `Protocol`：泛型与结构化子类型，留第 12 篇
- dataclass：用注解自动生成 `__init__` / `__repr__`，进阶留第 13 篇
- Pydantic：运行时按注解校验数据，留第 23 篇

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 类、继承、方法、静态成员 | 没有 `private`：`_x` 是约定，`__x` 触发名称改写避免子类冲突 | 类型注解是元数据，运行时存在（存在 `__annotations__` 里），Pydantic / FastAPI 全靠它做运行时校验 |
| `get` 访问器 ↔ `@property` | 实例属性在 `__init__` 里通过 `self.x = …` 创建；类属性被所有实例共享 | `X \| None` 代替 `Optional[X]`；mypy 基线在本篇升级 |

- 小结：
  - 把实例属性写在 `__init__` 里，可变对象不要放类属性
  - 用 `_x` 表内部、`@property` 做校验型属性
  - 记住类型注解在运行时存在，这是 Python 生态的底层红利

**产出物**：`druglabel/service.py`（`InstructionService`）

#### 六、面试核心问

**面试核心问 1：Python 的实例属性和类属性有什么区别？可变对象作类属性会出什么问题？**

- 💬 面试官：Python 的实例属性和类属性有什么区别？可变对象作类属性会出什么问题？
- ✅ 标准答案：实例属性在 `__init__` 里通过 `self.x = …` 创建，每个实例各有一份；类属性写在类体里、挂在类对象上，所有实例通过查找链共享同一份。把 `list` / `dict` 这类可变对象放成类属性，一个实例修改后所有实例都能看见
- 🎁 加分答案：实例查找属性时先找实例 `__dict__` 再找类，所以给实例重新赋值不会影响类属性，但 `append` 这类原地修改会直接改到共享对象。可变默认值应放进 `__init__` 里写成 `self.items = []`
- 🔧 真实案例：notebook cell 2.2 中 `a.items.append("x")` 后 `print(a.items, b.items, a.count)` 输出 `['x'] ['x'] 0`——`b` 也看见了 `a` 追加的元素；把 `items` 移进 `__init__` 后 `b.items` 才是空列表

**面试核心问 2：Python 有 `private` 吗？`_x` 和 `__x` 的区别是什么？**

- 💬 面试官：Python 有 `private` 吗？`_x` 和 `__x` 的区别是什么？
- ✅ 标准答案：Python 没有强制的 `private`。`_x` 只是约定「这是内部属性，别直接访问」；`__x` 会触发名称改写（变成 `_类名__x`），目的是避免子类不小心覆盖同名属性，但它仍然可以被访问
- 🎁 加分答案：Python 的哲学是「我们都是成年人」，用约定不用强制；`__x` 的名称改写只解决「子类冲突」的问题，不提供安全隔离。需要受控访问时用 `@property` 加校验
- 🔧 真实案例：`InstructionService` 把内部列表写成 `self._drugs`，外部通过 `@property count` 只读访问；`__x` 的改写机制会在第 13 篇讲描述符时展开

**面试核心问 3：Python 的类型注解在运行时存在吗？这和 TS 有什么不同？这个差异催生了哪些框架？**

- 💬 面试官：Python 的类型注解在运行时存在吗？这和 TS 有什么不同？这个差异催生了哪些框架？
- ✅ 标准答案：存在，注解保存在函数的 `__annotations__` 里，可以运行时读取；但它只是元数据，不改变运行时行为。TS 的类型在编译后被擦除，运行时拿不到，所以需要 Zod 之类单独写 Schema。这个差异催生了 Pydantic 和 FastAPI：直接从类注解生成运行时校验和文档
- 🎁 加分答案：Python 的 `X | None` 是 3.10+ 的写法，代替 `Optional[X]`；mypy 在写代码 / 提交前做静态检查，Pydantic 在运行时读注解做校验，两者互补
- 🔧 真实案例：notebook cell 2.3 的 `print(to_int.__annotations__)` 输出 `{'x': <class 'int'>, 'return': <class 'int'>}`；把 `return x` 改成 `return str(x)` 后 `uv run mypy druglabel/service.py` 报错

#### 七、参考

- Python 官方文档 3.13（中文）「类」：https://docs.python.org/zh-cn/3/tutorial/classes.html
- Python 官方文档 3.13（中文）「内置函数 · `property`」：https://docs.python.org/zh-cn/3/library/functions.html#property
- Python 官方文档 3.13（中文）「`typing` — 对类型提示的支持」：https://docs.python.org/zh-cn/3/library/typing.html

> 🔖 这是「Python 学习路线」的第 9 篇。上一篇：《异常：Traceback 怎么读、`try/except/else/finally` 与异常链》；下一篇预告：《迭代器与生成器：惰性求值处理大文件》

---

### 第 10 篇：迭代器与生成器：惰性求值处理大文件

**副标题**：JS 的 Generator 是「可选特性」，Python 的生成器是「标准库的基础设施」——读 10 万行说明书不爆内存靠它

**学习目标**：能实现 `__iter__` / `__next__` 自定义可迭代对象；能用 `yield` 写惰性管道并用 `itertools` 组合；能解释「生成器只能消费一次」

**前置准备**：第 09 篇；预计 2 小时；notebook：`labs/python/notebooks/10-iterators-generators.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 B（Python 独有机制）**

#### 一、开篇：终点图与问题

- 场景：说明书文件有 10 万行，要「读 → 清洗 → 过滤」三步处理，不想把全部内容放进内存
- 你熟悉的代码：Node 的 `Readable.pipe(Transform)` 流，或 JS 的 `function*` + `yield`（读者可能用过，但多数 Node 项目里不常用）
- 本篇终点图：读完后 `druglabel/pipeline.py` 多出 `read → clean → parse → filter` 四段生成器管道（`parse_tagged` / `filter_nonempty` / `clean_pipeline`），只有最终消费时才逐行计算；JS 里对应 `Readable.pipe(Transform)` 或 `function*` + `yield`
- 学习目标复述：① 能实现 `__iter__` / `__next__` 自定义可迭代对象；② 能用 `yield` 写惰性管道并用 `itertools` 组合；③ 能解释「生成器只能消费一次」

#### 二、知识点 1：手写迭代器为什么不如一行 `yield`

##### 定义

- 可迭代对象实现 `__iter__`，迭代器实现 `__iter__` + `__next__`（耗尽时抛 `StopIteration`）；函数体里出现 `yield` 就自动成为生成器，自动实现 `__iter__` / `__next__`
- 为什么这样设计：`for` 协议统一了所有容器的遍历方式——`for` 背后先调用 `iter()` 拿到迭代器，再反复 `next()` 直到 `StopIteration`；生成器把「手写状态机」压缩成 `yield`
- JS 对照：`for...of` 消费可迭代对象 ↔ `for...in`；`function*` + `yield` 的暂停 / 恢复语义；`done: true` ↔ `StopIteration`

##### 基本使用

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

##### 高阶用法

- `yield` 不只是产出值，还能通过 `send()` 接收值：`value = yield total` 在恢复时拿到调用方传入的参数
- 用 `next(gen)` 启动生成器（推进到第一个 `yield`），之后用 `gen.send(x)` 送入值

```python
# notebook cell 2.1-高阶：yield 不只是产出，还能接收值
def accumulator():
    total = 0
    while True:
        value = yield total
        if value is None:
            break
        total += value


acc = accumulator()
print(next(acc))    # 启动生成器，返回初始 total
print(acc.send(10))
print(acc.send(5))
```

- 输出：待 notebook 实际运行回填（预期 `0`；`10`；`15`）
- 🧪 试一试：在 `acc.send(5)` 之后调用 `acc.close()`，再看 `next(acc)` 抛什么

##### 注意事项

- 坑：在 `__next__` 里忘了 `raise StopIteration`，`for` 变成死循环。修正：索引到末尾必须抛 `StopIteration`

```python
# 错误：没有终止条件，索引变负后无限循环
def __next__(self) -> int:
    self.i -= 1
    return self.data[self.i]

# 正确：耗尽时必须抛 StopIteration
def __next__(self) -> int:
    if self.i == 0:
        raise StopIteration
    self.i -= 1
    return self.data[self.i]
```

##### 面试（简版）

- 考点：可迭代对象与迭代器的区别、`yield` 如何简化 `__iter__` / `__next__`
- 答案：可迭代对象实现 `__iter__` 返回迭代器，迭代器实现 `__iter__` + `__next__`，耗尽抛 `StopIteration`；函数体里出现 `yield` 就自动生成器，不用手写状态机
- 佐证代码：notebook cell 2.1 的 `Reverse` 类与 `reverse()` 生成器都输出 `[3, 2, 1]`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：读 10 万行为什么生成器不爆内存

##### 定义

- 生成器表达式 `(x for x in ...)` 与 `yield` 都只在被消费时才计算下一个元素，内存占用与数据规模无关
- 为什么这样设计：惰性求值让「处理无限或超大序列」成为可能，内存占用与数据规模无关；`for` 协议统一了所有容器的遍历方式
- JS 对照：JS 里对应 `Readable.pipe(Transform)` 流式处理，边读边处理、不把全部数据放进内存

##### 基本使用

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

##### 高阶用法

- 惰性链只在最终消费时计算：`islice` 取前 N 项时，后面的元素根本不会被生成
- 把生成器表达式直接交给 `islice` / `sum` / `next`，避免中间 `list()` 物化

```python
# notebook cell 2.2-高阶：惰性链只消费需要的前几项
from itertools import islice

lines = (f"第{i}行" for i in range(100_000))
first_three = list(islice((line for line in lines if line), 3))
print(first_three)
```

- 输出：待 notebook 实际运行回填（预期 `['第0行', '第1行', '第2行']`）
- 🧪 试一试：把 `islice(..., 3)` 去掉改成 `list(...)`，看内存和耗时怎么变

##### 注意事项

- 坑：生成器函数调用时不执行函数体，`gen = read_lines(path)` 只是返回生成器对象、文件还没打开；真正的 `FileNotFoundError` 要到第一次 `next(gen)`（或 `for` 循环）时才抛。修正：调试时先 `next(gen)` 触发一次，或在调用处就消费。原因：生成器保存的是「执行到哪」的状态，函数体在第一次 `next()` 才开始跑

##### 面试（简版）

- 考点：生成器为什么省内存、惰性求值的边界
- 答案：生成器只在被消费时计算下一个元素，不把整个序列放进内存，所以内存占用与数据规模无关；代价是调用时不执行函数体、错误也延迟到消费时才抛
- 佐证代码：notebook cell 2.2 中 10 万行数据下 list 版本峰值数千 KB、生成器版本个位数 KB
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：生成器为什么只能消费一次，`itertools` 怎么组合管道

##### 定义

- 生成器保存的是「执行到哪」的状态而不是数据，遍历到底就结束；`itertools` 的 `islice` / `chain` / `groupby` / `batched` 都是惰性组合器（`groupby` 要求先按 key 排序）
- 为什么这样设计：生成器保存的是「执行到哪」的状态，不是数据；要多次消费就该用容器
- JS 对照：JS 的 generator 同样是一次性的；`itertools` 是标准库级的惰性组合器，不需要自己写 Transform 流

##### 基本使用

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

##### 高阶用法

- `chain(a, b)` 把多个可迭代对象串成一条惰性管道，`batched(it, n)` 按批产出（3.12+）
- 组合器本身不物化数据，只有在 `list()` 或 `for` 消费时才真正计算

```python
# notebook cell 2.3-高阶：chain 拼接多个来源，batched 按批消费
from itertools import batched, chain

a = (x for x in [1, 2])
b = (x for x in [3, 4, 5])
print(list(chain(a, b)))
print([list(batch) for batch in batched((x for x in range(5)), 2)])
```

- 输出：待 notebook 实际运行回填（预期 `[1, 2, 3, 4, 5]`；`[[0, 1], [2, 3], [4]]`）
- 🧪 试一试：把 `batched(..., 2)` 的 2 改成 3，看最后一组变成什么

##### 注意事项

- 坑：把生成器当 list 用两次——第一次 `for` 有结果，第二次为空；或者 `len(gen)` 报 `TypeError: object of type 'generator' has no len()`。修正：需要多次遍历时先 `list(gen)` 物化，或用一个工厂函数每次生成新的。原因：生成器是迭代器，遍历到底就结束

```python
# 错误：同一个生成器消费两次，第二次为空
gen = (x for x in [1, 2, 3])
print(list(gen))   # [1, 2, 3]
print(list(gen))   # []

# 正确：用工厂函数每次生成新的生成器
def numbers():
    yield from [1, 2, 3]

print(list(numbers()), list(numbers()))
```

##### 面试（简版）

- 考点：生成器只能消费一次的原因、`itertools` 的组合方式
- 答案：生成器保存的是「执行到哪」的状态，遍历到底就结束，第二次遍历为空；需要多次遍历先 `list()` 物化或用工厂函数重新生成。`itertools` 提供 `islice` / `chain` / `groupby` / `batched` 等惰性组合器
- 佐证代码：notebook cell 2.3 的 `print(list(gen), list(gen))` 输出 `[1, 2, 3] []`；`groupby(sorted(makers))` 输出 `另一制药 1`、`示例制药 2`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 处理大文件 → 生成器逐行管道 → `(normalize_line(line) for line in read_lines(path))` → 内存与文件大小无关
  - 组合多个惰性步骤 → `yield` / 生成器表达式串联 → `filter_nonempty(normalize_line(line) for line in read_lines(path))` → 只在最终消费时计算一次
  - 需要多次遍历 → 先 `list()` 物化或用工厂函数 → `list(gen)` / 每次调用 `numbers()` → 生成器是一次性的
  - 按组聚合 → 先按 key 排序再 `groupby` → `groupby(sorted(makers))` → 否则同一组会被拆开
  - 按批处理 → `itertools.batched`（3.12+） → `batched(lines, 100)` → 下游批量写入更高效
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

- 跑一下落地代码：`clean_pipeline(path)` 返回 `Iterator[str]`，把 `read_lines` → `normalize_line` → `filter_nonempty` 三步惰性串联，只有被 `for` 或 `list()` 消费时才逐行读取
- 改一改落地代码：给管道加第四段 `batched(n=100)`，让下游按批处理（提示：`itertools.batched` 是 3.12 新增，接收可迭代对象，答案在 notebook 末 cell）

#### 四、扩展

> 本篇讲迭代协议与生成器。`async for` / 异步生成器留第 18 篇；`yield` 作为协程雏形的历史只提一句。

- `async for` / 异步生成器：异步迭代协议，留第 18 篇
- `yield from` / `send()` / `throw()` / `close()`：生成器的完整协议，也是协程的雏形，本篇只提一句
- `itertools` 其余组合器（`islice` / `chain` / `batched` / `groupby`）：按需查官方文档
- `more-itertools`：更多流式组合工具，按需查

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| `function*` + `yield` 的暂停 / 恢复语义 | 生成器是「一次性」的，消费完再 `for` 是空的；`done: true` ↔ `StopIteration` | `itertools`：`islice` / `chain` / `groupby` / `batched`（3.12）；生成器表达式 `(x for x in ...)` |
| `for...of` 消费可迭代对象 ↔ `for...in` | 可迭代（Iterable）与迭代器（Iterator）是两个概念；`for` 背后调用 `iter()` 再 `next()` | `yield` 可接收值：`send()` / `throw()` / `close()`（协程的雏形） |

- 小结：
  - 区分可迭代对象与迭代器，`for` 背后是 `iter()` 加 `next()`
  - 用 `yield` 写惰性管道，内存与数据规模无关
  - 记住生成器只能消费一次，需要多次遍历先物化

**产出物**：`druglabel/pipeline.py`

#### 六、面试核心问

**面试核心问 1：可迭代对象和迭代器有什么区别？`for...in` 循环背后做了什么？**

- 💬 面试官：可迭代对象和迭代器有什么区别？`for...in` 循环背后做了什么？
- ✅ 标准答案：可迭代对象实现 `__iter__` 并返回一个迭代器；迭代器实现 `__iter__` + `__next__`，每次 `next()` 返回下一个元素、耗尽时抛 `StopIteration`。`for...in` 背后先调用 `iter(obj)` 拿到迭代器，再循环调用 `next()` 直到 `StopIteration`
- 🎁 加分答案：生成器函数返回的对象既是可迭代对象又是迭代器（自动实现 `__iter__` / `__next__`）；手写 `Reverse` 类时要在 `__next__` 里显式抛 `StopIteration`，否则 `for` 会变成死循环
- 🔧 真实案例：notebook cell 2.1 的 `Reverse` 类和 `reverse()` 生成器都输出 `[3, 2, 1]`；把 `raise StopIteration` 注释掉后 `list(Reverse([1, 2, 3]))` 无限循环

**面试核心问 2：生成器为什么省内存？它和 `function*` 的区别是什么？**

- 💬 面试官：生成器为什么省内存？它和 `function*` 的区别是什么？
- ✅ 标准答案：生成器只在被消费时才计算下一个元素，不把整个序列放进内存，所以内存占用与数据规模无关。它和 JS 的 `function*` 在暂停 / 恢复语义上相似，但 Python 的生成器是标准库的基础设施：`for` 协议、`itertools` 组合器、文件逐行读取都建立在它之上
- 🎁 加分答案：Python 的生成器表达式 `(x for x in ...)` 写起来比 `function*` 更短；`yield` 还能通过 `send()` 接收值，是协程的雏形。代价是调用时不执行函数体，错误要到消费时才暴露
- 🔧 真实案例：notebook cell 2.2 用 `tracemalloc` 对比 10 万行数据：list 版本峰值数千 KB、生成器版本个位数 KB

**面试核心问 3：生成器为什么只能遍历一次？工程上怎么处理「需要遍历两次」？**

- 💬 面试官：生成器为什么只能遍历一次？工程上怎么处理「需要遍历两次」？
- ✅ 标准答案：生成器保存的是「执行到哪」的状态而不是数据，遍历到底就结束，再遍历是空的；对生成器调用 `len()` 还会报 `TypeError: object of type 'generator' has no len()`。需要遍历两次时先 `list(gen)` 物化，或用工厂函数每次生成一个新的生成器
- 🎁 加分答案：`groupby` 也要求先按 key 排序，否则同一个厂家会被拆成两组；需要多次消费的数据应该用容器，而不是生成器
- 🔧 真实案例：notebook cell 2.3 的 `print(list(gen), list(gen))` 输出 `[1, 2, 3] []`；删掉 `sorted(...)` 直接 `groupby` 后同一个厂家被拆成两组

#### 七、参考

- Python 官方文档 3.13（中文）「类 · 迭代器与生成器」：https://docs.python.org/zh-cn/3/tutorial/classes.html#iterators
- Python 官方文档 3.13（中文）「`itertools` — 为高效循环创建迭代器的函数」：https://docs.python.org/zh-cn/3/library/itertools.html
- Python 官方文档 3.13（中文）「术语表 · generator」：https://docs.python.org/zh-cn/3/glossary.html#term-generator

> 🔖 这是「Python 学习路线」的第 10 篇。上一篇：《OOP 入门与类型注解入门》；下一篇预告：《闭包与装饰器：函数包装的 `@` 语法糖》

---

### 第 11 篇：闭包与装饰器：函数包装的 `@` 语法糖

**副标题**：TS 的 Decorator 是「类的元编程」，Python 的装饰器是「任何函数都能包一层」——`@` 只是 `f = deco(f)` 的糖

**学习目标**：能解释闭包的 cell 与晚绑定；能写不带参 / 带参 / 叠加三种装饰器并用 `functools.wraps` 保留元信息；能说出装饰器叠加顺序

**前置准备**：第 06 篇 LEGB、第 10 篇；预计 2 小时；notebook：`labs/python/notebooks/11-closures-decorators.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 B（Python 独有机制）**

#### 一、开篇：终点图与问题

- 场景：给 `normalize_line` 加「计时」和「重试」两个横切功能，不想改函数本身——Node 里你会手写高阶函数 `const timed = (fn) => async (...a) => { ... }`，或者用 NestJS 的装饰器（但那只用于类）
- 你熟悉的代码：JS 高阶函数包装、TC39 装饰器只用于类与方法
- 本篇终点图：读完后 `druglabel/decorators.py` 多出 `timing` / `retry(times, delay)` 等横切功能装饰器，可以不改原函数就加上计时与重试；JS 里对应手写高阶函数 `const timed = (fn) => async (...a) => { ... }`
- 学习目标复述：① 能解释闭包的 cell 与晚绑定；② 能写不带参 / 带参 / 叠加三种装饰器并用 `functools.wraps` 保留元信息；③ 能说出装饰器叠加顺序

#### 二、知识点 1：闭包捕获的为什么是 cell 而不是值

##### 定义

- 闭包捕获的是外层变量的「cell」（对变量的引用），不是当时的值；函数在调用时才去读这个变量，所以循环结束后闭包读到的都是循环变量的最终值
- 为什么这样设计：Python 按名字查找变量（LEGB），闭包只保存对 cell 的引用、不保存值；Python 没有 `let` 的块级绑定，要固定当前值就用默认参数 `i=i` 或 `functools.partial`
- JS 对照：JS 的 `let` 在每次循环创建新绑定，闭包各拿各的；Python 没有 `let` 的块级版本，循环里定义闭包会晚绑定（类似 `var` 的行为）

##### 基本使用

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

##### 高阶用法

- 用工厂函数为每轮循环创建独立作用域：调用一次 `make_adder(i)` 就把当时的 `i` 固定在参数里
- 与默认参数 `lambda x, i=i:` 等价，但工厂函数在逻辑复杂时更易读

```python
# notebook cell 2.1-高阶：用工厂函数为每轮循环创建独立作用域
def make_adder(i: int):
    return lambda x: x + i


adders = [make_adder(i) for i in range(3)]
print([f(0) for f in adders])
```

- 输出：待 notebook 实际运行回填（预期 `[0, 1, 2]`）
- 🧪 试一试：把 `make_adder(i)` 改成 `lambda x: x + i` 直接放进列表推导，看结果变回 `[2, 2, 2]` 还是 `[0, 1, 2]`

##### 注意事项

- 坑 1：`[lambda: i for i in range(3)]` 三个函数都打印 `2`（Hitchhiker's Guide「Late Binding Closures」）。非预期输出。修正：`lambda i=i: i`。原因：闭包在调用时才查找 `i`，此时循环已结束

```python
adders = [lambda: i for i in range(3)]       # 三个函数都返回 2
fixed = [lambda i=i: i for i in range(3)]    # 默认参数在定义时求值
print([f() for f in adders], [f() for f in fixed])
```

##### 面试（简版）

- 考点：闭包捕获 cell、循环里的晚绑定与固定方法
- 答案：闭包捕获的是外层变量的 cell（引用）而不是值，调用时才去读；循环结束后读到的都是最终值。用默认参数 `i=i`、`functools.partial` 或工厂函数固定当前值
- 佐证代码：notebook cell 2.1 的 `[f(0) for f in adders]` 输出 `[2, 2, 2]`，默认参数版本输出 `[0, 1, 2]`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：`@deco` 到底做了什么，为什么一定要加 `functools.wraps`

##### 定义

- `@timed` ≡ `normalize = timed(normalize)`：装饰器是接收函数、返回新函数的高阶函数；带参装饰器是三层函数（`@retry(times=3)` 先调用 `retry` 返回 `decorator`）；`@wraps(func)` 复制 `__name__` / `__doc__` 等元信息
- 为什么这样设计：为什么装饰器是「任意函数的」——Python 的函数是普通对象，「接收函数返回函数」是最自然的横切方式；不需要像 TS 那样引入类装饰器的元编程层
- JS 对照：JS 里用高阶函数手写 `const timed = (fn) => (...args) => { ... }`；TC39 装饰器只用于类 / 方法，不能直接包任意函数

##### 基本使用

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

##### 高阶用法

- `functools.wraps` 不只是 `__name__`：它还复制 `__doc__`、`__module__`、`__annotations__`，并设置 `__wrapped__` 让 `inspect.signature` 能看到原始签名
- 写通用装饰器时，包装函数用 `*args, **kwargs` 接住任意参数，再原样转发

```python
# notebook cell 2.2-高阶：wraps 保留了哪些元信息
import functools
import inspect


def logged(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper


@logged
def normalize(line: str) -> str:
    """去掉首尾空白。"""
    return line.strip()


print(normalize.__name__, normalize.__doc__)
print(inspect.signature(normalize))
```

- 输出：待 notebook 实际运行回填（预期 `normalize 去掉首尾空白。`；`(line: str) -> str`）
- 🧪 试一试：删掉 `@functools.wraps(func)`，看 `normalize.__name__`、`__doc__` 与 `inspect.signature` 各变成什么

##### 注意事项

- 坑 2：装饰器不加 `@wraps(func)`，被装饰函数的 `__name__` 变成 `wrapper`，文档、调试、序列化全出问题。修正：`@functools.wraps(func)`。原因：包装函数是另一个函数，元信息要手动复制

```python
# 错误：元信息丢失，normalize.__name__ 变成 wrapper
def timed(func):
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper

# 正确：用 functools.wraps 复制 __name__ / __doc__ / __wrapped__
def timed(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper
```

##### 面试（简版）

- 考点：装饰器的本质、带参装饰器的三层函数、`functools.wraps`
- 答案：`@deco` 就是 `f = deco(f)`；带参装饰器是三层函数，外层收参数、中层收函数、内层收调用参数；`functools.wraps(func)` 复制 `__name__` / `__doc__` 并设置 `__wrapped__`，不加会丢元信息
- 佐证代码：notebook cell 2.2 输出 `进入 normalize` / `阿莫西林` / `normalize`；删掉 `@functools.wraps(func)` 后 `normalize.__name__` 变成 `wrapper`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：装饰器叠加时谁先谁后

##### 定义

- 装饰器按从下到上的顺序包裹：`@a @b` ≡ `a(b(f))`，所以调用时 `a` 最外层先进入、最后退出
- 为什么这样设计：为什么叠加顺序自下而上——`@a @b` 先把 `f` 包进 `b`，再把结果包进 `a`，所以调用时 `a` 最外层
- JS 对照：JS 里没有函数装饰器，只能手写高阶函数；叠加时就是 `a(b(f))` 的嵌套调用

##### 基本使用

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

##### 高阶用法

- 带参装饰器叠加时同样按「下 → 上」包裹：最下面的 `@tag("b")` 先包住 `f`，最上面的 `@tag("a")` 最后包
- 调用时进入顺序与源码顺序相反：`a 进入` → `b 进入` → 函数 → `b 退出` → `a 退出`

```python
# notebook cell 2.3-高阶：带参装饰器叠加时的包裹顺序
def tag(name: str):
    def decorator(func):
        def wrapper():
            print(f"{name} 进入")
            func()
            print(f"{name} 退出")
        return wrapper
    return decorator


@tag("a")
@tag("b")
def f() -> None:
    print("函数")


f()
```

- 输出：待 notebook 实际运行回填（预期 `a 进入` → `b 进入` → `函数` → `b 退出` → `a 退出`）
- 🧪 试一试：把两个 `@tag` 对调，验证进入顺序也跟着反转

##### 注意事项

- 坑：以为叠加顺序是「从上到下」——写成 `@a @b` 时以为 `a` 先执行、于是把日志装饰器放最上面期待它最后执行；实际上 `@a @b` ≡ `a(b(f))`，最上面的装饰器最外层、最先进入、最后退出。修正：需要「先做后做」时按 `a(b(f))` 的包裹关系摆放，或者直接写 `f = a(b(f))` 验证。原因：装饰器语法糖是从下往上应用的

##### 面试（简版）

- 考点：装饰器叠加的包裹顺序与执行顺序
- 答案：`@a @b` 等价于 `a(b(f))`，从下往上包裹；调用时最外层的 `a` 最先进入、最后退出
- 佐证代码：notebook cell 2.3 的 `@a @b` 输出 `b 进入` → `a 进入` → `函数` → `a 退出` → `b 退出`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 横切功能（计时 / 重试 / 缓存） → 用装饰器而不是改函数体 → `@timing def normalize(...)` → 原函数保持纯净、可叠加
  - 包装任何函数 → 永远加 `@functools.wraps(func)` → `@functools.wraps(func)` → 保住 `__name__` / `__doc__` / 签名
  - 循环里创建闭包 → 用默认参数固定当前值 → `lambda x, i=i: x + i` → 避免晚绑定
  - 带参装饰器 → 三层函数 → `def retry(times): def decorator(func): ...` → 参数在「装饰时」求值
  - 需要保留精确类型签名 → `ParamSpec`（第 12 篇） → `P = ParamSpec("P")` → `*args: P.args, **kwargs: P.kwargs`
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

- 跑一下落地代码：`@timing` 打印 `{func.__name__} 耗时 {…:.3f}s`；`@retry(times=3, delay=0.1)` 失败后睡 `delay` 秒重试，最后一次仍失败则抛出最后捕获的异常
- 改一改落地代码：把 `timing` 改成通用版本，支持任意签名的函数（提示：用 `*args, **kwargs`；第 12 篇会用 `ParamSpec` 让它保留精确类型，答案在 notebook 末 cell）

#### 四、扩展

> 本篇讲闭包与装饰器。类作为装饰器（`__call__`）留第 13 篇；`ParamSpec` 给装饰器保留签名留第 12 篇；FastAPI 的 `@app.get` 是「注册」不是「包装」，第 23 篇点明。

- 类作为装饰器（`__call__`）：用类实现装饰器、带状态的装饰器，留第 13 篇
- `ParamSpec`：给装饰器保留精确签名与类型，留第 12 篇
- FastAPI 的 `@app.get`：是「注册路由」不是「包装函数」，第 23 篇点明
- Hitchhiker's Guide「Common Gotchas · Late Binding Closures」：闭包晚绑定的经典例子，按需查
- `functools.lru_cache` / `partial`：标准库里的装饰器与偏函数，按需查官方文档

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 高阶函数、函数是一等公民 | `@deco` 是语法糖，可用于任何函数；TC39 装饰器只用于类 / 方法 | `functools.wraps` 是必选项：不加会丢 `__name__` / `__doc__` |
| 闭包捕获外层变量 | 闭包捕获的是 cell 不是值；循环里定义闭包会晚绑定（`var` 的行为），Python 没有 `let` 的块级版本，要用默认参数 `lambda i=i:` 或 `functools.partial` | 带参装饰器是三层函数；叠加顺序自下而上 `@a @b` ≡ `a(b(f))` |

- 小结：
  - 记住 `@deco` 就是 `f = deco(f)`，带参装饰器是三层函数
  - 永远加 `functools.wraps`，循环里的闭包用默认参数固定值
  - 装饰器叠加按从下到上的顺序包裹，`@a @b` ≡ `a(b(f))`

**产出物**：`druglabel/decorators.py`

#### 六、面试核心问

**面试核心问 1：Python 装饰器的本质是什么？`@` 做了什么？**

- 💬 面试官：Python 装饰器的本质是什么？`@` 做了什么？
- ✅ 标准答案：装饰器是接收函数、返回新函数的高阶函数；`@deco` 只是语法糖，等价于 `f = deco(f)`。带参数的装饰器是三层函数：最外层接收参数，返回装饰器，装饰器再接收函数并返回包装函数
- 🎁 加分答案：Python 的函数是普通对象，所以装饰器能包任何函数（不像 TS 装饰器只用于类 / 方法）；包装函数用 `*args, **kwargs` 转发参数，并用 `functools.wraps` 保留元信息
- 🔧 真实案例：notebook cell 2.2 的 `@retry(times=3)` 叠在 `@timed` 上，调用 `normalize("  阿莫西林  ")` 输出 `进入 normalize` / `阿莫西林` / `normalize`

**面试核心问 2：`functools.wraps` 的作用是什么？不加会怎样？**

- 💬 面试官：`functools.wraps` 的作用是什么？不加会怎样？
- ✅ 标准答案：`functools.wraps(func)` 把原函数的 `__name__`、`__doc__`、`__module__`、`__annotations__` 复制到包装函数上，并设置 `__wrapped__` 让 `inspect.signature` 能看到原始签名。不加的话 `normalize.__name__` 会变成 `wrapper`，文档、调试、序列化都受影响
- 🎁 加分答案：包装函数是另一个函数对象，元信息不会自动继承；`wraps` 用 `update_wrapper` 完成复制，是写装饰器的必选项
- 🔧 真实案例：删掉 `@functools.wraps(func)` 后 notebook cell 2.2 的 `print(normalize.__name__)` 从 `normalize` 变成 `wrapper`

**面试核心问 3：带参数的装饰器为什么要三层函数？装饰器叠加顺序是怎样的？**

- 💬 面试官：带参数的装饰器为什么要三层函数？装饰器叠加顺序是怎样的？
- ✅ 标准答案：带参装饰器需要「收参数 → 收函数 → 收调用参数」三步：`@retry(times=3)` 先调用 `retry(3)` 返回真正的装饰器 `decorator`，再用它装饰函数。装饰器按从下到上的顺序包裹，`@a @b` ≡ `a(b(f))`，调用时最外层的 `a` 最先进入、最后退出
- 🎁 加分答案：带参装饰器也可以写成类（`__call__`），留第 13 篇；`ParamSpec` 可以让装饰器保留被装饰函数的精确类型签名，留第 12 篇
- 🔧 真实案例：notebook cell 2.3 的 `@a @b` 输出 `b 进入` → `a 进入` → `函数` → `a 退出` → `b 退出`；把两个装饰器对调后进入顺序反转

#### 七、参考

- Python 官方文档 3.13（中文）「`functools` — 高阶函数和可调用对象上的操作」：https://docs.python.org/zh-cn/3/library/functools.html
- Python 官方文档 3.13（中文）「函数定义」：https://docs.python.org/zh-cn/3/reference/compound_stmts.html#function-definitions
- Hitchhiker's Guide「Common Gotchas」：https://docs.python-guide.org/writing/gotchas/

> 🔖 这是「Python 学习路线」的第 11 篇。上一篇：《迭代器与生成器：惰性求值处理大文件》；下一篇预告：《类型注解进阶：Generic、Protocol、ParamSpec 与 mypy 严格模式》

---

### 第 12 篇：类型注解进阶：Generic、Protocol、ParamSpec 与 mypy 严格模式

**副标题**：TS 的 `interface` 对应的不是 `class`，是 `Protocol`——以及为什么 Python 需要 `ParamSpec` 而 TS 不需要

**学习目标**：能写 `Generic[T]` 的容器与 `Protocol` 结构类型；能用 `TypedDict` / `Literal` / `Annotated` 给 JSON 建模；能用 `ParamSpec` 给第 11 篇的装饰器保留签名；能打开 mypy `strict = true` 并修复全部报错

**前置准备**：第 09 篇、第 11 篇；预计 2.5 小时；notebook：`labs/python/notebooks/12-typing-advanced.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 B（Python 独有机制）**

> 本篇讲类型系统进阶。Pydantic 对 `Annotated` 的消费留第 23 篇；`TypeVarTuple` 只需了解。

#### 一、开篇：终点图与问题

- 场景：给 `InstructionService` 抽一个 `Repository` 接口，让内存实现和将来的数据库实现可互换——TS 里你会写 `interface Repository<T> { get(id: string): T | undefined }`，用 `implements` 约束
- 你熟悉的代码：`interface`、`implements`、`Pick` / `Record` / `Parameters<typeof fn>`
- 本篇终点图：读完后 `druglabel/typing_ext.py` 多出 `Repository[T]` 协议、`InMemoryRepository` 与 `ParamSpec` 版 `retry`，并配上 `[tool.mypy] strict = true`；对应 TS 是 `interface Repository<T> { get(id: string): T | undefined }` 加 `implements`
- 学习目标复述：① 能写 `Generic[T]` 的容器与 `Protocol` 结构类型；② 能用 `TypedDict` / `Literal` / `Annotated` 给 JSON 建模；③ 能用 `ParamSpec` 给第 11 篇的装饰器保留签名；④ 能打开 mypy `strict = true` 并修复全部报错

#### 二、知识点 1：TS 的 `interface` 为什么对应 `Protocol` 而不是 `ABC`

##### 定义

- `Protocol` 是结构类型：只要方法签名一致就自动满足，不需要显式继承；`ABC` 是名义类型，子类必须 `class X(Repository)` 继承并实现抽象方法
- 为什么这样设计：Python 的鸭子类型传统——「有这个方法就能用」；`Protocol` 把这个运行时事实变成静态检查，让第三方库不用为了「实现接口」而继承你的基类
- JS 对照：TS 的 `interface` + `implements` ↔ `Protocol`；TS 的 `abstract class` ↔ `ABC`（都要显式继承）

##### 基本使用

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

##### 高阶用法

- 加 `@runtime_checkable` 后 `Protocol` 也能用于 `isinstance`（默认只能静态检查，运行时 `isinstance` 会抛 `TypeError`）；用 `T = TypeVar("T", bound=HasId)` 还能要求泛型参数必须带某个属性

```python
# notebook cell 2.1-高阶
from typing import Protocol, runtime_checkable

@runtime_checkable
class Repository(Protocol):
    def get(self, item_id: str) -> str | None: ...
    def add(self, item: str) -> None: ...

print(isinstance(InMemory(), Repository))
```

- 输出：待 notebook 实际运行回填（预期 `True`——`InMemory` 有 `get` / `add` 两个方法，结构上就满足协议）
- 🧪 试一试：去掉 `@runtime_checkable` 再跑 `isinstance`，看抛出的 `TypeError` 原文

##### 注意事项

- `Protocol` 只检查方法名与签名，不检查构造函数、也不检查实例属性；`InMemory` 没有继承 `Repository` 也能通过 mypy，但运行时 `isinstance` 需要 `@runtime_checkable`，否则报 `TypeError: Instance and class checks can only be used with @runtime_checkable protocols`

```python
# 错误：没有 @runtime_checkable，运行时 isinstance 会抛 TypeError
isinstance(InMemory(), Repository)
# 正确：加装饰器后只按方法存在性检查
@runtime_checkable
class Repository(Protocol): ...
```

##### 面试（简版）

- 考点：`Protocol` 与 `ABC` 的区别、结构类型 vs 名义类型
- 答案：`ABC` 要显式继承（名义类型），`Protocol` 只要方法签名一致就自动满足（结构类型）；给第三方/已有类定接口用 `Protocol`，要共享实现或强制子类实现某方法用 `ABC`
- 佐证代码：`repo: Repository[str] = InMemory()` 没写 `implements` 也通过 mypy
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：怎么给 JSON 数据建模

##### 定义

- `TypedDict` 给 dict 的键和值类型做静态约束，`Literal` 把字段限定为几个字面量之一，`Annotated` 给类型挂上额外元数据
- 为什么这样设计：`Annotated` 让「类型 + 约束」写在同一处，Pydantic 不需要另一套 Schema 语言
- JS 对照：`Record<string, T>` ≈ `TypedDict`；`'a' | 'b'` ≈ `Literal["a", "b"]`；`Annotated[int, Field(ge=0)]` 里类型检查器只看 `int`，元数据留给 Pydantic 读取（第 23 篇）

##### 基本使用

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

##### 高阶用法

- 可选字段用 `NotRequired[...]`（或 `total=False`），必填与可选混写在一个 `TypedDict` 里；`Annotated` 的元数据在运行时从 `__annotations__` 里读得到，框架就是靠这个做校验的

```python
# notebook cell 2.2-高阶
from typing import NotRequired, TypedDict

class DrugJson(TypedDict):
    drug_id: str
    form: Literal["片剂", "胶囊"]
    spec: NotRequired[str]

d: DrugJson = {"drug_id": "D002", "form": "片剂"}
print(d)
```

- 输出：待 notebook 实际运行回填（预期 `{'drug_id': 'D002', 'form': '片剂'}`，省略 `spec` 时 mypy 不报错）
- 🧪 试一试：把 `NotRequired[str]` 改成 `str` 再省略 `spec` 构造，跑 mypy 看报什么错

##### 注意事项

- `TypedDict` 只在静态检查期生效，运行时 `DrugJson(...)` 就是个普通 dict，不会校验字段名、也不会校验类型；`Literal` 的取值检查同样只有 mypy 看得到。需要运行时校验要交给 Pydantic（第 23 篇）

```python
# 运行时不会报错：TypedDict 只是静态标注
print(DrugJson(drug_id="D001", form="胶囊"))  # 缺 spec 也不抛异常
```

##### 面试（简版）

- 考点：`TypedDict` / `Literal` / `Annotated` 分别对应 TS 的什么
- 答案：`Record<string, T>` ≈ `TypedDict`、`'a' | 'b'` ≈ `Literal`、`as const` ≈ `Final`；`Annotated` 是 Python 独有，把元数据挂在类型上给框架读
- 佐证代码：`normalize_name.__annotations__` 输出 `{'name': typing.Annotated[str, '长度 1~50'], 'return': <class 'str'>}`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：装饰器为什么会把函数签名弄丢

##### 定义

- `ParamSpec` 把被装饰函数的参数列表整体捕获成 `P`，`Callable[P, R]` 表示「参数与 `P` 一致、返回 `R`」；`wrapper` 用 `*args: P.args, **kwargs: P.kwargs` 接住原签名
- 为什么这样设计：装饰器写 `*args: Any, **kwargs: Any` 会把参数类型抹掉，mypy 对被装饰函数的错误参数不再报错；`ParamSpec` 把签名原样传给 `wrapper`
- JS 对照：TS 的 `Parameters<typeof fn>` / `ReturnType<typeof fn>` 在类型层推导，Python 需要 `ParamSpec` 才能保留 `*args, **kwargs` 的精确类型

##### 基本使用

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
- 🧪 试一试：在文件末尾写 `add("1", 2)` 后跑 mypy，对比把 `ParamSpec` 换成 `Any` 后的报错差异

##### 高阶用法

- `Concatenate[str, P]` 在参数列表前面追加固定参数，用来给装饰器自己加参数；`P.args` / `P.kwargs` 只能用在 `Callable[P, ...]` 对应的 wrapper 签名里

```python
# notebook cell 2.3-高阶
from typing import Concatenate

def log_call(func: Callable[P, R]) -> Callable[Concatenate[str, P], R]:
    def wrapper(tag: str, *args: P.args, **kwargs: P.kwargs) -> R:
        print(tag, "调用")
        return func(*args, **kwargs)
    return wrapper

@log_call
def add(a: int, b: int) -> int:
    return a + b

print(add("add", 1, 2))
```

- 输出：待 notebook 实际运行回填（预期 `add 调用` 与 `3`；mypy 对 `add(1, 2)` 报错——第一个参数必须是 `str`）
- 🧪 试一试：把 `Concatenate[str, P]` 改回 `P` 再调 `add("add", 1, 2)`，看 mypy 报什么

##### 注意事项

- 坑：装饰器用 `*args: Any, **kwargs: Any`，mypy 对被装饰函数的错误参数不再报错。修正：`P = ParamSpec("P")` + `Callable[P, T]`。原因：`Any` 把参数类型信息抹掉了

```python
# 错误：Any 抹掉签名，add("1", 2) 也不报错
def retry(func: Callable[..., Any]) -> Callable[..., Any]: ...

# 正确：ParamSpec 保留签名
P = ParamSpec("P")
R = TypeVar("R")
def retry(func: Callable[P, R]) -> Callable[P, R]: ...
```

##### 面试（简版）

- 考点：`ParamSpec` 解决什么问题、不用会丢什么
- 答案：不用 `ParamSpec` 时 `*args: Any, **kwargs: Any` 会把参数类型抹成 `Any`，mypy 不再检查被装饰函数的调用参数；`ParamSpec` 捕获参数列表让 wrapper 与原函数共享签名
- 佐证代码：`@retry` 装饰的 `add(1, 2)` 输出 `3`，mypy 对 `add("1", 2)` 报错
- （完整答法见文末「面试核心问」）

#### 二、知识点 4：打开 `strict = true` 后那十几处报错怎么修

##### 定义

- `[tool.mypy] strict = true` 是一组严格开关的打包，打开后缺注解、隐式 Optional、返回 `Any` 都会报错
- 为什么这样设计：strict 是一组开关的打包（`disallow_untyped_defs` / `warn_return_any` / `no_implicit_optional` …），报错本身就是学习清单——逐条补注解就是学会类型系统
- JS 对照：TS 的 `strict` 开关同理；但 Python 注解是渐进式的，可以从第 09 篇的基础注解起步、到这里再全面打开

##### 基本使用

- 代码：

```bash
# 终端：在 labs/python/ 下
uv run mypy src
```

- 输出：待实际运行回填（预期对 1.1 项目报出 N 处错误：缺注解 / 隐式 Optional / 返回 Any，逐条补注解后 `Success: no issues found`）
- 一句话：`[tool.mypy] strict = true` 是一组开关的打包（`disallow_untyped_defs` / `warn_return_any` / `no_implicit_optional` …），从第 09 篇的基础注解起步、到这里全面打开
- 🧪 试一试：在 `pyproject.toml` 里只加 `strict = true` 并注释掉一项 `ignore_missing_imports`，看报错数量怎么变

##### 高阶用法

- 用 `[[tool.mypy.overrides]]` 按模块放宽或加严：`src` 保持 strict，`tests/` 不要求补全注解；`warn_unused_ignores` 能揪出已经失效的 `# type: ignore`

```toml
# pyproject.toml
[tool.mypy]
strict = true
warn_unused_ignores = true

[[tool.mypy.overrides]]
module = "tests.*"
disallow_untyped_defs = false
```

- 输出：待 notebook 实际运行回填（预期 `uv run mypy src` 对 `src` 仍按 strict 检查，`tests/` 下未注解的函数不再报错）
- 🧪 试一试：给 `[[tool.mypy.overrides]]` 加上 `ignore_errors = true`，看报错数是否归零

##### 注意事项

- 坑：`mypy --strict` 对 1.1 项目报出十几处错误（缺注解、隐式 Optional、返回 Any）。修正：逐条补注解。原因：strict 是一组开关的打包，报错本身就是学习清单

```bash
# 先看全量报错，再按「缺注解 → 隐式 Optional → 返回 Any」顺序逐条修
uv run mypy --strict src
```

##### 面试（简版）

- 考点：mypy strict 包含哪些检查、渐进式类型怎么落地
- 答案：`strict = true` 打包了 `disallow_untyped_defs` / `warn_return_any` / `no_implicit_optional` 等开关；落地时从基础注解起步、逐条补注解，可用 per-module overrides 分模块放宽
- 佐证代码：`uv run mypy src` 逐条补注解后输出 `Success: no issues found`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 给第三方实现定接口 → 用 `Protocol` 而不是 `ABC` → `class Repository(Protocol[T]): ...` → 第三方不用继承你的基类，已有类零改动
  - 给外部 JSON 建模 → `TypedDict` + `Literal` → `class DrugJson(TypedDict): form: Literal["片剂", "胶囊"]` → 字段名拼错、枚举值写错在 mypy 阶段就暴露
  - 约束与文档写在一处 → `Annotated` → `Annotated[str, "长度 1~50"]` → Pydantic / FastAPI 直接消费同一份元数据（第 23 篇）
  - 写装饰器 → 一律带 `ParamSpec` → `Callable[P, R]` → 否则 mypy 对被装饰函数不再检查参数
  - CI 里开严格模式 → `strict = true` 一次性打开全部检查 → `[tool.mypy] strict = true` → 报错本身就是补注解的学习清单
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

- 跑一下落地代码：待 notebook 实际运行回填（预期 `uv run mypy` 对 `typing_ext.py` 无报错，`InMemoryRepository` 不继承 `Repository` 也满足协议）
- 改一改落地代码：把 `Repository` 改成带 `bound=HasId` 的版本，要求 `T` 必须有 `drug_id` 属性（提示：再定义一个 `HasId(Protocol)`，答案在 notebook 末 cell）

#### 四、扩展

- 边界：`TypeVarTuple` / `NotRequired` 只作了解
- Pydantic 对 `Annotated` 的消费：留第 23 篇
- mypy 配置项完整清单：查 mypy 官方文档「The mypy command line」
- `Self`（3.11）/ `@override`（3.12）等新版 typing 特性：按需查 Python 官方文档「`typing`」

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 泛型、结构类型、字面量类型 | `Protocol` ≈ `interface`（结构类型）；`class Base` 继承是名义类型，与 TS `extends` 不同 | `list[int]` 在运行时是真实对象；`TypeVar` 可加 bound / 协变逆变约束 |
| `Record<string, T>` ≈ `TypedDict`；`'a' \| 'b'` ≈ `Literal["a", "b"]`；`as const` ≈ `Final` | TS 的 `Parameters<T>` 推导更强，Python 需要 `ParamSpec` 才能保留 `*args, **kwargs` 的精确类型 | `Annotated[int, Field(ge=0)]`：类型检查器只看 `int`，Pydantic 读取元数据；`Self`（3.11）、`@override`（3.12） |

- 小结：
  - 用 `Protocol` 定义接口，不需要 `implements` 也不需要继承
  - 用 `TypedDict` / `Literal` / `Annotated` 给 JSON 建模，把约束写进类型注解
  - 写装饰器用 `ParamSpec` 保留签名，并打开 mypy `strict = true` 逐条修报错

**产出物**：`druglabel/typing_ext.py` + `[tool.mypy] strict = true`

#### 六、面试核心问

**面试核心问 1：`Protocol` 和 `ABC` 抽象类有什么区别？各适合什么场景？**

- 💬 面试官：`Protocol` 和 `ABC` 抽象类有什么区别？各适合什么场景？
- ✅ 标准答案：`ABC` 是名义类型，子类必须显式继承并实现抽象方法；`Protocol` 是结构类型，只要方法签名一致就自动满足，不需要继承。给第三方类或已有类定接口用 `Protocol`（零侵入），需要共享实现代码或强制子类实现某方法时用 `ABC`
- 🎁 加分答案：`Protocol` 是 Python 鸭子类型传统的静态化——「有这个方法就能用」；运行时 `isinstance` 检查要加 `@runtime_checkable`，否则抛 `TypeError`。TS 的 `interface` + `implements` 对应的是 `Protocol`，不是 `class` 继承
- 🔧 真实案例：`repo: Repository[str] = InMemory()` 没有继承 `Repository` 也通过 mypy；把 `InMemory.get` 的返回类型改成 `int` 后 mypy 才报错

**面试核心问 2：Python 的类型注解运行时存在，这带来什么能力？和 TS 的根本区别是什么？**

- 💬 面试官：Python 的类型注解运行时存在，这带来什么能力？和 TS 的根本区别是什么？
- ✅ 标准答案：注解在运行时保留在 `__annotations__` 里，框架可以直接读取，Pydantic / FastAPI / dataclasses 都靠它自动生成校验与文档；TS 的类型编译后被擦除，运行时拿不到类型信息
- 🎁 加分答案：`Annotated[int, Field(ge=0)]` 让「类型 + 约束」写在同一处，类型检查器只看 `int`，元数据留给 Pydantic 读取（第 23 篇），不需要另一套 Schema 语言
- 🔧 真实案例：`print(normalize_name.__annotations__)` 输出 `{'name': typing.Annotated[str, '长度 1~50'], 'return': <class 'str'>}`

**面试核心问 3：`ParamSpec` 解决什么问题？装饰器不用它会丢失什么？**

- 💬 面试官：`ParamSpec` 解决什么问题？装饰器不用它会丢失什么？
- ✅ 标准答案：装饰器写成 `*args: Any, **kwargs: Any` 时，被装饰函数的参数类型被抹成 `Any`，mypy 不再检查调用参数；`ParamSpec` 把原函数的参数列表捕获成 `P`，`Callable[P, R]` 让 `wrapper` 与原函数共享同一签名
- 🎁 加分答案：`Concatenate` 还能在 `P` 前面追加固定参数，给装饰器加自己的参数（如 `Callable[Concatenate[str, P], R]`）
- 🔧 真实案例：`@retry` 装饰的 `add(a: int, b: int) -> int` 跑出 `3`，mypy 对 `add("1", 2)` 报错；换成 `Any` 后这个报错就消失了

#### 七、参考

- Python 官方文档 3.13（中文）「`typing`」：https://docs.python.org/zh-cn/3/library/typing.html
- mypy 官方文档「The mypy command line」：https://mypy.readthedocs.io/en/stable/command_line.html
- mypy 官方文档「The mypy configuration file」：https://mypy.readthedocs.io/en/stable/config_file.html

> 🔖 这是「Python 学习路线」的第 12 篇。上一篇：《闭包与装饰器：函数包装的 `@` 语法糖》；下一篇预告：《dunder、MRO 与描述符：手写一个迷你 ORM》

---

### 第 13 篇：dunder、MRO 与描述符：手写一个迷你 ORM

**副标题**：Python 的「运算符重载」不是黑魔法，是 `__eq__` / `__hash__` / `__getitem__` 几个方法——ORM 的 `Model.objects.filter()` 靠的就是描述符

**学习目标**：能实现 `__repr__` / `__eq__` / `__hash__` / `__call__`；能画出菱形继承的 MRO；能写一个描述符实现「字段校验」，并说出它和 `@property` 的区别

**前置准备**：第 09 篇、第 12 篇；预计 3 小时（1.1 最重的一篇）；notebook：`labs/python/notebooks/13-dunder-mro-descriptors.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 B（Python 独有机制）**

> 本篇讲 dunder / MRO / 描述符。Pydantic / SQLAlchemy 的具体描述符实现留第 23 / 24 篇对照；`__new__` vs `__init__` 作面试点提及。

#### 一、开篇：终点图与问题

- 场景：想让 `drug.name = ""` 时自动校验、让两个 `Drug` 能按值比较、让 `Service` 实例能像函数一样调用——Node 里你会用 `Proxy`、`Object.defineProperty`、`Symbol.toPrimitive`
- 你熟悉的代码：`class Drug { equals(other) { } }` 手写比较；`Proxy` 拦截属性访问
- 本篇终点图：读完后 `druglabel/orm.py` 多出 `Field` 描述符与 `Model` 基类，`Drug(Model)` 映射到内存 dict；对应 JS 是 `Object.defineProperty` 的 getter/setter，但描述符能跨类复用
- 学习目标复述：① 能实现 `__repr__` / `__eq__` / `__hash__` / `__call__`；② 能画出菱形继承的 MRO；③ 能写一个描述符实现「字段校验」，并说出它和 `@property` 的区别

#### 二、知识点 1：自定义类怎么像内置类型一样打印、比较、放进 set

##### 定义

- dunder 方法是 Python 留给自定义类接入语言内置协议的钩子：`print` 调 `__repr__`、`==` 调 `__eq__`、`hash()` 调 `__hash__`、`obj()` 调 `__call__`
- 为什么这样设计：`__eq__` 与 `__hash__` 有契约——值相等语义下哈希必须一致，只写 `__eq__` 不写 `__hash__` 实例就不可哈希，Python 保守地禁用哈希
- JS 对照：`console.log` 里的自定义 `toString` ↔ `__repr__`；值比较 ↔ `__eq__`；`__call__` 让实例能像函数一样被调用

##### 基本使用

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
- 一句话：`console.log` 里的自定义 `toString` ↔ `__repr__`；值比较 ↔ `__eq__`；`__eq__` 与 `__hash__` 有契约，只写 `__eq__` 不写 `__hash__` 实例就不可哈希；`__call__` 让实例能像函数一样被调用
- 🧪 试一试：删掉 `__hash__` 再跑 `len({a, b})`，看是否报 `TypeError: unhashable type: 'Drug'`

##### 高阶用法

- 实现 `__len__` / `__getitem__` 就能让对象支持 `len()`、下标和 `for` 循环；实现 `__call__` 让实例像函数一样调用——这些协议都是框架的接入点

```python
# notebook cell 2.1-高阶
class DrugShelf:
    def __init__(self, drugs: list[Drug]) -> None:
        self._drugs = drugs
    def __len__(self) -> int:
        return len(self._drugs)
    def __getitem__(self, index: int) -> Drug:
        return self._drugs[index]
    def __call__(self, drug_id: str) -> Drug | None:
        return next((d for d in self._drugs if d.drug_id == drug_id), None)

shelf = DrugShelf([a, b])
print(len(shelf), shelf[0], shelf("D001"))
```

- 输出：待 notebook 实际运行回填（预期 `2 Drug('D001', '阿莫西林') Drug('D001', '阿莫西林')`）
- 🧪 试一试：用 `for d in shelf:` 迭代一遍，确认只实现 `__getitem__` 也能被 `for` 循环驱动

##### 注意事项

- 坑：定义了 `__eq__` 但没定义 `__hash__`，`{drug1}` 报 `TypeError: unhashable type: 'Drug'`。修正：同时定义 `__hash__`，或 `@dataclass(frozen=True, eq=True)` 自动生成。原因：值相等语义下，哈希也必须一致，Python 保守地禁用哈希

```python
from dataclasses import dataclass

@dataclass(frozen=True)   # 自动生成 __eq__ 与 __hash__
class Drug:
    drug_id: str
    name: str
```

##### 面试（简版）

- 考点：dunder 协议是什么、`__eq__` 与 `__hash__` 的契约
- 答案：dunder 方法让自定义类接入语言内置协议（`print` / `==` / `hash` / 调用 / 下标）；重写 `__eq__` 会隐式把 `__hash__` 置为 `None`，需要同时定义 `__hash__` 或改用 `@dataclass(frozen=True)`
- 佐证代码：`print(a, a == b, len({a, b}))` 输出 `Drug('D001', '阿莫西林') True 1`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：多继承时 `super()` 到底调用了谁

##### 定义

- Python 支持多继承，方法查找顺序由 C3 线性化算出的 MRO 决定；`super()` 不是「调用父类」，而是「调用 MRO 中当前类之后的下一个」
- 为什么这样设计：多继承时方法查找必须「保持局部优先级 + 单调」，C3 线性化是唯一满足这两条规则的算法
- JS 对照：JS 类只支持单继承（`extends` 只能写一个），`implements` 只是类型约束；Python 有多继承 + C3 MRO

##### 基本使用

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

##### 高阶用法

- 协作式多继承（mixin）：每个类都调 `super()`，调用链沿 MRO 走一遍，基类只执行一次；`super()` 的查找起点是「当前类在 MRO 中的下一个」，不是「父类」

```python
# notebook cell 2.2-高阶
class A:
    def greet(self) -> str:
        return "A"
class B(A):
    def greet(self) -> str:
        return "B->" + super().greet()
class C(A):
    def greet(self) -> str:
        return "C->" + super().greet()
class D(B, C):
    def greet(self) -> str:
        return "D->" + super().greet()

print(D().greet())
```

- 输出：待 notebook 实际运行回填（预期 `D->B->C->A`——沿 MRO 链式调用，`A.greet` 只执行一次）
- 🧪 试一试：把 `class D(B, C)` 改成 `class D(C, B)`，看打印字符串里的顺序变化

##### 注意事项

- 坑：菱形继承 `D(B, C)` 里 `B` 和 `C` 都 `super().__init__()`，以为会调用两次 `A.__init__`，实际只调用一次。原因：`super()` 按 MRO 顺序 `D → B → C → A` 链式调用

```python
print([k.__name__ for k in D.__mro__])
# ['D', 'B', 'C', 'A', 'object'] —— A 在 MRO 里只出现一次
```

##### 面试（简版）

- 考点：多继承、C3 MRO、`super()` 的真实语义
- 答案：Python 支持多继承，MRO 由 C3 线性化算出（保持局部优先级且单调）；`super()` 调用的是 MRO 中当前类之后的下一个类，不是「父类」，所以菱形继承里基类只初始化一次
- 佐证代码：`D()` 打印 `D` / `B` / `C` / `A`，`D.__mro__` 为 `['D', 'B', 'C', 'A', 'object']`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：`@property` 不够用时，描述符怎么复用校验

##### 定义

- 描述符是实现了 `__get__` / `__set__`（可选 `__set_name__`）的类；把它的实例挂成类属性，就能在读取、赋值属性时插入逻辑
- 为什么这样设计：`@property` 只能写一次用一个，描述符是「可复用的 property」，ORM / Pydantic 用它在类定义时收集字段、在访问时校验
- JS 对照：`Proxy` 拦截属性访问 ↔ 描述符 `__get__` / `__set__`；`Object.defineProperty` 的 getter/setter 只能挂在单个对象上，描述符可以跨类复用

##### 基本使用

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

##### 高阶用法

- `__set_name__` 在类创建时自动调用，描述符借此知道自己被挂到哪个属性名上，于是值可以存到 `_name` 这样的私有属性里，同一个描述符类能挂到多个类、多个字段

```python
# notebook cell 2.3-高阶
class NonEmpty:
    def __set_name__(self, owner: type, name: str) -> None:
        self.name = "_" + name
    def __get__(self, instance, owner=None):
        return getattr(instance, self.name, None)
    def __set__(self, instance, value: str) -> None:
        if not value:
            raise ValueError(f"{self.name[1:]} 不能为空")
        setattr(instance, self.name, value)

class Drug:
    name = NonEmpty()
    def __init__(self, name: str) -> None:
        self.name = name

d = Drug("阿莫西林")
print(d.name, d.__dict__)
```

- 输出：待 notebook 实际运行回填（预期 `阿莫西林 {'_name': '阿莫西林'}`——值存在 `_name` 里，类上的 `name` 是描述符）
- 🧪 试一试：把同一个 `NonEmpty` 类再挂到另一个类的 `spec` 字段上，确认描述符类可以跨类复用

##### 注意事项

- 描述符必须挂在**类**上才生效，挂到实例上不会触发；只实现 `__get__` 没有 `__set__` 的是非数据描述符，实例 `__dict__` 里的同名属性会遮住它；`__set_name__` 只在类创建时调用一次，`self.name` 写好就固定了

```python
# 错误：描述符挂在实例上不生效
d.name = Field()
# 正确：描述符必须挂在类上
class Drug:
    name = Field()
```

##### 面试（简版）

- 考点：描述符协议、`@property` 与描述符的关系
- 答案：描述符实现 `__get__` / `__set__`（可选 `__set_name__`），把实例挂成类属性即可拦截读写；`@property` 是只有一个类里能用一次的特殊描述符，描述符是可复用的 property，ORM / Pydantic 的字段校验都基于它
- 佐证代码：`d = Drug("阿莫西林"); print(d.name)` 输出 `阿莫西林`，`d.name = ""` 抛 `ValueError: 不能为空`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 让自定义对象可比较、可哈希、可打印 → 同时实现 `__eq__` + `__hash__` + `__repr__` → `def __hash__(self) -> int: return hash(self.drug_id)` → 只写 `__eq__` 会让实例不可哈希
  - 多个 mixin 协作初始化 → 每层都调 `super().__init__()` → `super().__init__()` → 链式调用按 MRO 走，基类只初始化一次
  - 字段校验要在多个类复用 → 用描述符而不是 `@property` → `name = Field()` → 一次定义、多处挂载
  - ORM / 校验库收集字段 → 在 `__set_name__` 里记下字段名 → `self._name = f"_{name}"` → 类创建时就知道字段挂在哪
  - 大量小对象要省内存 → `__slots__`（了解）→ `class Drug: __slots__ = ("drug_id", "name")` → 省掉实例的 `__dict__`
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

- 跑一下落地代码：待 notebook 实际运行回填（预期 `Field` 对 `name = ""` 抛 `ValueError`，合法值正常存入 `_name`）
- 改一改落地代码：给 `Field` 加一个 `type_` 参数，赋值时检查 `isinstance`（提示：`bool` 是 `int` 子类，这个坑第 33 篇会再遇到，答案在 notebook 末 cell）

#### 四、扩展

- 边界：元类只需读懂，不要求手写
- Pydantic / SQLAlchemy 的具体描述符实现：留第 23 / 24 篇对照
- `__new__` vs `__init__`：作面试点提及，按需查 Python 官方文档「数据模型」
- `__slots__`：省内存的另一种对象模型写法，按需查 Python 官方文档「数据模型」

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 运算符 / 相等比较可以自定义 | `__eq__` 与 `__hash__` 有契约：重写 `__eq__` 会把 `__hash__` 置 `None`，实例不可哈希 | dunder 协议：`__len__` / `__getitem__` / `__call__` 是框架接入点 |
| `Proxy` 拦截属性 ↔ 描述符 `__get__` / `__set__` | JS 类不支持多继承，只有 `implements`；Python 有多继承 + C3 MRO | `super()` 不是「调用父类」而是「调用 MRO 中的下一个」；`__slots__` 省内存；元类是「类的类」 |

- 小结：
  - 用 dunder 方法让自定义类接入语言内置协议（打印、相等、哈希、调用）
  - 同时定义 `__eq__` 与 `__hash__`，避免实例不可哈希
  - 多继承时按 MRO 理解 `super()`，字段校验用描述符复用

**产出物**：`druglabel/orm.py`

#### 六、面试核心问

**面试核心问 1：Python 支持多继承吗？MRO 是怎么确定的？`super()` 到底调用了谁？**

- 💬 面试官：Python 支持多继承吗？MRO 是怎么确定的？`super()` 到底调用了谁？
- ✅ 标准答案：支持多继承，方法查找顺序由 C3 线性化算出的 MRO 决定，规则是「保持局部优先级 + 单调」；`super()` 不是「调用父类」，而是「调用 MRO 中当前类之后的下一个」，所以 `D → B → C → A` 链式调用，`A.__init__` 只执行一次
- 🎁 加分答案：协作式多继承（mixin）要求每一层都调 `super()`，调用链才能沿 MRO 完整走一遍；`D.__mro__` 可以直接打印验证
- 🔧 真实案例：`D(B, C)` 里 `B` 和 `C` 都写 `super().__init__()`，以为 `A.__init__` 会被调用两次，实际只打印一次 `A`——`D.__mro__` 为 `['D', 'B', 'C', 'A', 'object']`

**面试核心问 2：什么是描述符？`@property` 和描述符是什么关系？**

- 💬 面试官：什么是描述符？`@property` 和描述符是什么关系？
- ✅ 标准答案：描述符是实现了 `__get__` / `__set__`（可选 `__set_name__`）的类，把实例挂成类属性就能拦截读写；`@property` 是一次性的、只能写在一个类里的特殊描述符，描述符是可复用的 property
- 🎁 加分答案：`__set_name__` 在类创建时自动调用，描述符借此知道自己的字段名；ORM 的 `Column` 与 Pydantic 的字段校验都基于描述符（第 23 / 24 篇对照）
- 🔧 真实案例：`class Drug: name = Field()` 里 `d.name = ""` 抛 `ValueError: 不能为空`，而 `d.name = "布洛芬"` 正常通过——校验只在空字符串时触发

**面试核心问 3：重写 `__eq__` 为什么会影响 `__hash__`？怎么处理？**

- 💬 面试官：重写 `__eq__` 为什么会影响 `__hash__`？怎么处理？
- ✅ 标准答案：Python 规定「相等则哈希必须相等」，重写 `__eq__` 会隐式把 `__hash__` 置为 `None`，实例不可哈希；处理办法是同时定义 `__hash__`，或用 `@dataclass(frozen=True)` 自动生成
- 🎁 加分答案：只写 `__eq__` 不写 `__hash__` 时 `{drug1}` 直接报 `TypeError: unhashable type: 'Drug'`；`__repr__` 与 `__eq__` 一起写才能放进 set / dict 并正常打印
- 🔧 真实案例：`a, b = Drug("D001", "阿莫西林"), Drug("D001", "阿莫西林")` 时 `a == b` 为 `True`、`len({a, b})` 为 `1`；删掉 `__hash__` 后同一行报 `TypeError: unhashable type: 'Drug'`

#### 七、参考

- Python 官方文档 3.13（中文）「类」：https://docs.python.org/zh-cn/3/tutorial/classes.html
- Python 官方文档 3.13（中文）「数据模型」：https://docs.python.org/zh-cn/3/reference/datamodel.html
- python-patterns.guide：https://python-patterns.guide/

> 🔖 这是「Python 学习路线」的第 13 篇。上一篇：《类型注解进阶：Generic、Protocol、ParamSpec 与 mypy 严格模式》；下一篇预告：《正则与文本 / 数据标准库：re、csv、json、datetime、logging、hashlib》

---

### 第 14 篇：正则与文本 / 数据标准库：re、csv、json、datetime、logging、hashlib

**副标题**：`re` 比 `RegExp` 多了「命名分组」，`datetime` 比 `Date` 多了一个「坑」——naive 时间

**学习目标**：能写带命名分组的正则抽取说明书字段并预编译；能用 `csv.DictReader` / `json` 读写数据；能说清 naive vs aware 并用 `zoneinfo` 处理时区；能让 logging 输出带级别的日志；会用 `hashlib.file_digest`

**前置准备**：第 03 篇编码、第 10 篇生成器；预计 2.5 小时；notebook：`labs/python/notebooks/14-regex-stdlib.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

> 本篇是 1.1 产出物「文本清洗 CLI」的收口篇。logging 的完整配置留第 33 篇；`logging.exception` 回指第 08 篇。

#### 一、开篇：终点图与问题

- 场景：从一段脏说明书里抽出「适应症 / 用法用量 / 禁忌」三段，存成 CSV 与 JSON，记录处理时间——Node 里你会用 `RegExp` 命名分组、`Date`、`console.log`、`crypto.createHash`
- 你熟悉的代码：`/(?<name>\w+)/u`、`new Date()`、`JSON.stringify`、`crypto.createHash('sha256')`
- 本篇终点图：读完后 `druglabel/parse.py` 多出 `extract_sections` / `now_iso` / `save_json` 三个函数；对应 JS 是 `matchAll(/(?<title>...)/g)` + `new Date().toISOString()` + `JSON.stringify(obj, null, 2)`
- 学习目标复述：① 能写带命名分组的正则抽取说明书字段并预编译；② 能用 `csv.DictReader` / `json` 读写数据；③ 能说清 naive vs aware 并用 `zoneinfo` 处理时区；④ 能让 logging 输出带级别的日志；⑤ 会用 `hashlib.file_digest`

#### 二、知识点 1：正则怎么用命名分组从说明书里抽字段

##### 定义

- `(?P<name>...)` 命名分组把匹配到的子串按名字取出来；`re.compile` 预编译成正则对象，可反复 `finditer` / `search`；`re.match` 只匹配开头、`re.search` 任意位置、`re.fullmatch` 整串
- 为什么这样设计：用组名而不是位置下标取值，正则可以重排、增删分组而不破坏调用方代码
- JS 对照：`/(?<name>...)/u` ↔ `(?P<name>...)`；`str.matchAll(g)` ↔ `re.finditer`；`re.MULTILINE` 让 `^` / `$` 按行匹配

##### 基本使用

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

##### 高阶用法

- `re.VERBOSE` 允许把正则写成多行并加 `#` 注释，适合复杂章节正则；`m.groupdict()` 一次拿到全部命名分组

```python
# notebook cell 2.1-高阶
SECTION_RE = re.compile(
    r"""
    ^
    (?P<title>适应症|用法用量|禁忌)   # 章节名
    [:：]\s*
    (?P<body>.+)$
    """,
    re.MULTILINE | re.VERBOSE,
)
m = SECTION_RE.search(text)
print(m.groupdict() if m else None)
```

- 输出：待 notebook 实际运行回填（预期 `{'title': '适应症', 'body': '用于敏感菌所致的感染。'}`）
- 🧪 试一试：去掉 `re.VERBOSE` 再跑，看注释里的 `#` 是否被当成正则内容

##### 注意事项

- `re.match` 只从字符串开头匹配，不是 `re.search` 的别名；`^` 只有在 `re.MULTILINE` 下才按行匹配，去掉后整段文本只算一行。改写正则时先确认用的是 `match` / `search` / `finditer` 哪一个

```python
# 错误：没有 MULTILINE，^ 只匹配整段开头，finditer 只命中第一条
re.compile(r"^(?P<title>适应症)[:：](?P<body>.+)$").finditer(text)
# 正确：多行模式让 ^ 按行匹配
re.compile(r"^(?P<title>适应症)[:：](?P<body>.+)$", re.MULTILINE).finditer(text)
```

##### 面试（简版）

- 考点：命名分组、`re.compile`、`match` / `search` / `fullmatch` 的区别
- 答案：命名分组写 `(?P<name>...)`，用 `m.group("name")` 或 `m.groupdict()` 取值；`re.match` 只匹配开头、`re.search` 任意位置、`re.fullmatch` 整串；`re.compile` 预编译一次复用
- 佐证代码：`SECTION_RE.finditer(text)` 输出 `{'适应症': '用于敏感菌所致的感染。', '用法用量': '口服，一次 0.5g，每日三次。', '禁忌': '对青霉素过敏者禁用。'}`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：CSV 和 JSON 怎么和 dict 列表互转

##### 定义

- `csv.DictReader` / `DictWriter` 把「list of dict」和 CSV 行互转；`json.dumps` / `loads` 处理 JSON 文本，`ensure_ascii=False` 保留中文
- 为什么这样设计：csv 模块替你处理引号、逗号、换行转义，手拼字符串必错；`json` 是标准库自带，不需要第三方库
- JS 对照：`JSON.stringify(obj, null, 2)` ↔ `json.dumps(obj, ensure_ascii=False, indent=2)`，不写 `ensure_ascii=False` 中文变成 `\uXXXX`；`JSON.parse` ↔ `json.loads`

##### 基本使用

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
- 一句话：list of dict ↔ `csv.DictWriter` / `csv.DictReader` 直接互转，不用手拼逗号；`JSON.stringify(obj, null, 2)` ↔ `json.dumps(obj, ensure_ascii=False, indent=2)`，不写 `ensure_ascii=False` 中文变成 `\uXXXX`
- 🧪 试一试：把 `ensure_ascii=False` 删掉再 `print`，看中文变成了什么

##### 高阶用法

- `DictReader` 会自动处理带引号的字段（字段里有逗号、换行都不怕）；`json.dumps` 的 `separators` 能压掉多余空格，适合写进日志或网络传输

```python
# notebook cell 2.2-高阶
raw = 'drug_id,name\nD001,"阿莫西林, 胶囊"\n'
for row in csv.DictReader(io.StringIO(raw)):
    print(row["drug_id"], row["name"])
print(json.dumps({"tags": ["抗生素", "处方药"]}, ensure_ascii=False, separators=(",", ":")))
```

- 输出：待 notebook 实际运行回填（预期 `D001 阿莫西林, 胶囊`；`{"tags":["抗生素","处方药"]}`）
- 🧪 试一试：把 `separators=(",", ":")` 去掉，对比输出里的空格变化

##### 注意事项

- 坑 2：`json.dumps({"name": "阿莫西林"})` 输出 `"阿..."`。非预期输出。修正：`ensure_ascii=False`。原因：JSON 默认 ASCII 转义

```python
print(json.dumps({"name": "阿莫西林"}))                      # 中文被转成 \uXXXX
print(json.dumps({"name": "阿莫西林"}, ensure_ascii=False))  # 中文原样输出
```

##### 面试（简版）

- 考点：`csv.DictReader` / `DictWriter` 与 `json.dumps` 的常用参数
- 答案：list of dict 与 CSV 用 `DictWriter` / `DictReader` 直接互转，不用手拼逗号；`json.dumps` 加 `ensure_ascii=False` 保留中文、`indent=2` 格式化
- 佐证代码：`print(json.dumps(rows[0], ensure_ascii=False, indent=2))` 中文原样显示；`list(csv.DictReader(...))` 读回 list of dict
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：时间、日志、哈希：标准库里的三个日常工具怎么用才不踩坑

##### 定义

- `datetime.now()` 返回 naive（无时区）时间，`datetime.now(tz=ZoneInfo("Asia/Shanghai"))` 返回 aware（带偏移）；`logging.getLogger(__name__)` 取 logger，`hashlib.sha256` / `file_digest` 算摘要
- 为什么这样设计：naive 时间在「本地、单时区」场景更轻；aware 是「绝对时间点」；Python 不替你决定 naive 代表哪个时区
- JS 对照：JS `Date` 永远是 UTC 时间戳；Python `datetime.now()` 是 naive（无时区），与 aware 比较抛 `TypeError`；`console.log` ↔ `logging.getLogger(__name__).info`；`crypto.createHash('sha256')` ↔ `hashlib.sha256`

##### 基本使用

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
- 一句话：`new Date()` ↔ `datetime.now()` 是 naive（无时区），要「绝对时间点」就传 `tz=ZoneInfo(...)` 得到 aware；naive 与 aware 比较抛 `TypeError`——所以统一用带 tz 的 `now`；`console.log` ↔ `logging.getLogger(__name__).info`，不调 `basicConfig` 默认 WARNING 级别看不到 INFO；`crypto.createHash('sha256')` ↔ `hashlib.sha256`，大文件用 `hashlib.file_digest`
- 🧪 试一试：注释掉 `logging.basicConfig` 那一行再跑，看 info 日志是否消失；再把 `tz=ZoneInfo(...)` 删掉与 `now` 比较，确认抛 `TypeError`

##### 高阶用法

- `astimezone(timezone.utc)` 把 aware 时间换算到 UTC 再输出，存库 / 传接口更稳；大文件哈希用 `hashlib.file_digest(f, "sha256")` 流式读，不把整个文件读进内存

```python
# notebook cell 2.3-高阶
from datetime import timezone

print(datetime.now(tz=ZoneInfo("Asia/Shanghai")).astimezone(timezone.utc).isoformat(timespec="seconds"))
with open("instruction.txt", "rb") as f:
    print(hashlib.file_digest(f, "sha256").hexdigest()[:16])
```

- 输出：待 notebook 实际运行回填（预期一行带 `+00:00` 的 UTC 时间与 16 位十六进制摘要）
- 🧪 试一试：把 `astimezone(timezone.utc)` 去掉，对比输出里的时区偏移

##### 注意事项

- 坑 1：`datetime.now() < datetime.now(tz=ZoneInfo("Asia/Shanghai"))` 报 `TypeError: can't compare offset-naive and offset-aware datetimes`。修正：统一用 `datetime.now(tz)`。原因：naive 时间「代表哪个时区」完全取决于程序，Python 拒绝猜测

```python
# 错误：naive 与 aware 比较
datetime.now() < datetime.now(tz=ZoneInfo("Asia/Shanghai"))
# 正确：统一用 aware 时间
datetime.now(tz=ZoneInfo("Asia/Shanghai")) < datetime.now(tz=ZoneInfo("Asia/Shanghai"))
```

##### 面试（简版）

- 考点：naive vs aware、logging 的 `getLogger(__name__)` 惯用法、`hashlib` 用法
- 答案：`datetime.now()` 是 naive（无时区），传 `tz=ZoneInfo(...)` 得到 aware；两者比较抛 `TypeError`，所以统一用 aware。logging 用 `getLogger(__name__)` 取模块级 logger；`hashlib.sha256` 算摘要、大文件用 `file_digest`
- 佐证代码：`logger.info("解析完成 at %s", now.isoformat(timespec="seconds"))` 输出 `INFO:__main__:解析完成 at 2026-…+08:00`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 抽取说明书章节 → 命名分组 + 预编译 → `SECTION_RE = re.compile(r"^(?P<title>…)[:：]\s*(?P<body>.+)$", re.MULTILINE)` → 组名取值、可复用，正则改分组不影响调用方
  - 输出结构化数据 → `DictWriter` / `json.dumps` → `json.dumps(data, ensure_ascii=False, indent=2)` → 中文不变成 `\uXXXX`
  - 记录处理时间 → 统一用 aware 时间 → `datetime.now(tz=ZoneInfo("Asia/Shanghai")).isoformat(timespec="seconds")` → naive 与 aware 比较直接抛 `TypeError`
  - 记录处理日志 → 库代码用 `getLogger(__name__)`、应用层配级别 → `logging.basicConfig(level=logging.INFO)` → 不配级别默认 WARNING 看不到 INFO；库作者不该替应用决定输出级别（第 33 篇）；坑 3：`logging.basicConfig` 没调用，`logging.info` 什么都不输出，修正：`basicConfig(level=logging.INFO)`
  - 文件去重 / 完整性校验 → `hashlib.file_digest` 流式读 → `hashlib.file_digest(f, "sha256").hexdigest()` → 大文件不用一次读进内存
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

- 跑一下落地代码：待 notebook 实际运行回填（预期 `extract_sections` 返回 `{标题: 正文}` 的 dict，`now_iso()` 输出带 `+08:00` 的时间，`save_json` 写出的文件中文原样）
- 改一改落地代码：用 `hashlib.file_digest` 计算一份说明书文件的 sha256，并用它做「文件去重」（提示：`with open(p, "rb") as f: hashlib.file_digest(f, "sha256").hexdigest()`，答案在 notebook 末 cell）

#### 四、扩展

- 边界：`dictConfig` / handler / 轮转留第 33 篇
- logging 的完整配置：留第 33 篇
- `logging.exception`：回指第 08 篇
- 本篇是 1.1 产出物「文本清洗 CLI」的收口篇
- `csv` 方言参数 / `json` 自定义编码器：按需查 Python 官方文档

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 正则、JSON、哈希 | 命名分组语法 `(?P<name>...)`；`re.match` 只匹配开头，`re.search` 任意位置，`re.fullmatch` 整串 | `re.compile` 预编译 + `re.VERBOSE` 写可注释的多行正则；`csv.DictReader` 直接出 dict |
| `Date` ↔ `datetime` | JS `Date` 永远是 UTC 时间戳；Python `datetime.now()` 是 naive（无时区），与 aware 比较抛 `TypeError` | `zoneinfo`（3.9+）替代 `pytz`；`logging` 是标准库自带 |

- 小结：
  - 用 `(?P<name>...)` 命名分组 + `re.compile` 预编译抽取字段
  - 用 `csv.DictReader` / `json.dumps(..., ensure_ascii=False)` 读写结构化数据
  - 时间统一用 aware，日志用 `getLogger(__name__)`，大文件哈希用 `hashlib.file_digest`

**产出物**：`druglabel/parse.py`（1.1 产出物「药品说明书文本清洗 CLI」的解析层）

#### 六、面试核心问

**面试核心问 1：Python 正则的命名分组怎么用？`re.match` 和 `re.search` 的区别？**

- 💬 面试官：Python 正则的命名分组怎么用？`re.match` 和 `re.search` 的区别？
- ✅ 标准答案：命名分组写 `(?P<name>...)`，匹配后用 `m.group("name")` 或 `m.groupdict()` 取值，配合 `re.compile` 预编译一次复用；`re.match` 只从字符串开头匹配，`re.search` 在任意位置查找，`re.fullmatch` 要求整串匹配
- 🎁 加分答案：`re.MULTILINE` 让 `^` / `$` 按行匹配，否则 `^` 只认整段开头；`re.VERBOSE` 能写多行带 `#` 注释的正则
- 🔧 真实案例：`SECTION_RE = re.compile(r"^(?P<title>适应症|用法用量|禁忌)[:：]\s*(?P<body>.+)$", re.MULTILINE)` 在 `finditer` 下抽出三条章节；去掉 `re.MULTILINE` 后只剩 1 条

**面试核心问 2：naive 和 aware datetime 有什么区别？混用会怎样？**

- 💬 面试官：naive 和 aware datetime 有什么区别？混用会怎样？
- ✅ 标准答案：naive 不带时区信息、aware 带时区偏移；`datetime.now()` 返回 naive，`datetime.now(tz=ZoneInfo("Asia/Shanghai"))` 返回 aware。两者比较直接抛 `TypeError: can't compare offset-naive and offset-aware datetimes`，所以生产里统一用 aware
- 🎁 加分答案：JS `Date` 永远是 UTC 时间戳，Python 的 naive 时间「代表哪个时区」完全取决于程序，Python 拒绝猜测；`zoneinfo`（3.9+）是标准库方案，替代 `pytz`
- 🔧 真实案例：`datetime.now() < datetime.now(tz=ZoneInfo("Asia/Shanghai"))` 报 `TypeError: can't compare offset-naive and offset-aware datetimes`，统一改用 `datetime.now(tz)`

**面试核心问 3：`logging.getLogger(__name__)` 为什么是惯用法？库代码为什么不该配置 root logger？**

- 💬 面试官：`logging.getLogger(__name__)` 为什么是惯用法？库代码为什么不该配置 root logger？
- ✅ 标准答案：`getLogger(__name__)` 按模块名取 logger，日志里能看出是哪个模块打的，也便于按模块调级别；库代码只取 logger、不配 root，把级别与 handler 的决定权留给应用层
- 🎁 加分答案：logging 默认级别是 WARNING，应用没调 `logging.basicConfig(level=logging.INFO)` 时 `logger.info` 什么都不输出——这不是代码没执行，是级别把它过滤了
- 🔧 真实案例：注释掉 `logging.basicConfig(level=logging.INFO)` 那一行再跑，`logger.info("解析完成 at %s", ...)` 的输出直接消失

#### 七、参考

- Python 官方文档 3.13（中文）「`re`」：https://docs.python.org/zh-cn/3/library/re.html
- Python 官方文档 3.13（中文）「`datetime`」：https://docs.python.org/zh-cn/3/library/datetime.html
- Python 官方文档 3.13（中文）「Logging HOWTO」：https://docs.python.org/zh-cn/3/howto/logging.html

> 🔖 这是「Python 学习路线」的第 14 篇。上一篇：《dunder、MRO 与描述符：手写一个迷你 ORM》；下一篇预告：《对象模型、GC 与 GIL：一切皆对象的代价》

---

### 第 15 篇：对象模型、GC 与 GIL：一切皆对象的代价

**副标题**：JS 的 GC 你看不见，Python 的引用计数你能「数」——以及 GIL 为什么决定了下一子阶段的整个走向

**学习目标**：能用 `id` / `sys.getrefcount` / `weakref` 观察对象生命周期；能解释循环引用为何需要分代 GC；能说清 GIL 在什么情况下释放，并推导出「threading 只适合 I/O 密集」

**前置准备**：第 09 篇；预计 2 小时；notebook：`labs/python/notebooks/15-object-model-gil.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 B（Python 独有机制）**

> 本篇只讲「对象模型 + GIL 是什么」；threading / multiprocessing / asyncio 的具体选型留 1.2 三篇。

#### 一、开篇：终点图与问题

- 场景：想知道一个 `Drug` 对象什么时候被释放、为什么两个线程跑 CPU 计算不比单线程快——Node 里你不会问这个问题（V8 的 GC 不可观察，`worker_threads` 是真并行）
- 你熟悉的代码：`global.gc()`（启动时要加 flag）、`WeakRef`（ES2021，很少用）
- 本篇终点图：读完后 `druglabel/memory_probe.py` 多出 `demo_cycle` / `cpu_bound` / `time_threads` 三个函数，能观察引用计数、循环引用回收与 GIL 对多线程的影响；对应 JS 是 `WeakRef` 加 `worker_threads` 的真并行
- 学习目标复述：① 能用 `id` / `sys.getrefcount` / `weakref` 观察对象生命周期；② 能解释循环引用为何需要分代 GC；③ 能说清 GIL 在什么情况下释放，并推导出「threading 只适合 I/O 密集」

#### 二、知识点 1：为什么 `a = b` 不是拷贝，`del` 之后对象什么时候释放

##### 定义

- 对象有身份（`id`）、类型、引用计数：`a = b` 新增一个引用而不是拷贝，`del` 减少引用，引用计数归零立即释放
- 为什么这样设计：引用计数释放及时、开销分散——对象在最后一个引用消失的瞬间就被回收，不像 V8 那样看不见
- JS 对照：`===` 对对象比引用 ↔ `is`；V8 的 GC 不可观察，CPython 的引用计数可读；`WeakRef` ↔ `weakref`

##### 基本使用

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

##### 高阶用法

- 小整数（-5~256）与短字符串会被 CPython 缓存，`int("256")` 拿到的还是同一个对象；大整数每次新建——所以 `is` 的结果取决于值的大小，不能用来比值

```python
# notebook cell 2.1-高阶
x = 256
y = int("256")
print(x is y, id(x) == id(y))
big1 = int("10000000000")
big2 = int("10000000000")
print(big1 is big2, id(big1) == id(big2))
```

- 输出：待 notebook 实际运行回填（预期 `True True`；`False False`——小整数被缓存，大整数每次新建）
- 🧪 试一试：把 `256` 改成 `257` 再比较 `is`，看结果是否变化

##### 注意事项

- 坑：用 `is` 比较两个字符串或数字是否相等，在小值上碰巧为 `True`，换个大值就 `False`。修正：值比较永远用 `==`

```python
print(int("256") is int("256"))   # True —— 小整数缓存，碰巧相等
print(int("999") is int("999"))   # False —— 大整数每次新建
```

##### 面试（简版）

- 考点：引用计数、`is` vs `==`、`id` 的含义
- 答案：`a = b` 新增一个引用不是拷贝，`del` 减少引用，计数归零立即释放；`sys.getrefcount` 的返回值比真实计数多 1；`is` 比身份（引用），`==` 比值，值比较永远用 `==`
- 佐证代码：`sys.getrefcount(drug)` 依次输出 `2` → `3` → `2`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：循环引用为什么引用计数回收不掉

##### 定义

- 两个对象互相引用时，`del` 之后引用计数都不为 0、但已经不可达；分代 GC 负责回收这种循环；`weakref.ref(obj)` 不增加引用计数，用来观察对象是否还活着
- 为什么这样设计：循环引用计数永远不为 0，所以需要分代 GC 兜底
- JS 对照：ES2021 的 `WeakRef` ↔ `weakref.ref`；V8 是分代 + 标记清除，开发者无法观察；CPython 是引用计数 + 分代 GC

##### 基本使用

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

##### 高阶用法

- `weakref.WeakValueDictionary` 做缓存：值被别处释放后缓存项自动消失，不会因为缓存而泄漏内存

```python
# notebook cell 2.2-高阶
cache: weakref.WeakValueDictionary[str, Node] = weakref.WeakValueDictionary()
n = Node()
cache["n1"] = n
print("n1" in cache)
del n
gc.collect()
print("n1" in cache)
```

- 输出：待 notebook 实际运行回填（预期 `True` 与 `False`——对象被回收后缓存项自动消失）
- 🧪 试一试：把 `WeakValueDictionary` 换成普通 dict，再 `del n; gc.collect()` 后看 `"n1" in cache` 是否仍为 `True`

##### 注意事项

- 循环引用不会在 `del` 后立刻消失，要等分代 GC 触发；`gc.collect()` 手动触发并返回回收的对象数（原 cell 里 `print(gc.collect())` 的那一行就是它）；`weakref` 不延长对象寿命

```python
print(gc.collect())   # 返回本次回收的对象数，不是布尔值
```

##### 面试（简版）

- 考点：循环引用、分代 GC、`weakref` 的作用
- 答案：互相引用让引用计数都不为 0 但已经不可达，引用计数回收不掉，需要分代 GC 兜底；`weakref.ref(obj)` 不增加引用计数，用来观察对象是否还活着
- 佐证代码：`del a, b` 后 `ref()` 仍返回 `<__main__.Node object ...>`，`gc.collect()` 后返回 `None`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：GIL 是什么，为什么多线程跑 CPU 计算不更快

##### 定义

- GIL 是解释器级的全局锁，同一时刻只有一个线程执行字节码；I/O 等待和 C 扩展计算时释放
- 为什么这样设计：CPython 的对象模型（含引用计数）不是线程安全的，一把全局锁比「每个对象一把细粒度锁」实现简单且单线程更快；代价是多核无法并行执行字节码（3.13 free-threaded 构建是实验性替代）
- JS 对照：Node 单线程 + 事件循环，没有「多线程共享内存」选项；CPython 有真线程但共享 GIL

##### 基本使用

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

##### 高阶用法

- `sys.getswitchinterval()` 是线程切换间隔（默认 5ms）；把任务换成 `time.sleep` 这类 I/O 等待，GIL 在等待期间释放，两个线程的墙钟时间就接近一个线程

```python
# notebook cell 2.3-高阶
import sys

def io_bound() -> None:
    time.sleep(0.5)

def time_io(count: int) -> float:
    ts = [threading.Thread(target=io_bound) for _ in range(count)]
    start = time.perf_counter()
    for t in ts:
        t.start()
    for t in ts:
        t.join()
    return time.perf_counter() - start

print(sys.getswitchinterval())
print(time_io(1), time_io(2))
```

- 输出：待 notebook 实际运行回填（预期切换间隔 `0.005`；`time_io(2)` 接近 `0.5` 而不是 `1.0`——`time.sleep` 等待时 GIL 释放）
- 🧪 试一试：把 `time.sleep(0.5)` 换成 `sum(range(3_000_000))` 再跑，看 `time_io(2)` 是否变回约两倍

##### 注意事项

- 坑：两个线程各跑纯 Python 计算，期望耗时减半，实际约等于单线程（甚至更慢）。非预期输出。原因：GIL 让同一时刻只有一个线程执行字节码。修正：CPU 密集用多进程（第 17 篇）。这是本系列最重要的「非预期输出」之一

```python
# 错误预期：两个线程各跑 cpu_bound 应耗时减半
# 实际：time_threads(2) ≈ time_threads(1)
# 修正：CPU 密集用 multiprocessing（第 17 篇），I/O 密集用 threading（第 16 篇）
```

##### 面试（简版）

- 考点：GIL 是什么、什么时候释放、对选型的影响
- 答案：GIL 是解释器级全局锁，同一时刻只有一个线程执行字节码；I/O 等待和 C 扩展计算时释放，所以 CPU 密集用多进程、I/O 密集用多线程或协程；多线程是「并发」不是「并行」
- 佐证代码：`print(time_threads(1), time_threads(2))` 两次耗时接近，而不是 1:2
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 观察对象何时释放 → `weakref.ref` + `gc.collect()` → `ref = weakref.ref(a); print(ref())` → 引用计数归零立即变 `None`，循环引用要等 GC
  - 缓存大对象 → 用 `WeakValueDictionary` → `weakref.WeakValueDictionary()` → 对象没人用就自动从缓存消失，不会内存泄漏
  - 值比较 → 永远用 `==`，`is` 只比 `None` → `if drug is None:` → 小整数 / 短字符串缓存让 `is` 碰巧为 `True`，不可依赖
  - CPU 密集任务 → 多进程，不用多线程 → `multiprocessing` / `ProcessPoolExecutor`（第 17 篇）→ GIL 让同一时刻只有一个线程执行字节码
  - I/O 密集任务 → 多线程或协程 → `threading` / `asyncio`（第 16 / 18 篇）→ 等待 I/O 时 GIL 释放，其他线程可以跑
  - 选并发方案 → 记住 GIL 的三个推论 → CPU 密集用多进程；I/O 密集用多线程或协程；多线程是「并发」不是「并行」 → GIL 让同一时刻只有一个线程执行字节码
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

- 跑一下落地代码：待 notebook 实际运行回填（预期 `demo_cycle()` 返回大于 0 的回收计数，`time_threads(2)` 与 `time_threads(1)` 耗时接近）
- 改一改落地代码：把 `cpu_bound` 改成 `time.sleep` 模拟 I/O，再看 `time_threads(2)` 是否接近 `time_threads(1)`（提示：I/O 等待时 GIL 释放，这正是第 16 篇的起点，答案在 notebook 末 cell）

#### 四、扩展

- 边界：本篇只讲「对象模型 + GIL 是什么」；threading / multiprocessing / asyncio 的具体选型留 1.2 三篇
- `threading`：第 16 篇
- `multiprocessing`：第 17 篇
- `asyncio`：第 18 篇
- 3.13 free-threaded 构建（PEP 703）：实验性替代，按需查 Python 官方文档

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 垃圾回收、`WeakRef` ↔ `weakref` | V8 是分代 + 标记清除，开发者无法观察；CPython 是引用计数 + 分代 GC，引用计数可读 | 小整数（-5~256）与短字符串被缓存，`a is b` 在这些值上为 `True` 但不可依赖 |
| `===` 对对象比引用 ↔ `is` | Node 单线程 + 事件循环，没有「多线程共享内存」选项；CPython 有真线程但共享 GIL | GIL：保护引用计数与解释器状态的全局锁；I/O 等待与 C 扩展计算时释放 |

- 小结：
  - 用 `id` / `sys.getrefcount` / `weakref` 观察对象生命周期
  - 循环引用交给分代 GC，值比较用 `==`，`is` 只比 `None`
  - 记住 GIL 让 CPU 密集多线程无益、I/O 密集仍可用

**产出物**：`druglabel/memory_probe.py`

#### 六、面试核心问

**面试核心问 1：Python 的内存管理模型是什么？引用计数和分代 GC 各解决什么问题？**

- 💬 面试官：Python 的内存管理模型是什么？引用计数和分代 GC 各解决什么问题？
- ✅ 标准答案：CPython 用「引用计数 + 分代 GC」双轨：引用计数释放及时、开销分散，对象在最后一个引用消失时立即回收；循环引用让计数永远不为 0，所以需要分代 GC 兜底
- 🎁 加分答案：`sys.getrefcount(obj)` 比真实计数多 1（传参的临时引用）；`weakref.ref` 不增加引用计数，用来观察对象是否还活着；`WeakValueDictionary` 适合做不泄漏的缓存
- 🔧 真实案例：`del a, b` 之后 `ref()` 仍返回 `<__main__.Node object ...>`（循环引用计数不为 0），`gc.collect()` 之后才返回 `None`

**面试核心问 2：GIL 是什么？为什么有 GIL 多线程还有用？**

- 💬 面试官：GIL 是什么？为什么有 GIL 多线程还有用？
- ✅ 标准答案：GIL 是解释器级的全局锁，同一时刻只有一个线程执行字节码，所以 CPU 密集的多线程没有收益；但 I/O 等待和 C 扩展计算时会释放 GIL，等待期间其他线程可以跑，所以 I/O 密集仍可用多线程
- 🎁 加分答案：GIL 的存在是因为 CPython 的对象模型（含引用计数）不是线程安全的，一把全局锁比每个对象一把细粒度锁实现简单且单线程更快；3.13 free-threaded 构建是实验性替代
- 🔧 真实案例：两个线程各跑纯 Python 计算，`time_threads(2)` 与 `time_threads(1)` 耗时接近（甚至更慢）；把任务换成 `time.sleep(0.5)` 后两个线程的总耗时接近 0.5 秒

**面试核心问 3：什么情况下 GIL 会释放？这对 NumPy / 文件 I/O 意味着什么？**

- 💬 面试官：什么情况下 GIL 会释放？这对 NumPy / 文件 I/O 意味着什么？
- ✅ 标准答案：线程等待 I/O（文件、网络、`time.sleep`）时会释放 GIL，C 扩展在执行耗时计算时也可以主动释放；所以 NumPy 这类 C 扩展的矩阵运算能多线程并行，文件 / 网络 I/O 用多线程也能提速
- 🎁 加分答案：GIL 的三个推论——CPU 密集用多进程；I/O 密集用多线程或协程；多线程是「并发」不是「并行」
- 🔧 真实案例：`sys.getswitchinterval()` 默认是 `0.005`（5ms 切换一次）；把 `cpu_bound` 换成 `time.sleep` 后 `time_threads(2)` 接近 0.5 秒而不是 1 秒

#### 七、参考

- Python 官方文档 3.13（中文）「`gc`」：https://docs.python.org/zh-cn/3/library/gc.html
- Python 官方文档 3.13（中文）「`weakref`」：https://docs.python.org/zh-cn/3/library/weakref.html
- Python 官方文档 3.13（中文）术语表「global interpreter lock」：https://docs.python.org/zh-cn/3/glossary.html#term-global-interpreter-lock

> 🔖 这是「Python 学习路线」的第 15 篇。上一篇：《正则与文本 / 数据标准库：re、csv、json、datetime、logging、hashlib》；下一篇预告：《threading：GIL 下的多线程还能做什么》

---

### 第 16 篇：threading：GIL 下的多线程还能做什么

**副标题**：Node 的 `worker_threads` 是「真并行」，Python 的 `threading` 是「并发不并行」——但它仍是 I/O 密集的第一选择

**学习目标**：能写带 `Lock` / `RLock` / `Event` 的线程协作；能用 `queue.Queue` 做生产者消费者；能用 `ThreadPoolExecutor` 并发处理 20 份说明书并统计耗时

**前置准备**：第 15 篇 GIL；预计 2.5 小时；实验目录 `labs/python/`（全系列共用）；notebook：`labs/python/notebooks/16-threading.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run python scripts/fetch_pool.py`

**开篇模式 B（Python 独有机制）**

> 本篇讲线程与锁。HTTP 请求用 `urllib.request` 占位（第 19 篇换 httpx）；asyncio 留第 18 篇；多进程留第 17 篇。

#### 一、开篇：终点图与问题

- 场景：20 份说明书文本要并发清洗（每份之间有模拟 I/O 等待），希望总耗时接近单份——Node 里你会 `Promise.all` 或 `worker_threads`
- 你熟悉的代码：`Promise.all(items.map(process))`、`new Worker()`、`Atomics`（很少用）
- 本篇终点图：读完后 `scripts/fetch_pool.py` 多出 `process_one` / `main`，用 `ThreadPoolExecutor` 并发处理 20 份说明书并打印串行与线程池的墙钟时间对照；对应 JS 是 `Promise.all` 加并发上限
- 学习目标复述：① 能写带 `Lock` / `RLock` / `Event` 的线程协作；② 能用 `queue.Queue` 做生产者消费者；③ 能用 `ThreadPoolExecutor` 并发处理 20 份说明书并统计耗时

#### 二、知识点 1：为什么 `counter += 1` 在 10 个线程里会算错

##### 定义

- `threading.Lock` 是互斥锁：`with lock:` 进入加锁、退出自动释放（异常也释放）；`RLock` 让同一线程可重入、`Event` 用于线程间通知（`set()` / `wait()`）
- 为什么这样设计：GIL 只保证单条字节码原子、不保证「读-改-写」三步整体原子，所以共享状态的复合操作必须显式加锁
- JS 对照：JS 没有内置锁，`Atomics` 是唯一同步原语；Node 主线程单线程，`worker_threads` 是真并行但不共享内存

##### 基本使用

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
- 🧪 试一试：把 `with lock:` 去掉、把 `counter += 1` 放进循环体，多跑几次看结果是否小于 1000000

##### 高阶用法

- `Event` 做线程间通知：`wait()` 阻塞到 `set()` 被调用；`RLock` 用于同一线程需要重复进入同一把锁的场景（例如递归调用）

```python
# notebook cell 2.1-高阶
event = threading.Event()

def waiter() -> None:
    event.wait()
    print("收到通知")

t = threading.Thread(target=waiter)
t.start()
event.set()
t.join()
```

- 输出：待 notebook 实际运行回填（预期 `收到通知`——`wait()` 阻塞到 `set()` 被调用）
- 🧪 试一试：把 `event.set()` 删掉、`wait()` 改成 `wait(timeout=1)`，看线程等满 1 秒才结束

##### 注意事项

- 坑 1：10 个线程各执行 `counter += 1` 十万次，无锁版本结果小于 100 万。非预期输出。修正：`with lock:` 或用 `queue.Queue`。原因：`+=` 是「读-改-写」三步，线程间交错

```python
# 错误：读-改-写三步不加锁，线程间交错
counter += 1
# 正确：用锁包住整个复合操作
with lock:
    counter += 1
```

##### 面试（简版）

- 考点：`Lock` 的用法、`+=` 为什么不是原子操作
- 答案：`with lock:` 进入加锁、退出自动释放；`+=` 是「读-改-写」三步，GIL 只保证单条字节码原子，不保证三步整体原子，所以共享计数器必须加锁或用队列
- 佐证代码：10 个线程各 10 万次 `counter += 1`，加锁输出 `1000000`，去掉 `with lock:` 后小于 1000000
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：生产者消费者怎么不手写锁

##### 定义

- `queue.Queue` 内部自带锁与条件变量：`get()` 没数据时阻塞等待、`task_done()` + `join()` 等全部消费完
- 为什么这样设计：手写锁容易死锁；队列把「互斥 + 通知」封装好，文档自己也推荐它
- JS 对照：JS 没有内置等价物，往往要引第三方库

##### 基本使用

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

##### 高阶用法

- `Queue(maxsize=N)` 给队列加上限：队列满时 `put()` 阻塞，形成背压，避免生产者把内存撑爆

```python
# notebook cell 2.2-高阶
q: queue.Queue[str] = queue.Queue(maxsize=2)

def slow_consumer() -> None:
    for _ in range(3):
        print("处理", q.get())
        q.task_done()

c = threading.Thread(target=slow_consumer)
c.start()
for i in range(3):
    q.put(f"说明书 {i}")   # maxsize=2：队列满时 put 阻塞，形成背压
c.join()
q.join()
print("剩余", q.qsize())
```

- 输出：待 notebook 实际运行回填（预期三行 `处理 说明书 0/1/2`；`剩余 0`）
- 🧪 试一试：把 `maxsize=2` 去掉再跑，对比 `put` 是否还会阻塞

##### 注意事项

- `q.join()` 要等每个 `get()` 之后都调了 `task_done()`，漏调会永远阻塞；`get()` 默认没有超时，没数据就一直等

```python
item = q.get()
try:
    ...
finally:
    q.task_done()   # 无论成功失败都要告诉队列「这条消费完了」
```

##### 面试（简版）

- 考点：`queue.Queue` 为什么线程安全、`task_done()` / `join()` 的配合
- 答案：`Queue` 内部自带锁与条件变量，`get()` 没数据时阻塞等待，`task_done()` + `join()` 等全部消费完；手写锁容易死锁，队列把「互斥 + 通知」封装好了
- 佐证代码：`q.put` / `q.get` 三组数据后 `q.join()` 正常返回，`print("剩余", q.qsize())` 输出 `剩余 0`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：线程池怎么把 20 份说明书的耗时压到单份

##### 定义

- `ThreadPoolExecutor` 用固定数量的线程跑一批任务：`pool.map` 按输入顺序返回、`as_completed` 按完成顺序返回
- 为什么这样设计：I/O 等待时 GIL 释放，其他线程可以跑；所以线程池适合「等文件 / 等网络」的任务
- JS 对照：`Promise.all` 的并发在 Python 里落到线程池：`pool.map` 按输入顺序返回（≈ `Promise.all`）、`as_completed` 按完成顺序返回（≈ `Promise.allSettled`）

##### 基本使用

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

##### 高阶用法

- `pool.submit` 返回 `Future`，用 `as_completed` 按完成顺序取结果；需要在每个任务完成后立即处理（如写日志、更新进度）时用它，而不是等 `map` 全部返回

```python
# notebook cell 2.3-高阶
from concurrent.futures import as_completed

with ThreadPoolExecutor(max_workers=5) as pool:
    futures = [pool.submit(process, i) for i in range(5)]
    for fut in as_completed(futures):
        print(fut.result())
```

- 输出：待 notebook 实际运行回填（预期按完成顺序打印 5 个结果，具体顺序不固定）
- 🧪 试一试：把 `as_completed(futures)` 换成 `futures` 直接遍历，对比输出顺序是否变成提交顺序

##### 注意事项

- `pool.map` 会等全部任务结束才返回；`with` 块退出时也会等所有线程收尾；任务里的异常要到 `fut.result()` 才抛出来，别在提交阶段就假设成功

```python
with ThreadPoolExecutor(max_workers=5) as pool:
    futures = [pool.submit(process, i) for i in range(20)]
    for fut in futures:
        fut.result()   # 异常在这里才抛出
```

##### 面试（简版）

- 考点：`ThreadPoolExecutor` 的用法、`map` 与 `as_completed` 的区别
- 答案：`ThreadPoolExecutor` 用固定数量线程跑一批任务，I/O 等待时 GIL 释放所以能提速；`pool.map` 按输入顺序返回（≈ `Promise.all`），`as_completed` 按完成顺序返回（≈ `Promise.allSettled`）
- 佐证代码：20 个 `time.sleep(0.2)` 任务，`max_workers=5` 时输出 `串行 4.0s 线程池 0.8s` 附近
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 共享计数器 / 共享状态 → 加锁或用队列 → `with lock: counter += 1` → `+=` 是「读-改-写」三步，GIL 不保证整体原子
  - 生产者消费者 → `queue.Queue` 而不是手写锁 → `q.put(x)` / `q.get()` + `task_done()` + `join()` → 队列把互斥与通知封装好
  - 批量 I/O 任务 → `ThreadPoolExecutor` → `with ThreadPoolExecutor(max_workers=5) as pool: list(pool.map(process, items))` → 等待 I/O 时 GIL 释放，墙钟时间接近单份
  - 多把锁 → 固定加锁顺序，或给 `acquire(timeout=)` → `lock.acquire(timeout=1)` → 坑 2：两个线程按不同顺序加两把锁，程序卡死。真实现象：永不返回。修正：固定加锁顺序，或给 `acquire(timeout=)`。原因：死锁的四个必要条件之一是「循环等待」
  - CPU 密集任务 → 不要用线程池 → `ProcessPoolExecutor`（第 17 篇）→ GIL 让多线程没有算力收益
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

- 跑一下落地代码：待 notebook 实际运行回填（预期输出 `串行 …s，线程池 …s，行数一致: True`，线程池耗时明显短于串行）
- 改一改落地代码：把 `time.sleep(0.05)` 换成纯 CPU 计算（第 15 篇的 `cpu_bound`），再看线程池是否还有收益（提示：这是 GIL 的边界，答案在 notebook 末 cell）

#### 四、扩展

- 边界：`asyncio` 是「不需要多个 OS 线程的第三条路」，留第 18 篇
- HTTP 请求用 `urllib.request` 占位：第 19 篇换 httpx
- `multiprocessing` / `ProcessPoolExecutor`：第 17 篇
- `asyncio`：第 18 篇

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 线程池、生产者消费者队列 | Python 线程是 OS 级真线程但共享 GIL；Node 主线程单线程，`worker_threads` 是真并行但不共享内存（要 `SharedArrayBuffer`）——两端是「共享但不能并行」与「能并行但不共享」的镜像 | `Lock` / `RLock` / `Semaphore` / `Event` / `Condition` 一整套同步原语；`with lock:` 自动释放 |
| `Promise.allSettled` ≈ `as_completed` | JS 没有内置锁，`Atomics` 是唯一同步原语 | `queue.Queue` 自带锁语义，生产者消费者不用手写锁 |

- 小结：
  - 用 `Lock` / `RLock` / `Event` 做线程协作，共享状态要么加锁要么走队列
  - 用 `queue.Queue` 做生产者消费者，避免手写锁
  - 用 `ThreadPoolExecutor` 并发处理 I/O 密集任务，并固定加锁顺序避免死锁

**产出物**：`scripts/fetch_pool.py` + 竞态 / 死锁演示

#### 六、面试核心问

**面试核心问 1：Python 多线程在 GIL 下还有意义吗？什么场景有用？**

- 💬 面试官：Python 多线程在 GIL 下还有意义吗？什么场景有用？
- ✅ 标准答案：有意义，但只在 I/O 密集场景：线程等待文件、网络或 `time.sleep` 时会释放 GIL，其他线程可以跑，所以总耗时接近单份；CPU 密集的纯 Python 计算没有收益，要用多进程
- 🎁 加分答案：`ThreadPoolExecutor` 的 `pool.map` 按输入顺序返回（≈ `Promise.all`），`as_completed` 按完成顺序返回（≈ `Promise.allSettled`）；`max_workers` 要按 I/O 等待比例设，不是越大越好
- 🔧 真实案例：20 个 `time.sleep(0.2)` 的任务，串行约 4.0s、`max_workers=5` 的线程池约 0.8s；把任务换成纯 Python 计算后线程池不再有收益（第 15 篇的 GIL 边界）

**面试核心问 2：`Lock` 和 `RLock` 的区别？什么情况需要 `RLock`？**

- 💬 面试官：`Lock` 和 `RLock` 的区别？什么情况需要 `RLock`？
- ✅ 标准答案：`Lock` 不可重入，同一线程第二次 `acquire` 会阻塞自己；`RLock` 可重入，同一线程可以多次获取、按次数释放。同一线程会重复进入同一把锁的场景（递归、被锁保护的方法互相调用）才需要 `RLock`
- 🎁 加分答案：`with lock:` 进入加锁、退出自动释放（异常也释放）；`+=` 是「读-改-写」三步，GIL 只保证单条字节码原子，不保证三步整体原子
- 🔧 真实案例：10 个线程各执行 10 万次 `counter += 1`，加锁输出 `1000000`，去掉 `with lock:` 后结果小于 1000000

**面试核心问 3：怎么避免死锁？`queue.Queue` 为什么是线程安全的？**

- 💬 面试官：怎么避免死锁？`queue.Queue` 为什么是线程安全的？
- ✅ 标准答案：避免死锁靠固定加锁顺序（所有线程按同一顺序拿锁）或给 `acquire(timeout=)` 加超时——死锁的四个必要条件之一是「循环等待」；`queue.Queue` 内部自带锁与条件变量，`put` / `get` 都在锁内完成，`get()` 没数据时阻塞等待
- 🎁 加分答案：`task_done()` + `join()` 用来等全部消费完；`Queue(maxsize=N)` 队列满时 `put` 阻塞，形成背压
- 🔧 真实案例：两个线程按不同顺序加两把锁，程序永不返回（卡死）；改用 `queue.Queue` 后生产者消费者不用手写锁，`print("剩余", q.qsize())` 输出 `剩余 0`

#### 七、参考

- Python 官方文档 3.13（中文）「`threading`」：https://docs.python.org/zh-cn/3/library/threading.html
- Python 官方文档 3.13（中文）「`queue`」：https://docs.python.org/zh-cn/3/library/queue.html
- Python 官方文档 3.13（中文）「`concurrent.futures`」：https://docs.python.org/zh-cn/3/library/concurrent.futures.html

> 🔖 这是「Python 学习路线」的第 16 篇。上一篇：《对象模型、GC 与 GIL：一切皆对象的代价》；下一篇预告：《multiprocessing：绕开 GIL 的多进程》

---

### 第 17 篇：multiprocessing：绕开 GIL 的多进程

**副标题**：`child_process.fork` 在 Windows 上没有——Python 的 `multiprocessing` 把 fork / spawn 的差异藏在了 `if __name__` 后面

**学习目标**：能写 `Process` / `Pool` / `ProcessPoolExecutor` 并解释 Windows 下 spawn 的序列化成本；能用 `Queue` / `Pipe` 做进程间通信；能说出「哪些对象能跨进程传」

**前置准备**：第 16 篇；预计 2 小时；notebook：`labs/python/notebooks/17-multiprocessing.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run python scripts/cpu_pool.py`

**开篇模式 B（Python 独有机制）**

#### 一、开篇：终点图与问题

- 场景：第 15 篇看到 CPU 密集任务多线程没有收益，现在想让 4 核机器真的用满——Node 里你会 `worker_threads` + `SharedArrayBuffer` 或 `cluster`
- 你熟悉的代码：`child_process.fork()`、`cluster.fork()`、IPC 通道 `process.send`
- 本篇终点图：读完后 `scripts/cpu_pool.py` 能跑出「串行 vs 4 进程」的耗时对照，4 进程耗时接近串行的 1/4；对应 JS 写法是用 `worker_threads` 或 `cluster.fork()` 把 CPU 密集任务分给多核
- 学习目标复述：① 能写 `Process` / `Pool` / `ProcessPoolExecutor` 并解释 Windows 下 spawn 的序列化成本；② 能用 `Queue` / `Pipe` 做进程间通信；③ 能说出「哪些对象能跨进程传」

#### 二、知识点 1：为什么 CPU 密集任务用进程池能接近 1/N

##### 定义

- `ProcessPoolExecutor` / `Pool` / `Process` 把任务分发到多个独立进程，每个进程有自己的解释器和 GIL，所以 CPU 密集任务能真正并行；进程池复用进程，省掉反复创建的开销
- 为什么这样设计：每个进程有独立的解释器与 GIL——多线程绕不开的 GIL 在多进程下不再是瓶颈；代价是进程创建开销与数据必须序列化
- JS 对照：Node 里对应 `worker_threads`（配 `SharedArrayBuffer` 传数据）或 `cluster.fork()`；Python 的 `ProcessPoolExecutor` 把 worker 生命周期交给标准库管理

##### 基本使用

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

##### 高阶用法

- `submit` + `as_completed` 边完成边处理，不必等整批结束；`map` 的 `chunksize` 能减少调度开销；`max_tasks_per_child` 让 worker 跑完就重启，防止内存累积

```python
# notebook cell 2.1-高阶：submit + as_completed
import time
from concurrent.futures import ProcessPoolExecutor, as_completed

def work(n: int) -> int:
    return sum(range(n))

if __name__ == "__main__":
    start = time.perf_counter()
    with ProcessPoolExecutor(max_workers=4) as pool:
        futures = [pool.submit(work, 3_000_000) for _ in range(4)]
        for fut in as_completed(futures):
            print(fut.result())
    print(f"as_completed 4 进程 {time.perf_counter() - start:.2f}s")
```

- 输出：待 notebook 实际运行回填（预期 4 行相同的整数结果，耗时接近串行的 1/4）
- 🧪 试一试：把 `submit` 换成 `pool.map(work, [3_000_000] * 4, chunksize=1)`，对比耗时

##### 注意事项

- 进程池不是免费的：进程创建和参数序列化都有固定开销，任务太小时多进程反而比串行慢；`max_workers` 默认等于 CPU 核数，不要随手开到 `os.cpu_count() * 4`

##### 面试（简版）

- 考点：为什么多进程能绕开 GIL、进程池的三个 API
- 答案：每个进程有独立的解释器与 GIL，CPU 密集任务在多进程下能真正用满多核；`Process` / `Pool` / `ProcessPoolExecutor` 是同一套思路的三个 API，进程池复用进程
- 佐证代码：`scripts/mp_cpu.py` 的串行循环 vs `ProcessPoolExecutor(max_workers=4)`，4 进程耗时接近串行的 1/4
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：为什么 Windows 下进程创建必须写 `if __name__ == "__main__"`

##### 定义

- Windows / macOS 默认用 spawn 启动子进程：子进程重新 import 主模块，顶层代码会再跑一遍——所以进程创建必须放在 `if __name__ == "__main__":` 里；Linux 默认 fork，没有这一步
- 为什么这样设计：Windows 没有 `fork` 系统调用；spawn 通用但慢，所以 Python 文档建议「把进程创建放在入口保护下」
- JS 对照：`child_process.fork()` 不要求 `if __name__`——Node 的子进程直接加载模块文件，没有「重新 import 主模块」这一步

##### 基本使用

- 代码：

```python
# scripts/mp_guard.py
import multiprocessing as mp

def work() -> None:
    print("子进程执行")

mp.Process(target=work).start()   # 故意放在顶层、没有 if __name__ 保护
```

- 输出：运行 `!uv run python scripts/mp_guard.py`：Windows 下报 `RuntimeError: An attempt has been made to start a new process before the current process has finished its bootstrapping phase`；加上 `if __name__ == "__main__":` 后正常打印
- 一句话：Windows / macOS 默认 spawn（没有 `fork`）：子进程重新 import 主模块，顶层代码会再跑一遍——所以进程创建必须放在 `if __name__ == "__main__":` 里
- 🧪 试一试：把 `mp.Process(...).start()` 移进 `if __name__ == "__main__":` 再跑，确认能正常打印

##### 高阶用法

- 三种启动方式可以显式指定：`mp.get_context("spawn")` / `"fork"` / `"forkserver"`；跨平台代码想固定行为时，用 `ctx = mp.get_context("spawn")` 再 `ctx.Process(...)`

```python
# notebook cell 2.2-高阶：显式选启动方式
import multiprocessing as mp

def work() -> None:
    print("子进程执行")

if __name__ == "__main__":
    ctx = mp.get_context("spawn")   # 也可以 "fork" / "forkserver"
    p = ctx.Process(target=work)
    p.start(); p.join()
```

- 输出：待 notebook 实际运行回填（预期打印 `子进程执行`）
- 🧪 试一试：把 `"spawn"` 改成 `"fork"`（Linux / macOS 上）再跑，对比启动速度

##### 注意事项

- 坑 1：去掉 `if __name__` 保护，Windows 下报 `RuntimeError: An attempt has been made to start a new process before the current process has finished its bootstrapping phase`。修正：把进程创建放在 `if __name__ == "__main__":` 里。原因：spawn 重新 import 主模块，顶层代码会再跑一遍

```python
import multiprocessing as mp

def work() -> None:
    print("子进程执行")

if __name__ == "__main__":      # spawn 下必须有这层保护
    mp.Process(target=work).start()
```

##### 面试（简版）

- 考点：fork 与 spawn 的区别、`if __name__ == "__main__"` 为什么是硬要求
- 答案：Windows / macOS 默认 spawn，子进程重新 import 主模块、顶层代码会再跑一遍，不放在入口保护下会无限递归创建子进程；Linux 默认 fork，没有这个问题
- 佐证代码：`scripts/mp_guard.py` 去掉保护报 `RuntimeError: An attempt has been made to start a new process before the current process has finished its bootstrapping phase`，加上保护后正常打印
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：跨进程传数据为什么要能 pickle

##### 定义

- 进程之间没有共享地址空间，`Queue` / `Pipe` 传的东西都要先 pickle 成字节、在另一端 unpickle；dict / list / 自定义类实例可以传，lambda、打开的文件句柄、数据库连接不行
- 为什么这样设计：多进程是「独立地址空间」，参数和返回值只能靠序列化跨过去；pickle 是标准库自带的序列化协议，`Queue` 的底层就是它
- JS 对照：`process.send` 走结构化克隆，同样传不了函数和句柄；Python 这边是 pickle，所以「哪些能传」的边界更宽，也更要小心

##### 基本使用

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
- 一句话：`Queue` 的底层就是 pickle 序列化——dict / list / 自定义类实例可以传，lambda、打开的文件的句柄不行；`Pipe` 是更轻的双向通道，`Manager` 提供跨进程共享的 dict / list
- 🧪 试一试：在 `put` 里改成 `q.put(lambda x: x)` 再跑，看报什么错

##### 高阶用法

- `mp.Pipe()` 返回一对连接，`send` / `recv` 双向点对点；`mp.Manager()` 起一个代理进程，提供跨进程共享的 dict / list（方便但比 `Queue` 慢）

```python
# notebook cell 2.3-高阶：Pipe 双向通信 + Manager 共享 dict
import multiprocessing as mp

def worker(conn) -> None:
    conn.send({"drug_id": "D001", "name": "阿莫西林胶囊"})
    conn.close()

if __name__ == "__main__":
    parent, child = mp.Pipe()
    p = mp.Process(target=worker, args=(child,))
    p.start()
    print(parent.recv())
    p.join()

    with mp.Manager() as mgr:
        shared = mgr.dict()
        shared["count"] = 1
        print(dict(shared))
```

- 输出：待 notebook 实际运行回填（预期 `{'drug_id': 'D001', 'name': '阿莫西林胶囊'}`；`{'count': 1}`）
- 🧪 试一试：把 `shared["count"] = 1` 改成 `shared["fn"] = lambda x: x`，看 `Manager` 报什么错

##### 注意事项

- 坑 2：`Pool.map(lambda x: x * 2, ...)` 报 `PicklingError: Can't pickle <function <lambda>>`。修正：改成模块顶层函数。原因：子进程需要通过 pickle 拿到函数，lambda 不能序列化

```python
# 错误：lambda 不能被 pickle
pool.map(lambda x: x * 2, [1, 2, 3])

# 正确：定义在模块顶层（子进程能 import 到）的函数
def double(x: int) -> int:
    return x * 2

pool.map(double, [1, 2, 3])
```

##### 面试（简版）

- 考点：进程间通信方式、哪些对象不能跨进程传
- 答案：`Queue` / `Pipe` 的底层是 pickle，只能传可 pickle 的对象；lambda、打开的文件句柄、连接对象不行，要改成模块顶层函数或用 `Manager` 代理
- 佐证代码：`scripts/mp_queue.py` 用 `mp.Queue` 传 `{"drug_id": "D001", "name": "阿莫西林胶囊"}`，子进程 `put`、主进程 `get`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - CPU 密集批处理 → 用进程池而不是多线程 → `ProcessPoolExecutor(max_workers=os.cpu_count())` → 每个进程独立 GIL，多线程没有收益（第 15 篇）
  - Windows 下创建进程 → 入口一律包 `if __name__ == "__main__":` → `if __name__ == "__main__": main()` → spawn 会重新 import 主模块，不保护就递归创建子进程
  - 往子进程传大对象 → 不走参数序列化 → 让子进程自己读文件或用 `shared_memory` → 参数和返回值都要 pickle，大对象会把并行收益吃掉
  - 跨进程传函数 → 定义在模块顶层 → `pool.map(module_func, items)` → lambda 不能 pickle
  - 任务粒度很碎 → 合并成块再提交 → `pool.map(work, items, chunksize=64)` → 每次调度都有 IPC 开销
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

- 跑一下落地代码：运行 `!uv run python scripts/cpu_pool.py`：待实际运行回填（预期打印 `串行 X.XXs，4 进程 Y.YYs`，4 进程耗时接近串行的 1/4，与第 15 篇 GIL 实验形成对照）
- 改一改落地代码：把 `cpu_bound` 改成接收一个大 list 参数，观察「参数序列化开销」是否吃掉并行收益（提示：数据要在进程间 pickle 传递，大对象应该放 `shared_memory` 或让子进程自己读，答案在 notebook 末 cell）

#### 四、扩展

> 边界说明：本篇讲多进程。`subprocess` 启动外部命令留第 20 篇；pickle 的安全边界在第 20 篇讲，这里只讲「能不能序列化」。

- `chunksize` 调度开销：`map` 每次提交都有 IPC 成本，任务碎时把 `chunksize` 调大，细节查官方文档 `concurrent.futures` 的 `Executor.map`
- `max_tasks_per_child`：让 worker 跑完 N 个任务就退出重启，用于回收内存（Python 3.11+），只提一句，细节查官方文档
- `shared_memory`：零拷贝共享大数组，本篇未展开，按需查 `multiprocessing.shared_memory` 文档
- `subprocess` 启动外部命令：留第 20 篇
- pickle 的安全边界（不要反序列化不可信数据）：留第 20 篇

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 进程池、进程间通信 | 三种启动方式：fork（Unix 默认，快）、spawn（Windows / macOS 默认，重新 import 主模块）、forkserver；`child_process.fork` 不要求 `if __name__` | `if __name__ == "__main__"` 在 spawn 下是硬要求：子进程重新导入主模块，没有保护会无限递归创建子进程 |
| `process.send` ↔ `Queue` / `Pipe` | 跨进程只能传可 pickle 对象（lambda、打开的文件句柄不行） | `Manager` 提供跨进程共享 dict / list；`shared_memory` 零拷贝 |

- 小结：
  - 记住 CPU 密集用多进程，每个进程各有独立的 GIL
  - 在 Windows 下把进程创建放进 `if __name__ == "__main__"` 保护块
  - 跨进程只传可 pickle 的对象，lambda 和文件句柄传不过去

**产出物**：`scripts/cpu_pool.py`

#### 六、面试核心问

**面试核心问 1：`multiprocessing` 的 fork 和 spawn 有什么区别？Windows 用哪个？**

- 💬 面试官：`multiprocessing` 的 fork 和 spawn 有什么区别？Windows 用哪个？
- ✅ 标准答案：fork 直接复制父进程的地址空间，启动快，Unix 默认；spawn 启动一个干净的解释器、重新 import 主模块，通用但慢，Windows 和 macOS 默认用它（Windows 没有 fork 系统调用）。Python 3.14 起 POSIX 的默认启动方式也从 fork 改成了 forkserver
- 🎁 加分答案：spawn 的代价是「序列化 + 重新 import」，所以进程创建要放在 `if __name__ == "__main__"` 保护下；fork 虽快，但在多线程进程里 fork 有死锁风险
- 🔧 真实案例：`scripts/mp_guard.py` 把 `mp.Process(...).start()` 放在顶层，Windows 下报 `RuntimeError: An attempt has been made to start a new process before the current process has finished its bootstrapping phase`

**面试核心问 2：为什么多进程代码需要 `if __name__ == "__main__"`？**

- 💬 面试官：为什么多进程代码需要 `if __name__ == "__main__"`？
- ✅ 标准答案：Windows / macOS 默认 spawn，子进程启动时会重新 import 主模块，顶层代码会再执行一遍；不放在保护块里，子进程又会创建子进程，陷入无限递归。放进 `if __name__ == "__main__":` 后，只有主进程会执行入口代码
- 🎁 加分答案：这层保护只在 spawn / forkserver 下是硬要求，Linux 默认 fork 时不会触发；但为了跨平台，文档建议一律写上
- 🔧 真实案例：去掉保护报 `RuntimeError: An attempt has been made to start a new process before the current process has finished its bootstrapping phase`；加上保护后正常打印 `子进程执行`

**面试核心问 3：进程间怎么通信？哪些对象不能跨进程传递？**

- 💬 面试官：进程间怎么通信？哪些对象不能跨进程传递？
- ✅ 标准答案：`Queue`（多生产者多消费者）、`Pipe`（双向点对点）、`Manager`（共享 dict / list 的代理）和 `shared_memory`（零拷贝数组）；所有跨进程传的数据都要 pickle，lambda、打开的文件句柄、数据库连接、生成器都传不了
- 🎁 加分答案：`Queue` 底层就是 pickle，所以「能不能传」等价于「能不能被 pickle」；`Manager` 是代理进程 + 序列化，方便但比 `Queue` 慢
- 🔧 真实案例：`Pool.map(lambda x: x * 2, ...)` 报 `PicklingError: Can't pickle <function <lambda>>`，改成模块顶层函数即可

#### 七、参考

- Python 官方文档 3.13（中文）「`multiprocessing`」：https://docs.python.org/zh-cn/3/library/multiprocessing.html
- Python 官方文档 3.13（中文）「`concurrent.futures`」：https://docs.python.org/zh-cn/3/library/concurrent.futures.html

> 🔖 这是「Python 学习路线」的第 17 篇。上一篇：《threading：GIL 下的多线程还能做什么》；下一篇预告：《asyncio：事件循环、TaskGroup、Semaphore 与 timeout》

---

### 第 18 篇：asyncio：事件循环、TaskGroup、Semaphore 与 timeout

**副标题**：`async/await` 语法两端几乎一样，但 Python 多了 `async with` / `async for` / 结构化并发，少了「Promise 随处可建」的随意

**学习目标**：能写 `async def` + `asyncio.run`，用 `TaskGroup` 并发、`Semaphore` 限流、`asyncio.timeout` 超时；能解释协程「不调用不运行」与「取消」的语义；能用 `to_thread` 把阻塞函数丢进线程池

**前置准备**：第 10 篇生成器、第 16 篇；`httpx` 依赖；预计 3 小时（1.2 最重的一篇）；notebook：`labs/python/notebooks/18-asyncio.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run python scripts/pipeline.py`

**开篇模式 B（Python 独有机制）**

#### 一、开篇：终点图与问题

- 场景：20 份说明书要「限流 5 并发、每个最多等 1 秒、单个失败不拖垮整批」——Node 里你会 `Promise.allSettled` + 手写信号量 + `AbortController`
- 你熟悉的代码：`async function` 调用立即返回 Promise；`Promise.all` 不会取消其他 Promise；事件循环由运行时隐式提供
- 本篇终点图：读完后 `scripts/pipeline.py` 能用 `TaskGroup` + `Semaphore(5)` + `asyncio.timeout` 跑完 20 份说明书，打印 `处理 N 份，耗时 X.XXs`；对应 JS 写法是 `Promise.allSettled` + 手写信号量 + `AbortController`
- 学习目标复述：① 能写 `async def` + `asyncio.run`，用 `TaskGroup` 并发、`Semaphore` 限流、`asyncio.timeout` 超时；② 能解释协程「不调用不运行」与「取消」的语义；③ 能用 `to_thread` 把阻塞函数丢进线程池

#### 二、知识点 1：为什么 Python 的协程不调用就不运行

##### 定义

- `async def` 定义的函数调用后只返回一个协程对象，函数体一行都不执行；协程必须被 `await`、`create_task` 或交给 `asyncio.run` 才会真正运行
- 为什么这样设计：让「创建」和「调度」分离，`TaskGroup` 才能在作用域内统一管理任务生命周期
- JS 对照：JS 的 `async function` 一调用就执行到第一个 `await` 并返回 Promise；Python 调用只得到协程对象，必须 `asyncio.run(coro)` 才跑

##### 基本使用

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

- 输出：待 notebook 实际运行回填（预期 `coroutine` / `done`；不 `asyncio.run` 只得到 `RuntimeWarning: coroutine 'main' was never awaited`）
- 一句话：JS 的 `async function` 一调用就执行并返回 Promise；Python 的 `async def` 调用只返回协程对象，必须 `await` / `create_task` / `asyncio.run` 才真正运行
- 🧪 试一试：把 `print(asyncio.run(coro))` 删掉再跑，看是否只出现那条 RuntimeWarning

##### 高阶用法

- 协程可以交给事件循环调度：`asyncio.create_task(coro)` 立刻安排执行并返回 `Task`，`await task` 拿结果；`asyncio.gather()` 一次等待多个协程

```python
# notebook cell 2.1-高阶：create_task 与 await
import asyncio

async def main() -> str:
    await asyncio.sleep(0.1)
    return "done"

async def entry() -> None:
    task = asyncio.create_task(main())   # 立刻安排执行
    print(type(task).__name__)
    print(await task)

asyncio.run(entry())
```

- 输出：待 notebook 实际运行回填（预期 `Task` / `done`）
- 🧪 试一试：把 `asyncio.create_task(main())` 改成 `main()` 再打印，看输出从 `Task` 变成 `coroutine`

##### 注意事项

- 坑 1：`async def main(): ...` 然后直接 `main()` 不 `await`，什么都不发生，只有一条 `RuntimeWarning: coroutine 'main' was never awaited`。修正：`asyncio.run(main())`。原因：协程是惰性的

```python
async def main() -> str:
    await asyncio.sleep(0.1)
    return "done"

main()               # RuntimeWarning: coroutine 'main' was never awaited
asyncio.run(main())  # 正确：交给事件循环运行
```

##### 面试（简版）

- 考点：Python 协程与 JS `async/await` 的本质区别、为什么要 `asyncio.run`
- 答案：JS 的 `async function` 调用即执行并返回 Promise；Python 的 `async def` 调用只返回协程对象，必须 `await` / `create_task` / `asyncio.run` 才运行
- 佐证代码：`coro = main()` 后 `type(coro).__name__` 是 `coroutine`，`asyncio.run(coro)` 才打印 `done`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：为什么用 `TaskGroup` 而不是 `gather`

##### 定义

- `asyncio.TaskGroup` 是结构化并发的上下文管理器：`async with` 块里 `tg.create_task(...)` 创建的任务并发执行，退出块时自动等全部完成；其中一个抛异常，其余任务被自动取消
- 为什么这样设计：`TaskGroup` 优于 `gather`——一个失败自动取消其余、退出时隐式等待全部，避免「取消了但还在跑」的经典坑
- JS 对照：`Promise.all` 一个失败不会取消其他 Promise，要取消得自己接 `AbortController`；`TaskGroup` 把取消做进了语法

##### 基本使用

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

##### 高阶用法

- `TaskGroup` 失败时抛 `ExceptionGroup`（Python 3.11+），用 `except*` 按类型拆；`tg.create_task` 返回 `Task`，退出 `async with` 后用 `task.result()` 取返回值

```python
# notebook cell 2.2-高阶：ExceptionGroup 与 task.result()
import asyncio

async def job(i: int) -> int:
    await asyncio.sleep(0.05)
    return i

async def main() -> None:
    try:
        async with asyncio.TaskGroup() as tg:
            tasks = [tg.create_task(job(i)) for i in range(3)]
    except* Exception as eg:
        print("失败", eg.exceptions)
    else:
        print([t.result() for t in tasks])

asyncio.run(main())
```

- 输出：待 notebook 实际运行回填（预期 `[0, 1, 2]`）
- 🧪 试一试：在 `job` 里加 `if i == 1: raise ValueError("坏数据")`，看 `except*` 里拿到什么

##### 注意事项

- 块内任何一个任务抛异常，整个 `async with asyncio.TaskGroup()` 都会抛 `ExceptionGroup`，其余任务被取消；要「单个失败不影响整批」，就在任务内部自己 `try/except` 并返回结果

```python
async def safe_job(i: int) -> int | None:
    try:
        return await job(i)
    except Exception as e:          # 在任务内部吞掉，避免整组被取消
        print("失败", i, e)
        return None
```

##### 面试（简版）

- 考点：`TaskGroup` 与 `gather` 的区别、结构化并发
- 答案：`gather` 一个失败不取消其他；`TaskGroup` 一个失败自动取消其余、退出时隐式等待全部，失败以 `ExceptionGroup` 抛出
- 佐证代码：`async with asyncio.TaskGroup() as tg:` 里 20 个 `job` 并发跑完，输出 `并发 0.2s 20`（串行是 `串行 4.0s`）
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：怎么用 `Semaphore` 把 20 份说明书限流到 5 并发

##### 定义

- `asyncio.Semaphore(n)` 是一个计数器：`async with sem:` 拿到名额才继续、退出时释放，同一时刻最多 n 个任务进入临界区
- 为什么这样设计：并发不等于无限并发——下游接口有 QPS 限制，用信号量把同时在途的请求数卡在固定值，是限流最直接的实现
- JS 对照：JS 没有内置信号量，要自己写计数 + 等待队列；Python 的 `asyncio.Semaphore` 是标准库自带的

##### 基本使用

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

##### 高阶用法

- `asyncio.BoundedSemaphore` 多释放一次会直接报错（防止 release 次数写错）；把 `timeout` 写在 `sem` 里面，排队等待不算进请求超时

```python
# notebook cell 2.3-高阶：BoundedSemaphore + timeout 只包住请求
import asyncio

sem = asyncio.BoundedSemaphore(5)

async def fetch(i: int) -> str:
    async with sem:                       # 排队拿名额，不计入超时
        async with asyncio.timeout(1.0):  # 超时只约束真正的请求
            await asyncio.sleep(0.05)
            return f"ok {i}"

async def main() -> None:
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(fetch(i)) for i in range(20)]
    print(len(tasks), "份完成")

asyncio.run(main())
```

- 输出：待 notebook 实际运行回填（预期 `20 份完成`）
- 🧪 试一试：把 `BoundedSemaphore(5)` 改成 `Semaphore(5)`，再在块里多写一次 `sem.release()`，看前者是否抛 `ValueError`

##### 注意事项

- `async with sem:` 必须包住真正要限流的整段（包括里面的 `await`），只包住入口判断不起作用；信号量的计数只在同一个事件循环内有效，跨进程限流要换分布式方案

##### 面试（简版）

- 考点：`Semaphore` 怎么限流
- 答案：`asyncio.Semaphore(n)` 是计数信号量，`async with sem:` 进入时占名额、退出时释放，同一时刻最多 n 个任务通过；20 份说明书限流 5 并发就是套这一层
- 佐证代码：`Semaphore(5)` 跑 20 个任务，`peak` 打印 `并发峰值 5`
- （完整答法见文末「面试核心问」）

#### 二、知识点 4：一个任务失败时其他任务会怎样：取消与超时

##### 定义

- `TaskGroup` 里一个任务抛异常，其余任务被自动取消（抛 `CancelledError`）；单个任务设时限用 `async with asyncio.timeout(1.0):`，到点抛 `TimeoutError`；阻塞函数用 `await asyncio.to_thread(fn)` 丢进线程池
- 为什么这样设计：取消靠 `CancelledError` 传播——它继承 `BaseException` 而不是 `Exception`，`except Exception` 接不到，保证取消信号不会被顺手吞掉
- JS 对照：`AbortController` ≈ 取消；但 JS 的 `Promise.all` 不会自动取消其他 Promise，`TaskGroup` 会自动

##### 基本使用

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
- 一句话：`TaskGroup` 里一个任务抛异常，其余任务被自动取消（`CancelledError`）；单个任务设时限用 `async with asyncio.timeout(1.0):`，到点抛 `TimeoutError`；要把阻塞函数（`time.sleep` / `requests`）丢进线程池用 `await asyncio.to_thread(fn)`
- 🧪 试一试：把 `asyncio.sleep(1)` 换成 `time.sleep(1)` 再跑，看取消是否不再生效（阻塞不让出控制权）

##### 高阶用法

- 给单个任务设超时用 `asyncio.timeout`（3.11+），旧写法是 `asyncio.wait_for`；阻塞函数（`time.sleep` / `requests.get`）用 `asyncio.to_thread` 丢进线程池，否则事件循环被卡住

```python
# notebook cell 2.4-高阶：timeout 与 to_thread
import asyncio
import time

async def slow() -> None:
    async with asyncio.timeout(0.1):
        await asyncio.sleep(1)

async def main() -> None:
    try:
        await slow()
    except TimeoutError:
        print("超时")
    start = time.perf_counter()
    await asyncio.to_thread(time.sleep, 0.2)
    print(f"to_thread 耗时 {time.perf_counter() - start:.1f}s")

asyncio.run(main())
```

- 输出：待 notebook 实际运行回填（预期 `超时`；`to_thread 耗时 0.2s`）
- 🧪 试一试：把 `asyncio.to_thread(time.sleep, 0.2)` 改成 `time.sleep(0.2)`，看并发的其他任务是否被卡住

##### 注意事项

- 坑 2：在事件循环里调用阻塞函数（`time.sleep` / `requests.get`），其他所有协程都被卡住。非预期输出：另一个 `asyncio.sleep` 任务的完成时间被推迟。修正：`await asyncio.to_thread(blocking_fn)`。原因：事件循环是单线程的，阻塞调用不让出控制权

##### 面试（简版）

- 考点：取消的语义、`to_thread` 的用途
- 答案：`TaskGroup` 里一个任务失败会取消同组其余任务，取消通过 `CancelledError` 传播（继承 `BaseException`，`except Exception` 接不到，要传播不要吞）；阻塞调用要用 `await asyncio.to_thread(fn)` 丢进线程池
- 佐证代码：`boom()` 抛 `RuntimeError` 后，三个 `ok(i)` 都打印 `已取消 i`，外层 `except* RuntimeError` 捕获到 `RuntimeError`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 批量调用外部接口 → 用 `TaskGroup` 而不是 `gather` → `async with asyncio.TaskGroup() as tg:` → 一个失败自动取消其余，不留「取消了还在跑」的孤儿任务
  - 下游有 QPS 限制 → 用 `Semaphore` 限并发 → `async with sem:` → 同时在途的请求数可控
  - 每个请求都要有上限 → 用 `asyncio.timeout` 包住单次请求 → `async with asyncio.timeout(1.0):` → 慢接口不会拖住整批
  - 调用阻塞库（`requests` / `time.sleep`）→ 丢进线程池 → `await asyncio.to_thread(fn)` → 事件循环是单线程的，阻塞会卡住所有协程
  - 启动协程 → 入口用 `asyncio.run(main())` → `asyncio.run(main())` → 协程不调用不运行，必须交给事件循环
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

- 跑一下落地代码：运行 `!uv run python scripts/pipeline.py`：待实际运行回填（预期打印 `处理 20 份，耗时 X.XXs`）
- 改一改落地代码：把 `asyncio.timeout(1.0)` 改成 0.01 让一半任务超时，观察 `ExceptionGroup` 里装了哪些异常（提示：`except* TimeoutError`，答案在 notebook 末 cell）

#### 四、扩展

> 边界说明：本篇讲并发原语。`StreamingResponse` 的异步生成器留第 26 篇；LLM 流式调用留阶段二；本篇 HTTP 用 `asyncio.sleep` 与本地慢接口模拟。

- `CancelledError`：继承 `BaseException`，`except Exception` 接不到它，要「传播不要吞」
- `asyncio.gather`：旧写法，一个失败不取消其他，新代码优先 `TaskGroup`
- `asyncio.wait_for`：`asyncio.timeout` 之前的超时写法，按需查官方文档
- `anyio`：FastAPI 内部使用的跨后端实现，统一 trio / asyncio 的写法，按需查文档
- `StreamingResponse` 的异步生成器：留第 26 篇

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| `async/await` 语法、事件循环、`Promise.all` ≈ `gather` | JS `async function` 调用立刻执行并返回 Promise；Python 调用协程函数只得到协程对象，必须 `await` / `create_task` / `asyncio.run` 才运行 | `async with` / `async for` / `@asynccontextmanager`（JS 没有的语法） |
| `AbortController` ≈ 取消 | `Promise.all` 一个失败不取消其他；`TaskGroup` 一个失败自动取消其余（结构化并发） | `Semaphore` / `asyncio.timeout` / `to_thread`；`anyio` 是 FastAPI 内部使用的跨后端实现 |

- 小结：
  - 用 `asyncio.run` 启动协程——`async def` 不调用不运行
  - 用 `TaskGroup` 做结构化并发，配合 `Semaphore` 限流与 `asyncio.timeout` 兜底
  - 把阻塞函数丢进 `to_thread`，不让它卡住事件循环

**产出物**：`scripts/pipeline.py`（1.2 产出物「带限流 / 取消的异步说明书处理管道」）

#### 六、面试核心问

**面试核心问 1：Python 协程和 JS 的 `async/await` 有什么本质区别？为什么要 `asyncio.run`？**

- 💬 面试官：Python 协程和 JS 的 `async/await` 有什么本质区别？为什么要 `asyncio.run`？
- ✅ 标准答案：JS 的 `async function` 一调用就执行并返回 Promise，事件循环由运行时隐式提供；Python 的 `async def` 调用只返回协程对象，函数体一行都不跑，必须 `await` / `create_task` / `asyncio.run` 才真正运行。Python 没有隐式事件循环，`asyncio.run` 负责创建循环、运行协程并收尾
- 🎁 加分答案：这种「创建与调度分离」是故意的——`TaskGroup` 才能在作用域内统一管理任务生命周期；Python 还多了 `async with` / `async for`，这是 JS 没有的语法
- 🔧 真实案例：`async def main(): ...` 然后直接 `main()` 不 `await`，什么都不发生，只有一条 `RuntimeWarning: coroutine 'main' was never awaited`

**面试核心问 2：`TaskGroup` 解决了 `gather` 的什么问题？**

- 💬 面试官：`TaskGroup` 解决了 `gather` 的什么问题？
- ✅ 标准答案：`gather` 一个任务失败不会取消其他任务，其他任务继续跑、结果被丢弃；`TaskGroup` 在 `async with` 块内统一管理任务生命周期，一个失败自动取消其余、退出时隐式等待全部，失败以 `ExceptionGroup` 抛出——这就是结构化并发
- 🎁 加分答案：配合 `except*` 按异常类型拆 `ExceptionGroup`（Python 3.11+）；`TaskGroup` 里只能通过 `tg.create_task()` 创建任务
- 🔧 真实案例：`boom()` 抛 `RuntimeError` 后，同组三个 `ok(i)` 打印 `已取消 0/1/2`，外层 `except* RuntimeError` 打印 `捕获 RuntimeError`

**面试核心问 3：`Semaphore` 怎么限流？取消一个 Task 时其他任务会怎样？**

- 💬 面试官：`Semaphore` 怎么限流？取消一个 Task 时其他任务会怎样？
- ✅ 标准答案：`asyncio.Semaphore(n)` 是计数信号量，`async with sem:` 进入时占名额、退出时释放，同一时刻最多 n 个任务通过；在 `TaskGroup` 里取消一个任务，取消通过 `CancelledError` 传播，同组其他任务也会被取消，在 `try/except asyncio.CancelledError` 里能看到
- 🎁 加分答案：`CancelledError` 继承 `BaseException`，`except Exception` 接不到，所以取消信号不会被顺手吞掉；要「单个失败不拖垮整批」就在任务内部自己 try/except
- 🔧 真实案例：`Semaphore(5)` 跑 20 个任务打印 `并发峰值 5`；把 `asyncio.sleep(1)` 换成 `time.sleep(1)` 后取消不再生效，因为阻塞调用不让出控制权

#### 七、参考

- Python 官方文档 3.13（中文）「`asyncio` · 协程与任务」：https://docs.python.org/zh-cn/3/library/asyncio-task.html
- Python 官方文档 3.13（中文）「用 asyncio 开发」：https://docs.python.org/zh-cn/3/library/asyncio-dev.html

> 🔖 这是「Python 学习路线」的第 18 篇。上一篇：《multiprocessing：绕开 GIL 的多进程》；下一篇预告：《socket、requests 与 httpx：Python 的 HTTP 客户端》

---

### 第 19 篇：socket、requests 与 httpx：Python 的 HTTP 客户端

**副标题**：`axios` 的位置在 Python 里被 `requests` 和 `httpx` 分掉了——前者同步老项目，后者同步 + 异步且与 FastAPI 生态同源

**学习目标**：能用 `socket` 写一个最小 TCP 客户端理解「HTTP 之下」；能用 `requests.Session` 做连接复用与重试；能用 `httpx` 同步 / 异步两种客户端，并养成「永远显式 timeout」的习惯

**前置准备**：第 18 篇；`httpx` / `requests`；预计 2 小时；notebook：`labs/python/notebooks/19-http-clients.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run python scripts/http_probe.py`

**开篇模式 A（可迁移概念）**

#### 一、开篇：终点图与问题

- 场景：药品说明书助手要从「国家药品监督管理局」式的公开接口拉取说明书 JSON——Node 里你会 `fetch` 或 `axios`，带 timeout 与重试
- 你熟悉的代码：`fetch(url, { signal: AbortSignal.timeout(5000) })`、`axios.get(url, { timeout: 5000 })`
- 本篇终点图：读完后 `scripts/http_probe.py` 用三种方式拿同一个本地接口——`socket` 手写 HTTP、`requests.Session` 同步、`httpx.AsyncClient` 异步并发；对应 JS 写法是 `fetch(url, { signal: AbortSignal.timeout(5000) })` / `axios.get(url, { timeout: 5000 })`
- 学习目标复述：① 能用 `socket` 写一个最小 TCP 客户端理解「HTTP 之下」；② 能用 `requests.Session` 做连接复用与重试；③ 能用 `httpx` 同步 / 异步两种客户端，并养成「永远显式 timeout」的习惯

#### 二、知识点 1：手写一次 HTTP，socket 到底做了什么

##### 定义

- `socket` 是 TCP 的薄封装：`create_connection` 建立连接、`sendall` 发字节、`recv` 读字节；HTTP 是跑在它上面的文本协议，请求和响应都是按 `\r\n` 分行的字符串
- 为什么这样设计：标准库只给 TCP 字节通道、不替你理解 HTTP——正好用来验证「HTTP 是文本协议」；连接池、重试、JSON 解析这些客户端能力交给 `requests` / `httpx`
- JS 对照：Node 里对应 `net.connect()`；日常用 `fetch` 或 `axios`，几乎不直接碰 socket

##### 基本使用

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

##### 高阶用法

- 响应头与响应体用 `\r\n\r\n` 分隔，要拿到 JSON 得自己 `partition` 再 `json.loads`；`recv` 必须循环读到 EOF，响应可能分多个 TCP 包回来

```python
# notebook cell 2.1-高阶：自己切分响应头与响应体
import json
import socket

with socket.create_connection(("127.0.0.1", 8000), timeout=5) as s:
    s.sendall(b"GET /openapi.json HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n")
    chunks = []
    while data := s.recv(4096):
        chunks.append(data)

raw = b"".join(chunks)
head, _, body = raw.partition(b"\r\n\r\n")
print(head.split(b"\r\n")[0].decode("iso-8859-1"))
print(json.loads(body)["info"]["title"])
```

- 输出：待 notebook 实际运行回填（预期首行 `HTTP/1.1 200 OK`，第二行是 `openapi.json` 里的 `title` 字段）
- 🧪 试一试：把 `partition(b"\r\n\r\n")` 的切分去掉、直接对 `raw` 调 `json.loads`，看报什么错

##### 注意事项

- 不写 `Connection: close` 时 HTTP/1.1 默认 keep-alive，`recv` 会一直等不到 EOF 而卡住；头部用 `iso-8859-1` 解码，响应体的编码要看 `Content-Type` 里的 `charset`

##### 面试（简版）

- 考点：HTTP 与 TCP 的关系、为什么用 socket 手写一次
- 答案：HTTP 是跑在 TCP 之上的文本协议，请求和响应都是按 `\r\n` 分行的字符串；`socket` 是 TCP 的薄封装，手写一次能看清「HTTP 之下」是什么
- 佐证代码：`socket.create_connection(("127.0.0.1", 8000))` 加 `sendall(b"GET / HTTP/1.1\r\n...")`，读回的首行是 `HTTP/1.1 200 OK`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：为什么 `requests.get()` 一定要写 timeout

##### 定义

- `requests.Session` 复用底层连接池并保持 header / cookie（≈ `axios.create()` 实例）；`requests.get(url)` 默认不超时，不写 `timeout=` 就会无限等待
- 为什么这样设计：网络不可靠是常态，默认无限等待会把「慢」变成「挂死」；requests 文档明确说「不设置 timeout 你的程序可能会永远失去响应」
- JS 对照：`axios` 的 `timeout` 默认 0（不超时）、`fetch` 要自己接 `AbortSignal.timeout(5000)`——两边都要求你显式写，只是写法不同

##### 基本使用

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
- 一句话：`Session` 复用底层连接池并保持 header / cookie（≈ `axios.create()` 实例）；`requests` **默认不超时**——必须显式 `timeout=`，这和 `fetch` 的默认行为相反
- 🧪 试一试：把 `timeout=5.0` 删掉，看 `requests.get` 在不存在的端口上会不会永远不返回

##### 高阶用法

- 重试用 `HTTPAdapter(max_retries=Retry(...))` 挂在 `Session` 上；`Session` 要用 `with` 或手动 `close()`，否则连接池不释放

```python
# notebook cell 2.2-高阶：Session + 重试适配器
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

retry = Retry(total=3, backoff_factor=0.5, status_forcelist=[500, 502, 503])
with requests.Session() as session:
    session.mount("http://", HTTPAdapter(max_retries=retry))
    r = session.get("http://127.0.0.1:8000/health", timeout=5.0)
    print(r.status_code)
```

- 输出：待 notebook 实际运行回填（预期 `200`；服务未起时重试 3 次后抛 `requests.exceptions.RetryError`）
- 🧪 试一试：把 `status_forcelist=[500, 502, 503]` 改成 `[]`，看 500 响应是否不再重试

##### 注意事项

- 坑：`requests.get(url)` 不写 timeout，接口挂起时程序永远不返回。真实现象：Ctrl+C 才能中断。修正：`requests.get(url, timeout=5.0)`。原因：requests 文档明确说「不设置 timeout 你的程序可能会永远失去响应」

```python
requests.get("http://127.0.0.1:8000")              # 可能永远不返回
requests.get("http://127.0.0.1:8000", timeout=5.0)  # 正确：显式超时
```

##### 面试（简版）

- 考点：`requests` 的默认超时行为、`Session` 的作用
- 答案：`requests.get()` 默认不超时，接口挂起时程序会永远等待，必须显式传 `timeout=`；`Session` 复用连接池并保持 header / cookie
- 佐证代码：`session.get(..., timeout=5.0)` 打印路径 + `200` + 字节数；`requests.get(..., timeout=0.001)` 抛 `requests.Timeout` 后打印 `超时`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：`httpx` 的同步和异步客户端怎么选

##### 定义

- `httpx` 一个库给两种客户端：`httpx.Client`（同步）与 `httpx.AsyncClient`（异步），签名与 `requests` 几乎一致；`AsyncClient` 必须 `async with` 才能正确关闭连接池
- 为什么这样设计：本系列选 httpx——同步 + 异步双模、HTTP/2、与 FastAPI / openai SDK 同一生态；requests 只在维护老项目时用
- JS 对照：≈ `axios` 同时提供 Promise 风格与同步风格；但 Python 的同步客户端不能在事件循环里用，会阻塞整个循环

##### 基本使用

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

##### 高阶用法

- 超时按阶段配置用 `httpx.Timeout(connect=..., read=..., write=..., pool=...)`；客户端实例要复用，别每个请求新建 `AsyncClient`

```python
# notebook cell 2.3-高阶：分阶段超时
import httpx

timeout = httpx.Timeout(connect=2.0, read=5.0, write=5.0, pool=1.0)
async with httpx.AsyncClient(timeout=timeout) as client:
    r = await client.get("http://127.0.0.1:8000/health")
    print(r.status_code, r.elapsed.total_seconds())
```

- 输出：待 notebook 实际运行回填（预期 `200` 加一个耗时秒数）
- 🧪 试一试：把 `read=5.0` 改成 `read=0.001`，看抛的是 `httpx.ReadTimeout` 还是 `httpx.ConnectTimeout`

##### 注意事项

- 坑：在 `async def` 路由里调用 `requests.get()`，整个事件循环被阻塞。修正：换 `httpx.AsyncClient`。原因：同步阻塞调用不让出控制权（第 18 篇）

##### 面试（简版）

- 考点：`requests` 与 `httpx` 的区别、什么场景选哪个
- 答案：`httpx` 同时提供 `Client` 与 `AsyncClient`、支持 HTTP/2、与 FastAPI / openai SDK 同一生态；新项目选 httpx，`requests` 只在维护老项目时用
- 佐证代码：同一组 `URLS` 用 `httpx.Client` 同步请求、`asyncio.gather` + `httpx.AsyncClient` 异步请求，异步耗时明显更小
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 调外部 HTTP 接口 → 永远显式写 timeout → `client.get(url, timeout=5.0)` → 网络不可靠是常态，默认无限等待会把「慢」变成「挂死」
  - 批量调多个接口 → 用 `httpx.AsyncClient` + `asyncio.gather` → `async with httpx.AsyncClient() as client:` → 同步客户端会阻塞事件循环
  - 复用连接与公共 header → 建一个客户端实例复用 → `with httpx.Client(headers={...}) as client:` → 每次请求新建客户端会反复建连接池
  - 需要重试 → 配 `httpx.HTTPTransport(retries=3)` → `httpx.Client(transport=httpx.HTTPTransport(retries=3))` → 连接层的瞬时失败自动重试
  - 在 async 路由里 → 不要用 `requests` → `await client.get(...)` → 同步阻塞调用不让出控制权（第 18 篇）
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

- 跑一下落地代码：在 notebook 里调 `raw_get("127.0.0.1", 8000)` 与 `asyncio.run(fetch_many(urls))`：待实际运行回填（预期前者返回以 `HTTP/1.1 200 OK` 开头的原始响应文本，后者返回全是 `200` 的状态码列表）
- 改一改落地代码：给 `fetch_many` 加 `Semaphore(3)` 限流，并把超时的请求单独记录（提示：`asyncio.timeout` 包住 `client.get`，答案在 notebook 末 cell）

#### 四、扩展

> 边界说明：本篇讲 HTTP 客户端。FastAPI 服务端留 1.3；LLM SDK 的 HTTP 层留阶段二。

- 重试：用 `httpx.HTTPTransport(retries=)` 做连接层重试，退避策略留阶段二 LLM 调用
- HTTP/2：httpx 支持 `http2=True`（需装 `h2`），按需查官方文档
- `socket` 的 UDP / 服务端用法：本篇只用了客户端，服务端留给网络原理相关章节
- FastAPI 服务端：留 1.3
- LLM SDK 的 HTTP 层：留阶段二

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| HTTP 客户端、JSON 自动解析、超时 | `requests.get()` **默认不超时**（会无限等待），与 `fetch` 相反；`httpx` 默认 5 秒 | `socket` 标准库直接暴露 TCP，可手写 HTTP 看清「它是文本协议」 |
| 连接池 / 会话复用 | 同步客户端不能在事件循环里用（会阻塞） | `httpx` 同时提供 `Client` 与 `AsyncClient`；`AsyncClient` 必须 `async with` 才能正确关闭连接池 |

- 小结：
  - 用 `httpx` 写新项目的 HTTP 客户端，同步 / 异步双模
  - 每个请求都显式写 `timeout=`，并让 `AsyncClient` 用 `async with` 复用连接池
  - 在事件循环里不要碰 `requests`，阻塞调用会卡住所有协程

**产出物**：`scripts/http_probe.py`

#### 六、面试核心问

**面试核心问 1：`requests` 和 `httpx` 有什么区别？什么场景选哪个？**

- 💬 面试官：`requests` 和 `httpx` 有什么区别？什么场景选哪个？
- ✅ 标准答案：`requests` 是同步库，生态成熟但只支持同步；`httpx` 同时提供 `Client`（同步）与 `AsyncClient`（异步），支持 HTTP/2，接口与 requests 几乎一致，且与 FastAPI / openai SDK 同一生态。新项目选 httpx，维护老项目用 requests
- 🎁 加分答案：`AsyncClient` 必须 `async with` 才能正确关闭连接池；`timeout` 在 httpx 里默认 5 秒，但仍建议显式写明
- 🔧 真实案例：同一组 10 个 URL，`httpx.Client` 同步请求与 `asyncio.gather` + `httpx.AsyncClient` 异步请求，异步耗时明显更小

**面试核心问 2：为什么 `requests.get()` 一定要传 timeout？不传会怎样？**

- 💬 面试官：为什么 `requests.get()` 一定要传 timeout？不传会怎样？
- ✅ 标准答案：`requests` 默认不超时，接口挂起时程序会永远阻塞不返回；文档明确写「不设置 timeout 你的程序可能会永远失去响应」。必须显式传 `timeout=5.0`
- 🎁 加分答案：`timeout` 是连接与读取的超时、不是总时长；需要更细的控制用 `httpx.Timeout(connect=..., read=..., write=..., pool=...)`
- 🔧 真实案例：不写 timeout 时接口挂起只能 Ctrl+C 中断；`requests.get(..., timeout=0.001)` 抛 `requests.Timeout`，代码里打印 `超时`

**面试核心问 3：在 FastAPI 的 async 路由里能用 `requests` 吗？为什么？**

- 💬 面试官：在 FastAPI 的 async 路由里能用 `requests` 吗？为什么？
- ✅ 标准答案：不能直接用——`requests.get()` 是同步阻塞调用，会卡住整个事件循环，同一进程里的其他协程全部停摆。要换成 `httpx.AsyncClient` 的 `await client.get(...)`，或者用 `await asyncio.to_thread(requests.get, ...)` 丢进线程池
- 🎁 加分答案：事件循环是单线程的，阻塞调用不让出控制权（第 18 篇）；异步客户端要复用同一个 `AsyncClient` 实例，别每次请求新建
- 🔧 真实案例：在 `async def` 路由里调 `requests.get()`，整个事件循环被阻塞，其他请求一起变慢

#### 七、参考

- httpx 官方文档「QuickStart」：https://www.python-httpx.org/quickstart/
- requests 官方文档「Timeout」：https://requests.readthedocs.io/en/latest/user/quickstart/#timeouts
- Python 官方文档 3.13（中文）「`socket`」：https://docs.python.org/zh-cn/3/library/socket.html

> 🔖 这是「Python 学习路线」的第 19 篇。上一篇：《asyncio：事件循环、TaskGroup、Semaphore 与 timeout》；下一篇预告：《sys、subprocess 与 typer：系统编程与 CLI》

---

### 第 20 篇：sys、subprocess 与 typer：系统编程与 CLI

**副标题**：`child_process.exec("cmd " + input)` 的命令注入漏洞，在 Python 里叫 `shell=True`——以及为什么 CLI 工具链用 typer 不用 argparse

**学习目标**：能安全地调用外部命令（列表参数、`capture_output`、`check`）；能说清 pickle 的安全边界；能用 typer 写一个多子命令的 `druglabel` CLI

**前置准备**：第 17 篇（pickle 预告）、第 14 篇 argparse 对照；`typer`；预计 2 小时；notebook：`labs/python/notebooks/20-subprocess-typer-cli.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 B（Python 独有机制）**

#### 一、开篇：终点图与问题

- 场景：`druglabel` 要调用外部工具、要把命令行做成 `clean` / `stats` / `hash` 三个子命令——Node 里你会 `execFile` / `exec`、`commander` / `yargs`
- 你熟悉的代码：`child_process.exec("ls " + dir)`、`execFile("ls", [dir])`、`commander.program.command('clean')`
- 本篇终点图：读完后 notebook「落地」cell 里有一个 typer `app`，带 `clean` / `stats` / `hash` 三个子命令，能在 notebook 里 `app([...])` 直接调用；对应 JS 写法是 `child_process.execFile` 加 `commander.program.command('clean')`
- 学习目标复述：① 能安全地调用外部命令（列表参数、`capture_output`、`check`）；② 能说清 pickle 的安全边界；③ 能用 typer 写一个多子命令的 `druglabel` CLI

#### 二、知识点 1：调用外部命令时，`subprocess.run` 怎么用才安全

##### 定义

- `subprocess.run([...])` 用列表传命令和参数，不经过 shell 解释（≈ `execFile`）；`capture_output=True` 一次拿到 stdout / stderr，`text=True` 按编码解码成 `str`，`check=True` 让非零退出抛 `CalledProcessError`
- 为什么这样设计：Python 把「怎么执行」显式拆成列表参数（默认不经 shell）与 `shell=True`（显式交给 shell）——安全是默认值，危险要自己写出来
- JS 对照：`execFile("ls", [dir])` ↔ `subprocess.run(["ls", dir])`；`exec("ls " + dir)` ↔ `shell=True`，同样危险

##### 基本使用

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

##### 高阶用法

- 子进程可能卡死，所以生产里要给 `timeout=`；`check=True` 抛出的 `CalledProcessError` 只有配了 `capture_output=True` 才能从 `e.stderr` 拿到错误输出

```python
# notebook cell 2.1-高阶：timeout 与 e.stderr
import subprocess
import sys

try:
    subprocess.run(
        [sys.executable, "-c", "import sys; print('bad', file=sys.stderr); sys.exit(1)"],
        capture_output=True,
        text=True,
        check=True,
        timeout=5,
    )
except subprocess.CalledProcessError as e:
    print("退出码", e.returncode, "stderr", e.stderr.strip())
```

- 输出：待 notebook 实际运行回填（预期 `退出码 1 stderr bad`）
- 🧪 试一试：把 `timeout=5` 改成 `timeout=0.001` 并换成 `time.sleep(1)` 的命令，看是否抛 `subprocess.TimeoutExpired`

##### 注意事项

- 列表参数第一个元素必须是可执行文件名，脚本里跨平台要用 `sys.executable` 而不是 `"python"`；输出可能很大时不要随手加 `capture_output=True`，管道要逐行读用 `subprocess.Popen`

##### 面试（简版）

- 考点：`subprocess.run` 的列表参数与 `shell=True` 的区别、`check` 与 `capture_output` 的作用
- 答案：列表参数不经过 shell，用户输入不会被当成命令分隔符；`shell=True` 把整条字符串交给 shell，有命令注入风险。`capture_output=True` 拿 stdout / stderr，`check=True` 让非零退出抛 `CalledProcessError`
- 佐证代码：`subprocess.run([sys.executable, "-c", ...], capture_output=True, text=True, check=True)` 打印 `'洗了 3 份说明书\n' 0`，`SystemExit(2)` 打印 `非零退出 2`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：`shell=True` 和 `pickle.loads` 为什么是危险开关

##### 定义

- `shell=True` 把整条字符串交给 shell 解释，`;` `|` `&&` 都会被当成命令分隔符；`pickle.loads` 会在反序列化时执行对象里 `__reduce__` 指定的函数，所以只能解自己序列化的数据
- 为什么这样设计：pickle 不安全——它设计目的是「信任来源的内部序列化」，不是数据交换格式
- JS 对照：Node 的 `exec` 同样危险、`execFile` 安全；Python 文档把 `shell=True` 的风险写得更醒目，跨服务一律 JSON / msgpack

##### 基本使用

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

##### 高阶用法

- 需要管道或重定向时，也不要拼字符串——用 `Popen` 串两个进程，或用 Python 自己读 stdout 再处理；真正信任的内部缓存才用 pickle，跨服务用 JSON / msgpack

```python
# notebook cell 2.2-高阶：需要管道时用两个 Popen，而不是 shell=True
import subprocess
import sys

p1 = subprocess.Popen([sys.executable, "-c", "print('D001\\nD002')"], stdout=subprocess.PIPE, text=True)
p2 = subprocess.Popen([sys.executable, "-c", "import sys; print(len(sys.stdin.read().splitlines()))"], stdin=p1.stdout, capture_output=True, text=True)
p1.stdout.close()
print(p2.communicate()[0].strip())
```

- 输出：待 notebook 实际运行回填（预期 `2`）
- 🧪 试一试：把第二个 `Popen` 换成 `subprocess.run("wc -l", shell=True, input=..., text=True)`，看同样的逻辑写成 `shell=True` 时风险在哪

##### 注意事项

- 坑 1：`subprocess.run(f"echo {user_input}", shell=True)`，`user_input = "x; rm -rf data"` 时命令被拼接执行。修正：列表参数 `subprocess.run(["echo", user_input])`。原因：`shell=True` 把整条字符串交给 shell 解释，元字符会被解析

```python
user_input = "x; rm -rf data"
subprocess.run(f"echo {user_input}", shell=True)        # 危险：; 后面的命令会被执行
subprocess.run(["echo", user_input])                    # 正确：列表参数不经 shell
```

##### 面试（简版）

- 考点：`shell=True` 有什么风险、pickle 为什么不能解不可信数据
- 答案：`shell=True` 把整条字符串交给 shell，`;` `|` `&&` 会被解析成命令分隔符，用户可控的字符串会变成命令注入；`pickle.loads` 反序列化时会执行 `__reduce__` 指定的函数，所以只能解信任来源的数据
- 佐证代码：`bad = "x; echo 危险命令被执行"` 时，列表参数原样打印，`shell=True` 多打印一段 `危险命令被执行`；`Evil.__reduce__` 在 `pickle.loads` 时打印 `反序列化时被执行`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：typer 怎么让类型注解直接变成 CLI 参数

##### 定义

- `typer` 读函数的类型注解生成 CLI：`def clean(input: str, verbose: bool = False)` 的注解变成参数定义，`typer.Typer()` 收集 `@app.command()` 注册的子命令，`app([...])` 或 `app()` 负责解析
- 为什么这样设计：typer 是「类型即参数」——与 FastAPI 同一思路，注解在运行时存在，框架读取注解生成 CLI；这是「注解运行时存在」红利的第二个例子
- JS 对照：`commander.program.command('clean')` 要手写选项声明；typer 从函数签名推出来，`argparse` 是标准库等价物但需要手写每个参数

##### 基本使用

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

##### 高阶用法

- 参数类型用 `pathlib.Path` 会拿到路径对象并做校验；`typer.Option` / `typer.Argument` 可以给参数加短选项、帮助文本和默认值

```python
# notebook cell 2.3-高阶：Path 参数与 typer.Option
from pathlib import Path

import typer

app = typer.Typer(help="药品说明书助手")

@app.command()
def clean(
    input: Path = typer.Argument(..., exists=True, help="输入文件"),
    output: Path | None = typer.Option(None, "--output", "-o", help="输出文件"),
    upper: bool = typer.Option(False, "--upper", help="转大写"),
) -> None:
    """清洗一份说明书文本。"""
    typer.echo(f"清洗 {input} -> {output}（upper={upper}）")
```

- 输出：待 notebook 实际运行回填（预期 `app(["clean", "x.txt", "-o", "x.clean.txt"])` 打印 `清洗 x.txt -> x.clean.txt（upper=False）`）
- 🧪 试一试：把 `exists=True` 改成 `exists=False`，传一个不存在的路径看校验是否还报错

##### 注意事项

- 写成脚本时入口要 `if __name__ == "__main__": app()`；在 notebook 里则直接 `app(["clean", ...])` 传参数列表调用，别只写 `app()`（那会去读 notebook 的 `sys.argv`）

##### 面试（简版）

- 考点：typer 相比 argparse 的优势、它的参数是怎么来的
- 答案：typer 从函数签名和类型注解自动生成 CLI 参数与帮助，不用像 argparse 那样手写每个参数的声明；注解在运行时存在，框架读它生成接口，与 FastAPI 同一思路
- 佐证代码：`def clean(input: str, verbose: bool = False)` 定义后，`app(["--help"])` 自动列出 `clean` / `stats` 两个子命令
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 调用外部命令 → 用列表参数、不用 `shell=True` → `subprocess.run(["echo", user_input])` → 用户可控的字符串不会变成命令分隔符
  - 需要拿命令输出 → 显式 `capture_output=True, text=True` → `subprocess.run([...], capture_output=True, text=True, check=True)` → 一次拿到 stdout / stderr 并自动解码
  - 命令可能卡住 → 加 `timeout=` → `subprocess.run([...], timeout=30)` → 子进程卡死时抛 `TimeoutExpired` 而不是拖死进程
  - 跨服务传数据 → 用 JSON / msgpack，不用 pickle → `json.dumps(data)` → pickle 反序列化会执行代码，只适合信任来源的内部缓存
  - 写 CLI → 用 typer 的类型注解，不手写 argparse → `@app.command()` → 注解自动变成参数与帮助
  - 反序列化不可信数据 → 绝不用 pickle → `pickle.loads` 只在进程内、信任来源 → 坑 2：`pickle.loads(untrusted_bytes)` 执行了任意代码。真实现象：一个带 `__reduce__` 的恶意对象在反序列化时运行了 `os.system`。修正：跨服务一律 JSON / msgpack。原因：pickle 文档明确警告「绝对不要对不信任来源的数据解封」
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

- 跑一下落地代码：在 notebook 里调用 `app(["hash", "x.txt"])`：待 notebook 实际运行回填（预期打印 64 位十六进制的 sha256 摘要）
- 改一改落地代码：给 `clean` 命令加一个 `--dry-run` 选项（提示：`dry_run: bool = False`，typer 会自动变成 `--dry-run` / `--no-dry-run`，答案在 notebook 末 cell）

#### 四、扩展

> 边界说明：本篇讲系统编程与 CLI。CLI 打包成入口点留第 31 篇；本篇的 typer 应用只在 notebook 里定义并直接调用（`app` 对象传入参数列表运行），不配 `[project.scripts]`。

- 入口点打包（`[project.scripts]`）：留第 31 篇
- `argparse`：标准库等价物，需要手写每个参数，第 14 篇有对照
- `sys.argv` / `sys.executable`：`process.argv` 的 Python 版；`sys.executable` 是当前解释器路径，脚本里调子进程要用它
- `shell=True` 的元字符风险：细节查 `subprocess` 官方文档的「Security Considerations」一节
- pickle 的替代：跨服务用 JSON / msgpack

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 子进程调用、CLI 框架 | Node 的 `exec` 同样危险，`execFile` 安全；Python 文档把 `shell=True` 的风险写得更醒目 | `subprocess.run(..., check=True)` 非零退出抛 `CalledProcessError`；`capture_output=True` 一次拿到 stdout / stderr |
| `process.argv` ↔ `sys.argv` | argparse 是标准库但冗长；typer 基于类型注解自动生成参数 | 「类型即参数」：`def main(name: str, limit: int = 10, verbose: bool = False)` 自动变成 `--name` / `--limit` / `--verbose` |

- 小结：
  - 调用外部命令用列表参数，不要用 `shell=True`
  - 不要用 pickle 反序列化不可信数据，跨服务用 JSON / msgpack
  - 用 typer 让类型注解自动变成 CLI 参数

**产出物**：notebook「落地」cell 里的 typer `app`（三个子命令，notebook 内直接调用）

#### 六、面试核心问

**面试核心问 1：`subprocess` 里 `shell=True` 有什么风险？怎么安全调用外部命令？**

- 💬 面试官：`subprocess` 里 `shell=True` 有什么风险？怎么安全调用外部命令？
- ✅ 标准答案：`shell=True` 会把整条字符串交给 shell 解释，`;` `|` `&&` 等元字符会被当成命令分隔符，用户可控的输入拼接进去就是命令注入；安全做法是传列表参数 `subprocess.run(["echo", user_input])`，列表不经过 shell，再配合 `capture_output=True`、`text=True`、`check=True` 和 `timeout=`
- 🎁 加分答案：Node 的 `exec` 同样危险、`execFile` 安全；Python 文档把 `shell=True` 的风险写得很醒目。真需要管道时用两个 `Popen` 串起来，不要拼字符串
- 🔧 真实案例：`bad = "x; echo 危险命令被执行"` 时，列表参数原样打印 `x; echo 危险命令被执行`，`shell=True` 多打印一段 `危险命令被执行`

**面试核心问 2：为什么不能用 pickle 反序列化不可信数据？**

- 💬 面试官：为什么不能用 pickle 反序列化不可信数据？
- ✅ 标准答案：pickle 反序列化时会执行对象里 `__reduce__` 指定的函数，一个恶意构造的字节串就能在 `pickle.loads` 时运行任意代码；它的设计目的是「信任来源的内部序列化」，不是数据交换格式。跨服务一律用 JSON / msgpack
- 🎁 加分答案：pickle 文档明确警告「绝对不要对不信任来源的数据解封」；第 17 篇里 `Queue` 跨进程传的也是 pickle，所以「能传什么」的边界和这里同源
- 🔧 真实案例：`class Evil` 定义 `__reduce__` 返回 `(print, ("反序列化时被执行",))`，`pickle.loads(pickle.dumps(Evil()))` 打印 `反序列化时被执行`；生产里同样的手法换成 `os.system`

**面试核心问 3：typer 相比 argparse 有什么优势？它的参数是怎么来的？**

- 💬 面试官：typer 相比 argparse 有什么优势？它的参数是怎么来的？
- ✅ 标准答案：typer 从函数的参数名和类型注解自动生成 CLI 参数、帮助与校验，不用像 argparse 那样逐个 `add_argument`；注解在运行时存在，框架读它生成 CLI，和 FastAPI 用注解生成接口是同一套思路
- 🎁 加分答案：`@app.command()` 注册子命令，`typer.Typer()` 收集后由 `app()` / `app([...])` 解析；`Path` 参数会拿到路径对象并做存在性校验
- 🔧 真实案例：`def clean(input: str, verbose: bool = False)` 定义后，`app(["--help"])` 自动打印两个子命令的帮助；notebook 里 `app(["clean", "--input", "x.txt", "--verbose"])` 打印 `清洗 x.txt（verbose=True）`

#### 七、参考

- Python 官方文档 3.13（中文）「`subprocess`」：https://docs.python.org/zh-cn/3/library/subprocess.html
- Python 官方文档 3.13（中文）「`pickle`」：https://docs.python.org/zh-cn/3/library/pickle.html
- typer 官方文档：https://typer.tiangolo.com/

> 🔖 这是「Python 学习路线」的第 20 篇。上一篇：《socket、requests 与 httpx：Python 的 HTTP 客户端》；下一篇预告：《通知与定时任务：smtplib、aiosmtpd 与 APScheduler》

---

### 第 21 篇：通知与定时任务：smtplib、aiosmtpd 与 APScheduler

**副标题**：发邮件本身五分钟就学会——难的是「本地怎么测」「阻塞库怎么进 asyncio」「定时任务在多 worker 下为什么会跑两遍」

**学习目标**：能用 `smtplib` + `email.mime` 构造带附件的邮件；能用 `aiosmtpd` 本地调试服务器零成本验证；能说清 `APScheduler` 的三种触发器与「阻塞任务怎么办」

**前置准备**：第 18 篇 `to_thread`；`aiosmtpd` / `apscheduler`；预计 1.5 小时；notebook：`labs/python/notebooks/21-notify-schedule.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run python scripts/notify.py`、`!uv run python scripts/scheduler_demo.py`

**开篇模式 C（工具篇）**

#### 一、开篇：终点图与问题

- 场景：药品召回时要给药房发通知邮件、要每天定时跑一次「说明书同步」——Node 里你会 `nodemailer`（Promise 风格）+ `node-cron`
- 你熟悉的代码：`nodemailer.sendMail({}).then()`、`cron.schedule('0 9 * * *', job)`
- 本篇终点图：读完后 `scripts/notify.py` 的 `build_recall_mail` 能拼出一封带 PDF 附件的召回通知、`send_local` 把它发给本地 aiosmtpd；`scripts/scheduler_demo.py` 用 APScheduler 定时跑任务。对应 JS 写法是 `nodemailer.sendMail({}).then()` 与 `cron.schedule('0 9 * * *', job)`
- 学习目标复述：① 能用 `smtplib` + `email.mime` 构造带附件的邮件；② 能用 `aiosmtpd` 本地调试服务器零成本验证；③ 能说清 `APScheduler` 的三种触发器与「阻塞任务怎么办」

#### 二、知识点 1：怎么用 `smtplib` + `email.mime` 拼出一封带附件的邮件

##### 定义

- `email.mime` 用 `MIMEMultipart` / `MIMEText` / `MIMEApplication` 逐层拼出邮件报文，`as_string()` 就是最终交给 SMTP 的文本；`smtplib.SMTP` 负责把它发出去
- 为什么这样设计：生产邮件走第三方服务，但「理解协议 + 本地可测」是工程能力；`aiosmtpd` 让实验零外网依赖
- JS 对照：`nodemailer` 是 Promise 风格，把组装替你做了；Python 里要自己挂 MIME 树

##### 基本使用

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

##### 高阶用法

- 正文要同时支持纯文本和 HTML 时，用 `MIMEMultipart("alternative")` 挂两份 `MIMEText`；`msg.get_content_type()` / `msg.get_payload()` 用来检查组装结果

```python
# notebook cell 2.1-高阶：HTML 正文 + 文本兜底（multipart/alternative）
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

msg = MIMEMultipart("alternative")
msg["Subject"] = "药品召回通知（示例）"
msg["From"] = "noreply@example.com"
msg["To"] = "pharmacy@example.com"
msg.attach(MIMEText("请查收附件中的召回清单。", "plain", "utf-8"))
msg.attach(MIMEText("<p>请查收附件中的<strong>召回清单</strong>。</p>", "html", "utf-8"))
print(msg.get_content_type(), len(msg.get_payload()))
```

- 输出：待 notebook 实际运行回填（预期 `multipart/alternative 2`）
- 🧪 试一试：把 `MIMEMultipart("alternative")` 改成 `MIMEMultipart()`，看 `get_content_type()` 变成什么

##### 注意事项

- 坑 1：直接在 `async def` 里调 `smtplib.SMTP().sendmail()`，另一个 `asyncio.sleep` 任务的完成时间被推迟了相同的秒数。非预期输出。修正：`await asyncio.to_thread(send_mail, ...)`。原因：阻塞调用卡住了事件循环

```python
import asyncio
from smtplib import SMTP

def send_mail(msg) -> None:
    with SMTP("localhost", 8025, timeout=5) as smtp:
        smtp.send_message(msg)

await asyncio.to_thread(send_mail, msg)   # 别在 async def 里直接调 send_mail(msg)
```

##### 面试（简版）

- 考点：`smtplib` 是阻塞的，在 asyncio 服务里怎么用
- 答案：`smtplib` 是同步阻塞库，在 `async def` 里直接调用会卡住事件循环；用 `await asyncio.to_thread(send_mail, ...)` 丢进线程池
- 佐证代码：`async def` 里调 `smtplib.SMTP().sendmail()` 时，另一个 `asyncio.sleep` 任务的完成时间被推迟了相同的秒数
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：怎么在本地验证邮件发送而不真的发出去

##### 定义

- `aiosmtpd` 是一个「只打印、不投递」的 SMTP 服务器：`python -m aiosmtpd -n -l localhost:8025` 起服务，`-n` 表示不要求认证，收到的整封 MIME 报文直接打印在终端
- 为什么这样设计：发邮件功能的调试不用真配邮箱、不会误发真实用户；与阶段零「mock-provider」同一思路，让实验零外网依赖
- JS 对照：Node 里用 `nodemailer` 的 `streamTransport` 或 `smtp-server` 本地监听；Python 里用 `aiosmtpd` 起一个只打印的 SMTP 服务

##### 基本使用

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

##### 高阶用法

- 想在测试里断言邮件内容，用 `aiosmtpd.controller.Controller` 在进程内起停服务器，自定义 handler 的 `handle_DATA` 把 `envelope.content` 存下来

```python
# notebook cell 2.2-高阶：用 Controller 在进程内起停服务器
from aiosmtpd.controller import Controller
from smtplib import SMTP

class Handler:
    def __init__(self) -> None:
        self.messages: list[str] = []

    async def handle_DATA(self, server, session, envelope):
        self.messages.append(envelope.content.decode("utf-8", errors="replace"))
        return "250 Message accepted for delivery"

handler = Handler()
controller = Controller(handler, hostname="localhost", port=8026)
controller.start()
try:
    with SMTP("localhost", 8026, timeout=5) as smtp:
        smtp.send_message(msg)
finally:
    controller.stop()
print("收到", len(handler.messages), "封")
```

- 输出：待 notebook 实际运行回填（预期 `收到 1 封`）
- 🧪 试一试：把 `port=8026` 改成 `8025` 再跑，看端口被占用时报什么错

##### 注意事项

- `aiosmtpd` 默认只打印、不投递，`-n` 关闭认证——只适合本地调试，不要当生产 SMTP 用；服务器要单独占一个终端 / 进程，端口被占用会报 `OSError: Address already in use`

##### 面试（简版）

- 考点：本地开发怎么测试邮件发送而不真的发出去
- 答案：起一个本地 `aiosmtpd` 服务器（`python -m aiosmtpd -n -l localhost:8025`），它只打印收到的 MIME 报文、不投递；代码里把 SMTP host / port 指向 `localhost:8025`
- 佐证代码：`with SMTP("localhost", 8025, timeout=5) as smtp: smtp.send_message(msg)`，服务器终端打印整封 MIME 报文
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：APScheduler 的三种触发器怎么选，阻塞任务怎么办

##### 定义

- `APScheduler` 的三种触发器是 `interval`（每 N 秒）、`cron`（`hour=9, minute=0`，≈ `node-cron`）、`date`（某个时刻跑一次）；调度器分 `BackgroundScheduler`（后台线程）与 `AsyncIOScheduler`（事件循环）
- 为什么这样设计：调度器必须和应用的「调度模型」匹配——任务本身是 `async def` 就必须用 `AsyncIOScheduler`，否则任务跑在错误的线程 / 循环里
- JS 对照：`cron.schedule('0 9 * * *', job)` ≈ `scheduler.add_job(fn, "cron", hour=9, minute=0)`；Node 没有「线程调度器 vs 事件循环调度器」之分

##### 基本使用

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
- 一句话：三种触发器是 `interval`（每 N 秒）、`cron`（`hour=9, minute=0`，≈ `node-cron`）、`date`（某个时刻跑一次）；`BackgroundScheduler` 跑在后台线程、`AsyncIOScheduler` 跑在事件循环里——任务本身是 `async def` 就必须用后者；任务是阻塞调用时，用 `to_thread` 或 `max_instances=1` 防止堆积
- 🧪 试一试：把 `sync_instructions` 改成 `async def` 并用 `AsyncIOScheduler`，看 `BackgroundScheduler` 会报什么错

##### 高阶用法

- 用 `max_instances=1` 防止上一次没跑完又叠一次，`coalesce=True` 让错过的执行只补一次；`add_job` 返回的 `job` 对象可以 `pause()` / `resume()` / `remove_job()`

```python
# notebook cell 2.3-高阶：cron 触发器 + 防堆积
from apscheduler.schedulers.background import BackgroundScheduler

scheduler = BackgroundScheduler()
job = scheduler.add_job(
    sync_instructions,
    "cron",
    hour=9,
    minute=0,
    max_instances=1,   # 上一次没跑完就跳过这一次，避免堆积
    coalesce=True,     # 错过多次只补跑一次
)
print(job.trigger)
scheduler.start()
scheduler.shutdown()
```

- 输出：待 notebook 实际运行回填（预期打印 `cron[hour='9', minute='0']`）
- 🧪 试一试：把 `max_instances=1` 改成 `max_instances=5`，用 `interval` 每 0.1 秒跑一个 `time.sleep(1)` 的任务，看会不会堆出多个实例

##### 注意事项

- 坑 2：`uvicorn --workers 2` 部署后，每天 9 点的任务执行了两次。修正：用 Redis 锁（第 25 篇）或单独的调度进程。原因：每个 worker 进程都有自己的调度器

##### 面试（简版）

- 考点：APScheduler 的触发器种类、多 worker 下定时任务的问题
- 答案：`interval` / `cron` / `date` 三种触发器；`BackgroundScheduler` 跑在后台线程、`AsyncIOScheduler` 跑在事件循环，`async def` 任务必须用后者；多 worker 部署时每个进程各有调度器，任务会重复执行，要加分布式锁或单独起调度进程
- 佐证代码：`scheduler.add_job(sync_instructions, "interval", seconds=2)` 跑 5 秒打印 2~3 行 `同步说明书 HH:MM:SS`，随后 `已暂停`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 发带附件的通知邮件 → 用 `email.mime` 拼报文 + `smtplib` 发送 → `msg = build_recall_mail(to, path)` → 理解协议，第三方邮件服务出问题时能定位
  - 在 asyncio 服务里发邮件 → 用 `to_thread` 包住阻塞发送 → `await asyncio.to_thread(send_local, msg)` → `smtplib` 是阻塞的，会卡住事件循环
  - 本地调试邮件 → 起 `aiosmtpd` 只打印不投递 → `uv run python -m aiosmtpd -n -l localhost:8025` → 不误发真实用户
  - 异步任务定时跑 → 用 `AsyncIOScheduler` → `scheduler.add_job(async_job, "interval", seconds=2)` → 调度器必须匹配应用的调度模型
  - 多 worker 部署定时任务 → 加分布式锁或单独调度进程 → `uvicorn --workers 2` 下每个 worker 都有自己的调度器 → 否则每天 9 点的任务执行两次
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

- 跑一下落地代码：运行 `!uv run python scripts/notify.py`：待实际运行回填（预期本地 aiosmtpd 的终端打印整封 MIME 报文）；运行 `!uv run python scripts/scheduler_demo.py`：待实际运行回填（预期按间隔打印任务执行时间）
- 改一改落地代码：把 `BackgroundScheduler` 换成 `AsyncIOScheduler`，并让任务本身是 `async def`（提示：`scheduler.add_job(async_job, "interval", seconds=2)`，`AsyncIOScheduler` 要拿到事件循环，答案在 notebook 末 cell）

#### 四、扩展

> 边界说明：本篇定位「通知能力」：协议层手写一遍 + 本地验证。Celery / ARQ 的任务队列留第 27 篇；logging 预告留第 33 篇。

- Celery / ARQ 的任务队列：留第 27 篇
- logging（调度任务的执行记录）：预告留第 33 篇
- 多 worker 下的分布式锁：Redis 锁留第 25 篇
- `email.message.EmailMessage`：3.6+ 的新邮件 API，比 `email.mime` 更简洁，按需查官方文档
- `aiosmtpd` 文档：https://aiosmtpd.readthedocs.io/

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| SMTP 协议、定时任务三要素（触发器 / 执行器 / 存储） | `nodemailer` 是 Promise 风格不存在「阻塞」心智；`smtplib` 是阻塞的，在 asyncio 服务里要 `asyncio.to_thread` | `aiosmtpd` 本地调试服务器（与阶段零「mock-provider」同一思路）；`email.mime` 多部分邮件 |
| `cron.schedule` ↔ `scheduler.add_job(fn, "cron", hour=9)` | `APScheduler` 有 `BackgroundScheduler`（线程）与 `AsyncIOScheduler`（事件循环）之分 | 多 worker 部署下定时任务会重复执行，需要分布式锁（第 25 篇 Redis 锁回指） |

- 小结：
  - 用 `smtplib` + `email.mime` 拼出带附件的邮件，在 asyncio 里用 `to_thread` 包住阻塞发送
  - 用本地 `aiosmtpd` 零成本验证发送，不误发真实用户
  - 给 APScheduler 选对同步 / 异步调度器，多 worker 下定时任务要加锁

**产出物**：`scripts/notify.py` + `scheduler_demo.py`

#### 六、面试核心问

**面试核心问 1：`smtplib` 是阻塞的，在 asyncio 服务里怎么用？**

- 💬 面试官：`smtplib` 是阻塞的，在 asyncio 服务里怎么用？
- ✅ 标准答案：`smtplib` 是同步阻塞库，直接在 `async def` 里调 `sendmail()` / `send_message()` 会卡住事件循环，其他协程全部停摆；用 `await asyncio.to_thread(send_mail, ...)` 把它丢进线程池，事件循环继续调度
- 🎁 加分答案：事件循环是单线程的，阻塞调用不让出控制权（第 18 篇）；`email.mime` 的组装是纯 CPU 的轻操作，不用丢线程池，只有网络发送要包
- 🔧 真实案例：直接在 `async def` 里调 `smtplib.SMTP().sendmail()`，另一个 `asyncio.sleep` 任务的完成时间被推迟了相同的秒数

**面试核心问 2：本地开发怎么测试邮件发送而不真的发出去？**

- 💬 面试官：本地开发怎么测试邮件发送而不真的发出去？
- ✅ 标准答案：起一个本地 `aiosmtpd` 服务器（`python -m aiosmtpd -n -l localhost:8025`），它只打印收到的 MIME 报文、不投递，`-n` 表示不要求认证；代码里把 SMTP host / port 指向 `localhost:8025`，调试零外网依赖、不会误发真实用户
- 🎁 加分答案：和阶段零「mock-provider」同一思路；要在测试里断言内容，用 `aiosmtpd.controller.Controller` 在进程内起停服务器、自定义 handler 收集 `envelope.content`
- 🔧 真实案例：服务器终端打印整封 MIME 报文（`Subject: 药品召回通知（示例）`、`Content-Type: multipart/mixed`、附件 base64）；端口改成 `8026` 时抛 `ConnectionRefusedError`

**面试核心问 3：APScheduler 的触发器有哪几种？多 worker 部署下定时任务会出什么问题？**

- 💬 面试官：APScheduler 的触发器有哪几种？多 worker 部署下定时任务会出什么问题？
- ✅ 标准答案：三种触发器是 `interval`（每 N 秒）、`cron`（`hour=9, minute=0`）、`date`（某个时刻跑一次）；多 worker 部署时每个 worker 进程都有自己的调度器，同一个任务会被每个进程各执行一次——每天 9 点的任务就执行了两遍
- 🎁 加分答案：`BackgroundScheduler` 跑在后台线程、`AsyncIOScheduler` 跑在事件循环，`async def` 任务必须用后者；解决重复执行要么加分布式锁（第 25 篇 Redis 锁），要么把调度器拆成单独的进程
- 🔧 真实案例：`uvicorn --workers 2` 部署后每天 9 点的任务执行了两次；`add_job(..., max_instances=1)` 能防同一进程内堆积，但防不了多进程重复

#### 七、参考

- Python 官方文档 3.13（中文）「`smtplib`」：https://docs.python.org/zh-cn/3/library/smtplib.html
- Python 官方文档 3.13（中文）「`email.mime`」：https://docs.python.org/zh-cn/3/library/email.mime.html
- APScheduler 3.x 文档：https://apscheduler.readthedocs.io/en/3.x/

> 🔖 这是「Python 学习路线」的第 21 篇。上一篇：《sys、subprocess 与 typer：系统编程与 CLI》；下一篇预告：《WSGI vs ASGI：Flask / FastAPI / Django 选型》

---

### 第 22 篇：WSGI vs ASGI：Flask / FastAPI / Django 选型

**副标题**：Express 对应 Flask，Hono + Zod 对应 FastAPI，NestJS 全家桶对应 Django——但 WSGI 与 ASGI 的分界线是「有没有事件循环」

**学习目标**：能说清 WSGI callable 与 ASGI callable 的签名差异；能画出「Nginx → uvicorn / gunicorn → 应用」的请求链路；能根据项目特征给出三框架选型依据

**前置准备**：第 18 篇 asyncio；`fastapi` / `flask` / `uvicorn`；预计 2 小时；实验目录 `labs/python/`（全系列共用）；notebook：`labs/python/notebooks/22-wsgi-asgi.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run python scripts/flask_vs_fastapi.py`、`!uv run python scripts/wsgi_min.py`

**开篇模式 C（框架篇）**

#### 一、开篇：终点图与问题

- 场景：要给药品说明书助手选后端框架——Node 里你在 Express（中间件链）、Hono（轻量 + 类型）、NestJS（全家桶）之间选过
- 你熟悉的代码：`app.get('/drugs', handler)`、NestJS 的 Module / Controller / Service / Guard
- 本篇终点图：读完后 `scripts/wsgi_min.py` 能用 `wsgiref` 跑起一个手写 WSGI callable，`scripts/flask_vs_fastapi.py` 把同一份路由在 Flask 与 FastAPI 各写一遍，并拿到一张选型决策表；对应 JS 写法是 Express 的路由 + 中间件链、Hono + Zod 的类型驱动
- 学习目标复述：① 能说清 WSGI callable 与 ASGI callable 的签名差异；② 能画出「Nginx → uvicorn / gunicorn → 应用」的请求链路；③ 能根据项目特征给出三框架选型依据

#### 二、知识点 1：同一个接口，Flask 和 FastAPI 写起来差在哪？

##### 定义

- Flask 的路由只关心「返回什么」；FastAPI 多了 `response_model` / Pydantic 模型这一层，于是自动得到校验、序列化与 OpenAPI 文档——同一份路由，FastAPI 侧是「类型驱动」的
- 为什么这样设计：本系列选 FastAPI——与 AI 生态同源（openai SDK / LangChain / PydanticAI 都是 async + Pydantic）；`Depends` 让横切关注点变成声明；自动 OpenAPI 对接前端 TS 类型生成
- JS 对照：Flask ≈ Express（中间件链），FastAPI ≈ Hono + Zod（类型驱动），Django ≈ NestJS + TypeORM + 鉴权模块

##### 基本使用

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

##### 高阶用法

- 同一份 `response_model` 还能反查 OpenAPI：`client.get("/openapi.json")` 拿到的 `paths` 就是自动生成的接口清单，前端 TS 类型从这里生成

```python
# notebook cell 2.1-高阶：类型驱动额外拿到的三样东西——序列化、校验、OpenAPI
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel

class Drug(BaseModel):
    drug_id: str
    name: str

app = FastAPI()

@app.get("/drugs", response_model=list[Drug])
def list_drugs() -> list[Drug]:
    return [Drug(drug_id="D001", name="阿莫西林胶囊")]

client = TestClient(app)
print(client.get("/drugs").json())
print(list(client.get("/openapi.json").json()["paths"]))
```

- 输出：待 notebook 实际运行回填（预期 `[{'drug_id': 'D001', 'name': '阿莫西林胶囊'}]`；`['/drugs']`）
- 🧪 试一试：把 `response_model=list[Drug]` 去掉，再返回一个多带字段的 dict，看响应里多出来的字段会不会被过滤

##### 注意事项

- 坑：同一段路由在 Flask 与 FastAPI 里「能跑」不等于「行为一样」——Flask 不校验返回值类型，FastAPI 会按 `response_model` 在响应阶段校验并过滤；把 `fastapi_drugs` 的返回值改成类型不符的 dict（如 `{"drug_id": 1}`）就会暴露差异

##### 面试（简版）

- 考点：Flask 与 FastAPI 的差异，以及「类型驱动」省下了什么
- 答案：Flask 路由只关心返回什么；FastAPI 用 Pydantic 模型 + `response_model` 自动得到校验、序列化与 OpenAPI 文档
- 佐证代码：`scripts/flask_vs_fastapi.py` 两边同一段 JSON 都返回 `200`，FastAPI 侧多出 `/docs` 与 `/openapi.json`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：WSGI 的同步三元组到底是什么？

##### 定义

- WSGI 就是一个同步 callable——收 `environ`（请求信息字典）与 `start_response`（设置状态行与头），返回一个 bytes 的可迭代对象；它是**同步**的，一个 worker 同一时刻只处理一个请求，没有事件循环
- 为什么这样设计：大量存量 Python 服务是 Flask / Django 同步版，接手时要能判断「能不能直接加流式接口」
- JS 对照：Node HTTP 服务器天然异步，没有「同步框架接口」这一层；Python 有 WSGI（同步）与 ASGI（异步）两套协议

##### 基本使用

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

##### 高阶用法

- 返回值只要是可迭代的 bytes 就行（列表、生成器都可以）；WSGI 中间件就是「接收 app、返回新 app」的函数，与 Express 中间件形似神不同

```python
# notebook cell 2.2-高阶：生成器流式返回 + 中间件包装
def stream_app(environ: dict, start_response):
    start_response("200 OK", [("Content-Type", "text/plain; charset=utf-8")])
    return (chunk.encode("utf-8") for chunk in ["阿莫西林", "胶囊\n"])

def add_header(app):
    def wrapped(environ, start_response):
        def _start(status, headers, exc_info=None):
            return start_response(status, headers + [("X-App", "wsgi-demo")])
        return app(environ, _start)
    return wrapped

print(list(stream_app({"PATH_INFO": "/drugs"}, lambda status, headers: None)))
```

- 输出：待 notebook 实际运行回填（预期 `[b'\xe9\x98\xbf\xe8\x8e\xab\xe8\xa5\xbf\xe6\x9e\x97', b'\xe8\x83\xb6\xe5\x9b\x8a\n']`；经 `add_header` 包装后响应头多出 `X-App: wsgi-demo`）
- 🧪 试一试：把 `stream_app` 的返回值换成 `[b"hello"]`，再写 `add_header(stream_app)`，看包装前后的响应头差异

##### 注意事项

- 坑：在 WSGI（Flask + gunicorn 同步 worker）里写 `async def` 路由或 SSE 长连接，要么被忽略要么占死 worker。修正：长连接 / 流式用 ASGI（FastAPI + uvicorn）。原因：WSGI 一个请求占一个线程直到响应完成，没有事件循环

##### 面试（简版）

- 考点：WSGI callable 的签名与同步模型
- 答案：WSGI 是同步 callable——收 `environ` 与 `start_response`，返回 bytes 的可迭代对象；一个 worker 同一时刻只处理一个请求，没有事件循环
- 佐证代码：notebook cell 2.2 的 `def app(environ, start_response)` 返回 `[body]`，`wsgiref` 起在 8001
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：ASGI 为什么能原生支持长连接？

##### 定义

- ASGI 收 `scope`（连接信息）+ `receive`（收消息的协程）+ `send`（发消息的协程），全程 `await`——所以它天然支持 WebSocket / SSE / 长连接
- 为什么这样设计：把连接抽象成 `scope` + `receive` + `send` 三个可等待对象，HTTP / WebSocket / SSE 共用同一套协议，所以 FastAPI 与 Django 4+ 都基于 ASGI
- JS 对照：Node 里 WebSocket 另起一套 `ws` 库；ASGI 把 HTTP 与 WebSocket 收进同一个 callable，靠 `scope["type"]` 分流

##### 基本使用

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

##### 高阶用法

- 同一个 callable 按 `scope["type"]` 分流：`http` 走请求响应、`websocket` 走握手后消息循环、`lifespan` 走启动 / 关闭事件

```python
# notebook cell 2.3-高阶：同一个 callable 处理 lifespan 与 websocket
async def app(scope: dict, receive, send) -> None:
    if scope["type"] == "lifespan":
        while True:
            message = await receive()
            if message["type"] == "lifespan.startup":
                await send({"type": "lifespan.startup.complete"})
            elif message["type"] == "lifespan.shutdown":
                await send({"type": "lifespan.shutdown.complete"})
                return
    elif scope["type"] == "websocket":
        await receive()                       # websocket.connect
        await send({"type": "websocket.accept"})
        await send({"type": "websocket.send", "text": "connected"})
```

- 输出：待 notebook 实际运行回填（预期 `lifespan` 场景收到 `lifespan.startup.complete`；`websocket` 场景收到 `websocket.accept` 与 `connected` 两条消息）
- 🧪 试一试：在 `websocket` 分支里 `await receive()` 之后打印 `message`，看握手消息的 `type` 是什么

##### 注意事项

- 坑：`gunicorn` 默认同步 worker 跑 FastAPI，`async` 路由全部变成同步阻塞。修正：`gunicorn -k uvicorn.workers.UvicornWorker`。原因：gunicorn 需要指定 ASGI worker 类

##### 面试（简版）

- 考点：ASGI callable 的签名与它解决的局限
- 答案：ASGI 收 `scope` + `receive` + `send`，全程 `await`，天然支持 WebSocket / SSE / 长连接；FastAPI 与 Django 4+ 都基于 ASGI
- 佐证代码：cell 2.3 的 `async def app(scope, receive, send)` 用 `await send(...)` 返回 200 与同一段 JSON
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 长连接 / SSE 接口 → 选 ASGI 框架 → `FastAPI()` + `uvicorn` → WSGI 一个请求占一个线程直到响应完成，没有事件循环
  - 用 gunicorn 部署 FastAPI → 指定 ASGI worker 类 → `gunicorn -k uvicorn.workers.UvicornWorker main:app` → gunicorn 默认同步 worker 会把 async 路由变阻塞
  - 新项目选型 → AI 服务用 FastAPI → `from fastapi import FastAPI` → 与 AI 生态同源（openai SDK / LangChain / PydanticAI 都是 async + Pydantic）
  - 接手存量服务 → 先判断「能不能直接加流式接口」 → Django 4+ 可切 ASGI，Flask 只在 WSGI 上跑 → 协议层决定了能不能上长连接
  - 给前端出类型 → 用自动 OpenAPI 对接 TS 类型生成 → `GET /openapi.json` → 类型驱动省掉手写接口文档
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

- 跑一下落地代码：在 `labs/python/` 下 `uv run python scripts/wsgi_min.py`，终端打印 `Serving on http://127.0.0.1:8001`，访问该地址返回 `hello from WSGI`（不写成 notebook cell 输出——它是服务进程）
- 改一改落地代码：把 WSGI callable 改成读取 `environ["PATH_INFO"]` 并在 `/drugs` 返回 JSON（提示：需要 `json.dumps` 并设置 `Content-Type: application/json`，答案在 notebook 末 cell）

#### 四、扩展

> 本篇讲选型与协议分界。FastAPI 核心留第 23 篇；部署留第 27 篇；Django / Flask 只做对照不深入。

- `wsgiref`：标准库里的 WSGI 参考实现，只适合调试与教学，生产用 gunicorn / uvicorn——部署细节留第 27 篇
- 中间件链：WSGI 中间件是「接收 app、返回新 app」的函数，FastAPI 的 `@app.middleware("http")` 是另一种写法——留第 23 篇
- 项目结构惯例（`routers/` / `schemas/` / `models/` / `dependencies.py`）：留第 23 篇落地
- ASGI 规范与 WebSocket 协议：查 ASGI 官方文档 https://asgi.readthedocs.io/en/latest/
- `uvicorn` 的 `--workers` 与 Nginx 反代：请求链路「Nginx → uvicorn / gunicorn → 应用」的部署形态——留第 27 篇

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 路由装饰器、中间件、自动 JSON | Node HTTP 服务器天然异步，没有「同步框架接口」这一层；Python 有 WSGI（同步）与 ASGI（异步）两套协议 | Flask ≈ Express（中间件链）、FastAPI ≈ Hono + Zod（类型驱动）、Django ≈ NestJS + TypeORM + 鉴权模块 |
| NestJS 的 IoC 容器 ↔ `Depends` | FastAPI 没有 IoC 容器，`Depends` 是「函数级 DI」，更轻更直观 | Django 4.x 也支持 ASGI 但生态仍偏同步 |

- 小结：
  - 分清 WSGI 同步、ASGI 异步，分界线是有没有事件循环
  - 记住三框架对照：Flask ≈ Express、FastAPI ≈ Hono + Zod、Django ≈ NestJS
  - 选 FastAPI 的理由：与 AI 生态同源

**产出物**：`scripts/wsgi_min.py` + `flask_vs_fastapi.py` + 选型决策表

#### 六、面试核心问

**面试核心问 1：WSGI 和 ASGI 有什么区别？ASGI 解决了 WSGI 的什么局限？**

- 💬 面试官：WSGI 和 ASGI 有什么区别？ASGI 解决了 WSGI 的什么局限？
- ✅ 标准答案：WSGI 是同步 callable（`environ` + `start_response`，返回 bytes 可迭代对象），一个 worker 同一时刻只处理一个请求，没有事件循环；ASGI 是异步 callable（`scope` + `receive` + `send`，全程 `await`），能处理 WebSocket / SSE / 长连接，还能承载 lifespan 等事件
- 🎁 加分答案：WSGI 里写 `async def` 路由或 SSE 长连接要么被忽略要么占死 worker；FastAPI 与 Django 4+ 都基于 ASGI，Flask 只在 WSGI 上跑
- 🔧 真实案例：`scripts/wsgi_min.py` 用 `wsgiref` 起在 8001，`/drugs` 返回 `[{"drug_id": "D001"}]`；同样的逻辑写成 ASGI 只需把返回列表换成两次 `await send(...)`

**面试核心问 2：FastAPI 的依赖注入和 NestJS 的 IoC 有什么不同？**

- 💬 面试官：FastAPI 的依赖注入和 NestJS 的 IoC 有什么不同？
- ✅ 标准答案：NestJS 有 IoC 容器，Provider 需要注册；FastAPI 没有容器，`Depends` 是「函数级 DI」——依赖关系直接从路由函数签名读出来，每个请求调用一次
- 🎁 加分答案：更轻更直观，测试时用 `dependency_overrides` 直接替换，没有「注册表」的概念
- 🔧 真实案例：NestJS 里写 `@Inject()`，FastAPI 里写 `def get_drug(db=Depends(get_db))`，注入的会话在响应后自动关闭（第 23 篇展开）

**面试核心问 3：什么项目该选 Flask / FastAPI / Django？给出判断依据。**

- 💬 面试官：什么项目该选 Flask / FastAPI / Django？给出判断依据。
- ✅ 标准答案：只做小接口、要最轻的中间件链选 Flask（≈ Express）；类型驱动、要自动 OpenAPI、与 AI 生态同源选 FastAPI（≈ Hono + Zod）；要全家桶（ORM + 迁移 + 鉴权 + Admin）选 Django（≈ NestJS + TypeORM + 鉴权模块）
- 🎁 加分答案：判断依据先看「要不要长连接 / 流式」——需要就选 ASGI（FastAPI 或 Django 4+）；本系列选 FastAPI 因为 openai SDK / LangChain / PydanticAI 都是 async + Pydantic
- 🔧 真实案例：接手存量 Flask / Django 同步服务时先判断「能不能直接加流式接口」——WSGI 同步 worker 上做不到

#### 七、参考

- FastAPI 官方文档「第一步」：https://fastapi.tiangolo.com/zh/tutorial/first-steps/
- PEP 3333（WSGI 规范）：https://peps.python.org/pep-3333/
- ASGI 规范：https://asgi.readthedocs.io/en/latest/

> 🔖 这是「Python 学习路线」的第 22 篇。上一篇：《通知与定时任务：smtplib、aiosmtpd 与 APScheduler》；下一篇预告：《FastAPI 核心：路由、Pydantic、Depends 与 lifespan》

---

### 第 23 篇：FastAPI 核心：路由、Pydantic、Depends 与 lifespan

**副标题**：Zod 的角色由 Pydantic 承担，NestJS 的 Guard / Interceptor 由 `Depends` 承担——而 OpenAPI 文档是免费的

**学习目标**：能用 `BaseModel` 定义请求 / 响应模型并用 `Annotated` 加约束；能写带 `Depends` 的路由完成「数据库会话 + 当前用户」注入；能用 `lifespan` 管理启动 / 关闭；能自定义异常处理器与中间件

**前置准备**：第 12 篇 `Annotated` / `TypedDict`、第 13 篇描述符、第 22 篇；`fastapi` / `uvicorn` / `pydantic-settings`；预计 3 小时；notebook：`labs/python/notebooks/23-fastapi-core.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run uvicorn druglabel_api.main:app --reload`

**开篇模式 C（框架篇）**

#### 一、开篇：终点图与问题

- 场景：`/drugs` 接口要校验请求体、注入数据库会话、启动时建连接池——NestJS 里你会 DTO + class-validator、`@Inject()`、Guard、`onModuleInit`
- 你熟悉的代码：`@Body() dto: CreateDrugDto`、`@UseGuards(AuthGuard)`、`OnModuleInit`
- 本篇终点图：读完后 `druglabel_api/main.py` 有 `/drugs` CRUD + `DrugCreate` / `DrugRead` 模型 + `get_db` 占位依赖 + `lifespan` + 自定义异常处理器，配上 `schemas.py` 与 `store.py`（内存实现）；对应 JS 写法是 NestJS 的 DTO + class-validator、`@Inject()`、Guard 与 `OnModuleInit`
- 学习目标复述：① 能用 `BaseModel` 定义请求 / 响应模型并用 `Annotated` 加约束；② 能写带 `Depends` 的路由完成「数据库会话 + 当前用户」注入；③ 能用 `lifespan` 管理启动 / 关闭；④ 能自定义异常处理器与中间件

#### 二、知识点 1：请求体怎么校验——`BaseModel` 和 `Annotated` 为什么就是 DTO？

##### 定义

- `BaseModel` 的类就是 DTO，字段注解既是类型又是校验规则（≈ Zod 的 `z.object`）；`Annotated[str, Field(min_length=1)]` 在类型上再加约束（≈ `@IsString() @MinLength(1)`）
- 为什么这样设计：Pydantic 从 class 生成 Schema——因为注解运行时存在（第 09 篇），一个 class 既是类型又是校验器，不需要 Zod 那样再推导一遍
- JS 对照：与 Zod 相反的是方向——Pydantic 从 class 生成 Schema，Zod 从 Schema 推导类型

##### 基本使用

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

##### 高阶用法

- 请求模型与响应模型分开写：响应模型用 `response_model` 声明，多出来的字段会被过滤掉；`ConfigDict(from_attributes=True)` 让响应模型能从 ORM 对象直接构造

```python
# notebook cell 2.1-高阶：请求模型与响应模型分开，输出字段由 response_model 过滤
from pydantic import ConfigDict

class DrugRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    drug_id: str
    name: str
    spec: str = ""

@app.get("/drugs/{drug_id}/read", response_model=DrugRead)
def read_drug(drug_id: str) -> DrugRead:
    return DrugRead(drug_id=drug_id, name="阿莫西林胶囊", spec="0.25g-24粒")

print(client.get("/drugs/D001/read").json())
```

- 输出：待 notebook 实际运行回填（预期 `{'drug_id': 'D001', 'name': '阿莫西林胶囊', 'spec': '0.25g-24粒'}`）
- 🧪 试一试：给 `DrugCreate` 加一个 `password_hash: str = ""` 字段，再 POST 一次，看响应里它会不会被带出来（提示：`response_model` 没设时才会带出来）

##### 注意事项

- 坑 2：`response_model` 没设，接口把 `password_hash` 等内部字段原样返回。非预期输出。修正：`@app.get("/users", response_model=UserRead)`，`UserRead` 不含敏感字段。原因：FastAPI 用 `response_model` 做输出过滤

```python
# 假设 User / UserRead 已定义，UserRead 不含敏感字段
# 错误：不写 response_model，内部字段原样返回
@app.get("/users")
def list_users() -> list[User]:
    return users

# 正确：用 response_model 做输出过滤
@app.get("/users", response_model=list[UserRead])
def list_users() -> list[UserRead]:
    return [UserRead.model_validate(u) for u in users]
```

##### 面试（简版）

- 考点：Pydantic 与 Zod 的使用方式差异，以及为什么会有这个差异
- 答案：Pydantic 先写 class，Schema 从注解生成；Zod 先写 Schema，再推导 TS 类型——方向相反
- 佐证代码：notebook cell 2.1 的 `class DrugCreate(BaseModel)` + `Annotated[str, Field(min_length=1)]`，缺 `name` 的 POST 返回 `422`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：`Depends(get_db)` 是怎么注入的，生成器依赖什么时候关闭？

##### 定义

- `Depends(get_db)` 就是 NestJS 的 `@Inject()`：FastAPI 在每次请求时调用 `get_db`，把 `yield` 出来的值注入路由参数；生成器在响应返回后继续执行到 `finally`，所以资源关闭不用手写
- 为什么这样设计：`Depends` 是函数级——没有容器就没有「注册表」的概念，依赖关系直接从函数签名读出来，测试时用 `dependency_overrides` 替换
- JS 对照：NestJS 的 `@Inject()` 走 IoC 容器；FastAPI 没有 IoC 容器，`Depends` 是「函数级 DI」，更轻更直观

##### 基本使用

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

##### 高阶用法

- `dependency_overrides` 是测试时的替换开关：按依赖函数本身做键，换掉之后所有用到 `Depends(get_db)` 的路由都走假实现，测试完再 `clear()`

```python
# notebook cell 2.2-高阶：测试时用 dependency_overrides 换成假实现
def get_fake_db() -> Iterator[str]:
    yield "假会话"

app.dependency_overrides[get_db] = get_fake_db
print(client.get("/drugs/D001").json())
app.dependency_overrides.clear()
```

- 输出：待 notebook 实际运行回填（预期 `{'drug_id': 'D001', 'db': '假会话'}`）
- 🧪 试一试：把 `get_fake_db` 改成 `async def` 版本（`async def get_fake_db()` 里 `yield "假会话"`），看是否同样生效

##### 注意事项

- 坑 1：`get_db` 依赖用 `yield` 但忘了 `try/finally`，路由抛异常时会话没关闭、连接池泄漏。修正：`try: yield db finally: db.close()`。原因：FastAPI 把异常抛回依赖的 `yield` 位置，不捕获就不会执行到关闭

```python
# 错误：yield 后没有 try/finally，路由抛异常时会话不关闭
def get_db() -> Iterator[str]:
    db = "会话已打开"
    yield db

# 正确：try/finally 包住 yield，异常也会走到关闭
def get_db() -> Iterator[str]:
    db = "会话已打开"
    try:
        yield db
    finally:
        print("会话已关闭")
```

##### 面试（简版）

- 考点：`Depends` 的工作方式与生成器依赖的关闭时机
- 答案：FastAPI 每请求调用一次依赖函数，把返回值 / `yield` 出来的值注入路由参数；生成器依赖在响应返回后继续执行到 `finally`，所以资源关闭不用手写
- 佐证代码：notebook cell 2.2 的输出顺序——先 `会话已打开`，随后响应 JSON，最后 `会话已关闭`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：`lifespan` 为什么能保证启动和关闭成对出现？

##### 定义

- `lifespan` 是 `@asynccontextmanager` + `yield`：`yield` 前启动、后关闭，在同一个函数里成对出现
- 为什么这样设计：上下文管理器让「启动 / 关闭」在同一个函数里成对出现，不会忘记关闭
- JS 对照：NestJS 的 `OnModuleInit` / `OnModuleDestroy` ↔ `lifespan`

##### 基本使用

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

##### 高阶用法

- 启动时创建的资源挂到 `app.state`，路由里通过 `request.app.state` 取——这正是第 23 篇落地代码里 `app.state.store = InMemoryDrugStore()` 的写法

```python
# notebook cell 2.3-高阶：把启动时创建的资源挂到 app.state，路由里从 request.app 取
from fastapi import Request

@asynccontextmanager
async def lifespan_pool(app: FastAPI):
    app.state.pool = {"连接": "已建好"}
    yield
    app.state.pool.clear()

app_pool = FastAPI(lifespan=lifespan_pool)

@app_pool.get("/pool")
def pool_info(request: Request) -> dict[str, str]:
    return request.app.state.pool

with TestClient(app_pool) as c_pool:
    print(c_pool.get("/pool").json())
```

- 输出：待 notebook 实际运行回填（预期 `{'连接': '已建好'}`）
- 🧪 试一试：在 `yield` 之后打印 `app.state.pool`，确认关闭阶段资源还在（`clear()` 之前）

##### 注意事项

- 坑：`with TestClient(app)` 才会触发 lifespan，直接 `TestClient(app)` 不会；`@app.on_event` 已废弃

```python
# 错误：不进入 with，lifespan 不会触发
c = TestClient(app2)

# 正确：with 才会执行启动 / 关闭
with TestClient(app2) as c:
    print(c.get("/health").json())
```

##### 面试（简版）

- 考点：`lifespan` 解决了什么问题、为什么 `on_event` 被废弃
- 答案：`lifespan` 用 `@asynccontextmanager` + `yield` 把启动 / 关闭放进同一个函数，成对出现不会忘记关闭；`on_event` 拆成两个钩子，容易漏掉关闭
- 佐证代码：notebook cell 2.3 的输出顺序——`启动：建连接池` → `{'status': 'ok'}` → `关闭：释放连接池` → `已退出 with`
- （完整答法见文末「面试核心问」）

#### 二、知识点 4：自定义异常处理器和中间件怎么写？

##### 定义

- `@app.exception_handler(自定义异常)` 把领域异常统一转成 JSON 响应；`@app.middleware("http")` 包住整个请求-响应过程，加 header、记耗时都在这里
- 为什么这样设计：领域异常与 HTTP 状态码解耦，业务代码只 `raise DrugNotFound`，映射集中在一处（≈ NestJS 的 ExceptionFilter）
- JS 对照：NestJS 的 ExceptionFilter ↔ `@app.exception_handler`；Interceptor ↔ `@app.middleware("http")`

##### 基本使用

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

##### 高阶用法

- 中间件里可以拿到 `response.status_code`，把耗时写进响应头；多个中间件按注册顺序先进后出

```python
# notebook cell 2.4-高阶：中间件里记请求耗时，响应头带出
import time

@app.middleware("http")
async def add_timing(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Elapsed-Ms"] = f"{(time.perf_counter() - start) * 1000:.1f}"
    return response

r2 = client.get("/drugs/D999/strict")
print(r2.status_code, r2.headers.get("X-Elapsed-Ms") is not None)
```

- 输出：待 notebook 实际运行回填（预期 `404 True`——异常已被 `not_found_handler` 转成 404，中间件照常包住响应）
- 🧪 试一试：把 `X-Elapsed-Ms` 的格式改成整数毫秒，再看响应头

##### 注意事项

- 坑：中间件里 `call_next(request)` 必须 `await`，漏掉 `await` 拿到的是协程对象、响应头加不上；异常处理器只接住路由里抛出的领域异常，`RequestValidationError` 走 FastAPI 默认的 `422`

##### 面试（简版）

- 考点：FastAPI 的异常处理器与中间件分别对应 NestJS 的什么
- 答案：`@app.exception_handler` ≈ ExceptionFilter（领域异常统一转 JSON），`@app.middleware("http")` ≈ Interceptor（包住请求-响应、加 header / 记耗时）
- 佐证代码：notebook cell 2.4 输出 `404 {'error': 'drug_not_found', 'drug_id': 'D999'} demo-1`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 请求体校验 → 用 Pydantic 模型做路由参数 → `def create_drug(drug: DrugCreate)` → 字段缺失自动返回 `422`，不用手写校验
  - 数据库会话 → 生成器依赖 + `try/finally` → `def get_db(): try: yield db finally: db.close()` → 路由抛异常时也能走到关闭
  - 输出字段过滤 → 响应模型与请求模型分离 → `@app.get("/users", response_model=UserRead)` → 避免 `password_hash` 等内部字段原样返回
  - 启动 / 关闭资源 → 用 `lifespan` → `app = FastAPI(lifespan=lifespan)` → `@app.on_event` 已废弃，上下文管理器保证成对出现
  - 错误响应统一 → 自定义异常处理器 → `@app.exception_handler(DruglabelError)` → 领域异常统一映射成 JSON
  - 横切逻辑（header、耗时）→ `@app.middleware("http")` → `response = await call_next(request)` → 包住整个请求-响应过程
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

- 跑一下落地代码：`uv run uvicorn druglabel_api.main:app --reload` 启动后，`GET /drugs` 返回空列表，`POST /drugs` 返回 `201` 与新建的 `DrugRead`（`store.py` 是内存实现，第 24 篇换数据库）
- 改一改落地代码：给 `DrugCreate.name` 加 `Field(min_length=1, max_length=50)`，分别发空串和 51 字符的请求，看 `422` 的 `detail` 变化（答案在 notebook 末 cell）

#### 四、扩展

> 本篇讲 FastAPI 核心。数据库留第 24 篇；认证留第 26 篇；后台任务留第 27 篇。

- 数据库会话的真实实现：`get_db` 换成真正的异步会话——留第 24 篇
- JWT 认证：当前用户注入靠 `Depends` 串起来——留第 26 篇
- `RequestValidationError` 与 422 的 `detail` 结构：查 FastAPI 官方文档「处理错误」https://fastapi.tiangolo.com/zh/tutorial/handling-errors/
- `APIRouter` 与项目分层（`routers/` / `schemas/` / `models/` / `dependencies.py`）：查 FastAPI 官方文档「更大的应用」
- 后台任务与定时任务：留第 27 篇

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 路由装饰器、DTO 校验、中间件、自动 OpenAPI | Pydantic「先写 class、Schema 从注解生成」；Zod「先写 Schema、推导 TS 类型」——方向相反 | `Depends` 是函数级 DI：每请求调用一次、生成器依赖在响应后自动关闭；没有全局 IoC 容器 |
| `OnModuleInit` / `OnModuleDestroy` ↔ `lifespan` | `@app.on_event` 已废弃；`lifespan` 是 `@asynccontextmanager` + `yield`，`yield` 前启动、后关闭 | Pydantic v2 Rust 内核（pydantic-core）比 v1 快 5~50 倍 |

- 小结：
  - 用 Pydantic 从 class 生成 Schema，`Annotated` 写约束
  - 写 `Depends` 时记住它是函数级 DI，生成器依赖必须用 `try/finally`
  - 用 `lifespan` 管启动 / 关闭，用 `response_model` 做输出过滤

**产出物**：`druglabel_api/main.py` + `schemas.py` + `store.py`（内存实现）

#### 六、面试核心问

**面试核心问 1：Pydantic 和 Zod 的使用方式有什么根本差异？为什么会有这个差异？**

- 💬 面试官：Pydantic 和 Zod 的使用方式有什么根本差异？为什么会有这个差异？
- ✅ 标准答案：Pydantic 先写 class，字段注解既是类型又是校验规则，Schema 从 class 生成；Zod 先写 Schema，再 `z.infer` 推导出 TS 类型——方向相反。原因在于 Python 的注解运行时存在（第 09 篇），一个 class 就能同时当类型和校验器
- 🎁 加分答案：约束写在 `Annotated[str, Field(min_length=1)]` 上（≈ `@IsString() @MinLength(1)`）；校验失败由 FastAPI 自动转成 `422`，`detail` 数组指出字段与 `type: missing`
- 🔧 真实案例：notebook cell 2.1 里 POST 缺 `name` 的请求体返回 `422`，`detail` 指出 `name` 字段缺失且 `type: missing`

**面试核心问 2：FastAPI 的 `Depends` 是怎么工作的？生成器依赖什么时候关闭？**

- 💬 面试官：FastAPI 的 `Depends` 是怎么工作的？生成器依赖什么时候关闭？
- ✅ 标准答案：`Depends(get_db)` 是函数级 DI——FastAPI 在每次请求时调用 `get_db`，把 `yield` 出来的值注入路由参数；响应返回后继续执行 `yield` 之后的代码，直到 `finally`，所以资源关闭不用手写
- 🎁 加分答案：没有全局 IoC 容器，依赖关系直接从函数签名读出来；测试时用 `dependency_overrides` 按依赖函数替换成假实现。生成器依赖必须写 `try/finally`，否则路由抛异常时会话不关闭、连接池泄漏
- 🔧 真实案例：cell 2.2 的输出顺序是 `会话已打开` → 响应 JSON → `会话已关闭`；删掉 `try/finally` 后路由 `raise RuntimeError("boom")` 就不再打印 `会话已关闭`

**面试核心问 3：`lifespan` 解决了什么问题？为什么 `on_event` 被废弃？**

- 💬 面试官：`lifespan` 解决了什么问题？为什么 `on_event` 被废弃？
- ✅ 标准答案：`lifespan` 用 `@asynccontextmanager` + `yield` 把启动和关闭放进同一个函数，`yield` 前启动、后关闭，成对出现不会忘记关闭；`on_event` 把两者拆成 `startup` / `shutdown` 两个钩子，资源创建与释放分散在两处，容易漏
- 🎁 加分答案：启动时创建的资源挂到 `app.state`，路由里用 `request.app.state` 取；`with TestClient(app)` 才会触发 lifespan，直接 `TestClient(app)` 不会
- 🔧 真实案例：cell 2.3 用 `with TestClient(app2) as c:` 跑出 `启动：建连接池` → `{'status': 'ok'}` → `关闭：释放连接池` → `已退出 with`；改成 `c = TestClient(app2)` 后两行打印消失

#### 七、参考

- FastAPI 官方文档「依赖项」：https://fastapi.tiangolo.com/zh/tutorial/dependencies/
- FastAPI 官方文档「使用 yield 的依赖项」：https://fastapi.tiangolo.com/zh/tutorial/dependencies/dependencies-with-yield/
- FastAPI 官方文档「处理错误」：https://fastapi.tiangolo.com/zh/tutorial/handling-errors/

> 🔖 这是「Python 学习路线」的第 23 篇。上一篇：《WSGI vs ASGI：Flask / FastAPI / Django 选型》；下一篇预告：《SQLAlchemy 2.0 与 Alembic：异步 ORM 与数据库迁移》

---

### 第 24 篇：SQLAlchemy 2.0 与 Alembic：异步 ORM 与数据库迁移

**副标题**：Drizzle / Prisma 的 Python 对应物叫 SQLAlchemy——但它的 `Session` 有「identity map」这件事，Prisma 不告诉你

**学习目标**：能用 `DeclarativeBase` + `Mapped[]` 定义模型与一对多关系；能用 `async_sessionmaker` 做 CRUD 与事务；能识别并修复 N+1（`selectinload`）；能用 Alembic 生成与应用迁移；能说出 pgvector 类型如何接入

**前置准备**：第 13 篇手写 ORM（对照）、第 18 篇 async、第 23 篇 `get_db`；`sqlalchemy[asyncio]` / `alembic` / `asyncpg`（降级 `aiosqlite`）；本地 PG 16 或 SQLite；预计 3.5 小时；notebook：`labs/python/notebooks/24-sqlalchemy-alembic.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run uvicorn druglabel_api.main:app --reload`

**开篇模式 C（框架篇）**

#### 一、开篇：终点图与问题

- 场景：`Drug` / `Instruction` / `Prescription` 要落库，有事务、有关系、有迁移——Node 里你会用 Drizzle（函数式 `select()`）或 Prisma（独立 schema 语言 + migrate）
- 你熟悉的代码：`db.select().from(drugs)`、`include: { instruction: true }`、`prisma migrate dev`
- 本篇终点图：读完后 `druglabel_api/db.py` 有异步引擎与 `get_db`，`models.py` 有四表 + 关系，外加 Alembic 配置与首个迁移；对应 JS 写法是 Drizzle 的 `db.select().from(drugs)`、Prisma 的 `include` 与 `prisma migrate dev`
- 学习目标复述：① 能用 `DeclarativeBase` + `Mapped[]` 定义模型与一对多关系；② 能用 `async_sessionmaker` 做 CRUD 与事务；③ 能识别并修复 N+1（`selectinload`）；④ 能用 Alembic 生成与应用迁移；⑤ 能说出 pgvector 类型如何接入

#### 二、知识点 1：`DeclarativeBase` + `Mapped[]` 为什么一个注解就能当数据库列？

##### 定义

- `Mapped[str]` 是「Python 类型 + 可空性」的唯一来源，`mapped_column(...)` 补数据库侧的细节（长度、主键、外键）——一个注解干两件事，这是 2.0 相对 1.x 最大的改观；`relationship` 只声明关系、不建列，`back_populates` 双向配对（≈ Drizzle 的 `relations()`）
- 为什么这样设计：SQLAlchemy 2.0 改成 `Mapped[]` 风格——与 Python 类型系统对齐，一个注解同时表达「数据库类型」和「Python 类型」
- JS 对照：Drizzle 的 `relations()` ↔ `relationship(back_populates=...)`；Prisma 的独立 schema 语言在 Python 侧换成 class 注解

##### 基本使用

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

##### 高阶用法

- 重复的列定义可以抽成 `Annotated` 别名，多个模型复用同一份 `mapped_column` 配置——和第 12 篇的 `Annotated` 用法一脉相承

```python
# notebook cell 2.1-高阶：把重复的列定义抽成 Annotated 别名
from typing import Annotated
from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

str_pk = Annotated[str, mapped_column(String(20), primary_key=True)]
str_100 = Annotated[str, mapped_column(String(100))]

class DrugAnnotated(Base):
    __tablename__ = "drugs_annotated"
    drug_id: Mapped[str_pk]
    name: Mapped[str_100]

print(DrugAnnotated.__table__.columns.keys())
print([c.name for c in DrugAnnotated.__table__.primary_key])
```

- 输出：待 notebook 实际运行回填（预期 `['drug_id', 'name']`；`['drug_id']`）
- 🧪 试一试：再抽一个 `str_500` 别名给 `Instruction.indications` 用，看表结构是否不变

##### 注意事项

- 坑：`Mapped[str]` 与 `mapped_column(String(20))` 的类型不一致时，运行时不报错、mypy 才报——类型注解不参与建表，这正是第 09 篇说的红利，别把 mypy 的报错当成运行时问题

```python
# 错误：注解类型与 mapped_column 的列类型不一致，运行时不报错、mypy 才报
drug_id: Mapped[int] = mapped_column(String(20), primary_key=True)

# 正确：注解与列类型保持一致
drug_id: Mapped[str] = mapped_column(String(20), primary_key=True)
```

##### 面试（简版）

- 考点：SQLAlchemy 2.0 的 `Mapped[]` 风格，以及 `mapped_column` 与 `relationship` 的分工
- 答案：`Mapped[str]` 表达 Python 类型与可空性，`mapped_column(...)` 补长度、主键、外键；`relationship` 只声明关系不建列，`back_populates` 双向配对
- 佐证代码：notebook cell 2.1 打印 `Drug.__table__.columns.keys()` 得到 `['drug_id', 'name']`，`relationship` 没有出现在列里
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：`flush` 和 `commit` 差在哪，identity map 又是什么？

##### 定义

- Session 是「工作单元」——`add` 只登记、`flush` 发 SQL 但不提交、`commit` 才真正落库；同一个 Session 内同一主键始终是同一个 Python 对象（identity map）
- 为什么这样设计：有 identity map——一个请求里多次拿同一行数据应该是同一个对象，避免「改了 A 忘了 B」；代价是 Session 不是线程安全的
- JS 对照：Prisma / Drizzle 的事务里没有「identity map」这个概念；`expire_on_commit=False` 在 Python 侧才有对应开关

##### 基本使用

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

##### 高阶用法

- `flush` 之后可以 `rollback()` 撤销未提交的写入；这也是「`flush` 只发 SQL、`commit` 才落库」的直接验证

```python
# notebook cell 2.2-高阶：flush 之后 rollback，未提交的写入被撤销
async def main_rollback() -> None:
    async with SessionMaker() as s:
        s.add(Drug(drug_id="D999", name="回滚药"))
        await s.flush()
        await s.rollback()
    async with SessionMaker() as s:
        print((await s.get(Drug, "D999")) is None)

asyncio.run(main_rollback())
```

- 输出：待 notebook 实际运行回填（预期 `True`）
- 🧪 试一试：把 `await s.rollback()` 换成 `await s.commit()`，再看 `s.get(Drug, "D999")` 是否返回对象

##### 注意事项

- 坑：`expire_on_commit` 默认是 `True`，`commit()` 之后再读 `drug.name` 会触发一次额外 SELECT，异步下可能直接报 `MissingGreenlet`；所以 `async_sessionmaker(engine, expire_on_commit=False)`

##### 面试（简版）

- 考点：Session 的「工作单元」语义、`flush` 与 `commit` 的区别、identity map
- 答案：`add` 只登记、`flush` 发 SQL 但不提交、`commit` 才落库；同一 Session 内同一主键是同一个 Python 对象（identity map）
- 佐证代码：notebook cell 2.2 的输出——`flush 后另一个会话看到： []`，`commit 后另一个会话看到： ['阿莫西林胶囊']`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：N+1 是什么，异步下为什么懒加载直接报错？

##### 定义

- N+1 = 1 条列表查询 + 每行 1 条关联查询；`selectinload` 把关联数据用 1 条 `WHERE ... IN (...)` 一次取回，变成 2 条
- 为什么这样设计：异步 Session 不允许「访问属性时隐式发 SQL」，所以必须显式声明加载策略——懒加载从「性能问题」升级成了「报错问题」
- JS 对照：Prisma 的 `include` 默认批量加载，所以 N+1 更少见；SQLAlchemy 默认 `select` 懒加载，异步下直接报错

##### 基本使用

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

##### 高阶用法

- `joinedload` 用 JOIN 一次取回，行数会被放大，取回后必须 `unique()` 去重；条数上它比 `selectinload` 更少

```python
# notebook cell 2.3-高阶：joinedload 用 JOIN 一次取回，必须 unique() 去重
from sqlalchemy.orm import joinedload

async def load_joined() -> int:
    global count
    count = 0
    stmt = select(Drug).options(joinedload(Drug.instruction))
    async with SessionMaker() as s:
        drugs = (await s.execute(stmt)).scalars().unique().all()
        for d in drugs:
            _ = d.instruction
    return count

print("joinedload 后 SQL 条数：", asyncio.run(load_joined()))
```

- 输出：待 notebook 实际运行回填（预期 `joinedload 后 SQL 条数： 1`；去掉 `unique()` 时列表里可能出现重复的 `Drug` 对象）
- 🧪 试一试：把 `.unique()` 去掉再跑一次，看返回的 `Drug` 数量是否大于 3

##### 注意事项

- 坑 1：异步 Session 下访问未加载的关系属性，报 `sqlalchemy.exc.MissingGreenlet`（或「IO-on-attribute access」相关错误）。修正：查询时 `options(selectinload(Instruction.drug))`，或声明 `lazy="raise"` 让问题早暴露。原因：异步下不允许「访问属性时隐式发 SQL」

```python
# 错误：查询时不预加载，访问关系属性时报 MissingGreenlet
stmt = select(Drug)

# 正确：查询时显式预加载
stmt = select(Drug).options(selectinload(Drug.instruction))
```

##### 面试（简版）

- 考点：N+1 问题、`selectinload` 的作用、异步下懒加载为什么报错
- 答案：N+1 = 1 条列表查询 + 每行 1 条关联查询；`selectinload` 用 1 条 `WHERE ... IN (...)` 批量取回，变成 2 条；异步 Session 不允许隐式发 SQL，所以懒加载直接报 `MissingGreenlet`
- 佐证代码：notebook cell 2.3 的输出——`不预加载 SQL 条数： 4`，`selectinload 后 SQL 条数： 2`
- （完整答法见文末「面试核心问」）

#### 二、知识点 4：Alembic 的迁移为什么认不出「重命名」？

##### 定义

- Alembic 把「模型定义」和「数据库现状」做 diff，`--autogenerate` 把差异写成 Python 迁移脚本，`upgrade head` 按顺序执行——迁移文件必须进仓库；因为它只比较表 / 列集合，重命名会被理解成「删 + 加」，手改成 `op.alter_column(..., new_column_name=...)` 才能保住数据
- 为什么这样设计：迁移文件必须进仓库——Alembic 按顺序执行迁移脚本，它是数据库现状的版本记录，不进仓库别人就重建不出同样的库
- JS 对照：`prisma migrate dev` ↔ `alembic revision --autogenerate` + `alembic upgrade head`

##### 基本使用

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

##### 高阶用法

- `current` / `downgrade` / `upgrade` 配合，可以确认当前库在哪个版本、回退一步再升级——迁移文件里的 `downgrade()` 必须和 `upgrade()` 成对写

```bash
# 终端：查看当前版本、回退一步再升级
uv run alembic current
uv run alembic downgrade -1
uv run alembic upgrade head
```

- 输出：待 notebook 实际运行回填（预期终端打印当前 revision；`downgrade -1` 执行迁移文件里的 `downgrade()`，`upgrade head` 再回到最新版本）
- 🧪 试一试：把 `downgrade -1` 改成 `downgrade base`，看数据库是否被清空、再 `upgrade head` 能否恢复

##### 注意事项

- 坑 2：`alembic revision --autogenerate` 把「列重命名」生成成「删一列 + 加一列」，`upgrade` 后数据丢失。修正：手改迁移文件为 `op.alter_column(..., new_column_name=...)`。原因：autogenerate 只比较表 / 列集合，不推断重命名意图

```python
# 错误：autogenerate 生成的是删列 + 加列，数据丢失
op.drop_column("instructions", "indications")
op.add_column("instructions", sa.Column("indication_text", sa.String(500)))

# 正确：手改成重命名，保住数据
op.alter_column("instructions", "indications", new_column_name="indication_text")
```

##### 面试（简版）

- 考点：Alembic 的迁移流程、autogenerate 的局限、迁移文件为什么进仓库
- 答案：`alembic revision --autogenerate` 把模型与库的 diff 写成迁移脚本，`alembic upgrade head` 按顺序执行；迁移文件是数据库现状的版本记录，必须进仓库
- 佐证代码：notebook cell 2.4 打印迁移文件名，第二行 `True`——迁移里含 `op.create_table("drugs", ...)`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 定义模型 → 用 `Mapped[]` + `mapped_column` → `drug_id: Mapped[str] = mapped_column(String(20), primary_key=True)` → 类型与数据库列一个来源
  - 写库事务 → `flush` 发 SQL、`commit` 提交 → `await s.flush(); await s.commit()` → `flush` 未提交，另一个会话看不到
  - 查询关联数据 → 查询时显式预加载 → `select(Drug).options(selectinload(Drug.instruction))` → 异步下懒加载直接报 `MissingGreenlet`
  - 异步引擎配置 → `expire_on_commit=False` → `async_sessionmaker(engine, expire_on_commit=False)` → 提交后再读属性不触发额外 SELECT
  - 改表结构 → 生成迁移并手审 → `uv run alembic revision --autogenerate -m "..."` + 手改 `op.alter_column(..., new_column_name=...)` → autogenerate 不认识重命名
  - 降级演练 → `downgrade()` 与 `upgrade()` 成对写 → `uv run alembic downgrade -1` → 迁移可回退才敢上生产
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

- 跑一下落地代码：`get_db` 交给 FastAPI 的 `Depends` 后，每请求开一个 `AsyncSession`、响应后关闭；本机 `DB_URL` 指向 `labs/python/druglabel.db`（SQLite），阶段三把 `DB_URL` 换成 PG 连接串即可
- 改一改落地代码：把 `Instruction.drug` 的 `lazy` 改成 `"raise"`，再在查询里故意不加 `selectinload`，看报错信息（提示：这正是第 23 篇 `get_db` 依赖要配合的东西，答案在 notebook 末 cell）

#### 四、扩展

> 本篇讲 ORM 与迁移。MySQL 驱动 / 方言差异作对照小节；向量检索留阶段三；Redis 缓存留第 25 篇。

- `Vector(1024)` 列类型：pgvector 的接入方式只作预告，阶段三做向量检索时展开
- 连接池大小计算：留第 27 篇部署
- 为什么本机用 SQLite 也能学：异步 API 与 PG 完全一致，阶段三切 PG + pgvector 时只改连接串和列类型
- `lazy="raise"`：强制显式加载，让遗漏预加载在开发期就报错
- MySQL 驱动 / 方言差异：作对照小节，按需查 SQLAlchemy 官方文档「Dialects」https://docs.sqlalchemy.org/en/20/dialects/

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 定义模型、`select()` 查询、迁移工具 | Prisma 的 `include` 默认批量加载，所以 N+1 更少见；SQLAlchemy 默认 `select` 懒加载，异步下直接报错 | `Session` 有 identity map：同一主键在同一 Session 内是同一个 Python 对象；`flush` vs `commit` |
| `prisma migrate` ↔ `alembic upgrade head` | Alembic `--autogenerate` 检测不到表 / 列重命名（会变成 add + drop），要手改 | 异步引擎 `create_async_engine` + `async_sessionmaker`；`lazy="raise"` 强制显式加载 |

- 小结：
  - 用 `Mapped[]` + `select()` 写 2.0 风格
  - 记住 Session 有 identity map，`flush` 发 SQL 不提交、`commit` 提交
  - 异步下用 `selectinload` 预加载，Alembic autogenerate 不识别重命名

**产出物**：`druglabel_api/db.py` + `models.py` + Alembic 配置 + 首个迁移

#### 六、面试核心问

**面试核心问 1：SQLAlchemy 的 `Session` 是什么？`flush` 和 `commit` 有什么区别？**

- 💬 面试官：SQLAlchemy 的 `Session` 是什么？`flush` 和 `commit` 有什么区别？
- ✅ 标准答案：Session 是「工作单元」——`add` 只登记、`flush` 发 SQL 但不提交、`commit` 才真正落库；Session 还带 identity map，同一 Session 内同一主键始终是同一个 Python 对象
- 🎁 加分答案：identity map 保证一个请求里多次拿同一行数据是同一个对象，避免「改了 A 忘了 B」，代价是 Session 不是线程安全的；`expire_on_commit=False` 让提交后对象属性还能直接读
- 🔧 真实案例：cell 2.2 里 `flush` 后另一个会话看到 `[]`，`commit` 后看到 `['阿莫西林胶囊']`；去掉 `expire_on_commit=False` 后 `commit()` 再读 `drug.name` 会触发额外 SELECT

**面试核心问 2：什么是 N+1 问题？SQLAlchemy 里怎么解决？异步下为什么懒加载会报错？**

- 💬 面试官：什么是 N+1 问题？SQLAlchemy 里怎么解决？异步下为什么懒加载会报错？
- ✅ 标准答案：N+1 = 1 条列表查询 + 每行 1 条关联查询；用 `selectinload` 把关联数据用 1 条 `WHERE ... IN (...)` 一次取回，变成 2 条。异步 Session 不允许「访问属性时隐式发 SQL」，所以懒加载从性能问题升级成报错问题——访问未加载的关系属性会抛 `MissingGreenlet`
- 🎁 加分答案：`joinedload` 用 JOIN 一次取回（1 条 SQL），但行数会放大，必须 `unique()` 去重；也可以声明 `lazy="raise"` 让遗漏预加载在开发期就暴露
- 🔧 真实案例：cell 2.3 的 `不预加载 SQL 条数： 4` 与 `selectinload 后 SQL 条数： 2`

**面试核心问 3：Alembic 的迁移流程是怎样的？为什么迁移文件要进仓库？**

- 💬 面试官：Alembic 的迁移流程是怎样的？为什么迁移文件要进仓库？
- ✅ 标准答案：`alembic revision --autogenerate` 把「模型定义」与「数据库现状」的 diff 写成 Python 迁移脚本，`alembic upgrade head` 按顺序执行；迁移文件是数据库现状的版本记录，不进仓库别人就重建不出同样的库
- 🎁 加分答案：`--autogenerate` 只比较表 / 列集合，不推断重命名意图——列重命名会生成「删一列 + 加一列」，`upgrade` 后数据丢失，要手改成 `op.alter_column(..., new_column_name=...)`
- 🔧 真实案例：cell 2.4 打印迁移文件名，第二行 `True`——迁移里含 `op.create_table("drugs", ...)` 与 `op.create_table("instructions", ...)`

#### 七、参考

- SQLAlchemy 2.0「Unified Tutorial」：https://docs.sqlalchemy.org/en/20/tutorial/
- SQLAlchemy 2.0「Asynchronous I/O」：https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html
- Alembic「Auto Generating Migrations」：https://alembic.sqlalchemy.org/en/latest/autogenerate.html

> 🔖 这是「Python 学习路线」的第 24 篇。上一篇：《FastAPI 核心：路由、Pydantic、Depends 与 lifespan》；下一篇预告：《MongoDB 与 Redis：文档库、缓存、分布式锁与限流》

---

### 第 25 篇：MongoDB 与 Redis：文档库、缓存、分布式锁与限流

**副标题**：MongoDB 适合存「说明书原始 JSON」，Redis 适合做「缓存 + 锁 + 限流」——本机没有 Docker 时 Redis 怎么办

**学习目标**：能用 `pymongo` 做文档 CRUD、索引与聚合管道；能用 `redis-py async` 做缓存 / 过期 / `SET NX PX` 分布式锁 / 令牌桶限流；能在无 Redis 时降级到进程内 dict 并保持接口不变

**前置准备**：第 18 篇 async、第 23 篇 `Depends`、第 12 篇 Protocol；`pymongo` / `redis`；本机无 Docker → 降级 `InMemoryStore`；预计 2.5 小时；notebook：`labs/python/notebooks/25-redis-mongo.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run uvicorn druglabel_api.main:app --reload`

**开篇模式 C（框架篇）**

#### 一、开篇：终点图与问题

- 场景：`/drugs/{id}` 第一次查询 50ms，希望第二次 5ms；多 worker 下定时任务要抢锁；接口要限流——Node 里你会 ioredis / node-redis
- 你熟悉的代码：`redis.set(key, val, "EX", 60)`、`SET NX PX` 锁、`INCR` + `EXPIRE` 限流
- 本篇终点图：读完后 `druglabel_api/cache.py`（`Store` Protocol + 双实现）+ `locker.py` + `ratelimit.py` + `mongo_repo.py`；对应 JS 写法是 `redis.set(key, val, "EX", 60)`、`SET NX PX` 锁、`INCR` + `EXPIRE` 限流
- 学习目标复述：① 能用 `pymongo` 做文档 CRUD、索引与聚合管道；② 能用 `redis-py async` 做缓存 / 过期 / `SET NX PX` 分布式锁 / 令牌桶限流；③ 能在无 Redis 时降级到进程内 dict 并保持接口不变

#### 二、知识点 1：`pymongo` 的文档和聚合管道跟 Node 端有什么不一样？

##### 定义

- Mongo 的文档就是嵌套 dict——`doc["raw"]["indications"]` 直接取，不需要解引用；`pymongo` 是裸驱动，没有 Mongoose 那层 Schema（校验交给第 23 篇的 Pydantic）；索引用 `collection.create_index([("drug_id", 1)], unique=True)`，聚合管道与 Node 端 JSON 一字不差
- 为什么这样设计：`pymongo` 保持裸驱动——校验交给 Pydantic（第 23 篇），驱动只负责把 dict 存进去取出来，不做 Mongoose 那层 Schema
- JS 对照：MongoDB 文档模型、索引、聚合管道与 Node 端 `collection.aggregate([...])` 完全同一套写法

##### 基本使用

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

##### 高阶用法

- 聚合管道里加 `$unwind` 把数组字段展开成多行，再 `$group` 统计——和 Node 端是同一套 JSON 写法；索引在 `collection` 上建，不在文档 dict 上

```python
# notebook cell 2.1-高阶：聚合管道加 $unwind 按标签展开统计
pipeline_tags = [
    {"$match": {"manufacturer": "示例制药"}},
    {"$unwind": "$tags"},
    {"$group": {"_id": "$tags", "count": {"$sum": 1}}},
    {"$sort": {"count": -1}},
]
print(pipeline_tags[1])
print(doc["raw"].keys())
```

- 输出：待 notebook 实际运行回填（预期 `{'$unwind': '$tags'}`；`dict_keys(['indications', 'dosage'])`）
- 🧪 试一试：把 `$unwind` 换成 `$project` 只保留 `name` 与 `tags`，看管道输出字段变化

##### 注意事项

- 坑：`pymongo` 是裸驱动，没有 Mongoose 的 Schema 校验，脏文档能直接写进去；写入前的校验交给第 23 篇的 Pydantic 模型

##### 面试（简版）

- 考点：`pymongo` 与 Mongoose 的差异、文档结构与聚合管道
- 答案：文档就是嵌套 dict，直接按 key 取；`pymongo` 是裸驱动，没有 Schema 层，校验交给 Pydantic；聚合管道与 Node 端 JSON 一字不差
- 佐证代码：notebook cell 2.1 输出 `用于敏感菌所致的感染`、`抗生素`、`{'$sum': 1}`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：本机没有 Redis，怎么让缓存代码照样跑？

##### 定义

- `Store` 是 Protocol（第 12 篇）——只要方法签名对得上就满足类型，不用继承；内存版与 Redis 版实现同一个协议，业务代码只依赖 `Store`，所以本机没 Docker 也能把「缓存 → 过期 → 命中」的逻辑跑完；这就是「可替换依赖」的最小形态
- 为什么这样设计：用 Protocol 降级——本机没有 Docker 不该阻塞学习；接口不变，实验 A 用内存版必跑通，实验 B 有 Redis 才跑
- JS 对照：node-redis / ioredis 的 `set(key, val, "EX", 60)` ↔ `redis.asyncio` 的 `set(key, value, ex=60)`，API 几乎同名

##### 基本使用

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

##### 高阶用法

- 同一个 `Store` 协议再写一份 `RedisStore` 实现，方法签名一一对应，业务代码一行不改——只要把 `store` 的赋值换掉

```python
# notebook cell 2.2-高阶：同一份 Store 协议的 Redis 实现（有 Redis 时切换）
import redis.asyncio as redis

class RedisStore:
    def __init__(self, client: redis.Redis) -> None:
        self._client = client
    async def get(self, key: str) -> str | None:
        return await self._client.get(key)
    async def set(self, key: str, value: str, ex: int) -> None:
        await self._client.set(key, value, ex=ex)

# 有 Redis 时：store: Store = RedisStore(redis.from_url("redis://localhost:6379/0"))
```

- 输出：待 notebook 实际运行回填（预期本机无 Redis 时不实例化，仅通过 mypy 类型检查；接上 Redis 后 `await store.get("drug:D001")` 返回 `'阿莫西林胶囊'`）
- 🧪 试一试：把 `RedisStore.set` 的参数名改成 `ttl`（与落地代码的 `Store` 协议一致），看 mypy 是否仍认为它满足协议

##### 注意事项

- 坑：`InMemoryStore` 用 `time.time()` 判断过期，受系统时钟调整影响；落地代码里改用 `time.monotonic()`——改毫秒时注意单位（`ex=0.01` 是 10 毫秒）

##### 面试（简版）

- 考点：`Protocol` 在缓存抽象里的作用，以及无 Redis 时的降级方案
- 答案：`Store` 是 Protocol，内存版与 Redis 版实现同一个协议，业务代码只依赖 `Store`；本机没 Docker 也能跑通缓存逻辑，有 Redis 时只换实现
- 佐证代码：notebook cell 2.2 输出 `阿莫西林胶囊`、`None`；`store: Store = InMemoryStore()`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：分布式锁为什么要用 `SET NX PX` 一条命令，释放还要校验 token？

##### 定义

- 加锁必须一条命令完成（`SET key token NX PX 30000`），不能 `SETNX` 完再 `EXPIRE`——中间崩溃就死锁；释放时必须校验 token，否则会删掉别人刚拿到的锁；Redis 里这两步用 Lua 脚本保证原子（`if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) end`）
- 为什么这样设计：分布式锁要 token——锁的「所有权」要能被验证，否则任何人都能释放任何锁
- JS 对照：Node 的 `SET NX PX` 锁与 Python 侧是同一套命令（`redis.set(key, token, nx=True, px=30000)`）

##### 基本使用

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

##### 高阶用法

- Redis 里「比较 token 再删」不能拆成 `GET` + `DEL` 两步，要用 Lua 脚本让整个判断与删除在 Redis 服务端原子执行

```python
# notebook cell 2.3-高阶：Redis 里用 Lua 保证「比较 token 再删」原子执行
UNLOCK_LUA = """
if redis.call("get", KEYS[1]) == ARGV[1] then
    return redis.call("del", KEYS[1])
end
return 0
"""
# 有 Redis 时：await redis_client.eval(UNLOCK_LUA, 1, "job:nightly", token)
print(UNLOCK_LUA.strip().splitlines()[0])
```

- 输出：待 notebook 实际运行回填（预期 `if redis.call("get", KEYS[1]) == ARGV[1] then`）
- 🧪 试一试：把 Lua 里的 `ARGV[1]` 换成固定字符串，想清楚为什么「不比较 token」会让 `B` 删掉 `A` 的锁

##### 注意事项

- 坑 1：用 `SETNX` + `EXPIRE` 两步加锁，`SETNX` 成功后进程崩溃，`EXPIRE` 没执行，锁永远不释放。修正：`SET key token NX PX 30000` 一条命令。原因：两步操作不是原子的

```python
# 错误：两步加锁，SETNX 成功后进程崩溃，EXPIRE 没执行，锁永远不释放
redis.setnx(key, token)
redis.expire(key, 30)

# 正确：一条命令同时完成 NX 与 PX
redis.set(key, token, nx=True, px=30000)
```

##### 面试（简版）

- 考点：Redis 分布式锁的加锁 / 释放，以及 token 与 Lua 的作用
- 答案：加锁用 `SET key token NX PX 30000` 一条命令完成，释放时校验 token 再删（Lua 保证原子），防止删掉别人刚拿到的锁
- 佐证代码：notebook cell 2.3 输出 `B 释放 A 的锁： False`、`A 释放自己的锁： True`
- （完整答法见文末「面试核心问」）

#### 二、知识点 4：限流怎么在 FastAPI 里落地，为什么生产要用 Redis？

##### 定义

- 固定窗口限流 = `INCR key` + 首次 `EXPIRE window`，超过阈值返回 `429`；Python 版用 `dict[str, list[float]]` 记录时间戳模拟；生产用 Redis 是因为多 worker 共享计数，进程内 dict 每个 worker 各算各的
- 为什么这样设计：生产用 Redis——多 worker 共享计数，进程内 dict 每个 worker 各算各的，阈值会被实际放大
- JS 对照：`INCR` + `EXPIRE` 限流与 Node 端是同一套命令

##### 基本使用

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

##### 高阶用法

- Redis 版固定窗口用 Lua 把 `INCR` 与首次 `EXPIRE` 绑成一次原子调用，多个 worker 共享同一个计数器

```python
# notebook cell 2.4-高阶：Redis 版固定窗口（INCR + 首次 EXPIRE），多 worker 共享计数
RATE_LUA = """
local current = redis.call("incr", KEYS[1])
if current == 1 then
    redis.call("expire", KEYS[1], ARGV[1])
end
return current
"""
# 有 Redis 时：count = await redis_client.eval(RATE_LUA, 1, "rl:D001", 60)
print(RATE_LUA.strip().splitlines()[0])
```

- 输出：待 notebook 实际运行回填（预期 `local current = redis.call("incr", KEYS[1])`）
- 🧪 试一试：把 `if current == 1 then` 去掉 `if` 只留 `redis.call("expire", ...)`，想想每次请求都重置过期时间会怎样

##### 注意事项

- 坑：进程内 dict 限流在多 worker 下每个 worker 各算各的，阈值实际被放大；生产用 Redis 共享计数（`INCR` + 首次 `EXPIRE`）

##### 面试（简版）

- 考点：固定窗口限流的实现，以及为什么生产要用 Redis
- 答案：固定窗口 = `INCR key` + 首次 `EXPIRE window`，超过阈值返回 `429`；Python 版用 `dict[str, list[float]]` 记录时间戳模拟；生产用 Redis 是因为多 worker 共享计数
- 佐证代码：notebook cell 2.4 输出 `[200, 200, 429]`——前 10 次 `200`，第 11 次 `429`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 缓存热数据 → `Store` 协议 + 双实现 → `store: Store = InMemoryStore()`，有 Redis 换 `RedisStore` → 本机无 Docker 也能跑，接口不变
  - 缓存过期 → 写入时带 EX → `await redis.set(key, value, ex=60)` → 过期由存储层负责，不用业务代码清理
  - 定时任务抢锁 → 一条命令加锁 → `redis.set(key, token, nx=True, px=30000)` → 两步操作不是原子的，中间崩溃就死锁
  - 释放锁 → Lua 比较 token 再删 → `if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) end` → 防止删掉别人刚拿到的锁
  - 接口限流 → Redis 共享计数 → `INCR` + 首次 `EXPIRE` → 进程内 dict 每个 worker 各算各的
  - 避坑（原坑 2）：释放锁时直接 `DEL` 会删掉别的客户端刚拿到的锁 → 必须用 Lua 脚本「比较 token 再删」→ 原因：持锁方可能因为阻塞超过有效期，锁已被别人获取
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

- 跑一下落地代码：`cache.py` 的 `InMemoryStore` 不依赖外部服务，`await store.set("drug:D001", "阿莫西林胶囊", ttl=60)` 后 `await store.get("drug:D001")` 返回 `'阿莫西林胶囊'`；`ttl` 过期后返回 `None`
- 改一改落地代码：把 `InMemoryStore.set` 的 TTL 改成毫秒，看 `get` 是否在正确时间过期（提示：注意 `time.monotonic()` 的单位，答案在 notebook 末 cell）

#### 四、扩展

> 本篇讲文档库与缓存。Redis 作为会话存储留第 26 篇；作为 ARQ broker 留第 27 篇。

- Redis 作为会话存储：留第 26 篇
- Redis 作为 ARQ broker：留第 27 篇
- 缓存穿透 / 击穿 / 雪崩：概念层与 Node 系列一致，按需查 Redis 官方文档
- `redis.asyncio` 连接池：`redis.from_url("redis://localhost:6379/0")`，按需查 redis-py 文档
- 本机无 Docker 的降级方案：用 `InMemoryStore` 跑通逻辑，有 Redis 时只换实现

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| Redis 五大数据结构、`EX` 过期、分布式锁模式 | node-redis / ioredis API 几乎同名；Python 侧用 `redis.asyncio` 配合事件循环 | `Protocol[Store]` + `RedisStore` / `InMemoryStore` 双实现——第 12 篇 Protocol 的直接应用 |
| MongoDB 文档模型、索引、聚合管道 | pymongo 是裸驱动，没有 Mongoose 那层 Schema | 缓存穿透 / 击穿 / 雪崩三件事的概念层与 Node 系列一致 |

- 小结：
  - 用 Redis 做缓存 / 锁 / 限流三件事
  - 用 `SET NX PX` 一条命令加锁，用 Lua 比较 token 释放
  - 用 Protocol 让内存实现与 Redis 实现可互换

**产出物**：`druglabel_api/cache.py` + `locker.py` + `ratelimit.py` + `mongo_repo.py`

#### 六、面试核心问

**面试核心问 1：缓存穿透、击穿、雪崩分别是什么？怎么防？**

- 💬 面试官：缓存穿透、击穿、雪崩分别是什么？怎么防？
- ✅ 标准答案：穿透是查不存在的数据、每次都打到库（防：缓存空值或用布隆过滤器）；击穿是热点 key 过期瞬间大量请求打到库（防：互斥重建 / 逻辑过期）；雪崩是大量 key 同时过期（防：过期时间加随机抖动、多级缓存）
- 🎁 加分答案：缓存穿透 / 击穿 / 雪崩的概念层与 Node 系列一致；Python 侧用 `Store` 协议把缓存抽象出来，本机无 Redis 也能用 `InMemoryStore` 跑通「缓存 → 过期 → 命中」的逻辑
- 🔧 真实案例：cell 2.2 用 `ex=0.01` 的极短 TTL 演示过期——`await store.get("drug:D002")` 返回 `None`，正是「key 过期后要回源」的最小复现

**面试核心问 2：Redis 分布式锁怎么实现？为什么要用 token + Lua 脚本释放？**

- 💬 面试官：Redis 分布式锁怎么实现？为什么要用 token + Lua 脚本释放？
- ✅ 标准答案：加锁用 `SET key token NX PX 30000` 一条命令完成（NX 保证互斥、PX 保证不永久持有）；释放时先比较 token 再 `DEL`，用 Lua 脚本保证这两步原子执行
- 🎁 加分答案：不能 `SETNX` 完再 `EXPIRE`——中间崩溃就死锁；不能直接 `DEL`——持锁方可能因为阻塞超过有效期，锁已被别人获取，直接 `DEL` 会删掉别人的锁
- 🔧 真实案例：cell 2.3 的输出 `A 拿到锁：True`、`B 拿到锁：False`、`B 释放 A 的锁： False`、`A 释放自己的锁： True`

**面试核心问 3：Redis 限流有哪几种实现？固定窗口有什么问题？**

- 💬 面试官：Redis 限流有哪几种实现？固定窗口有什么问题？
- ✅ 标准答案：常见有固定窗口（`INCR` + 首次 `EXPIRE`）、滑动窗口（用 ZSET 记录时间戳）、令牌桶 / 漏桶；固定窗口实现最简单，但窗口边界处可能出现两倍流量——窗口末尾与下一个窗口开头各放满阈值
- 🎁 加分答案：固定窗口在 Python 侧可用 `dict[str, list[float]]` 记录时间戳模拟；生产必须用 Redis 共享计数，进程内 dict 每个 worker 各算各的，阈值实际被放大
- 🔧 真实案例：cell 2.4 的 `limit=10` 跑出 `[200, 200, 429]`——前 10 次 `200`，第 11 次 `429`；改成 `limit=3` 后 `codes[-3:]` 变成 `[200, 429, 429]`

#### 七、参考

- Redis 官方文档「SET」：https://redis.io/docs/latest/commands/set/
- Redis 官方文档「Distributed Locks」：https://redis.io/docs/latest/develop/use/patterns/distributed-locks/
- pymongo 文档：https://pymongo.readthedocs.io/

> 🔖 这是「Python 学习路线」的第 25 篇。上一篇：《SQLAlchemy 2.0 与 Alembic：异步 ORM 与数据库迁移》；下一篇预告：《JWT、SSE 与 WebSocket：认证鉴权与实时通信》

---

### 第 26 篇：JWT、SSE 与 WebSocket：认证鉴权与实时通信

**副标题**：JWT 两端一样，但 Python 的 SSE 是「异步生成器直接返回」，WebSocket 是「一个 `async def` 里 `await` 收发」——没有 `ws.on("message")`

**学习目标**：能用 `pyjwt` 签发 / 校验 JWT，用 `argon2-cffi` 哈希密码；能用 `Depends(get_current_user)` 做路由保护；能用 `StreamingResponse` 实现 SSE 并处理心跳与断线；能写 WebSocket 端点并与 SSE 做选型

**前置准备**：第 23 篇 Depends、第 25 篇 Redis（会话 / 黑名单）；`pyjwt` / `argon2-cffi` / `python-multipart` / `websockets`；预计 3 小时；notebook：`labs/python/notebooks/26-jwt-sse-websocket.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run uvicorn druglabel_api.main:app --reload`

**开篇模式 C（框架篇）**

#### 一、开篇：终点图与问题

- 场景：`/prescriptions` 要登录才能访问；`/instructions/{id}/stream` 要逐字推送；`/ws` 要双向通信——Node 里你会 `jsonwebtoken` + `bcrypt`、`res.write()` 手动 SSE、`ws` 库的事件回调
- 你熟悉的代码：`jwt.sign()` / `jwt.verify()`、`res.write("data: ...\n\n")`、`ws.on("message", ...)`
- 本篇终点图：读完后 `druglabel_api` 多出 `auth.py` + `stream.py` + `ws.py` 三个模块——`stream.py` 的 `/instructions/{drug_id}/stream` 用异步生成器逐块 `yield "data: ...\n\n"` 并以 `media_type="text/event-stream"` 返回；JS 里对应的是 `res.write()` + 手动 flush 与 `ws.on("message", ...)` 事件回调
- 学习目标复述：① 用 `pyjwt` 签发 / 校验 JWT、用 `argon2-cffi` 哈希密码；② 用 `Depends(get_current_user)` 做路由保护；③ 用 `StreamingResponse` 实现 SSE 并处理心跳与断线；④ 写 WebSocket 端点并与 SSE 做选型

#### 二、知识点 1：怎么用 `pyjwt` 签发校验 JWT、用 `argon2-cffi` 哈希密码？

##### 定义

- `pyjwt` 负责 token 的签发（`jwt.encode`）与校验（`jwt.decode`，`exp` 由库自动校验）；`argon2-cffi` 负责把密码哈希后入库、登录时 `verify`——两个纯 Python 库，都不绑定框架
- 为什么这样设计：认证是横切关注点，JWT 让服务端无状态（不存会话），注销靠第 25 篇的 Redis 黑名单补；密码永不存明文，`argon2-cffi` 的 `hash` / `verify` 是当前推荐（`passlib` 已停更，`python-jose` 有 CVE 历史）
- JS 对照：`jwt.sign()` / `jwt.verify()` ↔ `jwt.encode()` / `jwt.decode()`；`bcrypt.hash` / `bcrypt.compare` ↔ `PasswordHasher().hash` / `.verify`

##### 基本使用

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

##### 高阶用法

- 注销与刷新：签发时带上 `jti`（唯一 id），注销就把 `jti` 写进 Redis 黑名单（第 25 篇）；access token 用短 `exp`，另签一个长 `exp` 的 refresh token 用来换新
- 哈希参数升级：`PasswordHasher(time_cost=..., memory_cost=...)` 调参后，用 `check_needs_rehash()` 判断旧哈希要不要重算

```python
# notebook cell 2.1-高阶
import uuid

ph2 = PasswordHasher(time_cost=3, memory_cost=65536)
h = ph2.hash("Passw0rd!")
print(ph2.check_needs_rehash(h))

jti = str(uuid.uuid4())
refresh = jwt.encode(
    {"sub": "u1", "jti": jti, "type": "refresh", "exp": int(time.time()) + 7 * 24 * 3600},
    SECRET,
    algorithm="HS256",
)
print(jwt.decode(refresh, SECRET, algorithms=["HS256"])["type"])
```

- 输出：待 notebook 实际运行回填（预期 `False`（同参数哈希，不需要 rehash）；`refresh`）
- 🧪 试一试：把 `refresh` 的 `type` 改成 `access`，在 `get_current_user` 里加一行「`type` 不是 `access` 就抛 401」，想想为什么 refresh token 不能直接当 access 用

##### 注意事项

- 坑：`jwt.decode(token, key)` 不指定 `algorithms`，攻击者把算法改成 `none` 绕过校验。修正：`jwt.decode(token, key, algorithms=["HS256"])`。原因：不限定算法会允许算法混淆

```python
# 错误：不限定算法，攻击者可以把 alg 改成 none 绕过校验
jwt.decode(token, SECRET)
# 正确：显式白名单算法
jwt.decode(token, SECRET, algorithms=["HS256"])
```

##### 面试（简版）

- 考点：JWT 的签发 / 校验流程与密码存储方式
- 答案：`jwt.encode` 签发、`jwt.decode` 校验且必须显式给 `algorithms=["HS256"]`；`exp` 由库自动校验，过期抛 `ExpiredSignatureError`；密码只存 `argon2` 哈希，登录时 `verify`
- 佐证代码：cell 2.1 的 `jwt.decode(token, SECRET, algorithms=["HS256"])["sub"]` 输出 `u1`，过期 token 打印 `token expired: Signature has expired`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：怎么一行代码保护整条路由？

##### 定义

- `OAuth2PasswordBearer(tokenUrl="token")` 只负责从 `Authorization: Bearer` 头里取 token（并在 `/docs` 里显示登录框），不做校验；解析、校验、抛 401 封装在 `get_current_user` 依赖里，路由参数写上 `Depends(get_current_user)` 就自动受保护
- 为什么这样设计：FastAPI 的依赖注入把「认证」做成可复用的依赖——校验失败直接抛 `HTTPException(401)`，业务函数拿到的已经是 `user` 字符串，不用每个路由重写一遍校验
- JS 对照：Express 里是 `app.use(authMiddleware)` 中间件；FastAPI 里是参数级依赖 `Depends(get_current_user)`（只保护声明了它的路由）

##### 基本使用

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

##### 高阶用法

- 依赖可以嵌套：`get_user` 返回一个带角色的用户对象，再包一层 `require_admin` 做 403 判断——权限校验继续留在依赖里，业务函数只声明要什么权限
- 401 响应带上 `headers={"WWW-Authenticate": "Bearer"}`，符合 OAuth2 规范，前端 / 网关才知道该走哪个认证方案

```python
# notebook cell 2.2-高阶
from dataclasses import dataclass


@dataclass
class User:
    sub: str
    scopes: tuple[str, ...] = ()


def get_user(token: str = Depends(oauth2)) -> User:
    try:
        payload = jwt.decode(token, SECRET, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            detail="token expired",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return User(sub=payload["sub"], scopes=tuple(payload.get("scopes", ())))


def require_admin(user: User = Depends(get_user)) -> User:
    if "admin" not in user.scopes:
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="forbidden")
    return user


app_admin = FastAPI()


@app_admin.get("/admin")
def admin_only(user: User = Depends(require_admin)) -> dict[str, str]:
    return {"user": user.sub}


ca2 = TestClient(app_admin)
print(ca2.get("/admin", headers={"Authorization": f"Bearer {token}"}).status_code)
admin_token = jwt.encode({"sub": "u1", "scopes": ["admin"], "exp": int(time.time()) + 60}, SECRET, algorithm="HS256")
print(ca2.get("/admin", headers={"Authorization": f"Bearer {admin_token}"}).json())
```

- 输出：待 notebook 实际运行回填（预期 `403`（2.1 签的 token 没有 `scopes`）；`{'user': 'u1'}`）
- 🧪 试一试：把 `require_admin` 里的 `"admin"` 改成 `"prescription:read"`，用同一个 `admin_token` 再请求，看是否变成 `403`

##### 注意事项

- 坑：只 catch `ExpiredSignatureError` 而漏掉 `InvalidTokenError`，`Bearer abc` 这种非法 token 会变成 `500 Internal Server Error` 而不是 `401`（见上面 2.2 的试一试）。修正：两个异常都转成 `HTTPException(401)`，`InvalidTokenError` 是校验异常的父类，兜住它即可

```python
# 错误：只处理过期，非法 token 直接冒泡成 500
except jwt.ExpiredSignatureError:
    raise HTTPException(401, detail="token expired")
# 正确：用 InvalidTokenError 兜底（ExpiredSignatureError 是它的子类）
except jwt.InvalidTokenError:
    raise HTTPException(401, detail="invalid token")
```

##### 面试（简版）

- 考点：FastAPI 依赖注入如何做路由保护
- 答案：`OAuth2PasswordBearer` 从 `Authorization: Bearer` 取 token，`Depends(get_current_user)` 解析并校验，失败抛 `HTTPException(401)`；路由参数声明依赖即受保护
- 佐证代码：cell 2.2 的三次 `TestClient` 请求分别打印 `401`、`{'detail': 'token expired'}`、`{'user': 'u1'}`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：SSE 为什么不用自己写 `res.write()`？

##### 定义

- `StreamingResponse` 接收一个异步生成器（`async def` + `yield`），每 `yield` 一段就发一段；`media_type="text/event-stream"` 声明 SSE，报文格式就是 `data: xxx\n\n`（两个换行结尾）
- 为什么这样设计：Python 的 `yield` 天然表达「产生一段、等消费者、再产生」，比手写 `write` + `flush` 更不容易出错；SSE 单向、基于 HTTP、穿透代理容易，所以适合 AI 流式输出
- JS 对照：Node 里是 `res.write("data: ...\n\n")` + 手动 flush；Python 是把异步生成器整个交给 `StreamingResponse`

##### 基本使用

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

##### 高阶用法

- 心跳与断线检测：生成器里检查 `await request.is_disconnected()`，并捕获 `asyncio.CancelledError`——客户端断开时及时停止生成，别让后台白跑
- 心跳行写成 `: ping\n\n`：`:` 开头是 SSE 注释行，客户端会忽略，只用来让代理看到字节流动

```python
# notebook cell 2.3-高阶
from fastapi import Request

@app_sse.get("/instructions/{instruction_id}/stream-with-heartbeat")
async def stream_with_heartbeat(instruction_id: str, request: Request) -> StreamingResponse:
    async def gen() -> AsyncIterator[str]:
        try:
            for i, piece in enumerate(sse_lines("用于敏感菌所致的感染")):
                if await request.is_disconnected():
                    print("客户端已断开，停止生成")
                    return
                yield piece
                if i % 3 == 0:
                    yield ": ping\n\n"
        except asyncio.CancelledError:
            print("生成被取消")
            raise

    return StreamingResponse(gen(), media_type="text/event-stream")
```

- 输出：待 notebook 实际运行回填（预期 `data:` 行之间穿插 `: ping`；`curl -N` 看到的是注释行，客户端会忽略）
- 🧪 试一试：把 `i % 3 == 0` 改成 `i % 5 == 0`，看 `: ping` 出现的频率怎么变

##### 注意事项

- 坑：SSE 经 Nginx 后被缓冲成一次性到达，或者 60 秒无数据被断开。修正：Nginx 加 `proxy_buffering off` + `proxy_read_timeout 3600s`；服务端每 15 秒发 `: ping\n\n` 心跳。原因：Nginx 默认缓冲响应、默认 60 秒读超时

```nginx
location /instructions/ {
    proxy_pass http://127.0.0.1:8000;
    proxy_buffering off;       # 不关：SSE 会被缓冲成一次性到达
    proxy_read_timeout 3600s;  # 默认 60s 无数据就断
}
```

##### 面试（简版）

- 考点：SSE 在 FastAPI 里怎么实现、生产上要注意什么
- 答案：返回 `StreamingResponse(异步生成器, media_type="text/event-stream")`，每 `yield` 一条 `data: ...\n\n`；生产要加 `: ping` 心跳、Nginx 关 `proxy_buffering` 并拉长 `proxy_read_timeout`
- 佐证代码：cell 2.3 逐行打印 `'data: 用于敏感'`、`'data: 菌所致的'`、`'data: 感染'`、`'data: [DONE]'`
- （完整答法见文末「面试核心问」）

#### 二、知识点 4：WebSocket 为什么没有 `ws.on("message")`？

##### 定义

- FastAPI 的 WebSocket 端点是一个 `async def`：`await websocket.accept()` 建立连接，`while True` 里 `await websocket.receive_text()` 收、`await websocket.send_text()` 发；对端关闭抛 `WebSocketDisconnect`
- 为什么这样设计：Python 的协程模型把「事件回调」写成顺序代码——整个连接的生命周期就是一次函数调用里的循环，不需要注册 `on("message")` / `on("close")` 回调；选型上 SSE 单向用 HTTP、WebSocket 双向用协议升级
- JS 对照：`ws.on("message", ...)` ↔ `while True: await receive_text()`；`ws.on("close", ...)` ↔ `except WebSocketDisconnect`；`ws.send()` ↔ `await send_text()`

##### 基本使用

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

##### 高阶用法

- `async for message in websocket.iter_text()` 替代手写 `while True` 循环，断开时自动结束迭代——表里说的「替代事件回调」就是它
- 结构化消息用 `receive_json()` / `send_json()`，别自己 `json.loads` 每一帧

```python
# notebook cell 2.4-高阶：iter_text 自动迭代，断开即结束
app_ws2 = FastAPI()

@app_ws2.websocket("/ws/echo")
async def ws_echo(websocket: WebSocket) -> None:
    await websocket.accept()
    try:
        async for message in websocket.iter_text():
            await websocket.send_json({"echo": message})
    except WebSocketDisconnect:
        print("客户端断开，已取消")

# 真实连接：!uv run uvicorn druglabel_api.main:app --reload
# 然后 websocat ws://127.0.0.1:8000/ws/echo
```

- 输出：待终端验证（notebook 只写逻辑不建连接）。`websocat ws://127.0.0.1:8000/ws/echo` 发一条文本，收到 `{"echo": "<原文>"}`；断开后服务端打印「客户端断开，已取消」
- 🧪 试一试：在 `iter_text()` 循环里加一条 `if message == "ping": await websocket.send_text("pong")`，其余消息仍走 `send_json`

##### 注意事项

- 坑：`await websocket.accept()` 必须是端点里的第一个 await，accept 之前不能 `send_text`；收发循环不包在 `try/except WebSocketDisconnect` 里，客户端断开时服务端会打出一整段异常栈。修正：先 `accept()`，整个收发循环包在 `try/except` 里

```python
# 正确顺序：先 accept，再用 try/except 包住收发循环
await websocket.accept()
try:
    while True:
        await websocket.send_text(await websocket.receive_text())
except WebSocketDisconnect:
    print("客户端断开，已取消")
```

##### 面试（简版）

- 考点：FastAPI WebSocket 的写法与 SSE 的选型
- 答案：WebSocket 端点是 `async def`，`accept()` 后在 `while True` 里 `await receive_text()` / `send_text()`，用 `WebSocketDisconnect` 做清理；SSE 单向、基于 HTTP、适合 AI 流式输出，WebSocket 双向、适合用户中途插话
- 佐证代码：cell 2.4 收到 `D001` 后依次发出 `药品`、`D001`、`的说明书`、`[DONE]`，Ctrl+C 断开后打印「客户端断开，已取消」
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 签发 / 校验 JWT → 密钥走环境变量、算法白名单 → `jwt.decode(token, SECRET, algorithms=["HS256"])` → 不限定算法会允许算法混淆攻击
  - 密码入库 → 只存 Argon2 哈希，永不存明文 → `PasswordHasher().hash(password)` → `passlib` 已停更、`python-jose` 有 CVE 历史
  - 路由保护 → 认证封装成一个依赖 → `user: str = Depends(get_current_user)` → 校验失败统一 401，业务代码不重复写
  - 流式接口 → 异步生成器 + 心跳 + Nginx 关缓冲 → `StreamingResponse(sse_lines(...), media_type="text/event-stream")` + `proxy_buffering off` → 否则 Nginx 会缓冲成一次性到达、60 秒无数据断开
  - 双向交互 → WebSocket 端点循环 `await` 收发 → `@app.websocket("/ws")` → 只有用户需要中途插话才用
  - 注销 → token 的 `jti` 写进 Redis 黑名单（第 25 篇）→ `jwt.decode` 后多查一次黑名单 → JWT 无状态，签发后无法主动失效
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

- 跑一下落地代码：`stream.py` 的 `/instructions/{drug_id}/stream` 返回 `text/event-stream`，`sse_lines` 每 4 个字符一块 `yield` 并 `sleep(0.05)`，最后一条是 `data: [DONE]`；真实请求用 `curl -N http://127.0.0.1:8000/instructions/D001/stream` 验证（逐块到达的 `data:` 行与 2.3 的 TestClient 输出同构）
- 改一改落地代码：给 `sse_lines` 加「客户端断开时停止生成」（提示：捕获 `asyncio.CancelledError` 后打印日志并 `raise`，答案在 notebook 末 cell）

#### 四、扩展

> 边界说明：本篇讲认证与实时通信。LLM 流式输出留阶段二（本篇 SSE 内容用「模拟逐字输出说明书」）；CORS 中间件留第 27 篇。

- JWT 注销与黑名单：无状态 token 无法主动失效，用 Redis 存 `jti` 黑名单——第 25 篇 Redis
- refresh token：access / refresh 双 token 的过期与刷新策略——按需查 PyJWT 文档
- CORS 与 HTTPS：留第 27 篇
- LLM 流式输出：阶段二接入真实模型时替换 `sse_lines` 的模拟文本
- `async for msg in websocket.iter_text()` 与 `receive_json`：按需查 FastAPI 官方文档「WebSockets」

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| JWT 签发 / 校验、`exp` 自动校验、SSE 协议格式 | Node 用 `res.write()` + 手动 flush；Python 直接把异步生成器交给 `StreamingResponse` | `Depends(get_current_user)` 一行保护路由；`async for msg in websocket.iter_text()` 替代事件回调 |
| WebSocket 双向通信 | `ws` 库是事件回调风格；Python 是 `async def` 里循环 `await` | 密码哈希用 `argon2-cffi` / `pwdlib`（`passlib` 已停更、`python-jose` 有 CVE 历史） |

- 小结：
  - 校验 JWT 时显式指定 `algorithms`，密码只存 `argon2` 哈希
  - 用 `Depends(get_current_user)` 一行保护路由，SSE 用异步生成器 + 心跳
  - 在 `async def` 里循环 `await` 收发 WebSocket，用 `WebSocketDisconnect` 做清理

**产出物**：`druglabel_api/auth.py` + `stream.py` + `ws.py`

#### 六、面试核心问

**面试核心问 1：JWT 怎么做注销？过期后怎么刷新？**

- 💬 面试官：JWT 怎么做注销？过期后怎么刷新？
- ✅ 标准答案：JWT 是无状态的，服务端不存会话，所以注销要靠额外手段：签发时带上 `jti`，注销就把 `jti` 写进 Redis 黑名单（过期时间与 token 的 `exp` 对齐），校验时多查一次黑名单，第 25 篇的 Redis 就是干这个的。刷新一般用双 token：短命的 access token + 长命的 refresh token，access 过期（`ExpiredSignatureError`）时用 refresh 换新的 access
- 🎁 加分答案：`jwt.decode` 必须显式写 `algorithms=["HS256"]`，否则攻击者可以把算法改成 `none` 绕过校验；`exp` 由 PyJWT 自动校验，过期抛 `ExpiredSignatureError`，本项目 detail 就是 `token expired`
- 🔧 真实案例：过期 token 请求 `/prescriptions` 返回 `401` + `{'detail': 'token expired'}`，合法 token 返回 `{'user': 'u1'}`

**面试核心问 2：SSE 和 WebSocket 怎么选？AI 流式输出为什么选 SSE？**

- 💬 面试官：SSE 和 WebSocket 怎么选？AI 流式输出为什么选 SSE？
- ✅ 标准答案：SSE 是单向（服务端 → 客户端）、基于 HTTP 的文本流，`StreamingResponse` 返回 `text/event-stream` 即可，穿透代理容易；WebSocket 是双向、需要协议升级，端点是 `async def` 里循环 `await` 收发。AI 流式输出只需要服务端往下推，所以选 SSE；只有用户要中途打断 / 补充才用 WebSocket
- 🎁 加分答案：Python 的异步生成器 + `yield` 天然表达「产生一段、等消费者、再产生」，比 Node 的 `res.write()` + 手动 flush 更不容易出错
- 🔧 真实案例：cell 2.3 的 `TestClient` 逐行打印 `'data: 用于敏感'`、`'data: 菌所致的'`、`'data: 感染'`、`'data: [DONE]'`；`curl -N` 效果相同

**面试核心问 3：SSE 的心跳有什么作用？客户端断开时服务端怎么感知？**

- 💬 面试官：SSE 的心跳有什么作用？客户端断开时服务端怎么感知？
- ✅ 标准答案：心跳是定时发一条注释行 `: ping\n\n`（`:` 开头客户端会忽略），作用是让代理 / 网关在「没有业务数据」的间隙也看到字节流动，避免 Nginx 默认 60 秒读超时把连接断掉；生产还要配 `proxy_buffering off`。客户端断开时，服务端在生成器里捕获 `asyncio.CancelledError`（或在循环里检查 `await request.is_disconnected()`），打印日志并 `raise` 让生成器停止
- 🎁 加分答案：Nginx 的默认缓冲会把 SSE 缓冲成一次性到达——`proxy_buffering off` 或上游返回 `X-Accel-Buffering: no` 都能关掉；`proxy_read_timeout` 默认 60s，要按需拉长到 `3600s`
- 🔧 真实案例：SSE 经 Nginx 被缓冲成一次性到达，加 `proxy_buffering off` + 每 15 秒 `: ping\n\n` 后恢复逐块到达

#### 七、参考

- PyJWT 文档「Usage」：https://pyjwt.readthedocs.io/en/stable/usage.html
- FastAPI 官方文档「安全性」：https://fastapi.tiangolo.com/zh/tutorial/security/
- FastAPI 官方文档「WebSockets」：https://fastapi.tiangolo.com/zh/advanced/websockets/

> 🔖 这是「Python 学习路线」的第 26 篇。上一篇：《MongoDB 与 Redis：文档库、缓存、分布式锁与限流》；下一篇预告：《uvicorn、Nginx 与后台任务：部署与异步队列》

---

### 第 27 篇：uvicorn、Nginx 与后台任务：部署与异步队列

**副标题**：PM2 的位置在 Python 里是 gunicorn / uvicorn 的 worker 模型，BullMQ 的位置是 ARQ / Celery——而「本机没有 Docker」只影响验证方式，不影响学会

**学习目标**：能说清 uvicorn / gunicorn / uWSGI 的定位差异与 worker 数计算；能写 Nginx 反代配置与多阶段 Dockerfile；能用 `BackgroundTasks` 做轻量后台任务，并说出什么时候该换 ARQ；能实现优雅停机与健康检查

**前置准备**：第 23~26 篇的 `druglabel_api`；`uvicorn[standard]` / `arq`（Redis 可降级）；预计 3 小时；notebook：`labs/python/notebooks/27-deploy-background-tasks.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run uvicorn druglabel_api.main:app --workers 2`

**开篇模式 C（框架篇）**

#### 一、开篇：终点图与问题

- 场景：服务要跑在生产机器上，多进程、反代、HTTPS、后台任务、优雅停机——Node 里你会 PM2 cluster + Nginx + BullMQ
- 你熟悉的代码：`pm2 start app.js -i max`、Nginx `proxy_pass`、BullMQ `Queue.add()`
- 本篇终点图：读完后 `druglabel_api` 多出 `Dockerfile` + `nginx.conf` + `/health` 端点 + `BackgroundTasks` / ARQ 对照示例——`uv run uvicorn druglabel_api.main:app --workers 2` 起一个父进程 + 两个 worker，`curl /health` 返回 `{"status":"ok"}`；JS 里对应 PM2 cluster + Nginx + BullMQ
- 学习目标复述：① 说清 uvicorn / gunicorn / uWSGI 的定位差异与 worker 数计算；② 写 Nginx 反代配置与多阶段 Dockerfile；③ 用 `BackgroundTasks` 做轻量后台任务，并说出什么时候该换 ARQ；④ 实现优雅停机与健康检查

#### 二、知识点 1：`uvicorn --workers 2` 到底起了几个进程？

##### 定义

- `--workers 2` 是一个父进程 + 两个子进程，每个子进程各自跑一个事件循环、各自持有内存；`/health` 就是一条返回 `200` 的路由，给反代和编排系统探活；优雅停机是 uvicorn 收到 `SIGTERM` 后停止接新连接、等在途请求结束再退
- 为什么这样设计：async 服务每个 worker 一个事件循环，I/O 密集场景一个 worker 就能吃满大量连接；worker 太多反而浪费内存（每个进程独立加载模型 / 数据），所以 worker 数 ≈ CPU 数
- JS 对照：PM2 cluster ≈ gunicorn + uvicorn worker；`--workers 2` 的父进程 / 子进程模型与 `pm2 start app.js -i max` 的 cluster 模式同理

##### 基本使用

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

##### 高阶用法

- 生产常用 gunicorn 管多 worker：`uv run gunicorn druglabel_api.main:app -w 4 -k uvicorn.workers.UvicornWorker`——gunicorn 负责进程管理与信号转发，uvicorn worker 负责事件循环
- 优雅停机的收尾（关连接池、刷日志）放在 `lifespan` 的 `yield` 之后

```python
# notebook cell 2.1-高阶：lifespan 里做启动预热与关闭收尾（放进 druglabel_api/main.py）
from contextlib import asynccontextmanager

from fastapi import FastAPI


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("启动：连接池 / 缓存预热")
    yield
    print("关闭：等在途请求结束，释放连接池")


app_life = FastAPI(lifespan=lifespan)
```

- 输出：待终端验证（notebook 只写路由）。`uv run uvicorn druglabel_api.main:app --workers 2` 启动时打印「启动：连接池 / 缓存预热」，Ctrl+C 后打印「关闭：等在途请求结束，释放连接池」
- 🧪 试一试：在 `yield` 之后加一句 `await asyncio.sleep(1)`，再发一次 Ctrl+C，观察 `Finished server process` 的打印时机

##### 注意事项

- 坑：`--workers 2` 是父进程 + 两个子进程，每个子进程独立内存——进程内缓存 / 锁不共享（第 25 篇）；在 worker 里用 `dict` 缓存的登录态，换个 worker 就查不到。修正：跨进程状态放 Redis / 数据库，不要放模块级变量

```python
# 错误：模块级 dict 缓存，只在本 worker 进程内有效
CACHE: dict[str, str] = {}
# 正确：跨 worker 共享的状态放 Redis（第 25 篇）
```

##### 面试（简版）

- 考点：uvicorn / gunicorn 的分工与 worker 数怎么定
- 答案：uvicorn 是 ASGI 服务器、跑事件循环；gunicorn 是进程管理器，`-k uvicorn.workers.UvicornWorker` 时它管多个 uvicorn worker。async 服务 I/O 密集，worker 数 ≈ CPU 数；`--workers 2` 就是父进程 + 2 个子进程，优雅停机是收到 `SIGTERM` 后停止接新连接、等在途请求结束再退
- 佐证代码：cell 2.1 的启动日志打印 `Started parent process [pid]` 与两个 `Started server process [pid]`，`curl /health` 返回 `{"status":"ok"}`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：SSE 过 Nginx 为什么会卡住？

##### 定义

- Nginx 作为反向代理时默认缓冲上游响应、默认 60 秒读超时；SSE 是「一次请求、长时间持续返回」，所以流式路由要单独一个 `location` 关缓冲（`proxy_buffering off`）并把 `proxy_read_timeout` 拉长，服务端再配合每 15 秒发 `: ping\n\n` 心跳（第 26 篇）
- 为什么这样设计：Nginx 默认缓冲上游响应、默认 60 秒读超时，这两条默认值对普通 JSON 是优化、对 SSE 是灾难——所以流式路由要单独一个 `location` 关缓冲、拉长超时
- JS 对照：Node 服务前面的 Nginx 配置是同一套，没有语言差异；差别在服务端（Python 用 `StreamingResponse`，Node 用 `res.write()` + flush）

##### 基本使用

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

##### 高阶用法

- 不改 Nginx 时，上游可以在响应头写 `X-Accel-Buffering: no`，只对该响应关闭缓冲——等价于这个 `location` 里的 `proxy_buffering off`，但粒度细到单条路由
- 长连接的 `location` 记得配 `proxy_http_version 1.1` + `proxy_set_header Connection ""`（基本使用里已有），否则默认 HTTP/1.0 到上游会断流

```python
# notebook cell 2.2-高阶：不新增 location，让上游用响应头声明「不要缓冲」
from fastapi.responses import StreamingResponse


async def sse_demo():
    yield "data: 用于敏感\n\n"
    yield "data: [DONE]\n\n"


async def stream_demo() -> StreamingResponse:
    resp = StreamingResponse(sse_demo(), media_type="text/event-stream")
    resp.headers["X-Accel-Buffering"] = "no"
    return resp
```

- 输出：待终端验证（notebook 只写逻辑）。加了 `X-Accel-Buffering: no` 后 Nginx 对该响应不缓冲，`curl -N` 仍逐块到达
- 🧪 试一试：把 `X-Accel-Buffering` 改成 `yes`，再走 Nginx 用 `curl -N` 看是否又变回一次性输出

##### 注意事项

- 坑：SSE 经 Nginx 被缓冲成一次性到达。修正：`proxy_buffering off`（或上游返回 `X-Accel-Buffering: no`）。原因：Nginx 默认缓冲上游响应

```nginx
location /instructions/ {
    proxy_pass http://127.0.0.1:8000;
    proxy_buffering off;       # 关缓冲
    proxy_read_timeout 3600s;  # 默认 60s 无数据就断
}
```

##### 面试（简版）

- 考点：SSE 场景下 Nginx 需要哪些特殊配置
- 答案：流式路由单独一个 `location`：`proxy_buffering off` 关缓冲、`proxy_read_timeout 3600s` 拉长读超时、`proxy_http_version 1.1` + `Connection ""`；上游也可用 `X-Accel-Buffering: no` 声明不缓冲；服务端配 `: ping\n\n` 心跳
- 佐证代码：cell 2.2 把 `proxy_buffering off` 注释掉后，同样 `curl -N` 命令从逐块输出变成等到结束才一次性输出
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：多阶段 Dockerfile 怎么把镜像瘦下来？

##### 定义

- 多阶段构建：builder 阶段用 `uv` 装依赖，最终镜像只拷 `.venv` 和源码，镜像里没有编译工具链；`uv sync --frozen --no-dev` 严格按 `uv.lock` 装（不重新解析）、排除 ruff / mypy / pytest
- 为什么这样设计：生产镜像不该带开发工具——builder 阶段装完依赖后把 `.venv` 拷进 slim 基础镜像，镜像更小、攻击面更小；`--frozen` 让构建按锁文件可复现
- JS 对照：`npm ci --omit=dev` + 多阶段 Dockerfile 的写法一样；差别是 Python 用 uv 官方镜像和 `.venv` 拷贝

##### 基本使用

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

##### 高阶用法

- 利用构建缓存分层：先 `COPY pyproject.toml uv.lock` + `uv sync --frozen --no-dev --no-install-project` 装依赖，再拷源码、再 `uv sync`——改源码不会触发依赖层重装
- 配一个 `.dockerignore` 把 `.venv` / `__pycache__` / `.git` 挡在构建上下文外

```dockerfile
# notebook cell 2.3-高阶：分层缓存——依赖层与源码层分开
FROM ghcr.io/astral-sh/uv:python3.13-bookworm-slim AS builder
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project
COPY druglabel_api ./druglabel_api
RUN uv sync --frozen --no-dev
```

- 输出：待终端验证（本机无 Docker → 只读不构建）。改 `druglabel_api/` 里任意源码后重新构建，依赖层命中缓存，只有后面的 `COPY` 与 `uv sync` 重新执行
- 🧪 试一试：把 `COPY pyproject.toml uv.lock ./` 和第一次 `RUN uv sync` 挪到 `COPY druglabel_api` 之后，改一行源码重新构建，看依赖层是否重新执行

##### 注意事项

- 坑：直接 `COPY . .` 把 `.venv`、`__pycache__`、`.git` 一起带进镜像——镜像变大，还可能把本机虚拟环境的绝对路径带进去。修正：写 `.dockerignore` 排除它们，只拷 `pyproject.toml` / `uv.lock` / 源码

```text
.venv
__pycache__
*.pyc
.git
```

##### 面试（简版）

- 考点：多阶段 Dockerfile 与 `uv sync` 的生产用法
- 答案：builder 阶段 `uv sync --frozen --no-dev` 装依赖，最终镜像只拷 `.venv` 和源码；`--frozen` 严格按 `uv.lock` 不重新解析，`--no-dev` 排除 ruff / mypy / pytest
- 佐证代码：cell 2.3 的 Dockerfile 里 `RUN uv sync --frozen --no-dev`，有 Docker 时 `docker build` 后 `curl /health` 返回 `{"status":"ok"}`
- （完整答法见文末「面试核心问」）

#### 二、知识点 4：`BackgroundTasks` 什么时候该换成 ARQ？

##### 定义

- `BackgroundTasks` 是进程内的：响应发完在同一进程里跑，不落盘、不重试——进程重启 / 被 kill，没跑完的任务就消失了；要「至少跑一次」「重试」「跨 worker 调度」就得换 ARQ（asyncio + Redis，≈ BullMQ）
- 为什么这样设计：后台任务要分级——进程内（`BackgroundTasks`）→ 定时（APScheduler）→ 独立 worker（ARQ / Celery）；「长任务阻塞请求」是引入队列的触发条件
- JS 对照：BullMQ 的 `Queue.add()` ↔ `bg.add_task()`；但 BullMQ 从一开始就是独立 worker + Redis broker，`BackgroundTasks` 是进程内的

##### 基本使用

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

##### 高阶用法

- ARQ 的写法：任务函数是 `async def job(ctx, ...)`，`WorkerSettings` 声明 `functions` 与 `redis_settings`；API 进程 `create_pool` + `enqueue_job` 入队，独立进程 `arq ...WorkerSettings` 消费
- 任务落盘在 Redis：worker 重启后能重试，`max_tries` 控制重试次数（默认 1，即不重试）

```python
# notebook cell 2.4-高阶：ARQ 任务（独立 worker + Redis broker，≈ BullMQ）
from arq import create_pool
from arq.connections import RedisSettings


async def send_reminder_job(ctx, drug_id: str) -> None:
    print(f"开始：{drug_id}")
    await asyncio.sleep(0.01)
    print(f"完成：{drug_id}")


class WorkerSettings:
    functions = [send_reminder_job]
    redis_settings = RedisSettings(host="127.0.0.1", port=6379)
    max_tries = 3

# 入队（API 进程）：
# pool = await create_pool(RedisSettings())
# await pool.enqueue_job("send_reminder_job", "D001")
# 独立 worker 进程：!uv run arq <模块>.WorkerSettings
```

- 输出：待终端验证（本机无 Redis 时只读代码：`enqueue_job` 把任务写进 Redis，独立 worker 进程消费；与 `BackgroundTasks` 的区别是任务落盘、worker 可重启重试）
- 🧪 试一试：把 `max_tries = 3` 删掉，想想任务抛异常时还会不会重试（提示：ARQ 的 `max_tries` 默认 1，即不重试）

##### 注意事项

- 坑：`BackgroundTasks` 里的任务在进程重启后消失，用户没收到邮件。修正：关键任务用 ARQ（独立 worker + Redis broker）。原因：`BackgroundTasks` 和应用同进程

##### 面试（简版）

- 考点：`BackgroundTasks` 与 Celery / ARQ 的区别、什么时候需要任务队列
- 答案：`BackgroundTasks` 是进程内的，响应后在同一进程跑，不落盘不重试，进程重启任务就没了；要「至少跑一次」「重试」「跨 worker 调度」就换 ARQ（asyncio + Redis broker，≈ BullMQ）或 Celery
- 佐证代码：cell 2.4 `{'queued': 'D001'}` 先打印，随后 `开始：D001`、`完成：D001`；任务里加 `raise RuntimeError("boom")` 客户端响应仍是 `200`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 生产启动 → 多 worker + 进程管理器 → `uv run uvicorn druglabel_api.main:app --workers 2`（或 `gunicorn -w 4 -k uvicorn.workers.UvicornWorker`）→ 每个 worker 一个事件循环，I/O 密集场景 worker 数 ≈ CPU 数
  - 探活 → 一条返回 200 的 `/health` 路由 → `@app.get("/health")` → 反代和编排系统靠它判断实例是否可用
  - 流式路由过 Nginx → 单独 `location` 关缓冲、拉长读超时 → `proxy_buffering off; proxy_read_timeout 3600s;` → 否则 SSE 被缓冲成一次性到达、60 秒无数据断开
  - 构建镜像 → 多阶段 + `uv sync --frozen --no-dev` → `RUN uv sync --frozen --no-dev` → 镜像不带开发工具，构建可复现
  - 后台任务分级 → 轻量用 `BackgroundTasks`，关键用 ARQ → `bg.add_task(send_reminder, drug_id)` → 进程内任务重启即丢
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

- 跑一下落地代码：本机无 Docker → 只写不构建，对照 `labs/python/pyproject.toml` 与 `uv.lock` 读这段 Dockerfile（有 Docker 时 `docker build -t druglabel . && docker run -p 8000:8000 druglabel` 后 `curl /health` 返回 `{"status":"ok"}`）
- 改一改落地代码：把「发送召回通知」改成一个 ARQ 任务，用 `arq worker` 启动独立 worker 并观察任务执行（提示：本机无 Redis 时 ARQ 实验改为读代码 + 讲解，BackgroundTasks 版本照跑，答案在 notebook 末 cell）

#### 四、扩展

> 边界说明：本篇讲部署与后台任务，是 1.3 产出物「处方 / 药品 API 服务」的收口篇。Kubernetes 部署留《13 前端运维》；OTel 可观测留阶段六。

- Kubernetes / HTTPS 证书管理：留《13 前端运维》
- OTel 可观测（链路追踪 / 指标）：留阶段六
- APScheduler：进程内定时任务，介于 `BackgroundTasks` 与 ARQ 之间——按需查官方文档
- uWSGI：WSGI 时代方案，只作对比，新项目不要用
- `lifespan` 生命周期钩子：启动预热 / 关闭收尾——查 FastAPI 官方文档「Lifespan Events」

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 多进程 worker、反向代理、健康检查、优雅停机 | PM2 cluster ≈ gunicorn + uvicorn worker；`workers = 2 × CPU + 1` 是同步时代经验值，async 服务通常等于 CPU 数 | uvicorn 单进程多协程；gunicorn 管多 uvicorn worker；uWSGI 是 WSGI 时代方案只作对比 |
| BullMQ ≈ ARQ（asyncio + Redis broker） | `BackgroundTasks` 是进程内的，重启即丢；BullMQ 从一开始就是独立 worker | Dockerfile 用 uv 官方镜像 `uv sync --frozen --no-dev`；本机无 Docker → 宿主机直跑验证 |

- 小结：
  - 用 uvicorn 跑应用、gunicorn 管多 worker，Nginx 反代 SSE 要关缓冲并加长读超时
  - 用 `lifespan` 关闭阶段做优雅停机，`/health` 给反代和编排系统探活
  - 记住 `BackgroundTasks` 进程内、重启即丢，关键任务换 ARQ

**产出物**：`Dockerfile` + `nginx.conf` + `/health` 端点 + `BackgroundTasks` / ARQ 对照（1.3 产出物「处方 / 药品 API 服务」收口）

#### 六、面试核心问

**面试核心问 1：uvicorn 和 gunicorn 的关系是什么？worker 数怎么定？**

- 💬 面试官：uvicorn 和 gunicorn 的关系是什么？worker 数怎么定？
- ✅ 标准答案：uvicorn 是 ASGI 服务器，负责跑事件循环、执行应用；gunicorn 是进程管理器，用 `-k uvicorn.workers.UvicornWorker` 时它管多个 uvicorn worker（重启、信号转发）。worker 数：async 服务 I/O 密集，每个 worker 一个事件循环就能吃满大量连接，通常 worker 数 ≈ CPU 数；`workers = 2 × CPU + 1` 是同步时代的经验值。`uvicorn --workers 2` 就是父进程 + 2 个子进程
- 🎁 加分答案：每个 worker 进程各自持有内存，进程内缓存 / 锁不共享（第 25 篇）；优雅停机是收到 `SIGTERM` 后停止接新连接、等在途请求结束再退出
- 🔧 真实案例：`uv run uvicorn druglabel_api.main:app --workers 2` 启动日志打印 `Started parent process [pid]` 与两个 `Started server process [pid]`；`curl /health` 返回 `{"status":"ok"}`；Ctrl+C 后日志出现 `Finished server process`

**面试核心问 2：SSE 场景下 Nginx 需要哪些特殊配置？**

- 💬 面试官：SSE 场景下 Nginx 需要哪些特殊配置？
- ✅ 标准答案：给流式路由单独一个 `location`：`proxy_buffering off` 关缓冲（否则 SSE 被缓冲成一次性到达）、`proxy_read_timeout 3600s` 拉长读超时（默认 60s 无数据就断）、`proxy_http_version 1.1` + `proxy_set_header Connection ""`；服务端每 15 秒发 `: ping\n\n` 心跳配合
- 🎁 加分答案：不想改 Nginx 时，上游可以在响应头写 `X-Accel-Buffering: no`，只对该响应关闭缓冲
- 🔧 真实案例：`curl -N http://druglabel.local/instructions/D001/stream` 原本逐块收到 `data:` 行；把 `proxy_buffering off` 注释掉后同样命令变成等到结束才一次性输出

**面试核心问 3：`BackgroundTasks` 和 Celery / ARQ 有什么区别？什么时候需要任务队列？**

- 💬 面试官：`BackgroundTasks` 和 Celery / ARQ 有什么区别？什么时候需要任务队列？
- ✅ 标准答案：`BackgroundTasks` 是进程内的：响应发完后在同一进程里跑，不落盘、不重试，进程重启 / 被 kill 没跑完的任务就消失；ARQ（asyncio + Redis broker）和 Celery 是独立 worker 进程 + broker，任务持久化、可重试、可跨 worker 调度。需要「至少跑一次」「重试」「长任务不阻塞请求」时就该上队列
- 🎁 加分答案：后台任务要分级——进程内（`BackgroundTasks`）→ 定时（APScheduler）→ 独立 worker（ARQ / Celery）；「长任务阻塞请求」是引入队列的触发条件
- 🔧 真实案例：cell 2.4 里 `{'queued': 'D001'}` 先打印、随后才打印 `开始：D001`、`完成：D001`；在 `send_reminder` 里加 `raise RuntimeError("boom")` 客户端拿到的仍是 `200`

#### 七、参考

- FastAPI 官方文档「服务器工作进程」：https://fastapi.tiangolo.com/zh/deployment/server-workers/
- FastAPI 官方文档「后台任务」：https://fastapi.tiangolo.com/zh/tutorial/background-tasks/
- Nginx 文档「ngx_http_proxy_module」：https://nginx.org/en/docs/http/ngx_http_proxy_module.html

> 🔖 这是「Python 学习路线」的第 27 篇。上一篇：《JWT、SSE 与 WebSocket：认证鉴权与实时通信》；下一篇预告：《爬虫：httpx + BeautifulSoup、Scrapy 与 Playwright》

---

### 第 28 篇：爬虫：httpx + BeautifulSoup、Scrapy 与 Playwright

**副标题**：从 `fetch` + `cheerio` 到 Scrapy 的「调度器 + 管道」，中间隔着一个「反爬与合规」——医疗数据采集先讲边界再讲技术

**学习目标**：能用 `httpx` + `BeautifulSoup` 抓取并解析静态页面；能读懂 Scrapy 的 Spider / Item / Pipeline 并写一个最小爬虫；能用 Playwright 处理动态渲染；能说清 robots 协议、频率控制与医疗合规红线

**前置准备**：第 14 篇正则、第 19 篇 httpx；`beautifulsoup4` / `lxml` / `scrapy` / `playwright`；预计 3 小时；实验目录 `labs/python/`（全系列共用）；notebook：`labs/python/notebooks/28-crawler.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）；入口：`!uv run python scripts/bs4_scraper.py`、`!uv run python scripts/playwright_demo.py`

**开篇模式 C（工具篇）**

#### 一、开篇：终点图与问题

- 场景：需要几份公开药品说明书页面做数据源——Node 里你会 `fetch` / `cheerio`、`puppeteer`
- 你熟悉的代码：`const $ = cheerio.load(html); $('.title').text()`、`page.waitForSelector()`
- 本篇终点图：读完后 `scripts/` 下多出 `bs4_scraper.py` + `playwright_demo.py`、`labs/python/scrapy_mini/` 里多出 Spider + Pipeline，`scrape_snapshot(html_path)` 返回「商品名 / 规格 / 厂家」三列记录并落 CSV 供第 29 篇；JS 里对应 `cheerio.load(html); $('.title').text()`
- 学习目标复述：① 用 `httpx` + `BeautifulSoup` 抓取并解析静态页面；② 读懂 Scrapy 的 Spider / Item / Pipeline 并写一个最小爬虫；③ 用 Playwright 处理动态渲染；④ 说清 robots 协议、频率控制与医疗合规红线

#### 二、知识点 1：怎么用 `httpx` + `BeautifulSoup` 从 HTML 快照抽三列？

##### 定义

- `BeautifulSoup(html, "lxml")` 把 HTML 解析成可查询的树，`select()` 是 CSS 选择器、`select_one()` 只取第一个、`get_text(strip=True)` 去标签去首尾空白；`httpx.get()` 拿到的 `resp.text` 与本地 `Path(...).read_text(encoding="utf-8")` 同样交给它解析
- 为什么这样设计：医疗数据采集的边界（只采公开说明书、不碰患者数据、不绕登录）比技术选型更重要——所以本篇先讲合规再讲技术，任何抓取前都先看 robots 与频率控制
- JS 对照：`cheerio.load(html); $('.title').text()` ↔ `BeautifulSoup(html, "lxml")` + `select()`；`querySelector` ↔ `select_one`

##### 基本使用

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

##### 高阶用法

- 线上抓取：`httpx.get()` 带 `timeout` 和 `follow_redirects`，用 `raise_for_status()` 把 4xx / 5xx 变成异常，再把 `resp.text` 交给同一个解析函数
- 解析器显式选 `lxml`（`html.parser` 是标准库兜底，慢）

```python
# notebook cell 2.1-高阶：线上抓取 + 超时 + 状态码检查，HTML 交给同一个解析流程
import httpx
from bs4 import BeautifulSoup

resp = httpx.get("http://localhost:8000/drugs", timeout=10.0, follow_redirects=True)
resp.raise_for_status()
soup2 = BeautifulSoup(resp.text, "lxml")
print(len(soup2.select(".drug-card")))
```

- 输出：待 notebook 实际运行回填（预期打印抓到的卡片数；`httpx.get` 返回的 `resp.text` 与 `Path(...).read_text(encoding="utf-8")` 同样交给 `BeautifulSoup` 解析）
- 🧪 试一试：把 `timeout=10.0` 改成 `timeout=0.001`，看是否抛 `httpx.TimeoutException`

##### 注意事项

- 坑：爬取速度过快被目标站点封 IP，或者抓到了不该抓的患者数据。修正：`Semaphore` + `sleep` 限频，只采公开说明书页面。原因：合规是医疗场景红线

```python
# 限频：同时最多 2 个请求，每个请求之间 sleep
import asyncio

sem = asyncio.Semaphore(2)

async def fetch_one(client, url: str) -> str:
    async with sem:
        r = await client.get(url, timeout=10.0)
        await asyncio.sleep(1.0)
        return r.text
```

##### 面试（简版）

- 考点：BeautifulSoup 的解析器选择与 CSS 选择器
- 答案：`BeautifulSoup(html, "lxml")` 要显式选解析器（`lxml` 比 `html.parser` 快），`select()` 是 CSS 选择器（≈ `cheerio` / `querySelector`），`select_one()` 只取第一个，`get_text(strip=True)` 去标签去首尾空白
- 佐证代码：cell 2.1 打印卡片数与前两条「商品名 / 规格 / 厂家」三元组
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：Scrapy 为什么是「框架不是库」？

##### 定义

- Spider 只写两件事——起点 `start_urls` 和怎么解析 `parse`；调度、去重、重试、并发全由引擎包办，这就是「框架不是库」；Pipeline 的 `process_item` 抛 `DropItem` 即丢弃（≈ 手写爬虫里自己维护的 `seen` 集合）
- 为什么这样设计：Scrapy 是「调度 + 去重 + 重试 + 管道」的完整工程模板，手写爬虫迟早要重造这些轮子——所以值得学
- JS 对照：没有直接对应；相当于把「`fetch` + `cheerio` + 去重 + 重试 + 限频」打包成一套框架

##### 基本使用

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

##### 高阶用法

- 用 `settings.py` 给框架装上抓取礼仪：`ROBOTSTXT_OBEY = True` 让引擎先取 `/robots.txt` 再决定能不能抓；`DOWNLOAD_DELAY` 控制每次请求间隔限频；`ITEM_PIPELINES` 注册后 `DuplicatePipeline` 才会被调用

```python
# labs/python/scrapy_mini/settings.py（片段）
ROBOTSTXT_OBEY = True
DOWNLOAD_DELAY = 1.0
ITEM_PIPELINES = {
    "scrapy_mini.pipelines.DuplicatePipeline": 300,
}
```

- 输出：待终端验证（未在 notebook 跑）。`ROBOTSTXT_OBEY = True` 先查 robots 协议；`DOWNLOAD_DELAY = 1.0` 每次请求间隔 1 秒；注册 `ITEM_PIPELINES` 后 `DuplicatePipeline` 才会被调用
- 🧪 试一试：用 `scrapy crawl drugs -s DOWNLOAD_DELAY=0` 覆盖配置，对比抓取耗时（提示：命令行 `-s` 优先级高于 `settings.py`）

##### 注意事项

- 坑：`DuplicatePipeline` 写了但没在 `settings.py` 的 `ITEM_PIPELINES` 里注册，`item_dropped_count` 一直是 0——管道不会自动生效。修正：在 `settings.py` 里注册 `ITEM_PIPELINES = {"scrapy_mini.pipelines.DuplicatePipeline": 300}`

##### 面试（简版）

- 考点：Scrapy 的架构组成（Spider / Item / Pipeline）与「框架不是库」
- 答案：Spider 只写 `start_urls` 和 `parse`，调度、去重、重试、并发由引擎包办；Item Pipeline 的 `process_item` 做去重等后处理，抛 `DropItem` 即丢弃
- 佐证代码：`scrapy crawl drugs` 统计日志末尾的 `item_scraped_count`（通过管道条数）与 `item_dropped_count`（去重丢弃条数）
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：页面是 JS 渲染的，`httpx` 拿不到怎么办？

##### 定义

- 内容是浏览器端渲染的，`httpx` 直接请求拿到的 HTML 里目标元素是空的；Playwright 用真实浏览器打开页面，`wait_for_selector` 等元素出现再取文本，`sync_playwright` 是同步 API（notebook 里直接用）
- 为什么这样设计：动态页面的内容由 JS 在浏览器里执行后生成，纯 HTTP 客户端只能拿到空壳，所以要用真实浏览器渲染完再取 DOM——代价是浏览器二进制的体积与启动时间
- JS 对照：`puppeteer` 的 `page.waitForSelector()` ↔ `page.wait_for_selector()`；`page.$$eval` ↔ `locator(...).all_inner_texts()`

##### 基本使用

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

- 输出：待 notebook 实际运行回填（预期打印 JS 渲染后的商品名列表；同一 URL 用 `httpx` 直接请求拿不到，见本篇知识点 3 的注意事项。「入口」里的 `scripts/playwright_demo.py` 是同一段逻辑的独立进程版）
- 一句话：`sync_playwright` 是同步 API，notebook 里直接用；异步场景换 `async_playwright()` 配 asyncio；`wait_for_selector` 自动等元素出现（≈ `puppeteer` 的 `waitForSelector`），代价是浏览器二进制的体积与启动时间
- 🧪 试一试：把 `wait_for_selector(".drug-name")` 这一行注释掉直接 `all_inner_texts()`，看是否拿到空列表

##### 高阶用法

- 异步场景用 `async_playwright()` 配 asyncio：`await p.chromium.launch()`、`await page.goto(...)`，其余 API 与同步版一一对应
- 多个页面并发用 `asyncio.gather`，每个 page 独立渲染

```python
# notebook cell 2.3-高阶：异步 API（async_playwright）在 asyncio 里跑
import asyncio
from playwright.async_api import async_playwright


async def fetch_names() -> list[str]:
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        await page.goto("http://localhost:8000/dynamic")
        await page.wait_for_selector(".drug-name")
        names = await page.locator(".drug-name").all_inner_texts()
        await browser.close()
        return names


print(asyncio.run(fetch_names())[:2])
```

- 输出：待 notebook 实际运行回填（预期与同步版相同的商品名列表前两条）
- 🧪 试一试：在 `fetch_names` 里同时开两个 `new_page()`，用 `asyncio.gather` 抓两个 URL，看是否比串行快

##### 注意事项

- 坑：用 `httpx` 直接请求 JS 渲染的页面，拿到的 HTML 里目标元素是空的。非预期输出。修正：Playwright 打开页面后 `wait_for_selector` 再取。原因：内容是浏览器端渲染的

##### 面试（简版）

- 考点：什么时候需要 Playwright、代价是什么
- 答案：页面内容由 JS 渲染时 `httpx` 只能拿到空壳，Playwright 用真实浏览器打开并 `wait_for_selector` 等元素出现；代价是浏览器二进制的体积与启动时间
- 佐证代码：cell 2.3 打印 JS 渲染后的商品名列表，同一 URL 用 `httpx` 直接请求拿不到
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 抓静态页面 → httpx 取 HTML + BeautifulSoup 解析 → `BeautifulSoup(httpx.get(url, timeout=10).text, "lxml")` → 显式选 `lxml` 解析器，比 `html.parser` 快
  - 抓动态页面 → Playwright 打开页面等元素出现 → `page.wait_for_selector(".drug-name")` → JS 渲染的内容 httpx 拿不到
  - 工程化采集 → Scrapy Spider + Pipeline → `scrapy crawl drugs -O out.json` → 调度 / 去重 / 重试 / 管道由框架包办
  - 遵守抓取礼仪 → 先看 robots.txt、限频 → `urllib.robotparser.RobotFileParser().can_fetch("*", url)` + `asyncio.Semaphore` + `sleep` → 速度过快会被封 IP
  - 医疗合规 → 只采公开说明书页面，不碰患者数据、不绕登录 → 采集前人工确认页面是公开说明书 → 合规是医疗场景红线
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

- 跑一下落地代码：`scrape_snapshot(Path("data/drug_cards.html"))` 返回「商品名 / 规格 / 厂家」三列的记录列表——与 cell 2.1 同一段解析逻辑，只是封装成函数（独立进程版是 `scripts/bs4_scraper.py`）
- 改一改落地代码：给 `bs4_scraper` 加 `robots.txt` 检查（提示：`urllib.robotparser.RobotFileParser().can_fetch("*", url)`，答案在 notebook 末 cell）

#### 四、扩展

> 边界说明：本篇讲数据采集。Scrapy 只到「读懂并写最小 Spider」；分布式爬虫（scrapy-redis）了解；数据分析留第 29 篇。

- 分布式爬虫（scrapy-redis）：多机共享调度队列，了解即可
- 数据分析：采集落地的 CSV 留第 29 篇 NumPy 与 Pandas
- robots 协议细节：`urllib.robotparser` 的 `can_fetch` / `crawl_delay`——按需查官方文档
- 限频与并发控制：`asyncio.Semaphore`、Scrapy 的 `AUTOTHROTTLE` / `DOWNLOAD_DELAY`
- 合规红线：医疗数据只采公开说明书，不碰患者数据、不绕登录

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| HTTP 请求 + CSS 选择器解析 | `BeautifulSoup(html, "lxml")` 要显式选解析器，lxml 更快；`select()` 由 Soup Sieve 提供 | Scrapy 是「框架不是库」：Spider / Item / Pipeline 三层，Twisted 异步内核 |
| `puppeteer` ↔ Playwright for Python | Playwright 用 `async_playwright()` + `page.goto` + 自动等待；浏览器二进制首次安装慢 | `urllib.robotparser` 解析 robots；`asyncio.Semaphore` 控制并发频率 |

- 小结：
  - 用 httpx + BeautifulSoup 抓静态页，用 Playwright 抓动态页
  - 用 Scrapy 做工程化采集：Spider 只写起点和 `parse`，Pipeline 负责去重
  - 抓之前先看 robots、限频，只采公开说明书

**产出物**：`scripts/bs4_scraper.py` + `scrapy_mini/` + `playwright_demo.py` + 示例 CSV

#### 六、面试核心问

**面试核心问 1：Scrapy 的架构由哪几部分组成？它和 requests + BeautifulSoup 的区别？**

- 💬 面试官：Scrapy 的架构由哪几部分组成？它和 requests + BeautifulSoup 的区别？
- ✅ 标准答案：Scrapy 由引擎、调度器、下载器、Spider、Item Pipeline 组成：Spider 只写 `start_urls` 和 `parse`，调度、去重、重试、并发由引擎包办；Pipeline 的 `process_item` 做去重等后处理，抛 `DropItem` 即丢弃。requests / httpx + BeautifulSoup 只是「取 HTML + 解析」，去重、重试、限频都要自己写
- 🎁 加分答案：Scrapy 是「框架不是库」——它给你一套完整的工程模板（调度 + 去重 + 重试 + 管道），手写爬虫迟早要重造这些轮子
- 🔧 真实案例：`scrapy crawl drugs` 的统计日志末尾有 `item_scraped_count`（通过管道条数）与 `item_dropped_count`（去重丢弃条数）

**面试核心问 2：什么情况需要 Playwright？代价是什么？**

- 💬 面试官：什么情况需要 Playwright？代价是什么？
- ✅ 标准答案：目标内容由 JS 在浏览器里渲染、`httpx` 直接请求拿到的 HTML 里元素是空的，就需要 Playwright：用真实浏览器打开页面，`wait_for_selector` 等元素出现再取文本。代价是浏览器二进制的体积与启动时间
- 🎁 加分答案：`sync_playwright` 是同步 API（notebook 里直接用），异步场景换 `async_playwright()` 配 asyncio；`wait_for_selector` 自动等元素出现（≈ `puppeteer` 的 `waitForSelector`）
- 🔧 真实案例：用 `httpx` 直接请求 JS 渲染的页面，拿到的 HTML 里目标元素是空的；Playwright 打开页面后 `wait_for_selector` 再取就能拿到商品名列表

**面试核心问 3：爬虫的合规边界是什么？医疗数据采集要注意什么？**

- 💬 面试官：爬虫的合规边界是什么？医疗数据采集要注意什么？
- ✅ 标准答案：先看 robots.txt 是否允许（`urllib.robotparser` 的 `can_fetch`），控制频率（`asyncio.Semaphore` + `sleep` / Scrapy 的 `DOWNLOAD_DELAY`），不绕登录、不抓非公开数据；医疗场景的红线是只采公开说明书页面、不碰患者数据——合规比技术选型更重要
- 🎁 加分答案：医疗数据采集的边界（只采公开说明书、不碰患者数据、不绕登录）比技术选型更重要，所以本篇先讲合规再讲技术
- 🔧 真实案例：爬取速度过快被目标站点封 IP，或者抓到了不该抓的患者数据——修正就是 `Semaphore` + `sleep` 限频、只采公开说明书页面

#### 七、参考

- Beautiful Soup 官方文档：https://www.crummy.com/software/BeautifulSoup/bs4/doc/
- Scrapy 官方文档「Overview」：https://docs.scrapy.org/en/latest/intro/overview.html
- Playwright for Python「Library」：https://playwright.dev/python/docs/library

> 🔖 这是「Python 学习路线」的第 28 篇。上一篇：《uvicorn、Nginx 与后台任务：部署与异步队列》；下一篇预告：《NumPy 与 Pandas：向量化、DataFrame 与 Jupyter》

---

### 第 29 篇：NumPy 与 Pandas：向量化、DataFrame 与 Jupyter

**副标题**：`ndarray` 的广播与 `DataFrame` 的 `groupby` 是 JS 没有的「列式思维」——以及 Jupyter 为什么是数据探索的默认环境

**学习目标**：能解释广播规则并用向量化替代循环；能用 `DataFrame` 做索引 / 切片 / `groupby` / `merge` / `pivot` / 缺失值处理；能在 notebook 里跑 pandas 并保存 CSV；能说出 polars / duckdb 的定位

**前置准备**：第 28 篇产出的 CSV；`numpy` / `pandas` / `matplotlib` / `ipykernel`；预计 3 小时；notebook：`labs/python/notebooks/29-numpy-pandas.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 C（工具篇）**

#### 一、开篇：终点图与问题

- 场景：有 1 万条药品价格 / 厂家 / 剂型数据，要按厂家统计均价、按剂型分组计数——Node 里你会用 `Array.prototype.reduce` 或 lodash，数据量一大就慢
- 你熟悉的代码：`rows.filter(r => r.price > 100).map(r => r.manufacturer)`、`Object.groupBy()`
- 本篇终点图：读完后 `scripts/analyze.py` 用 `pd.read_csv` 读入第 28 篇的 CSV、`dropna` 清洗、`groupby("manufacturer")["price"].agg(["mean", "count"])` 按厂家统计、`value_counts()` 按剂型计数，导出统计 JSON（1.4 产出物「药品数据清洗统计」）；JS 里对应 `rows.filter(...).map(...)` + `Object.groupBy()`
- 学习目标复述：① 解释广播规则并用向量化替代循环；② 用 `DataFrame` 做索引 / 切片 / `groupby` / `merge` / `pivot` / 缺失值处理；③ 在 notebook 里跑 pandas 并保存 CSV；④ 说出 polars / duckdb 的定位

#### 二、知识点 1：为什么 `arr.sum()` 比 `for` 循环快 50 倍？

##### 定义

- `ndarray` 是连续内存 + 单一 dtype，循环在 C 层做（`arr.sum()` 一次算完）——JS 的 `TypedArray` 只省了类型检查，没有「整段塞进 C 里算」这一层
- 为什么这样设计：NumPy 快是因为连续内存 + 单一 dtype + 向量化，循环在 C 层执行——省掉了 Python 层每步的类型检查和对象开销
- JS 对照：`Array.prototype.reduce` 求和 ↔ `arr.sum()`；`TypedArray` 只省类型检查，没有「整段下放 C 层」这一层

##### 基本使用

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

##### 高阶用法

- 条件过滤、条件替换、按轴聚合都用向量化表达式：`prices[prices > 100]`、`np.where(条件, 新值, 原值)`、`.sum(axis=0)`——替代 `for` + `if`
- 需要「按列 / 按行」聚合时用 `axis`：`axis=0` 跨行（沿列方向）、`axis=1` 跨列

```python
# notebook cell 2.1-高阶：条件过滤 / 条件替换 / 按轴聚合
import numpy as np

prices = np.array([120.0, 80.0, 45.5, 200.0])
print(prices[prices > 100])
print(np.where(prices > 100, 100.0, prices))
print(np.array([[1, 2], [3, 4]]).sum(axis=0))
```

- 输出：待 notebook 实际运行回填（预期 `[120. 200.]`；`[100.  80.   45.5 100. ]`；`[4 6]`）
- 🧪 试一试：把 `sum(axis=0)` 改成 `sum(axis=1)`，看结果怎么变

##### 注意事项

- 坑：`ndarray` 要求同质 dtype——把数字和字符串塞进同一个 `np.array`，整段会被提升成字符串 / `object`，向量化数值运算直接失效。修正：建数组时显式写 `dtype=np.float64`，混合类型先用 `astype` 转换

```python
import numpy as np

print(np.array([1, 2, 3]).dtype)                    # int64
print(np.array([1, 2, 3], dtype=np.float64).dtype)  # float64
```

##### 面试（简版）

- 考点：NumPy 为什么比 Python 循环快
- 答案：`ndarray` 是连续内存 + 单一 dtype，`arr.sum()` 这类操作把循环下放到 C 层一次算完；Python 的 `for` 循环每步都要做类型检查和对象开销
- 佐证代码：cell 2.1 对比 `for` 循环与 `arr.sum()` 的耗时（预期向量化快约 50 倍以上），`total_loop == total_vec` 打印 `True`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：广播是怎么把一个小数组铺成大数组的？

##### 定义

- 广播规则一句话「形状从右往左对齐，某一维是 1 或缺失就自动展开」——JS 没有广播，想乘列得先 `map` 再展开
- 为什么这样设计：广播让「小数组自动扩展到大数组的形状」不需要显式复制（不用先 `tile`），既不占额外内存，也省掉手写循环
- JS 对照：JS 没有广播——`prices.map(row => row.map((p, i) => p * markup[i]))` 就是 Python 里 `prices * markup` 的等价写法

##### 基本使用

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

##### 高阶用法

- `keepdims=True` / `[:, np.newaxis]` 显式保留长度为 1 的轴，让广播按你想要的方向对齐——做「每行减行均值」这类行内运算时必用
- 新轴加在左边还是右边，决定广播的是行还是列

```python
# notebook cell 2.2-高阶：用 keepdims / np.newaxis 显式对齐维度
import numpy as np

prices = np.array([[12.5, 18.0], [9.9, 15.0]])
row_mean = prices.mean(axis=1, keepdims=True)
print(row_mean)
print(prices - row_mean)
print(np.array([1, 2, 3])[:, np.newaxis] * np.array([10, 100]))
```

- 输出：待 notebook 实际运行回填（预期 `[[15.25] [12.45]]`；`[[-2.75  2.75] [-2.55  2.55]]`；`[[ 10 100] [ 20 200] [ 30 300]]`）
- 🧪 试一试：把 `keepdims=True` 去掉，看 `prices - row_mean` 是否报错（提示：不报错，但广播按最后一维对齐，结果会悄悄错）

##### 注意事项

- 坑：广播「从右往左对齐」只对最后一维生效——`(2, 2)` 的矩阵减去 `(2,)` 的数组，减的是列不是行；想按行减均值要 `prices.mean(axis=1, keepdims=True)`。修正：需要哪一维对齐就在哪一维上保留长度为 1 的轴（`keepdims=True` / `[:, np.newaxis]`）

##### 面试（简版）

- 考点：NumPy 的广播规则
- 答案：形状从右往左对齐，某一维是 1 或缺失就自动展开，不需要 `tile` / 复制；右端维度对不上抛 `ValueError: operands could not be broadcast together with shapes`
- 佐证代码：cell 2.2 的 `prices * markup` 输出 `[[12.5 19.8] [9.9 16.5]]`（第 2 列各乘 1.1）
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：`groupby` 和 SQL 的 `GROUP BY` 是一回事吗？

##### 定义

- `groupby` 是 split-apply-combine（先分桶、再每桶聚合、再拼回一张表）——`agg(["mean", "count"])` 就是 SQL 的 `SELECT manufacturer, AVG(price), COUNT(*) GROUP BY manufacturer`；`df.loc[mask, "price"]` 按标签改值、`df.iloc[3]` 按位置取第 4 行
- 为什么这样设计：Pandas 是列式思维——每列一个 dtype、有索引，这让「按列聚合」比「按行遍历」快得多
- JS 对照：`reduce` / `groupBy` ↔ `groupby().agg()`；JS 没有内建表结构，通常 `Array<Object>` + lodash

##### 基本使用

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

##### 高阶用法

- 命名聚合：`agg(avg_price=("price", "mean"), count=("price", "count"))` 给结果列起业务名，导出 JSON 时列名就是 API 字段
- 缺失值先处理再统计：`dropna(subset=[...])` 去掉缺价的行，或 `fillna(...)` 明确口径；多表用 `df.merge(..., how="left")`（对应 SQL LEFT JOIN）

```python
# notebook cell 2.3-高阶：命名聚合 + 缺失值处理 + 按剂型计数
import pandas as pd

df = pd.read_csv("data/drugs.csv")
df = df.dropna(subset=["price"])
summary = df.groupby("manufacturer").agg(
    avg_price=("price", "mean"),
    count=("price", "count"),
)
print(summary.round(2).head(2))
print(df["form"].value_counts().head(2))
```

- 输出：待 notebook 实际运行回填（预期前两个厂家各一行 `avg_price` / `count` 两列；随后前两种剂型的计数）
- 🧪 试一试：把 `dropna(subset=["price"])` 换成 `df["price"].fillna(df["price"].mean())`，看均价有没有被「补」出来的值拉偏

##### 注意事项

- 坑：`df.loc[3]` 与 `df.iloc[3]` 结果不同，因为索引不是 0..n-1 的 RangeIndex。修正：想按位置用 `iloc`，想按标签用 `loc`。原因：Pandas 的索引是数据的一部分，不等于行号

##### 面试（简版）

- 考点：Pandas 的 `groupby` 与 SQL `GROUP BY` 的关系、`loc` 与 `iloc` 的区别
- 答案：`groupby` 是 split-apply-combine，`agg(["mean", "count"])` 等价于 `SELECT manufacturer, AVG(price), COUNT(*) GROUP BY manufacturer`；`loc` 按标签、`iloc` 按位置
- 佐证代码：cell 2.3 先打印 `df.head(3)`，再打印每个厂家的 `mean` / `count` 两列统计表
- （完整答法见文末「面试核心问」）

#### 二、知识点 4：`df[...][...] = 100` 为什么不生效？

##### 定义

- `df[...][...]` 是两步取值，第二步改的是临时对象（副本）——pandas 3.0 起 Copy-on-Write 默认，链式赋值明确不生效；要改值就一次写清「哪一行、哪一列」：`df.loc[行条件, 列名] = 值`
- 为什么这样设计：CoW 让 `df[...]` 派生的中间对象与父表共享底层数据、只有真正写入才复制——既省内存，又让「改副本还是改原表」语义明确，链式赋值明确不生效
- JS 对照：JS 里 `rows[i].price = 100` 直接改对象；DataFrame 是列式结构，改值要写清「哪一行、哪一列」

##### 基本使用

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

##### 高阶用法

- 不想原地改表时用「函数式」写法：`df.assign(price=df["price"].clip(upper=100))` 返回新表、原表不动；`mask` / `where` 同理返回新对象
- 原地改表只保留给 `df.loc[行条件, 列名] = 值` 这一种写法

```python
# notebook cell 2.4-高阶：assign / mask 返回新对象，原表不动
import pandas as pd

df = pd.DataFrame({"name": ["阿莫西林胶囊", "布洛芬"], "price": [120.0, 80.0]})
capped = df.assign(price=df["price"].clip(upper=100))
print(capped["price"].tolist())
print(df["price"].tolist())
print(df["price"].mask(df["price"] > 100, 100).tolist())
```

- 输出：待 notebook 实际运行回填（预期 `[100.0, 80.0]`；原表仍是 `[120.0, 80.0]`；`mask` 结果 `[100.0, 80.0]`）
- 🧪 试一试：把 `clip(upper=100)` 改成 `clip(lower=100)`，看两条价格分别被改成多少

##### 注意事项

- 坑：`df[df["price"] > 100]["price"] = 100` 链式赋值，原 `df` 没变（旧版会 `SettingWithCopyWarning`，pandas 3.0 起 CoW 默认、链式赋值明确不生效）。修正：`df.loc[df["price"] > 100, "price"] = 100`。原因：中间结果是临时对象

##### 面试（简版）

- 考点：链式赋值为什么不生效、Copy-on-Write
- 答案：`df[...][...]` 是两步取值，第二步改的是临时副本；pandas 3.0 起 CoW 默认，链式赋值明确不生效，要改值就写 `df.loc[行条件, 列名] = 值`
- 佐证代码：cell 2.4 打印 `链式赋值后： [120.0, 80.0]`、`loc 赋值后： [100.0, 80.0]`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 百万行以上聚合 → 用向量化 / 内置聚合替代 `for` 循环 → `arr.sum()`、`df["price"].mean()` → 循环在 C 层执行，快一个数量级
  - 表格分组统计 → `groupby(...).agg(...)` → `df.groupby("manufacturer")["price"].agg(["mean", "count"])` → 列式存储按列聚合，比按行遍历快
  - 改列的值 → 单次 `.loc[行条件, 列名] = 值` → `df.loc[df["price"] > 100, "price"] = 100` → 链式赋值在 CoW 下不生效
  - 缺失值 → 先 `dropna` 再统计，或 `fillna` 明确口径 → `df.dropna(subset=["price"])` → 缺失值会把 `mean` 拉偏
  - 导出结果 → `to_dict` + `json.dumps(..., ensure_ascii=False)` → `out_path.write_text(json.dumps(..., ensure_ascii=False, indent=2), encoding="utf-8")` → 中文不转义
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

- 跑一下落地代码：`analyze(Path("data/drugs.csv"), Path("data/summary.json"))` 读入 CSV、`dropna(subset=["price"])` 清洗、按厂家算 `mean` / `count`、按剂型 `value_counts`，把结果写到 `data/summary.json`（`ensure_ascii=False`，中文不转义）
- 改一改落地代码：用 `df.merge` 把第 28 篇的 CSV 与一份「厂家 → 地区」映射表做左连接（提示：`how="left"`，与 SQL LEFT JOIN 对应，答案在 notebook 末 cell）

#### 四、扩展

> 边界说明：本篇讲数据处理。可视化留第 30 篇；RAG 的 Embedding 矩阵运算在阶段三用 NumPy 做余弦（降级路径）。

- 可视化（matplotlib）：留第 30 篇
- polars / duckdb：列式 DataFrame 与嵌入式 SQL 引擎，作了解——按需查官方文档
- RAG 的 Embedding 矩阵运算：阶段三用 NumPy 做余弦（降级路径）
- `merge` / `pivot_table`：`df.merge(..., how="left")` 对应 SQL LEFT JOIN——按需查 pandas 文档
- Jupyter `.ipynb` 入库但提交前清输出：与实验区约定一致

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 表格数据、过滤、分组聚合 | JS 没有内建表结构，通常 `Array<Object>` + lodash；Pandas 是「列式 + 索引」思维 | `ndarray` 同质连续内存 + 广播；释放 GIL（第 15 篇回指）所以 NumPy 计算是真并行 |
| `reduce` / `groupBy` ↔ `groupby().agg()` | `groupby` 是 split-apply-combine，延迟求值；比 UDF 快 | `loc` 标签切片两端包含，`iloc` 位置切片左闭右开；Copy-on-Write（pandas 3.0 默认） |

- 小结：
  - 用向量化替代循环，记住广播规则
  - 用 `loc` 按标签、`iloc` 按位置，赋值用单次 `.loc[行, 列]`
  - 用 `groupby` 做 split-apply-combine 聚合

**产出物**：`scripts/analyze.py`（1.4 产出物「药品数据清洗统计」）

#### 六、面试核心问

**面试核心问 1：NumPy 的广播是什么？为什么向量化比循环快？**

- 💬 面试官：NumPy 的广播是什么？为什么向量化比循环快？
- ✅ 标准答案：广播是 NumPy 的「形状对齐」规则：两个数组从右往左逐维比较，某一维相等、或其中一方是 1 / 缺失，就自动展开成相同形状，不需要显式复制。向量化快是因为 `ndarray` 是连续内存 + 单一 dtype，`arr.sum()` 这类操作把循环下放到 C 层一次算完，省掉了 Python 层的类型检查和对象开销
- 🎁 加分答案：广播不复制数据，`prices * markup` 返回新数组、原数组不变；释放 GIL（第 15 篇回指）所以 NumPy 计算是真并行
- 🔧 真实案例：cell 2.1 里 100 万行求和，`arr.sum()` 比 `for` 循环快约 50 倍以上，`total_loop == total_vec` 为 `True`；cell 2.2 的 `prices * markup` 输出 `[[12.5 19.8] [9.9 16.5]]`

**面试核心问 2：`loc` 和 `iloc` 的区别？链式赋值为什么不生效？**

- 💬 面试官：`loc` 和 `iloc` 的区别？链式赋值为什么不生效？
- ✅ 标准答案：`loc` 按标签（索引值）取，切片两端都包含；`iloc` 按位置取，切片左闭右开。链式赋值 `df[条件]["price"] = 100` 是两步取值，第二步改的是临时对象，原 `df` 不变；pandas 3.0 起 Copy-on-Write 默认，链式赋值明确不生效，要改值就一次写清 `df.loc[行条件, 列名] = 值`
- 🎁 加分答案：`df.loc[3]` 与 `df.iloc[3]` 结果可能不同，因为索引不是 0..n-1 的 RangeIndex——Pandas 的索引是数据的一部分，不等于行号
- 🔧 真实案例：cell 2.4 打印 `链式赋值后： [120.0, 80.0]`、`loc 赋值后： [100.0, 80.0]`；旧版会 `SettingWithCopyWarning`，pandas 3.0 起 CoW 默认

**面试核心问 3：Pandas 的 `groupby` 和 SQL 的 `GROUP BY` 有什么关系？polars 相比 Pandas 有什么优势？**

- 💬 面试官：Pandas 的 `groupby` 和 SQL 的 `GROUP BY` 有什么关系？polars 相比 Pandas 有什么优势？
- ✅ 标准答案：`groupby` 是 split-apply-combine：先分桶、再每桶聚合、再拼回一张表；`df.groupby("manufacturer")["price"].agg(["mean", "count"])` 就等价于 `SELECT manufacturer, AVG(price), COUNT(*) GROUP BY manufacturer`。polars 是列式 DataFrame（Rust 实现、多线程），API 上更强调惰性求值与表达式，适合大数据量
- 🎁 加分答案：Pandas 是「列式 + 索引」思维——每列一个 dtype、有索引，所以按列聚合比按行遍历快得多；polars / duckdb 作了解（duckdb 是嵌入式 SQL 引擎）
- 🔧 真实案例：cell 2.3 先打印 `df.head(3)` 的前 3 行原始列，再打印每个厂家的 `mean` / `count` 两列统计表

#### 七、参考

- NumPy 官方文档「Broadcasting」：https://numpy.org/doc/stable/user/basics.broadcasting.html
- pandas 官方文档「10 minutes to pandas」：https://pandas.pydata.org/docs/user_guide/10min.html
- pandas 官方文档「Group by」：https://pandas.pydata.org/docs/user_guide/groupby.html

> 🔖 这是「Python 学习路线」的第 29 篇。上一篇：《爬虫：httpx + BeautifulSoup、Scrapy 与 Playwright》；下一篇预告：《matplotlib 与 pyecharts：Python 侧数据可视化》

---

### 第 30 篇：matplotlib 与 pyecharts：Python 侧数据可视化

**副标题**：ECharts 的 Python 版叫 pyecharts——但 matplotlib 的「figure / axes」对象模型是前端图表库不教的那一课

**学习目标**：能用 matplotlib 画出折线 / 柱状 / 散点 / 饼图并解决中文乱码；能根据数据关系选图表类型；能用 pyecharts 生成交互 HTML；能说清 Python 侧可视化与前端可视化的分工

**前置准备**：第 29 篇 Pandas；`matplotlib` / `pyecharts`；预计 2 小时；notebook：`labs/python/notebooks/30-visualization.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 C（工具篇）**

#### 一、开篇：终点图与问题

- 场景：把第 29 篇的厂家统计表变成一张图——Node 里你会在前端用 ECharts（配置驱动：一个 option 对象）
- 你熟悉的代码：`echarts.init(el).setOption({ xAxis, series })`
- 本篇终点图：读完后 `scripts/plot_report.py` 能把第 29 篇的厂家统计表画成 Top 10 柱状图（`top10_manufacturers.png`），中文字体正常；同一份分析还能用 pyecharts 生成可交互的 HTML——对应 JS 里 `echarts.init(el).setOption(option)`
- 学习目标复述：① 用 matplotlib 画出折线 / 柱状 / 散点 / 饼图并解决中文乱码；② 根据数据关系选图表类型；③ 用 pyecharts 生成交互 HTML；④ 说清 Python 侧可视化与前端可视化的分工

#### 二、知识点 1：为什么画柱状图要写 `fig, ax = plt.subplots()` 而不是 `plt.bar()`

##### 定义

- `fig` 是整张画布、`ax` 是一个坐标系；所有绘制都调 `ax.bar(...)` / `ax.set_title(...)` 这类方法
- 为什么这样设计：一张图可以有多个子图、多个坐标系，对象模型让「在哪画」显式化；`pyplot` 只是维护「当前 figure」全局状态的快捷方式
- JS 对照：ECharts 里一个 `option` 对应一整张图（配置驱动）；matplotlib 的对象模型要求你拿着 `fig` / `ax` 逐笔调方法

##### 基本使用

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

- 输出：待 notebook 实际运行回填（预期打印 `已保存：top10_manufacturers.png`，notebook 里 `plt.imshow` 或 Cell 下方直接显示柱状图，中文标题与标签正常；不设 `rcParams["font.sans-serif"]` 则中文全方块，见本节「注意事项」）
- 一句话：matplotlib 是「对象驱动」——`fig` 是整张画布、`ax` 是一个坐标系，所有绘制都调 `ax.bar(...)` 这类方法；不用 `plt.bar(...)` 全局快捷方式，是因为 `pyplot` 维护「当前 figure」全局状态，多次画图会叠在一起（见「三、线上 / 生产环境最佳用法」避坑清单）
- 🧪 试一试：注释掉 `fig.tight_layout()`，看 x 轴厂家名字是否与轴线重叠（提示：`tight_layout` 自动调边距）

##### 高阶用法

- 一张 `fig` 放多个 `ax`（`plt.subplots(1, 2)` 返回数组），左边画横向条形图并排序、右边保留纵向柱状图——这就是「对象模型让在哪画显式化」的用法

```python
# notebook cell 2.1-高阶：一张画布两个坐标系
fig, axes = plt.subplots(1, 2, figsize=(12, 4))
top_sorted = top.sort_values()
axes[0].barh(top_sorted.index, top_sorted.values)
axes[0].set_title("横向条形图（已排序）")
axes[1].bar(top.index, top.values)
axes[1].set_title("纵向柱状图")
fig.tight_layout()
```

- 输出：待 notebook 实际运行回填（预期并排两张图：左图横向条形、按数量从少到多排列；右图纵向柱状，与 2.1 一致）
- 🧪 试一试：把 `plt.subplots(1, 2)` 改成 `plt.subplots(2, 1)`，看 `axes[0]` / `axes[1]` 是否变成上下排列

##### 注意事项

- 坑 1：柱状图中文显示方块。真实现象：标题和标签全是「□」。修正：`plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei"]; plt.rcParams["axes.unicode_minus"] = False`。原因：matplotlib 默认字体不含 CJK 字符

```python
# 错误：默认字体不含 CJK，中文显示方块
plt.rcParams["font.sans-serif"] = ["DejaVu Sans"]
# 正确：指定带中文字形的字体，并修掉负号显示问题
plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei"]
plt.rcParams["axes.unicode_minus"] = False
```

##### 面试（简版）

- 考点：matplotlib 的 `fig` / `ax` 对象模型与 `pyplot` 全局状态
- 答案：`fig` 是画布、`ax` 是坐标系，绘制都调 `ax` 的方法；`plt.bar()` 走 pyplot 的「当前 figure」全局状态，多次画图会叠在一起，脚本里应每次 `fig, ax = plt.subplots()` 新建
- 佐证代码：2.1 cell 的 `fig, ax = plt.subplots(figsize=(8, 5))` + `ax.bar(top.index, top.values)`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：折线、柱状、散点、饼图该按什么选

##### 定义

- 图表类型由数据关系决定：随时间变化用折线、比大小用柱状、两个变量的关系用散点、部分与整体用饼图
- 为什么这样设计：选型只看一句话——按「数据关系 → 图表」映射，不按「好看」选；分类多于 5 个就别用饼图，改柱状
- JS 对照：ECharts 里同一套选型原则对应 `series.type` 取 `line` / `bar` / `scatter` / `pie`

##### 基本使用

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

##### 高阶用法

- 柱状 + 折线混在同一张图：`ax.twinx()` 复制出第二条 y 轴，柱子和折线共用 x 轴——「药品数」和「均价」量纲不同也能画在一起

```python
# notebook cell 2.2-高阶：双 y 轴混合图
fig, ax = plt.subplots(figsize=(8, 4))
ax.bar(["1月", "2月", "3月"], [120, 150, 90], label="药品数")
ax.set_ylabel("药品数")
ax2 = ax.twinx()
ax2.plot(["1月", "2月", "3月"], [12.5, 14.0, 9.8], color="orange", marker="o", label="均价")
ax2.set_ylabel("均价（元）")
ax.set_title("柱状 + 折线（双 y 轴）")
fig.tight_layout()
```

- 输出：待 notebook 实际运行回填（预期一张图里柱状图与橙色折线共用 x 轴，左右各一条 y 轴）
- 🧪 试一试：把 `axes[2].pie` 那一行换成 `axes[2].barh(["胶囊", "片剂", "颗粒"], [3, 5, 2])`，对比饼图与横向条形的可读性

##### 注意事项

- 饼图分类多于 5 个可读性差，应改柱状图（见本节「一句话」）；另外 `plt.subplots(1, 3)` 的 `axes` 是数组，但单子图 `plt.subplots()` 返回的是单个 `Axes`，此时写 `axes[0]` 会报 `TypeError: 'Axes' object is not subscriptable`，要么按单对象用 `ax.bar(...)`，要么用 `plt.subplots(1, 1)` 明确拿到数组

##### 面试（简版）

- 考点：按数据关系选图表类型
- 答案：随时间用折线、比大小用柱状、看两变量关系用散点、看占比用饼图；分类多于 5 个不用饼图
- 佐证代码：2.2 cell 里 `axes[0].plot` / `axes[1].scatter` / `axes[2].pie` 三种图并排
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：怎么用 pyecharts 生成一份可交互的 HTML

##### 定义

- pyecharts 是 ECharts 的 Python 封装：链式调用 `Bar().add_xaxis().add_yaxis()`，最后 `render()` 写出一个内嵌 ECharts option 的 HTML 文件
- 为什么这样设计：为什么 Python 侧还要出图——分析阶段快速看结果、报告出静态图；产品级图表由前端做
- JS 对照：`bar.render("x.html")` 产出的就是前端 ECharts 用的那份 option JSON，区别只是由 Python 侧生成

##### 基本使用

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

##### 高阶用法

- 换图表类型只需换类：`Line` + `opts.TooltipOpts(trigger="axis")` 让悬停时整列联动，`is_smooth=True` 画平滑曲线

```python
# notebook cell 2.3-高阶：折线图 + 坐标轴联动提示
from pyecharts import options as opts
from pyecharts.charts import Line

line = (
    Line()
    .add_xaxis(["1月", "2月", "3月"])
    .add_yaxis("均价", [12.5, 14.0, 9.8], is_smooth=True)
    .set_global_opts(
        title_opts=opts.TitleOpts(title="月度均价趋势"),
        tooltip_opts=opts.TooltipOpts(trigger="axis"),
    )
)
line.render("price_trend_line.html")
print("已生成：price_trend_line.html")
```

- 输出：待 notebook 实际运行回填（预期打印 `已生成：price_trend_line.html`，浏览器打开是平滑折线图、悬停时整列显示提示）
- 🧪 试一试：把 `is_smooth=True` 删掉，对比折线是否变成折角

##### 注意事项

- 坑：`render()` 写出的 HTML 默认从 CDN 加载 `echarts.min.js`，离线环境打开是空白页——需要把 `echarts` 资源改为本地或内联；另外 `render_notebook()` 只在 notebook 环境有效，脚本里调用不会产出文件

##### 面试（简版）

- 考点：pyecharts 与前端 ECharts 的分工
- 答案：pyecharts 是 ECharts 的 Python 封装，链式调用后 `render` 出带 option 的 HTML，适合分析阶段与后端报告；产品级交互图表仍由前端 ECharts 负责
- 佐证代码：2.3 cell 的 `Bar().add_xaxis(...).add_yaxis(...).render("price_trend.html")`
- （完整答法见文末「面试核心问」）

#### 二、知识点 4：对象驱动和配置驱动到底差在哪

##### 定义

- matplotlib 是你逐笔调对象方法（`ax.bar` / `ax.set_title`）画出来；ECharts / pyecharts 是你交一份声明式配置（option JSON）让它画——心智方向相反
- 为什么这样设计：matplotlib 的对象模型把「画在哪、画什么」拆成 `fig` / `ax` / 绘图方法三层；ECharts 把整张图收进一个 option 对象交给渲染器一次画完——两种模型都为了可复用，只是显式化方向相反
- JS 对照：ECharts 的 `setOption({ xAxis, series })` 就是配置驱动；`bar.dump_options()` 返回的 JSON 可直接当 `setOption` 的入参

##### 基本使用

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

##### 高阶用法

- pyecharts 内部维护的就是一个 option dict：`bar.options` 能直接看顶层键，`dump_options_with_quotes()` 给出带引号的 JSON 字符串，可塞进 HTML 模板

```python
# notebook cell 2.4-高阶：直接看 pyecharts 维护的 option
print(type(bar.options).__name__)
print(list(bar.options)[:4])
print(bar.dump_options_with_quotes()[:120])
```

- 输出：待 notebook 实际运行回填（预期第一行 `dict`，第二行是 `xAxis` / `yAxis` / `series` 等 option 顶层键，第三行是带引号的 JSON 片段）
- 🧪 试一试：把 `list(bar.options)[:4]` 改成 `bar.options["series"]`，看里面每条 series 的结构

##### 注意事项

- 坑：ECharts 的 `setOption` 默认是「合并」而不是「替换」，多次 `setOption` 时上次没删掉的 `series` 会留在图上——要整张替换需传 `notMerge: true`；pyecharts 每次新建实例再 `render` 天然规避了这个问题

##### 面试（简版）

- 考点：对象驱动与配置驱动的差别、pyecharts 与前端 ECharts 的分工
- 答案：matplotlib 逐笔调 `fig` / `ax` 的方法；ECharts / pyecharts 交一份 option JSON 让渲染器画；`dump_options()` 证明两者产物同源
- 佐证代码：2.4 cell 打印 `json.loads(bar.dump_options())["series"][0]["data"]` 得到 `[1, 2]`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 在 notebook 里看分析图 → 用 OO 风格每次新建 figure → `fig, ax = plt.subplots(figsize=(8, 5))` → 避免 `plt.*` 全局状态把多张图叠在一起
  - 图表要显示中文 → 在脚本入口统一配字体 → `plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei"]` + `axes.unicode_minus = False` → 默认字体不含 CJK，标题和标签全是方块
  - 服务器 / CI 无显示环境保存图片 → 切 Agg 后端 → `matplotlib.use("Agg")` → 不依赖 GUI 后端也能 `savefig`
  - 图表导出前 → 自动调边距 → `fig.tight_layout()` → 长厂家名不遮挡轴线
  - 要交互图 → pyecharts `render("x.html")` → 产品级交互图表仍归前端 ECharts → Python 侧只服务分析阶段
- 避坑：`plt.plot()` 画了多次，所有线叠在同一张图上。修正：每次 `fig, ax = plt.subplots()` 新建，或 `plt.clf()`。原因：pyplot 维护「当前 figure」全局状态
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

- 跑一下落地代码：调用 `plot_top_manufacturers(Path("data/drugs.csv"), Path("top10_manufacturers.png"))` 后 `top10_manufacturers.png` 生成在脚本目录下，内容与 2.1 cell 的柱状图一致
- 改一改落地代码：把柱状图改成横向条形图并按数量排序（提示：`ax.barh` + `sort_values()`，答案在 notebook 末 cell）

#### 四、扩展

> 本篇讲 Python 侧出图。产品级图表由前端 ECharts / 生成式 UI 负责（阶段八）；前端专题「可视化」讲设计原则，本篇不重复。

- Streamlit / Gradio：「Python 写 UI」的交互式看板框架，留阶段六按需
- 边界：本篇只出静态图与 HTML，不涉及前端页面集成
- seaborn / plotly：前者是 matplotlib 之上的统计图封装，后者也能出交互 HTML，需要时查官方文档
- 图表设计原则：颜色、坐标轴、标注规范看前端专题「可视化」，本篇只管「怎么画出来」

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 柱状 / 折线 / 散点 / 饼图的选型原则 | ECharts 是配置驱动（option 对象）；matplotlib 是对象驱动（`fig` / `ax`） | `pyplot` 全局状态是便捷也是坑；OO 风格（`fig, ax = plt.subplots()`）适合可复用脚本 |
| pyecharts ≈ ECharts 的 Python 封装 | pyecharts 适合「后端出图」，产品级图表仍由前端 ECharts 负责 | 中文字体要手动配置 `rcParams["font.sans-serif"]`，否则显示方块 |

- 小结：
  - 用 `fig, ax = plt.subplots()` 的 OO 风格画图，中文字体手动配 `rcParams`
  - 用 pyecharts 链式调用生成可嵌前端的 HTML
  - 记住产品级图表由前端 ECharts 负责，Python 侧只出分析图

**产出物**：`scripts/plot_report.py`（4 张静态图 + 1 个 pyecharts HTML）

#### 六、面试核心问

**面试核心问 1：matplotlib 的 figure 和 axes 是什么关系？`pyplot` 全局状态有什么问题？**

- 💬 面试官：matplotlib 的 figure 和 axes 是什么关系？`pyplot` 全局状态有什么问题？
- ✅ 标准答案：`fig` 是整张画布，`ax` 是画布上的一个坐标系，绘制和标题 / 轴标签都调 `ax` 的方法；一张 `fig` 可以有多个 `ax`（`plt.subplots(1, 3)` 就是三个）。`pyplot` 维护「当前 figure」的全局状态，`plt.plot()` 连续调用会叠在同一张图上，脚本里应每次 `fig, ax = plt.subplots()` 新建。
- 🎁 加分答案：对象模型让「在哪画」显式化，落地代码用 OO 风格 + `matplotlib.use("Agg")` 在无显示环境也能保存，正说明它适合可复用脚本。
- 🔧 真实案例：`plt.plot()` 画了多次所有线叠在同一张图上，修正为每次 `plt.subplots()` 新建或 `plt.clf()`。

**面试核心问 2：数据可视化中怎么选择图表类型？举一个「用错图」的例子。**

- 💬 面试官：数据可视化中怎么选择图表类型？举一个「用错图」的例子。
- ✅ 标准答案：随时间变化用折线、比大小用柱状、看两变量关系用散点、看占比用饼图。用错图的例子：把 10 个厂家的药品数做成饼图，扇区太多分不清谁多谁少，应改柱状图（分类多于 5 个就别用饼图）。
- 🎁 加分答案：2.2 cell 用 `plt.subplots(1, 3)` 把折线 / 散点 / 饼图并排画出来，同一份数据可以直接对比不同图形的可读性。
- 🔧 真实案例：2.2 的试一试把 `axes[2].pie(...)` 换成 `axes[2].bar(...)` 后，扇区变成可比较的柱子。

**面试核心问 3：pyecharts 和前端直接用 ECharts 有什么分工？**

- 💬 面试官：pyecharts 和前端直接用 ECharts 有什么分工？
- ✅ 标准答案：pyecharts 是 ECharts 的 Python 封装，链式调用后 `render()` 出带 option JSON 的 HTML，适合分析阶段看结果和后端出报告；产品级交互图表由前端 ECharts 负责，因为它要接页面状态、事件和生成式 UI。
- 🎁 加分答案：`bar.dump_options()` 返回的就是 ECharts 的 option JSON，说明两边产物同源，Python 侧只是生成器。
- 🔧 真实案例：2.4 cell 打印 `json.loads(bar.dump_options())["series"][0]["data"]` 得到 `[1, 2]`。

#### 七、参考

- matplotlib 官方文档「Quick start guide」：https://matplotlib.org/stable/users/explain/quick_start.html
- pyecharts GitHub README：https://github.com/pyecharts/pyecharts
- pyecharts 官方文档：https://pyecharts.org/#/zh-cn/intro

> 🔖 这是「Python 学习路线」的第 30 篇。上一篇：《NumPy 与 Pandas：向量化、DataFrame 与 Jupyter》；下一篇预告：《工程化深化：pyproject、pre-commit、CI 与打包发布》

---

### 第 31 篇：工程化深化：pyproject、pre-commit、CI 与打包发布

**副标题**：第 01 篇装好了工具链，本篇回答「怎么让它自动跑」——pre-commit 守本地、GitHub Actions 守远端、`uv build` 守发布

**学习目标**：能配置依赖分组与 `uv.lock` 提交策略；能写 `.pre-commit-config.yaml`（ruff + ruff-format）；能写一个 Python CI 工作流（lint → type → test）；能用 `uv build` 构建 wheel 并通过 `uv tool install .` 本地安装验证

**前置准备**：第 01 篇工具链、第 32 篇 pytest（建议学习顺序 32 → 31，写作编号不变）；预计 2.5 小时；实验目录 `labs/python/`（全系列共用）；notebook：`labs/python/notebooks/31-packaging-ci.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 C（工具篇）**

#### 一、开篇：终点图与问题

- 场景：提交前自动 lint、推送后自动测试、打一个别人能 `npm install` 的包——Node 里你会 husky + lint-staged + GitHub Actions + `npm publish`
- 你熟悉的代码：`.husky/pre-commit`、`.github/workflows/ci.yml`、`npm publish`
- 本篇终点图：读完后 `labs/python/packaging/druglabel/` 这个独立小包配好 `.pre-commit-config.yaml` + `.github/workflows/ci.yml` + `py.typed`，`uv build` 产出可安装的 wheel、`uv tool install .` 能把 `druglabel` 命令装成全局 CLI——对应 JS 里 husky + lint-staged + GitHub Actions + `npm publish`
- 学习目标复述：① 配置依赖分组与 `uv.lock` 提交策略；② 写 `.pre-commit-config.yaml`（ruff + ruff-format）；③ 写一个 Python CI 工作流（lint → type → test）；④ 用 `uv build` 构建 wheel 并通过 `uv tool install .` 本地安装验证

#### 二、知识点 1：运行依赖和开发依赖怎么分组，`uv.lock` 为什么要提交

##### 定义

- `[project].dependencies` 是运行时依赖（≈ `dependencies`），`[dependency-groups].dev` 是开发依赖（≈ `devDependencies`）——`uv add --dev` 写进后者；`uv.lock` 锁定整棵依赖树
- 为什么这样设计：运行时依赖与开发依赖分开，生产环境只装前者；`uv.lock` 锁定整棵依赖树，必须进版本库，CI 里用 `uv sync --frozen` 只按它安装、不重新解析
- JS 对照：`package.json` 的 `dependencies` / `devDependencies` 对应两个分组，`package-lock.json` / `pnpm-lock.yaml` 对应 `uv.lock`

##### 基本使用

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
- 一句话：`[project].dependencies` 是运行时依赖（≈ `dependencies`），`[dependency-groups].dev` 是开发依赖（≈ `devDependencies`）——`uv add --dev` 写进后者；`uv.lock` 锁定整棵依赖树，必须进版本库，CI 里用 `uv sync --frozen` 只按它安装、不重新解析（见「知识点 4」的注意事项）
- 🧪 试一试：把 `uv.lock` 改名后运行 `uv sync --frozen`，看报错提示（提示：`--frozen` 要求锁文件存在且与 `pyproject.toml` 一致）

##### 高阶用法

- 锁文件本身就是 TOML，可以直接用 `tomllib` 读：`[[package]]` 数组里每一行是一个被锁定的包，`uv lock --check` 则是 CI 里验证「pyproject 改了但没重新锁」的那一步

```python
# notebook cell 2.1-高阶：直接读 uv.lock 看锁定了什么
import tomllib
from pathlib import Path

lock = tomllib.loads(Path("uv.lock").read_text(encoding="utf-8"))
print(lock["version"], len(lock["package"]))
print([p["name"] for p in lock["package"]][:5])
```

- 输出：待 notebook 实际运行回填（预期第一行打印锁文件格式版本 `1` 与锁定包的数量；第二行列出前 5 个包名，含项目自身 `druglabel`）
- 🧪 试一试：把 `uv add --dev ruff` 改成 `uv add ruff` 再跑一次 `uv lock --check`，看锁文件与 `pyproject.toml` 是否还一致

##### 注意事项

- 坑：`uv.lock` 与 `pyproject.toml` 不一致（改过依赖却忘了重新锁）时，`uv sync --frozen` 会直接失败而不是偷偷帮你重新解析。修正：改依赖后先 `uv lock`，再把 `pyproject.toml` 和 `uv.lock` 一起提交

##### 面试（简版）

- 考点：依赖分组与锁文件提交策略
- 答案：`[project].dependencies` 是运行依赖、`[dependency-groups].dev` 是开发依赖（≈ `devDependencies`）；`uv.lock` 锁定整棵依赖树必须提交，CI 用 `uv sync --frozen` 按锁文件安装
- 佐证代码：2.1 cell 读 `cfg["dependency-groups"]["dev"]` 与 `cfg["project"]["dependencies"]` 分别打印两组依赖
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：怎么在提交前自动跑 ruff 并自动修复

##### 定义

- `.pre-commit-config.yaml` 声明要用的仓库和 hook，`pre-commit install` 把钩子装进 `.git/hooks/pre-commit`，之后每次 `git commit` 前自动跑
- 为什么这样设计：`.pre-commit-config.yaml` 一个文件里同时做了 husky（钩子）+ lint-staged（只查暂存区文件）两件事，且每个 hook 都在自己隔离的环境里跑
- JS 对照：husky 负责钩子、lint-staged 负责只检查暂存区文件，pre-commit 把两件事合到一个框架里

##### 基本使用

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

##### 高阶用法

- 不想等下一次提交才验证时，可以手动全量跑或只跑某个 hook / 某几个文件；`pre-commit` 只在 `git commit` 时查暂存区文件，手动命令能提前暴露问题

```bash
# notebook cell 2.2-高阶：手动全量检查 / 只查指定文件
uv run pre-commit run --all-files
uv run pre-commit run ruff --files src/druglabel/clean.py
```

- 输出：待终端验证（不是 notebook cell 输出）。第一条对仓库里所有被跟踪文件跑全部 hook，第二条只对 `src/druglabel/clean.py` 跑 `ruff`；每条都打印 hook 名与 `Passed` / `Failed`
- 🧪 试一试：在 `.pre-commit-config.yaml` 里加一个 `ruff-format` 的 `args: [--diff]`，看它是否只打印 diff 而不改写文件

##### 注意事项

- 坑：`pre-commit install` 后第一次提交才去拉 hook 的隔离环境，网络不通或离线时会直接失败；另外 `git commit --no-verify` 能跳过钩子，只应在紧急情况下用，否则本地守门就形同虚设

##### 面试（简版）

- 考点：pre-commit 与 husky + lint-staged 的对应关系
- 答案：`.pre-commit-config.yaml` 一个文件同时做钩子和暂存区检查，每个 hook 跑在隔离环境里；`args: [--fix]` 让 ruff 自动修，修不了的才阻断提交
- 佐证代码：`.pre-commit-config.yaml` 里 `ruff`（`args: [--fix]`）+ `ruff-format` 两个 hook
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：怎么让包变成能安装的命令行工具并让下游认到类型

##### 定义

- `[project.scripts]` 声明「命令行命令 `druglabel` 指向 `druglabel.cli:app`」（≈ `package.json` 的 `bin`）；`py.typed` 是空文件标记「本包带行内类型」
- 为什么这样设计：为什么需要 `py.typed`——Python 包默认不承诺「类型是稳定的」，标记后下游才敢依赖
- JS 对照：`package.json` 的 `bin` 字段声明可执行命令；`types` 字段声明类型入口

##### 基本使用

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
- 一句话：`[project.scripts]` 声明「命令行命令 `druglabel` 指向 `druglabel.cli:app`」（≈ `package.json` 的 `bin`）；`py.typed` 是空文件标记「本包带行内类型」，没有它下游 mypy 会忽略本包注解（见本节「注意事项」）
- 🧪 试一试：在包目录里运行 `uv build`，看 `dist/` 里是否同时生成 `.whl` 与 `.tar.gz`（提示：uv 先构建 sdist 再从 sdist 构建 wheel）

##### 高阶用法

- 构建后在隔离环境里装一次，验证入口点真的能跑——`uv tool install .` 把当前项目装成全局 CLI，`--force` 覆盖已装版本，`--editable` 边改边试

```bash
# notebook cell 2.3-高阶：构建 + 本地安装验证入口点
uv build
uv tool install . --force
druglabel --help
```

- 输出：待终端验证（不是 notebook cell 输出）。`uv build` 在 `dist/` 生成 `.whl` 与 `.tar.gz`；`uv tool install . --force` 把包装进独立工具环境；`druglabel --help` 打印由 `druglabel.cli:app` 提供的命令帮助
- 🧪 试一试：用 `uv tool uninstall druglabel` 卸掉后再执行 `druglabel --help`，看系统是否报找不到命令

##### 注意事项

- 坑 1：发布后下游项目 `mypy` 报 `Module has no attribute`，因为包里没有 `py.typed`。修正：包目录下建 `py.typed` 空文件 + 确认 build backend 包含它。原因：PEP 561 规定类型检查器只对带 `py.typed` 的包读取行内类型

##### 面试（简版）

- 考点：`py.typed` 的作用与 `[project.scripts]` 入口点
- 答案：`py.typed` 是空文件标记「本包带行内类型」，没有它下游 mypy 会忽略本包注解（PEP 561）；`[project.scripts]` 声明命令行命令到模块属性的映射，构建后写进 `entry_points.txt`
- 佐证代码：2.3 cell 用 `zipfile` 在 wheel 里找到 `entry_points.txt` 与 `py.typed`
- （完整答法见文末「面试核心问」）

#### 二、知识点 4：CI 上为什么要先 `uv sync --frozen` 再按 lint → format → type → test 跑

##### 定义

- CI 工作流就是 `checkout` → 装 uv → `uv sync --frozen` → `ruff` → `mypy` → `pytest`，每一步都是「同一套本地命令」，CI 只是换个地方跑
- 为什么这样设计：为什么 CI 顺序是 lint → type → test——前两步快、失败早，不浪费测试时间
- JS 对照：GitHub Actions 里 `npm ci` + `npm run lint` / `npm run typecheck` / `npm test` 的对应关系

##### 基本使用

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
- 🧪 试一试：把 `uv sync --frozen` 改成 `uv sync`，想想 CI 上锁文件被静默改写的风险是什么（提示：见本节「注意事项」）

##### 高阶用法

- 把 lint 和 test 拆成两个并行 job：反馈更快，且 lint 挂了也能同时看到测试结果——想保留先后顺序就加 `needs: lint`

```yaml
# notebook cell 2.4-高阶：lint 与 test 拆成并行 job
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: astral-sh/setup-uv@v5
      - run: uv sync --frozen
      - run: uv run ruff check . && uv run ruff format --check .
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: astral-sh/setup-uv@v5
      - run: uv sync --frozen
      - run: uv run mypy src && uv run pytest --cov=druglabel
```

- 输出：待终端验证（不是 notebook cell 输出）。Actions 里出现 `lint` 与 `test` 两个并行 job，两个都绿才算通过
- 🧪 试一试：给 `test` job 加上 `needs: lint`，看它是否变成等 `lint` 通过后才开始

##### 注意事项

- 坑 2：CI 里 `uv sync` 没加 `--frozen`，lock 文件被重新解析导致构建不可复现。修正：`uv sync --frozen`。原因：CI 应该只按锁文件安装

##### 面试（简版）

- 考点：Python 项目 CI 的步骤与顺序
- 答案：`uv sync --frozen` 先按锁文件装依赖，再按 lint → format → type → test 顺序跑，前两步快、失败早；每步都是同一套本地命令
- 佐证代码：ci.yml 里 `uv sync --frozen` 后的 `ruff check` / `ruff format --check` / `mypy src` / `pytest --cov=druglabel`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 本地提交前 → 钩子拦下 lint 问题 → `.pre-commit-config.yaml` + `uv run pre-commit install` → 问题在提交前暴露，不污染远端历史
  - CI 装依赖 → 只按锁文件安装 → `uv sync --frozen` → 构建可复现，锁文件不会被静默改写
  - CI 步骤顺序 → 快的先跑 → `ruff check` → `ruff format --check` → `mypy` → `pytest` → 失败早、不浪费测试机时间
  - 发布前验证 → 构建 + 本地安装 → `uv build` + `uv tool install .` → 确认 wheel 里带 `entry_points.txt` 与 `py.typed`、命令能跑
  - 下游项目 → 依赖行内类型 → 包里放 `py.typed` 空文件 → 没有它 mypy 会忽略本包注解（PEP 561）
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

- 跑一下落地代码：推送分支后在仓库 Actions 页看到 `ci` 工作流依次跑完 checkout → setup-uv → sync → ruff → format → mypy → pytest，全部通过；本地用同一串命令 `uv sync --frozen && uv run ruff check . && uv run mypy src && uv run pytest --cov=druglabel` 也能复现
- 改一改落地代码：给 CI 加一个 Python 3.14 矩阵，观察 mypy 是否报新问题（提示：`strategy.matrix.python-version: ["3.13", "3.14"]`，答案在 notebook 末 cell）

#### 四、扩展

> 本篇讲 CI 与打包。语义化版本与 CHANGELOG 自动化不展开；私有 PyPI / 公司镜像只提一句。

- 边界：发布到 PyPI 只演示到 `--repository testpypi` 或本地安装；本篇的打包对象是这个独立小包，不是 `labs/python/` 学习项目本身（它无 `src/`、无 `[build-system]`，不打包）
- 语义化版本与 CHANGELOG 自动化：版本号规则与发布流程留按需查，本篇不展开
- 私有 PyPI / 公司镜像：`[[tool.uv.index]]` 配置内网源，留按需查 uv 官方文档
- PEP 561 / PEP 517：`py.typed` 与 build backend 的规范原文，需要时读 https://peps.python.org/pep-0561/
- GitHub Actions 矩阵与缓存：`strategy.matrix`、`setup-uv` 的 `enable-cache`，留按需查 Actions 文档

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 锁文件提交、CI 三步（lint → type → test）、入口点 | husky 管钩子、lint-staged 管暂存区；pre-commit 框架两件事一起做，且为每个 hook 建隔离环境 | `py.typed` 标记「本包带类型」，否则 mypy 对下游忽略注解（PEP 561） |
| `bin` 字段 ↔ `[project.scripts]` | `uv build` 先构建 sdist 再从 sdist 构建 wheel；uv 0.12+ 默认 build backend 是 `uv_build` | `uv tool install .` 把当前项目装成全局 CLI（≈ `npm link` 的正式版） |

- 小结：
  - 用 `[project].dependencies` 与 `[dependency-groups].dev` 分组依赖，并把 `uv.lock` 提交进版本库
  - 用 `.pre-commit-config.yaml` 配好 ruff + ruff-format，在提交前自动拦截与修复
  - 用 `uv sync --frozen` 跑 CI 三步，发布时带 `py.typed` 与 `[project.scripts]`

**产出物**：`labs/python/packaging/druglabel/` 独立小包的完整工程化配置（pre-commit + CI + `py.typed` + 构建产物）

#### 六、面试核心问

**面试核心问 1：`pyproject.toml` 的依赖分组和 `requirements.txt` 有什么区别？`uv.lock` 为什么要提交？**

- 💬 面试官：`pyproject.toml` 的依赖分组和 `requirements.txt` 有什么区别？`uv.lock` 为什么要提交？
- ✅ 标准答案：`pyproject.toml` 把依赖分成 `[project].dependencies`（运行时）和 `[dependency-groups].dev`（开发）两组，一个文件里同时声明项目元数据和依赖，不像 `requirements.txt` 只能平铺一份；`uv.lock` 锁定整棵依赖树，提交后任何机器执行 `uv sync --frozen` 都装出同一套版本，构建可复现。
- 🎁 加分答案：CI 里用 `uv sync --frozen` 只按锁文件安装、不重新解析；改依赖后先 `uv lock`，再把 `pyproject.toml` 与 `uv.lock` 一起提交。
- 🔧 真实案例：CI 里 `uv sync` 没加 `--frozen`，lock 文件被重新解析导致构建不可复现。

**面试核心问 2：`py.typed` 文件的作用是什么？**

- 💬 面试官：`py.typed` 文件的作用是什么？
- ✅ 标准答案：`py.typed` 是包根目录下的空文件，按 PEP 561 标记「本包带行内类型注解」；没有它，下游项目跑 mypy 时会忽略这个包的类型注解，把导入当 `Any` 处理。
- 🎁 加分答案：Python 包默认不承诺「类型是稳定的」，加上 `py.typed` 相当于对外承诺类型接口可用；配合 `[project.scripts]` 与 `[build-system]`，包才是一个完整可安装、可被类型检查的产物。
- 🔧 真实案例：发布后下游项目 `mypy` 报 `Module has no attribute`，因为包里没有 `py.typed`；补上 `py.typed` 空文件后恢复。

**面试核心问 3：Python 项目的 CI 通常包含哪些步骤？和前端 CI 有什么对应关系？**

- 💬 面试官：Python 项目的 CI 通常包含哪些步骤？和前端 CI 有什么对应关系？
- ✅ 标准答案：先 `actions/checkout` + `astral-sh/setup-uv` 装环境，再 `uv sync --frozen` 按锁文件装依赖，然后依次 `ruff check` → `ruff format --check` → `mypy src` → `pytest --cov=druglabel`。前端对应的是 `npm ci` → eslint → prettier --check → tsc → vitest。
- 🎁 加分答案：顺序固定 lint → format → type → test，前两步最快、失败最早，不浪费测试机时间；每步都是同一套本地命令，CI 只是换个地方跑，所以本地跑得通是前提。
- 🔧 真实案例：本地跑 `uv sync --frozen && uv run ruff check . && uv run mypy src && uv run pytest --cov=druglabel` 全绿后，推送分支在 Actions 里各 step 依次通过。

#### 七、参考

- uv 官方文档「Projects / Build」：https://docs.astral.sh/uv/concepts/projects/build/
- uv 官方文档「Tools」：https://docs.astral.sh/uv/concepts/tools/
- pre-commit 官方文档：https://pre-commit.com/

> 🔖 这是「Python 学习路线」的第 31 篇。上一篇：《matplotlib 与 pyecharts：Python 侧数据可视化》；下一篇预告：《pytest：fixture、parametrize、mock 与异步测试》

---

### 第 32 篇：pytest：fixture、parametrize、mock 与异步测试

**副标题**：Vitest 的 `beforeEach` 在 pytest 里叫 fixture，但 fixture 是「按名字注入、带作用域、可组合」的——以及 `assert` 被重写成「能告诉你差在哪」的魔法

**学习目标**：能写 fixture（function / session 作用域、`conftest.py`、`yield` 清理）；能用 `parametrize` 做数据驱动；能用 `monkeypatch` / `pytest-mock` 打桩；能测 `async` 函数与 FastAPI 接口（`TestClient` / `httpx.AsyncClient`）；能读覆盖率报告

**前置准备**：第 08 篇异常、第 18 篇 async、第 23 篇 FastAPI；`pytest` / `pytest-asyncio` / `pytest-cov` / `pytest-mock` / `httpx`；预计 3 小时；notebook：`labs/python/notebooks/32-pytest.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 A（可迁移概念）**

#### 一、开篇：终点图与问题

- 场景：给 `clean_lines` 和 `/drugs` 写测试——Node 里你会 vitest 的 `beforeEach` / `afterEach`、`it.each`、`vi.mock`、`describe`
- 你熟悉的代码：`beforeEach(() => { db = createDb() })`、`it.each([[1, 2]])("...", (a, b) => {})`、`vi.spyOn(module, "fn")`
- 本篇终点图：读完后 `labs/python/tests/` 里有 fixture / parametrize / mock / 异步接口四组测试，`uv run pytest --cov=druglabel --cov-report=term-missing` 能出覆盖率报告——对应 JS 里 vitest 的 `beforeEach` / `it.each` / `vi.mock` 与 `--coverage`
- 学习目标复述：① 写 fixture（function / session 作用域、`conftest.py`、`yield` 清理）；② 用 `parametrize` 做数据驱动；③ 用 `monkeypatch` / `pytest-mock` 打桩；④ 测 `async` 函数与 FastAPI 接口（`TestClient` / `httpx.AsyncClient`）；⑤ 读覆盖率报告

#### 二、知识点 1：测试里的「准备工作」怎么写，为什么 fixture 按参数名自动注入

##### 定义

- fixture 写在测试函数参数名里就自动注入；`scope="session"` 整个会话只建一次、`scope="function"` 每个测试一次；`yield` 之前是准备、之后是清理；`conftest.py` 里的 fixture 不用 import 就能给同目录所有测试用
- 为什么这样设计：为什么 fixture 是「按名注入」——依赖关系直接从测试函数签名读出来，和 FastAPI 的 `Depends` 是同一思路
- JS 对照：≈ `beforeEach` / `afterEach`，但不需要手动调用，靠参数名注入；`conftest.py` 对应全局 setup 文件

##### 基本使用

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

##### 高阶用法

- fixture 可以互相依赖：声明参数 `cleaned(raw_lines)` 就完成了「准备 → 清洗」的组合，pytest 按依赖顺序先建 `raw_lines` 再建 `cleaned`

```python
# notebook cell 2.1-高阶：fixture 组合
import pytest


@pytest.fixture
def raw_lines() -> list[str]:
    return ["  阿莫西林 ", "", "  布洛芬  "]


@pytest.fixture
def cleaned(raw_lines: list[str]) -> list[str]:
    return [line.strip() for line in raw_lines if line.strip()]


def test_cleaned(cleaned: list[str]) -> None:
    assert cleaned == ["阿莫西林", "布洛芬"]
```

- 输出：待 notebook 实际运行回填（预期用例通过：`cleaned` 依赖 `raw_lines`，pytest 自动按依赖顺序构建，测试函数只声明 `cleaned` 一个参数）
- 🧪 试一试：把 `cleaned` 的参数 `raw_lines` 删掉，看报错是 `fixture 'raw_lines' not found` 还是别的

##### 注意事项

- 坑：`yield` 之后才是清理阶段——写成 `return` 就不会有清理；另外 `scope="session"` 的 fixture 只建一次，里面的可变对象（列表、连接）会被所有测试共享，测试之间会互相污染。修正：要清理就用 `yield`，要隔离就用 `scope="function"`（默认）

##### 面试（简版）

- 考点：fixture 的作用域与 `yield` 清理
- 答案：fixture 按参数名自动注入，`scope="session"` 整个会话一次、`scope="function"` 每个测试一次；`yield` 之前准备、之后清理
- 佐证代码：2.1 cell 的 `@pytest.fixture(scope="session")` + `yield conn` / `print("关闭连接")`
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：同一份逻辑要测多组输入，怎么不复制粘贴测试函数

##### 定义

- `parametrize` 把一组组输入展开成多条用例（≈ `it.each`），报告里按参数组合命名；`assert x == y` 看着和普通断言一样，机制是 pytest 导入测试模块时重写 AST，失败时能打出两边 diff
- 为什么这样设计：为什么 assert 重写可行——pytest 在导入时改写测试模块的 AST，把 `assert` 变成带 introspection 的代码；Python 可以「改写模块导入过程」，JS 做不到
- JS 对照：`it.each([[1, 2]])("...", (a, b) => {})` ↔ `@pytest.mark.parametrize`；`expect(a).toBe(b)` 的 matcher 链 ↔ assert 重写（能力相同、机制不同）

##### 基本使用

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

##### 高阶用法

- 用 `pytest.param(..., id=...)` 给每组参数起可读名字，用 `marks=pytest.mark.xfail` 标出已知会失败的组合，报告里直接看出是哪一组挂了

```python
# notebook cell 2.2-高阶：给参数组合命名并标记已知失败
@pytest.mark.parametrize(
    ("upper", "expected"),
    [
        pytest.param(False, ["阿莫西林", "布洛芬"], id="原样"),
        pytest.param(True, ["阿莫西林", "布洛芬"], id="大写", marks=pytest.mark.xfail),
    ],
)
def test_clean_lines(upper: bool, expected: list[str]) -> None:
    assert clean_lines(["  阿莫西林 ", "", "  布洛芬  "], upper=upper) == expected
```

- 输出：待 notebook 实际运行回填（预期报告里两条用例显示为 `test_clean_lines[原样]` 与 `test_clean_lines[大写]`，后者标记为 `xfailed`——大写期望值不匹配，被记为预期失败）
- 🧪 试一试：把 `marks=pytest.mark.xfail` 删掉，看这一组变成 `FAILED` 且 diff 里哪一项标了 `-` / `+`

##### 注意事项

- 坑：`assert` 重写只发生在 pytest 导入测试模块时——把同一段代码贴进 notebook 直接跑，失败时只有裸 `AssertionError`，看不到 `+` / `-` 的 diff；要看 diff 必须用 `pytest` 跑

##### 面试（简版）

- 考点：`parametrize` 数据驱动与 `assert` 重写
- 答案：`parametrize` 把多组输入展开成多条用例并按参数命名；`assert` 在 pytest 导入模块时被重写 AST，失败时打印两边值的 diff
- 佐证代码：2.2 cell 的 `@pytest.mark.parametrize(("upper", "expected"), [...])` 展开两条用例
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：外部依赖怎么替换，mock 应该打在哪一层

##### 定义

- `monkeypatch.setattr("模块路径.函数名", 替身)` 在测试期间临时替换属性、测试结束自动还原；`pytest-mock` 的 `mocker.patch` 是 `unittest.mock.patch` 的 fixture 包装
- 为什么这样设计：该打桩的是 HTTP / DB / 时间这类边界，不是内部函数——内部实现会变，边界不会
- JS 对照：`vi.spyOn` / `vi.mock`；`monkeypatch.setattr` 用完自动还原

##### 基本使用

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
- 一句话：`monkeypatch.setattr("模块路径.函数名", 替身)` 在测试期间临时替换属性、测试结束自动还原（≈ `vi.spyOn` / `vi.mock`）；`pytest-mock` 的 `mocker.patch` 是 `unittest.mock.patch` 的 fixture 包装；该打桩的是 HTTP / DB / 时间这类边界，不是内部函数（见本节「注意事项」）
- 🧪 试一试：把 `monkeypatch.setattr` 的路径写成不存在的 `"druglabel.clean.nope"`，看报错是否直接指出找不到属性

##### 高阶用法

- `mocker.spy` 只记录调用、不替换实现：和 `monkeypatch.setattr` 的「替换」不同，它适合验证「某个函数被调了几次」而保留真实行为

```python
# notebook cell 2.3-高阶：spy 只记录调用，不替换实现
import druglabel.clean


def test_spy_normalize(mocker) -> None:
    spy = mocker.spy(druglabel.clean, "normalize_line")
    clean_lines(["  阿莫西林 ", "  布洛芬  "])
    assert spy.call_count == 2
```

- 输出：待 notebook 实际运行回填（预期用例通过，`spy.call_count` 为 2——spy 包住原函数，记录调用但照常执行原实现）
- 🧪 试一试：把 `spy.call_count` 改成 `spy.call_args_list` 打印出来，看每次调用的入参

##### 注意事项

- 坑 1：mock 打在了「内部函数」上，重构后测试全挂。修正：只打边界（HTTP / DB / 时间），不打内部函数。原因：内部实现会变，边界不会

##### 面试（简版）

- 考点：mock 应该打在哪一层
- 答案：只打 HTTP / DB / 时间这类边界，不打内部函数——内部实现会变，边界不会；`monkeypatch.setattr` 用完自动还原，`mocker.patch` 是 `unittest.mock.patch` 的 fixture 包装
- 佐证代码：2.3 cell 的 `monkeypatch.setattr("druglabel.clean.normalize_line", ...)`
- （完整答法见文末「面试核心问」）

#### 二、知识点 4：异步接口怎么测，覆盖率报告怎么看

##### 定义

- pytest 本身不认识协程——要么每个测试加 `@pytest.mark.asyncio`，要么在配置里 `asyncio_mode = "auto"`；接口测试二选一：同步用 `TestClient`，真异步用 `httpx.AsyncClient` + `ASGITransport`；覆盖率报告看 `Missing` 列找漏测分支
- 为什么这样设计：pytest 的核心只负责收集和运行普通函数，协程的调度交给 `pytest-asyncio` 插件；覆盖率由 `pytest-cov` 在进程退出时收集
- JS 对照：vitest 原生支持 `async` 测试用例；`--coverage` 看未覆盖行，对应 `--cov-report=term-missing` 的 `Missing` 列

##### 基本使用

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
- 一句话：pytest 本身不认识协程——要么每个测试加 `@pytest.mark.asyncio`，要么在配置里 `asyncio_mode = "auto"`（见本节「注意事项」）；接口测试二选一：同步用 `TestClient`，真异步用 `httpx.AsyncClient` + `ASGITransport`；覆盖率报告看 `Missing` 列找漏测分支
- 🧪 试一试：把 `asyncio_mode = "auto"` 和 `@pytest.mark.asyncio` 都去掉，看 pytest 跳过该用例并给出什么警告（提示：`async def functions are not natively supported`）

##### 高阶用法

- 同步写法：`TestClient` 用普通 `def test_...` 就能测 FastAPI 接口，不需要 `pytest-asyncio` 也不受 `asyncio_mode` 配置影响——只想验证状态码 / 响应体时更省事

```python
# notebook cell 2.4-高阶：同步写法——TestClient 不需要 pytest-asyncio
from fastapi.testclient import TestClient


def test_health_sync() -> None:
    client = TestClient(app)
    resp = client.get("/health")
    assert resp.status_code == 200
```

- 输出：待 notebook 实际运行回填（预期与异步版等价，用例在普通 `def test_...` 里通过，不需要 `@pytest.mark.asyncio` 也不需要 `asyncio_mode = "auto"`）
- 🧪 试一试：在 `test_health_sync` 里用 `client.get("/drugs")`，看响应 JSON 是否与异步版一致

##### 注意事项

- 坑 2：`async def test_x()` 没加 `@pytest.mark.asyncio` 也没配 `asyncio_mode = "auto"`，pytest 直接跳过并警告 `async def functions are not natively supported`。修正：配置 `asyncio_mode = "auto"`。原因：pytest 本身不认识协程

##### 面试（简版）

- 考点：FastAPI 接口测试的两种写法与异步测试配置
- 答案：同步用 `TestClient`，真异步用 `httpx.AsyncClient` + `ASGITransport`；异步用例要 `@pytest.mark.asyncio` 或 `asyncio_mode = "auto"`
- 佐证代码：2.4 cell 的 `httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test")` 请求 `/health`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 测试的准备工作与清理 → 用 fixture + `yield` → `@pytest.fixture(scope="session")` … `yield conn` … `print("关闭连接")` → 准备和清理写在一处，按名字注入不用手动调用
  - 同一逻辑测多组输入 → `parametrize` → `@pytest.mark.parametrize(("upper", "expected"), [...])` → 一组组输入展开成多条用例，报告里按参数命名
  - 外部依赖（HTTP / DB / 时间）→ 只打边界 → `monkeypatch.setattr("模块路径.函数名", 替身)` → 内部实现会变、边界不会
  - 接口测试 → 同步 `TestClient` / 真异步 `httpx.AsyncClient` + `ASGITransport` → `TestClient(app).get("/health")` → 真异步需要 `asyncio_mode = "auto"` 或 `@pytest.mark.asyncio`
  - 看漏测分支 → 终端覆盖率报告 → `uv run pytest --cov=druglabel --cov-report=term-missing` → `Missing` 列直接列出未覆盖行号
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

- 跑一下落地代码：把该文件放进 `tests/` 后 `uv run pytest tests/test_clean.py`，`test_clean_lines` 按两组参数展开、`test_normalize_is_called` 一条，共三条用例应全部通过（待 notebook 实跑回填）
- 改一改落地代码：给 `/drugs` 写一个接口测试，先用 `TestClient`，再换成 `httpx.AsyncClient` + `ASGITransport`（提示：异步版需要 `asyncio_mode = "auto"`，答案在 notebook 末 cell）

#### 四、扩展

> 本篇讲测试。契约测试留阶段二；hypothesis 属性测试只提一句。建议学习顺序 32 → 31。

- 边界：本篇讲单元测试、fixture、parametrize、mock 与接口测试；契约测试留阶段二，hypothesis 属性测试只提一句
- hypothesis：属性测试框架，用「生成输入 + 断言不变量」替代手写用例，需要时查官方文档
- pytest-xdist / pytest-randomly：并行跑测试与打乱顺序暴露隐藏依赖，CI 提速时按需查
- 覆盖率门槛：`--cov-fail-under=80` 让 CI 在覆盖率下降时失败，留按需查 pytest-cov 文档
- 参考链接：pytest 官方文档 https://docs.pytest.org/en/stable/ ，pytest-asyncio https://pytest-asyncio.readthedocs.io/

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 测试发现约定、断言、参数化、mock | fixture 按参数名自动注入、有作用域、可组合；Vitest 的全局钩子没有注入能力 | `assert` 被 AST 重写，失败时打印两边 diff（`expect` 是 matcher 链，能力相同机制不同） |
| `describe` ↔ 测试类 / 模块 | `conftest.py` 是「不用 import 的共享 fixture」 | `pytest-asyncio` 的 `asyncio_mode = "auto"`；FastAPI `TestClient`（同步）与 `httpx.AsyncClient` + `ASGITransport`（真异步）二选一 |

- 小结：
  - 用 fixture 按名注入准备数据，`yield` 之后做清理
  - 用 `parametrize` 做数据驱动，用 `monkeypatch` / `mocker.patch` 只打边界
  - 用 `pytest-asyncio` 配 `asyncio_mode = "auto"` 测异步接口，再用 `--cov-report=term-missing` 找漏测分支

**产出物**：`labs/python/tests/`（覆盖率报告；第 32 篇开工时再建）

#### 六、面试核心问

**面试核心问 1：pytest 的 fixture 有什么作用域？`yield` fixture 怎么做清理？**

- 💬 面试官：pytest 的 fixture 有什么作用域？`yield` fixture 怎么做清理？
- ✅ 标准答案：常用作用域是 `function`（默认，每个测试一次）和 `session`（整个会话一次），还有 `class` / `module` / `package`。`yield` 之前的代码是准备阶段，`yield` 把值交给测试，测试结束后继续执行 `yield` 之后的代码做清理——相当于 `beforeEach` + `afterEach` 写在一个函数里。
- 🎁 加分答案：fixture 按参数名注入，依赖关系直接从测试函数签名读出来，和 FastAPI 的 `Depends` 是同一思路；`conftest.py` 里的 fixture 不用 import 就能给同目录所有测试用。
- 🔧 真实案例：2.1 cell 用 `@pytest.fixture(scope="session")` 的 `db_connection` 打印 `建连接` 一次、`关闭连接` 一次；改成 `scope="function"` 后每个测试各建一次。

**面试核心问 2：mock 应该打在哪一层？举一个例子。**

- 💬 面试官：mock 应该打在哪一层？举一个例子。
- ✅ 标准答案：只打边界——HTTP 请求、数据库、时间这类外部依赖，不打内部函数。因为内部实现会变、边界不会，mock 在内部函数上会导致一重构测试全挂。
- 🎁 加分答案：`monkeypatch.setattr("模块路径.函数名", 替身)` 在测试期间临时替换属性、测试结束自动还原；`pytest-mock` 的 `mocker.patch` 是 `unittest.mock.patch` 的 fixture 包装；只想验证调用次数而不改行为时用 `mocker.spy`。
- 🔧 真实案例：2.3 cell 里 `monkeypatch.setattr("druglabel.clean.normalize_line", lambda s: calls.append(s) or s)` 记录调用次数；坑 1 的教训就是 mock 打在内部函数上，重构后测试全挂。

**面试核心问 3：FastAPI 接口测试怎么写？`TestClient` 和 `httpx.AsyncClient` 有什么区别？**

- 💬 面试官：FastAPI 接口测试怎么写？`TestClient` 和 `httpx.AsyncClient` 有什么区别？
- ✅ 标准答案：同步写法用 `TestClient(app)`，普通 `def test_...` 里 `client.get("/health")` 即可，不需要 pytest-asyncio；真异步写法用 `httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test")` 加 `await client.get(...)`，测试函数要 `async def` 并配 `@pytest.mark.asyncio` 或 `asyncio_mode = "auto"`。
- 🎁 加分答案：`asyncio_mode = "auto"` 写在 `[tool.pytest.ini_options]` 里，就不用每个异步用例都加装饰器；覆盖率报告看 `--cov-report=term-missing` 的 `Missing` 列找漏测分支。
- 🔧 真实案例：坑 2：`async def test_x()` 没加装饰器也没配 `asyncio_mode = "auto"`，pytest 直接跳过并警告 `async def functions are not natively supported`。

#### 七、参考

- pytest 官方文档「Get Started」：https://docs.pytest.org/en/stable/getting-started.html
- pytest 官方文档「How to use fixtures」：https://docs.pytest.org/en/stable/how-to/fixtures.html
- pytest-asyncio「Modes」：https://pytest-asyncio.readthedocs.io/en/latest/concepts.html#modes

> 🔖 这是「Python 学习路线」的第 32 篇。上一篇：《工程化深化：pyproject、pre-commit、CI 与打包发布》；下一篇预告：《日志、配置、调试与性能剖析：logging、pydantic-settings、pdb、cProfile、py-spy》

---

### 第 33 篇：日志、配置、调试与性能剖析：logging、pydantic-settings、pdb、cProfile、py-spy

**副标题**：`console.log` 在 Python 里叫 `print`——而生产代码里它一次都不该出现；配置不该散在 `os.getenv` 里，性能问题不该靠猜

**学习目标**：能用 `dictConfig` 配置带级别 / 格式 / 文件轮转的日志；能用 `pydantic-settings` 从 `.env` 读配置并校验类型；能用 `breakpoint()` / `pdb` 调试；能用 `cProfile` / `pyinstrument` / `tracemalloc` 定位慢函数与内存热点；能说清 `py-spy` 为什么能「无侵入」剖析线上进程

**前置准备**：第 14 篇 logging 初见、第 29 篇 NumPy（剖析对象）；`pydantic-settings` / `pyinstrument` / `py-spy`；预计 2.5 小时；notebook：`labs/python/notebooks/33-logging-config-profiling.ipynb`（运行：在 `labs/python/` 下 `uv run jupyter lab`）

**开篇模式 C（工具篇）**

#### 一、开篇：终点图与问题

- 场景：线上接口变慢、本地想断点、配置散落在环境变量里——Node 里你会 pino / winston、`dotenv` + zod、`debugger` / `node --inspect`、`node --cpu-prof` / clinic.js
- 你熟悉的代码：`logger.info({ reqId })`、`z.object({}).parse(process.env)`、`node --inspect`
- 本篇终点图：读完后 `druglabel/logging_setup.py` + `settings.py` + `scripts/profile_analyze.py` 三件套就位——日志带级别与文件轮转、配置缺字段启动即失败、慢函数能用 `cProfile` / `pyinstrument` 定位；对应 JS 里 pino、`dotenv` + zod、`node --inspect`、`node --cpu-prof`
- 学习目标复述：① 用 `dictConfig` 配置带级别 / 格式 / 文件轮转的日志；② 用 `pydantic-settings` 从 `.env` 读配置并校验类型；③ 用 `breakpoint()` / `pdb` 调试；④ 用 `cProfile` / `pyinstrument` / `tracemalloc` 定位慢函数与内存热点；⑤ 说清 `py-spy` 为什么能「无侵入」剖析线上进程

#### 二、知识点 1：日志的级别、格式、文件轮转怎么一次配好

##### 定义

- `dictConfig` 用一个 dict 声明 logger / handler / formatter 三件套（≈ pino 的 transport + formatters 配置）；`getLogger("druglabel.clean")` 按点分层级，自动继承 `druglabel` 的配置
- 为什么这样设计：为什么 `getLogger(__name__)` 是惯用法——模块路径天然形成层级，应用可以按包名调级别（`druglabel.parse` DEBUG、`druglabel` INFO）
- JS 对照：pino 是「一个实例 + 子 logger」；logging 是标准库自带但配置繁琐（logger / handler / formatter / filter 四件套）

##### 基本使用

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
- 一句话：`dictConfig` 用一个 dict 声明 logger / handler / formatter 三件套（≈ pino 的 transport + formatters 配置）；`getLogger("druglabel.clean")` 按点分层级，自动继承 `druglabel` 的配置；库代码只 `getLogger(__name__)`，处理器配置权属于应用（见本节「注意事项」）
- 🧪 试一试：在 cell 末尾加一行 `logging.getLogger("druglabel.parse").info("解析完成")`，看它能不能沿用同一套 handler（预期可以，因为层级继承）

##### 高阶用法

- 按包名单独调级别：只改 `druglabel.parse` 子 logger 的级别，不动 `druglabel` 和 root——这正是「点分层级」的用处

```python
# notebook cell 2.1-高阶：只给子 logger 开 DEBUG
parse_logger = logging.getLogger("druglabel.parse")
parse_logger.setLevel(logging.DEBUG)
parse_logger.debug("解析到 3 行")
logging.getLogger("druglabel").info("清洗完成")
```

- 输出：待 notebook 实际运行回填（预期 `druglabel.parse` 的 DEBUG 行被打印（它继承 `druglabel` 的 handler，级别由子 logger 自己设），`druglabel` 仍只输出 INFO 及以上）
- 🧪 试一试：把 `parse_logger.setLevel(logging.DEBUG)` 删掉，看 DEBUG 行是否不再出现

##### 注意事项

- 坑 1：库代码里调用 `logging.basicConfig()`，应用无法再配置日志级别。修正：库只 `getLogger(__name__).addHandler(NullHandler())`。原因：处理器配置是应用的权利（Python 文档「为库配置日志」）

```python
# 错误：库代码里调用 basicConfig，应用无法再配置日志级别
logging.basicConfig(level=logging.INFO)
# 正确：库只声明 logger 并挂 NullHandler，配置权留给应用
logging.getLogger(__name__).addHandler(logging.NullHandler())
```

##### 面试（简版）

- 考点：为什么生产代码不能用 `print`、`getLogger(__name__)` 的好处
- 答案：`print` 没有级别、格式、轮转，也关不掉；`getLogger(__name__)` 让模块路径天然形成层级，应用能按包名调级别、统一配 handler
- 佐证代码：2.1 cell 里 `getLogger("druglabel.clean").info(...)` 自动继承 `druglabel` 的 console + file 两个 handler
- （完整答法见文末「面试核心问」）

#### 二、知识点 2：配置怎么从环境变量和 `.env` 读进来并校验类型

##### 定义

- `BaseSettings` 把「环境变量 > `.env` > 默认值」合成一个带类型校验的对象（≈ `zod.parse(process.env)`）
- 为什么这样设计：必填字段不设默认，缺失或类型不对在启动时就抛 `ValidationError` 并指出字段名——fail fast 比「带病运行」安全
- JS 对照：`dotenv` + zod 的 `z.object({}).parse(process.env)`

##### 基本使用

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
- 一句话：`BaseSettings` 把「环境变量 > `.env` > 默认值」合成一个带类型校验的对象（≈ `zod.parse(process.env)`）；必填字段不设默认，缺失或类型不对在启动时就抛 `ValidationError` 并指出字段名（见本节「注意事项」）
- 🧪 试一试：把 `log_level: str = "INFO"` 改成 `log_level: int = 0`，重新运行看报错里的字段名与 `type` 是什么

##### 高阶用法

- 环境变量加前缀（`env_prefix`）避免和别的服务撞名，用 `field_validator` 做值域校验——校验失败同样是 `ValidationError` 并指出字段

```python
# notebook cell 2.2-高阶：env_prefix + 字段校验
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class AppSettings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_prefix="DRUGLABEL_")

    log_level: str = "INFO"

    @field_validator("log_level")
    @classmethod
    def check_level(cls, value: str) -> str:
        if value.upper() not in {"DEBUG", "INFO", "WARNING", "ERROR"}:
            raise ValueError("log_level 必须是 DEBUG / INFO / WARNING / ERROR")
        return value.upper()


print(AppSettings(log_level="debug").log_level)
```

- 输出：待 notebook 实际运行回填（预期打印 `DEBUG`——校验器把输入转成大写；传入 `"trace"` 时抛 `ValidationError` 并指出 `log_level` 字段）
- 🧪 试一试：把 `log_level="debug"` 改成 `log_level="trace"`，看报错里的字段名与错误类型

##### 注意事项

- 坑 2：`Settings()` 读不到 `DATABASE_URL` 时用了默认值 `""`，连到错误的库。修正：必填字段不设默认，让它 `ValidationError`。原因：fail fast 比「带病运行」安全

```python
# 错误：必填字段给默认值，读不到配置时带病运行
database_url: str = ""
# 正确：不给默认值，缺失时启动即抛 ValidationError
database_url: str
```

##### 面试（简版）

- 考点：`pydantic-settings` 相比 `os.getenv` 的优势
- 答案：把环境变量 / `.env` / 默认值合成一个带类型校验的对象，缺字段或类型不对启动即抛 `ValidationError` 并指出字段名，而 `os.getenv` 拿到的是字符串、缺失时是 `None`
- 佐证代码：2.2 cell 的 `Settings(_env_file=None)` 触发 `ValidationError`，`exc.errors()[0]["loc"]` 打印 `('database_url',)`
- （完整答法见文末「面试核心问」）

#### 二、知识点 3：本地想断点、单步看变量怎么做

##### 定义

- `breakpoint()` 是 `pdb.set_trace()` 的标准写法（≈ `debugger` / `node --inspect`），可用环境变量 `PYTHONBREAKPOINT=0` 全局关掉而不用改代码；`p <表达式>` 求值、`n` 下一行、`s` 进入函数、`c` 继续
- 为什么这样设计：`breakpoint()` 由 PEP 553 引入，把「进入哪个调试器」交给 `PYTHONBREAKPOINT` 环境变量决定——同一行代码在本地进 pdb、在别处可以一键关掉或换成别的调试器
- JS 对照：`debugger` 语句 / `node --inspect`

##### 基本使用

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

##### 高阶用法

- 条件断点：把 `breakpoint()` 放在 `if` 里，只在特定输入时停下——循环上千次时不用手动 `c` 上千次

```python
# notebook cell 2.3-高阶：只在遇到含「每日」的行时停
def merge_dosage(lines: list[str]) -> str:
    dosage = ""
    for line in lines:
        if "每日" in line:
            breakpoint()  # 条件断点
        dosage += line.strip()
    return dosage
```

- 输出：待 notebook 实际运行回填（预期停在 `'每日 3 次'` 这一行并出现 `(Pdb)` 提示符，`p line` 打印 `'每日 3 次'`；去掉 `if` 后每次循环都会停）
- 🧪 试一试：在 pdb 里输入 `p lines` 与 `p dosage`，看当前循环到的元素与已拼接的结果

##### 注意事项

- 坑：`breakpoint()` 留在会被执行的路径上会卡住进程（等交互输入），部署时要用 `PYTHONBREAKPOINT=0` 关掉而不是删代码；notebook 里直接跑会进入 IPython 的调试器界面，和终端里的 `(Pdb)` 提示符略有不同

##### 面试（简版）

- 考点：`breakpoint()` / pdb 的常用命令与生产关闭方式
- 答案：`breakpoint()` 等价于 `pdb.set_trace()`；`p` 求值、`n` 下一行、`s` 进入函数、`c` 继续；`PYTHONBREAKPOINT=0` 可全局关掉
- 佐证代码：2.3 cell 里循环内 `breakpoint()` 让每次迭代都能 `p dosage` 看拼接结果
- （完整答法见文末「面试核心问」）

#### 二、知识点 4：接口变慢了，怎么先量再改

##### 定义

- `cProfile` 按函数累计耗时采样、`pstats` 负责排序打印，适合「哪个函数慢」；`pyinstrument` 输出调用树，适合「慢在调用链的哪一层」；内存热点用 `tracemalloc`（`start()` → 跑代码 → `get_traced_memory()`）；线上进程用 `py-spy --pid` 采样
- 为什么这样设计：为什么 `py-spy` 能无侵入——它是外部采样器，通过读目标进程的内存栈而不是在进程内插桩，所以生产环境也能用
- JS 对照：`node --cpu-prof` / clinic.js 输出 CPU profile；`py-spy` 对应不改代码直接采线上进程

##### 基本使用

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
- 一句话：`cProfile` 按函数累计耗时采样、`pstats` 负责排序打印，适合「哪个函数慢」；`pyinstrument` 输出调用树，适合「慢在调用链的哪一层」；内存热点用 `tracemalloc`（`start()` → 跑代码 → `get_traced_memory()`）；线上进程用 `py-spy --pid` 采样，不改代码也不暂停进程（见「三、线上 / 生产环境最佳用法」）
- 🧪 试一试：把 `sort_stats("cumulative")` 改成 `sort_stats("tottime")`，看排第一的函数换成了谁（`tottime` 不含子调用）

##### 高阶用法

- 内存热点用 `tracemalloc`：`start()` 打开追踪，跑完代码 `take_snapshot()` 按行号排序，直接定位哪一行占内存最多

```python
# notebook cell 2.4-高阶：tracemalloc 定位内存热点
import tracemalloc

import pandas as pd

tracemalloc.start()
df = pd.read_csv("data/drugs.csv")
snapshot = tracemalloc.take_snapshot()
tracemalloc.stop()
for stat in snapshot.statistics("lineno")[:3]:
    print(stat)
```

- 输出：待 notebook 实际运行回填（预期打印内存占用最高的前 3 行代码，`pandas.read_csv` 相关帧通常排在最前）
- 🧪 试一试：把 `statistics("lineno")` 改成 `statistics("filename")`，看按文件汇总后的分布

##### 注意事项

- 坑：`cProfile` 有自身开销、且会真实执行被剖析代码，别在生产常开——线上用外部采样的 `py-spy`；读表时别把 `cumtime`（含子调用）当成函数自身耗时，找热点函数要看 `tottime`

##### 面试（简版）

- 考点：`cProfile` / `pyinstrument` / `tracemalloc` / `py-spy` 各自适合什么
- 答案：`cProfile` 看哪个函数慢，`pyinstrument` 看调用链哪一层慢，`tracemalloc` 看内存热点，`py-spy` 外部采样线上进程
- 佐证代码：2.4 cell 的 `pstats.Stats("stats.out").sort_stats("cumulative").print_stats(5)`
- （完整答法见文末「面试核心问」）

#### 三、线上 / 生产环境最佳用法

- 场景 → 做法 → 一行代码 / 配置 → 为什么：
  - 应用入口配日志 → 用 `dictConfig` 一次配好 handler / formatter / 轮转 → `dictConfig({...})` → 控制台简短、文件带时间戳、超 1MB 自动轮转
  - 库代码打日志 → 只 `getLogger(__name__)` → `logging.getLogger(__name__).addHandler(logging.NullHandler())` → 处理器配置权属于应用，库不 `basicConfig`
  - 读配置 → 用 `pydantic-settings` 且必填字段不设默认 → `database_url: str` → 缺失即启动失败，fail fast
  - 本地调试 → 用 `breakpoint()` → 部署时设 `PYTHONBREAKPOINT=0` → 不用改代码就能关掉断点
  - 线上慢 / CPU 高 → 先量再改 → `py-spy top --pid <pid>` 或 `cProfile` → 外部采样不改代码也不暂停进程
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

- 跑一下落地代码：`Settings()` 在没有 `DATABASE_URL` 环境变量也没有 `.env` 时抛 `ValidationError` 并指出 `database_url`；补上该变量后实例化成功，`log_level` 默认 `"INFO"`、`debug` 默认 `False`
- 改一改落地代码：用 `tracemalloc` 对比 `list(read_lines(p))` 与生成器管道的峰值内存（提示：`tracemalloc.start()` → 跑代码 → `get_traced_memory()`，答案在 notebook 末 cell）

#### 四、扩展

> 本篇讲可观测与调试，是 1.5 收口、阶段二前置。OpenTelemetry 链路追踪留阶段六；本篇只到「单进程剖析」。

- 边界：本篇只到「单进程剖析」，不涉及分布式链路
- OpenTelemetry / 链路追踪：跨服务的 trace / span 采集，留阶段六
- loguru / structlog：第三方日志库与结构化日志，需要时查官方文档
- pyinstrument：https://github.com/joerick/pyinstrument ；py-spy：https://github.com/benfred/py-spy
- tracemalloc 官方文档：https://docs.python.org/zh-cn/3/library/tracemalloc.html

#### 五、小结

##### 速记表：像但不一样

| 可直接迁移 | 像但不同 | Python 独有 |
|---|---|---|
| 结构化日志、环境变量配置、断点调试、CPU 剖析 | `logging` 是标准库自带但配置繁琐（logger / handler / formatter / filter 四件套）；pino 是「一个实例 + 子 logger」 | `getLogger(__name__)` 形成点分层级，子 logger 继承父配置；库代码只 `getLogger` 不 `basicConfig` |
| `dotenv` + zod ↔ `pydantic-settings` | `pydantic-settings` 缺必填字段时启动即失败（fail fast），错误信息指出字段名 | `py-spy` 采样剖析器：不改代码、不暂停进程，`py-spy top --pid` 实时看火焰图（Windows 需管理员） |

- 小结：
  - 用 `getLogger(__name__)` + `dictConfig` 配日志，库不配 root logger
  - 用 `pydantic-settings` 读配置并 fail fast，用 `breakpoint()` 本地调试
  - 用 `cProfile` / `pyinstrument` / `tracemalloc` 先量再改，线上用 `py-spy`

**产出物**：`druglabel/logging_setup.py` + `settings.py` + `scripts/profile_analyze.py`（1.5 产出物收口）

#### 六、面试核心问

**面试核心问 1：为什么生产代码不能用 `print`？`getLogger(__name__)` 有什么好处？**

- 💬 面试官：为什么生产代码不能用 `print`？`getLogger(__name__)` 有什么好处？
- ✅ 标准答案：`print` 没有级别、没有时间戳和模块名、不能按配置开关、也没法轮转文件；`logging` 用 logger / handler / formatter 三件套把「说什么」和「写到哪、什么格式」分开。`getLogger(__name__)` 让模块路径天然形成层级（`druglabel.clean` 继承 `druglabel` 的配置），应用可以按包名调级别，比如 `druglabel.parse` 开 DEBUG、`druglabel` 保持 INFO。
- 🎁 加分答案：库代码只 `getLogger(__name__)` 并挂 `NullHandler`，处理器配置权留给应用——在库里调 `logging.basicConfig()` 会让应用再也配不了日志级别。
- 🔧 真实案例：2.1 cell 用 `dictConfig` 给 `druglabel` 配 console + file 两个 handler，`logging.getLogger("druglabel.clean").info(...)` 自动继承；文件超过 1MB 时轮转为 `druglabel.log.1`。

**面试核心问 2：`pydantic-settings` 相比 `os.getenv` 有什么优势？**

- 💬 面试官：`pydantic-settings` 相比 `os.getenv` 有什么优势？
- ✅ 标准答案：`os.getenv` 只能拿到字符串，缺失时是 `None`，类型转换和默认值全靠手写；`pydantic-settings` 把「环境变量 > `.env` > 默认值」合成一个带类型校验的对象，必填字段缺失或类型不对在启动时就抛 `ValidationError` 并指出字段名（fail fast），`debug="1"` 这类字符串还会自动转成 `True`。
- 🎁 加分答案：可以给环境变量加 `env_prefix` 避免撞名，用 `field_validator` 做值域校验；配合必填字段不设默认，比「给个 `""` 默认值然后连到错误的库」安全得多。
- 🔧 真实案例：2.2 cell 里 `Settings(_env_file=None)` 抛 `ValidationError`，`exc.errors()[0]["loc"]` 打印 `('database_url',)`；`Settings(database_url=..., debug="1").debug` 打印 `True`。

**面试核心问 3：线上 Python 进程 CPU 飙高，你怎么排查？`py-spy` 的原理是什么？**

- 💬 面试官：线上 Python 进程 CPU 飙高，你怎么排查？`py-spy` 的原理是什么？
- ✅ 标准答案：先量再改——线上用 `py-spy top --pid <pid>` 实时看哪个函数在烧 CPU，或者 `py-spy dump --pid <pid>` 抓当前调用栈；本地复现后用 `cProfile` + `pstats` 看哪个函数 `tottime` 最高，或用 `pyinstrument` 看调用树哪一层慢，内存问题用 `tracemalloc`。`py-spy` 是外部采样器，通过读目标进程的内存栈而不是在进程内插桩，所以不改代码、不暂停进程，生产也能用。
- 🎁 加分答案：`cProfile` 自身有开销、且会真实执行被剖析代码，别在生产常开；读表时 `cumtime` 含子调用，找热点函数要看 `tottime`。
- 🔧 真实案例：2.4 cell 里 `pstats.Stats("stats.out").sort_stats("cumulative").print_stats(5)` 打出 `ncalls` / `tottime` / `cumtime` 表；`pyinstrument -o report.html` 的调用树里 `groupby` 相关帧耗时占比排在最前（预期七成上下，随数据量浮动）。

#### 七、参考

- Python 官方文档 3.13（中文）「`logging` HOWTO」：https://docs.python.org/zh-cn/3/howto/logging.html
- Python 官方文档 3.13（中文）「`pdb` — Python 调试器」：https://docs.python.org/zh-cn/3/library/pdb.html
- Python 官方文档 3.13（中文）「`profile` — Python 性能分析器」：https://docs.python.org/zh-cn/3/library/profile.html

> 🔖 这是「Python 学习路线」的第 33 篇。上一篇：《pytest：fixture、parametrize、mock 与异步测试》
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

*更新时间：2026-12-29（主线重构：六步闭环改分层递进主线——每篇固定 7 段：开篇（终点图与问题）→ 知识点 1..N（每个知识点固定五层：定义 → 基本使用 → 高阶用法 → 注意事项 → 面试（简版））→ 线上 / 生产环境最佳用法 → 扩展 → 小结（速记表 + 3 条小结 + 产出物）→ 面试核心问 → 参考；33 篇细纲逐篇换算：原「踩一次坑」的坑迁入对应知识点「注意事项」，原「像但不一样」表挪入「五、小结」的速记表，原「为什么这样设计」拆进各知识点「定义」，「落地 + 改一改」挪入「三、线上 / 生产环境最佳用法」，「边界说明」并入「四、扩展」；每篇末尾补系列导航行；`docs/prompts/python-prompt.md` 同步重写模板与规则）｜ 2026-12-28（主线重构：七步闭环改六步——删除「六、动手验证与练习」独立章节，代码块按知识点穿插进「二、逐个知识点跑通（2~4 个）」，每个知识点固定「代码 / 输出 / 一句话 / 🧪 试一试」四行；原「要看见的三件事」逐条归位：概念演示进知识点「输出」、故意报错并入「四」、落地行为写进「五」落地代码后；notebook 路径与运行命令上移「前置准备」并补「入口」；原「试着改一改」改为「改一改落地代码」挂在「五」的代码块后；「七、小结」改为「六、」）｜ 2026-12-25（一致性修订：实验区统一为 `labs/python/` 单 uv 项目——第 02 篇落地改为 `scripts/hello.py`、第 20 篇 typer 改为 notebook 内直接调用、第 31 篇打包对象改为独立小包 `packaging/druglabel/`；总览表 notebook 列去掉多余的 `notebooks/` 前缀；「质量」行去掉 `src/` 表述）｜ 2026-12-24（阶段一大纲定稿并移入 `docs/plans/12 python-learning-series-outline.md`：33 篇——逐篇清点旧 Python 路线 01~04、05-01~03、06-01~03 的实际篇数，修正路线图「28 篇」的估算口径；子阶段归属按路线图不动，子阶段内部重排：06-01 最小工具链前移至第 01 篇、02-04 类型进阶放第 12 篇、02-06 正则标准库收口第 14 篇、02-05 对象模型 / GIL 衔接 1.2 放第 15 篇、04-03 数据库改以 PostgreSQL 为主、03-06 SMTP 改为「通知与定时任务」；每篇主线从旧五段式改为「七步闭环」——从一个你已经会的问题开始 → Python 的写法对照着跑一遍 → 心智差异对照 → 踩一次坑 → 为什么这样设计 + 落到 druglabel → 动手验证与练习 → 小结 / 面试 / 参考，并按篇目类型分 A 可迁移 / B 独有机制 / C 框架工具三种开篇模式；示例代码改为每篇一本 Jupyter notebook，落在 `labs/python/notebooks/`，入库但清除输出；`druglabel` 的函数与类在 notebook「落地」cell 里逐篇长大，产出物分散在 14 / 18 / 27 / 29 / 31~33 五处验收）*
