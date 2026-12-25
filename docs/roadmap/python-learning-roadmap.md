# Python 学习路线与篇目大纲

> **⚠️ 已并入新主线（2026-12-24）**：本文件已由 [`ai-agent-fullstack-roadmap.md`](ai-agent-fullstack-roadmap.md) 取代，内容冻结、不再维护。拆分去向：阶段 01~04、05-01~03、06 共 28 篇（逐篇清点实为 33 篇，以阶段一大纲 [`docs/plans/12 python-learning-series-outline.md`](../plans/12%20python-learning-series-outline.md) 为准）→ 新主线**阶段一「Python 学习」**；05-04 → 阶段二；05-05 → 阶段三 / 五；05-06、05-07 → 阶段七；07-01、07-02 → 阶段六；06-04（PyQt）、07-03 为可选不计篇。本文件保留为**篇目池**（新主线阶段一大纲定稿时从此处吸收篇目）、**菜鸟教程覆盖映射**（第三章）与 **JS/TS 对照表**的来源。
>
> **目标读者**：有 10 年前端 / Node.js 全栈经验、Python 零基础的开发者（含本仓库作者本人），目标是把 Python 补齐到「能写可维护的后端与 AI 应用」。
>
> **本文件的定位**：Python 这条线的**学习路径 + 篇目覆盖清单**。学习方式沿用 AI 工程系列：读原理 → 跑实验 → 写文章 → 回填进度；实验代码按阶段大纲约定的目录存放，文章归档到 `docs/articles/14 python/`。
>
> **目录编号说明**：`docs/articles/` 的目录编号按文件夹顺序递增，与系列编号自 10 起不一一对应（系列 14 是 AI 工程，文章在 `docs/articles/00 AI/`；`docs/articles/14 python/` 是独立学习路线的文章目录），详见 `docs/plans/00 frontend-engineering-outline.md` 系列总览下的说明。
>
> **实验目录约定**：独立 uv 项目（自己的 `pyproject.toml`），不进 npm workspace、不走 pnpm scripts，实验统一用 `uv run` 启动。
>
> **参照系**：以菜鸟教程《Python3 教程》的目录做**覆盖性清单**（基础篇 35 项 + 高级篇 43 项全部有落点），但按现代 Python 工程实践重新编排：过时内容（CGI 等）标注跳过，`venv/pip` 以 `uv` 为主要参照、保留兼容了解，低频内容（SMTP / XML / AI 绘画 / 量化）标注「了解 / 可选」。

---

## 一、定位与学习方式

### 1.1 你为什么这样学

- **语法求快**：你已有 JS/TS 的编程基础，变量、循环、函数、类这些概念迁移成本极低。每篇都要显式给出「JS/TS 对应写法 → Python 写法 → 心智差异」三列表，重点放在 Python 独有的机制：缩进块、可变/不可变、鸭子类型、dunder 协议、GIL。
- **重点放三块**：① Python 运行时独有机制（内存模型、GC、GIL、协程）；② 工程化与类型（uv、mypy、pytest、ruff）；③ AI 生态（FastAPI / PyTorch / LangChain / vLLM），后者直接补强 AI 工程系列阶段四~十的 Python 侧能力。
- **与 AI 工程系列的分工**（2026-12 调整）：AI 工程系列已改为 **Python 主线**（服务侧），本文件的阶段 01~04、05-01~03、06 作为新主线**阶段一「Python 学习」**的篇目池；05-04~07 与 07-01/02 的 AI 部分拆入新主线阶段二~七。两条线在新主线中合为一条，不再并行。

### 1.2 学习流程

```
读原理（本文件对应阶段）
  → 跑实验（阶段实验目录，uv run）
  → 写文章（docs/articles/14 python/{NN} {阶段名}/）
```

- 不建 `docs/notes/` 笔记层（与 AI 系列一致，实验输出直接成为文章输入）。
- **学完一个阶段再定下一阶段的详细篇目**：本文件下文 41 篇是**覆盖清单 / 候选篇目**（保证菜鸟教程条目与现代 Python 必备点都有落点），不是最终定稿——每个阶段开工前，再按届时最新生态定该阶段大纲（对齐 AI 工程系列「学完一阶段才定下一阶段」的规则）。
- 质量基线：代码全部带类型注解，ruff（lint + format）+ mypy 严格模式 + pytest。
- 工具链：本机由 uv 管理 Python 3.13（阶段一大纲与 `labs/python/` 均固定 3.13），统一用 `uv` 管理虚拟环境与依赖。**最小工具链在阶段一 01-01 就落地**（`uv init` + `ruff` + `mypy` 基础配置，之后每篇都过），阶段 06 只讲 CI、打包发布与工程化深化，不是首次引入。
- 本机环境约束：无 Docker、本地 PostgreSQL 无 pgvector 扩展（与 AI 系列实验一致），涉及容器 / 向量检索 / GPU 的篇目在知识点表里给了降级路径。

### 1.3 七阶段总览（合计 41 篇）

| 阶段 | 阶段名 | 篇数 | 核心内容 | 建议周期 | 阶段产出物 |
|------|--------|------|----------|---------|-----------|
| 01 | 基础语法与开发环境 | 9 | 环境/工具链、基础语法、数据结构、函数、模块、异常、OOP 入门、类型注解入门 | 1~2 周 | 药品说明书文本清洗 CLI |
| 02 | 进阶特性与运行时 | 6 | 迭代器/生成器、闭包/装饰器、OOP 进阶、类型系统进阶、对象模型/GC/GIL、正则与文本处理 | 1.5~2 周 | 手写描述符 ORM + 文本解析工具 |
| 03 | 并发与系统编程 | 6 | 多线程、多进程、asyncio、网络编程、系统与进程 API、SMTP 自动化 | 2 周 | 带限流/取消的异步说明书处理管道 |
| 04 | Web 后端与数据库 | 6 | 框架选型、FastAPI、MySQL/SQLAlchemy、MongoDB/Redis、认证与 SSE/WebSocket、部署 | 2~3 周 | 处方 / 药品 API 服务 |
| 05 | 数据采集、分析与 AI 生态 | 7 | 爬虫、NumPy/Pandas、可视化、OpenAI/LLM、LangChain/RAG、PyTorch、本地推理部署 | 3~4 周 | 药品知识库 RAG 服务 + 本地模型推理 demo |
| 06 | 工程化、测试与桌面 | 4 | uv/pyproject/ruff/mypy/CI、pytest、日志调试与性能剖析、PyQt | 1~2 周 | 可安装的 Python 包 + 测试 + CI |
| 07 | 生产化与综合项目 | 3 | 生产架构/可观测性/安全合规、医疗 AI 综合项目、可选扩展（量化 / Markdown） | 1~2 周 | 生产级医疗 AI 服务 |

> **阶段依赖**：01 → 02 → 03 → 04 → 05 → 06 → 07 为主线；05 的 PyTorch / LLM 部分与 06 工程化可在 04 完成后并行；07 依赖 04、05、06。

---

## 二、各阶段篇目与知识点

### 阶段 01：基础语法与开发环境（9 篇）

**目标**：一周内把 Python 写顺，能独立写出带类型注解的脚本。**对应菜鸟教程基础篇全部条目 + `pip`。**

| # | 标题 | 核心知识点 | JS/TS 对照 |
|---|------|-----------|-----------|
| 01 | Python 简介、环境搭建与开发工具：解释器、PyCharm / VSCode、uv / venv / pip | Python 历史与版本（3.12+）、解释器（CPython）、IDLE/PyCharm/VSCode 配置、虚拟环境（uv 主线，venv/pip 兼容了解）；**最小工具链落地：`uv init` + `ruff` + `mypy` 基础配置** | 类比 Node 版本管理（nvm）+ 包管理（pnpm）；`uv` 同时替代 pip + virtualenv + pyenv |
| 02 | 基础语法：注释、变量、运算符、输入输出、`__name__` | 缩进语法、动态类型、`#` 与 docstring、算术/比较/逻辑/位运算符、`input`/`print`、`if __name__ == '__main__'` | JS 的 `===` 对应 Python `==`（Python 没有隐式类型转换）；`__name__` 类似 ESM 的模块入口判断 |
| 03 | 数字与字符串、`str` vs `bytes`、类型转换 | `int/float/complex/bool`、字符串方法、f-string、格式化、切片、`int()/str()` 等转换；**`str` 与 `bytes` 是两种类型**：`encode/decode`、UTF-8 与 Unicode 陷阱（JS 字符串天然 UTF-16，Python 3 必须显式区分文本与字节，爬虫 / 文件 / 哈希都绕不开） | f-string vs 模板字符串；切片 `s[a:b]` 无 JS 直接等价写法；JS 没有独立的 bytes 类型（`Buffer` 是 Node 专有） |
| 04 | 列表、元组、字典、集合、推导式与常用内置函数 | `list/tuple/dict/set` 操作、可变 vs 不可变、推导式、`len/range/enumerate/zip/sorted/map/filter/sum/min/max`；`collections`（`deque`/`Counter`/`defaultdict`/`namedtuple`）、`enum`、`dataclasses`（与 Pydantic 的边界先了解） | JS 数组方法对应 `map/filter/reduce`；Python 有 `dict` 字面量与元组解包 |
| 05 | 条件控制与循环 | `if/elif/else`、`for/in`、`while`、`break/continue/else`、`match/case`（3.10+） | `for...of` 更接近 `for x in iterable`；循环 `else` 是 Python 特有 |
| 06 | 函数、lambda、作用域与命名空间 | `def`、默认参数（可变默认值陷阱）、`*args/**kwargs`、关键字参数、`lambda`、LEGB 作用域、`global/nonlocal`；`functools`（`lru_cache`/`cache`/`partial`/`singledispatch`） | Python 没有 JS 的 `function` 提升；LEGB vs JS 词法作用域 |
| 07 | 模块、包与标准库概览：模块机制、`OS`、`File`、I/O、`with` | `import` 机制（`sys.path`、包 `__init__.py`）、循环导入的成因与规避（延迟导入 / `TYPE_CHECKING`）、标准库分类、文件读写（文本模式 vs 二进制模式）、`os/pathlib`、`with` 语句、`contextlib`（`contextmanager`/`suppress`） | ESM import vs Python import；`with` 类似 `try/finally` 的资源管理封装 |
| 08 | 错误和异常 | `try/except/else/finally`、异常层级、自定义异常、异常链（`raise ... from`）、`assert` 的边界 | JS `try/catch` vs Python 异常体系；Python 用异常做流程控制是反模式 |
| 09 | 面向对象入门与类型注解入门 | `class/__init__/实例属性/类属性/继承/`super()`、`@property`、基础类型注解（参数/返回值/`list[str]`、`Optional`）、mypy 跑通第一个带注解的类 | TS `class` + `interface` 的近似；Python 类型注解运行时是元数据，靠 mypy 检查；`async` 与 `asyncio` 留阶段三 |

**阶段一面试重点**：可变对象作为默认参数的陷阱；`is` 与 `==`；`list` 和 `tuple` 的区别；深浅拷贝；`*args/**kwargs` 用法；异常体系与 `try/except/else/finally` 执行顺序；装饰器与闭包是什么（预告阶段二）。

---

### 阶段 02：进阶特性与运行时（6 篇）

**目标**：读得懂主流库源码，写得出符合 Python 风格的代码。**对应菜鸟教程基础篇的高阶条目 + 高级篇的文本/数据类库。**

| # | 标题 | 核心知识点 | JS/TS 对照 |
|---|------|-----------|-----------|
| 01 | 迭代器与生成器 | 可迭代协议（`__iter__`/`__next__`）、`iter()`/`next()`、生成器函数 `yield`、生成器表达式、`itertools` | 生成器 ≈ JS `function*`/`yield`；Python 迭代器协议比 JS 更显式 |
| 02 | 闭包与装饰器 | 闭包、函数是一等公民、装饰器语法糖（`@decorator`）、带参装饰器、`functools.wraps` | 装饰器 ≈ HOC + 函数包装；无 `this` 绑定烦恼 |
| 03 | 面向对象进阶：dunder、MRO、描述符与元类 | `__repr__/__str__/__eq__/__hash__/__getitem__/__call__`、多继承与 C3 线性化（MRO）、描述符协议、`__slots__`、元类（了解）、`dataclasses` 进阶（`field`/`frozen`/`__post_init__`，与 Pydantic 的边界） | 运算符重载在 Python 很常见；TS 的 `interface` 对应 Protocol（第 04 篇） |
| 04 | 类型注解进阶 | `typing` 模块、`Generic`、`TypeVar`、`Protocol`、`TypedDict`、`Literal`、`Callable`、`Optional`/`Union` 与 `\|` 语法；现代 typing：`Self`、`override`（3.12）、`ParamSpec`、`TypeVarTuple` / `Unpack`、`NotRequired`、`Annotated`（Pydantic 依赖）、`type` 语句、`Final`；mypy 严格模式（与 pyright 对比一句） | 对应 TS 泛型/`interface`/`type`；Python 类型注解运行时是元数据，需 mypy 检查 |
| 05 | 对象模型、内存管理、GC 与 GIL（菜鸟无对应，面试必问） | 对象三要素（id/type/value）、引用计数 + 分代 GC（循环引用）、`weakref`、GIL 是什么与为什么存在、对线程/进程/协程选型的影响；延伸了解：free-threaded Python（3.13 no-GIL 构建）、3.13 JIT、3.14 进展（主线内容仍以 3.12 为准） | JS 的 GC 与事件循环对比；GIL 是 Python 独有约束 |
| 06 | 正则表达式与文本/数据标准库 | `re` 模块、`csv`、`json`、`datetime`（**aware vs naive 时间、`zoneinfo` 时区处理（3.9+）**）、`XML`（`xml.etree`）、`logging`、`hashlib` | `re` vs JS RegExp；`datetime` vs `Date`/Temporal；Python 的 naive datetime 是坑源，JS `Date` 永远是 UTC 时间戳 |

**阶段二面试重点**：生成器与迭代器的关系；装饰器原理与 `functools.wraps`；`__new__` 与 `__init__`；MRO 与多继承；描述符与 `property`；GIL 下多线程是否有效；深浅拷贝；`is` 与 `==`；`re` 贪婪与非贪婪匹配。

---

### 阶段 03：并发与系统编程（6 篇）

**目标**：把 Python 的并发模型吃透，能写 I/O 密集（asyncio）与 CPU 密集（多进程）场景。**对应菜鸟教程高级篇：多线程、threading、queue、asyncio、网络编程、urllib、requests、sys、subprocess、pickle、StringIO、operator、math/random/statistics、SMTP。**

| # | 标题 | 核心知识点 | JS/TS 对照 |
|---|------|-----------|-----------|
| 01 | 多线程 threading：GIL、锁、queue、线程池 | `threading.Thread`、`Lock/RLock/Event/Condition/Semaphore`、`queue.Queue`、`concurrent.futures.ThreadPoolExecutor`、GIL 对 CPU 密集无效、I/O 等待时释放 GIL；延伸了解：free-threaded Python（3.13 no-GIL 构建）现状 | 类似 Node 的 worker_threads，但 Python 线程共享 GIL |
| 02 | 多进程 multiprocessing | `Process`、`Pool`、`Queue/Pipe`、共享内存与 Manager、`ProcessPoolExecutor`、Windows 启动方式（spawn） | 多核并行绕开 GIL |
| 03 | asyncio 异步编程 | 事件循环、`async/await`、协程、`async with` / `async for`、`asynccontextmanager`、`Task`/`gather`/`wait`、`asyncio.Queue`、`asyncio.Semaphore`、`timeout`、`to_thread`、**结构化并发：`asyncio.TaskGroup`、`asyncio.timeout`、`anyio`**、`aiohttp/httpx` | 与 JS `Promise`/事件循环概念几乎一致，但需显式启动 loop/`asyncio.run`；`async with` 是 JS 没有的语法 |
| 04 | 网络编程：socket、urllib、requests / httpx | TCP/UDP socket、HTTP 客户端 `urllib.request`、`requests` 会话与超时、重试、文件上传；**现代默认 `httpx`（同步 + 异步，与 FastAPI / AI SDK 生态一致）**，`requests` 定位为同步老项目 / 维护模式 | `requests` ≈ axios；socket 编程与 Node `net` 类似 |
| 05 | 系统与进程编程：sys、subprocess、pickle、StringIO、operator、math/random/statistics；CLI 参数解析 | `sys.argv/exit/stdout`、`subprocess.run/Popen`（**`shell=True` 的命令注入风险，参数用列表传递**）、`pickle` 序列化安全边界、`io.StringIO/BytesIO`、`operator` 函数式工具、`math`/`random`/`statistics`；`argparse`（标准库）与 `typer`/`click`（工程 CLI） | `subprocess` ≈ Node `child_process`；pickle 反序列化有安全风险 |
| 06 | SMTP 邮件与自动化脚本（了解） | `smtplib`、`email` 构造、定时任务与脚本化（`APScheduler` 入门） | 了解即可，生产中多由第三方邮件服务替代 |

**阶段三面试重点**：GIL 是什么、为什么多线程跑满 CPU 不行；线程 / 进程 / 协程的选型；asyncio 事件循环与 `await` 原理；进程间通信方式；`multiprocessing` 在 Windows 下的坑；`subprocess` 与 `os.system` 区别。

---

### 阶段 04：Web 后端与数据库（6 篇）

**目标**：能独立做一个带数据库、鉴权、流式接口的后端服务。**对应菜鸟教程高级篇：MySQL（mysql-connector / PyMySQL）、MongoDB、uWSGI。**

| # | 标题 | 核心知识点 | JS/TS 对照 |
|---|------|-----------|-----------|
| 01 | Web 框架概览：Flask / FastAPI / Django 选型 | WSGI vs ASGI、三大框架定位（Flask 轻量、FastAPI 异步 + 类型、Django 全家桶）、项目结构、选型依据 | Flask ≈ Express；FastAPI ≈ Hono + Zod + OpenAPI；Django ≈ NestJS 全家桶 |
| 02 | FastAPI 核心：路由、Pydantic、依赖注入、OpenAPI | 路由与参数、`pydantic` 模型校验、依赖注入（`Depends`）、`lifespan` 上下文管理器（`@app.on_event` 已废弃）、中间件、异常处理、自动文档 | Pydantic ≈ Zod；依赖注入思路与 NestJS 对照 |
| 03 | 数据库：MySQL（mysql-connector / PyMySQL）、SQLAlchemy 2.0 + Alembic | 驱动连接、连接池、ORM 模型、Session、事务、关系映射、迁移（Alembic）；**异步 SQLAlchemy（`create_async_engine` / `async_sessionmaker`）与异步驱动（asyncpg / psycopg 3）**，与 FastAPI 的 `async def` 路由配合；PostgreSQL 侧（`psycopg` / SQLAlchemy + pgvector 向量类型，与 Node 第 15 篇、AI 阶段四对齐） | SQLAlchemy ≈ Drizzle/Prisma；Alembic ≈ drizzle-kit |
| 04 | NoSQL：MongoDB 与 Redis | `pymongo`、文档模型、索引；`redis-py`、缓存、过期、分布式锁、限流 | 对应 Node 系列第 13/14 篇的 Python 侧实现 |
| 05 | 认证鉴权、SSE 与 WebSocket | JWT/OAuth2、Session、中间件鉴权、SSE（`StreamingResponse`）、WebSocket、依赖注入取当前用户；**现代选型：`pyjwt` / `authlib`、`argon2-cffi` / `pwdlib`**（`passlib` 已停更、`python-jose` 有 CVE 历史，只作「了解历史」） | 与 Node 全栈第 06 篇协议原理一致，本篇讲 FastAPI 落地 |
| 06 | 部署：gunicorn / uvicorn、uWSGI 对比、Nginx、Docker；后台任务与消息队列 | ASGI 服务器、worker 模型、反向代理、Dockerfile 多阶段构建、健康检查；后台任务与调度：Celery / RQ / ARQ / Dramatiq / APScheduler，消息队列客户端（RabbitMQ / Kafka，了解）；**本机降级路径**：无 Docker 时用宿主机直装（uvicorn + Nginx / 远程环境）跑通，Dockerfile 只写不强制本地构建 | uWSGI 作为历史方案对比；部署通用原理对话《13 前端运维》 |

**阶段四面试重点**：WSGI vs ASGI；FastAPI 依赖注入原理；ORM N+1 与懒加载；连接池大小；Alembic 迁移流程；JWT 过期与刷新；SSE 与 WebSocket 选型；gunicorn worker 类型与数量（CPU×2+1 等经验值）。

---

### 阶段 05：数据采集、分析与 AI 生态（7 篇）

**目标**：接上你的 AI 工程主线——用 Python 做数据采集/分析、调用大模型、跑通 RAG、微调与部署。**对应菜鸟教程高级篇：爬虫、Scrapy、selenium、pyecharts、OpenAI、AI 绘画。**

| # | 标题 | 核心知识点 | 说明 |
|---|------|-----------|------|
| 01 | 爬虫：requests、BeautifulSoup、Scrapy、Selenium / Playwright | 请求与解析（`BeautifulSoup`/`lxml`）、反爬与合规（robots、频率、Headers）、Scrapy 架构、动态渲染（**Playwright（Python）为主，Selenium 作对比**） | 医疗场景注意合规：只采集公开药品说明书，不碰患者数据 |
| 02 | NumPy 与 Pandas 数据处理 | `ndarray`、广播、索引切片、`DataFrame`、读写 CSV/Excel、groupby/merge/pivot、缺失值处理；**Jupyter / ipykernel** 交互式分析环境（uv 管理 kernel）；了解 `polars` / `duckdb` 作为 Pandas 替代 | 用药品销售/库存数据集做清洗统计 |
| 03 | 数据可视化：matplotlib、pyecharts | 图表类型选择、`matplotlib` 基础、`pyecharts` 交互图、大屏图表 | 与前端专题「可视化」分工：本篇是 Python 侧生成 |
| 04 | OpenAI SDK 与 LLM 应用、AI 绘画（了解） | `openai` Python SDK（兼容 DeepSeek/通义）、Chat Completions、流式、Function Calling、结构化输出（**`PydanticAI` / `Instructor`**）、图像生成模型简介 | 与 AI 工程阶段二概念一一对应，本篇是 Python 实现版；文生图概念与多模态应用见 AI 路线图阶段十 10.1，本篇只演示 Python SDK 调用 |
| 05 | LangChain / LlamaIndex 与 RAG | Chain/Agent/Retriever、`langchain` 与 `langgraph`、`llamaindex`、向量库集成、RAG 流程；**评估：`Ragas`**（与 AI 阶段九对齐）；**`MCP Python SDK` / `FastMCP`**（与 AI 阶段五 MCP 对齐）；**本机降级路径**：本地 PG 无 pgvector 时，向量检索先用 SQLite / 内存 + 余弦相似度跑通 | 已并入新主线阶段三（RAG / Ragas）与阶段五（LangGraph / FastMCP） |
| 06 | PyTorch 与 HuggingFace Transformers | Tensor、自动求导、`Dataset`/`DataLoader`、模型训练闭环、`transformers` 的 pipeline/tokenizer/model、LoRA 微调入门（peft） | 补强 AI 工程阶段七；消费级 GPU 可跑通，无 GPU 时用 CPU 小模型 / 远程环境 |
| 07 | 本地推理与部署：Ollama / vLLM / llama.cpp | Ollama 本地模型、vLLM 服务化、GGUF 量化（llama.cpp）、OpenAI 兼容接口调用；**本机降级路径**：vLLM 需 GPU 时改为 Ollama 或远程 API | 补强 AI 工程阶段八；AI 绘画管线作为可选延伸 |

**阶段五面试重点**：Python 调用 LLM 的超时重试与并发；GIL 对推理调用影响；RAG 检索链路的 Python 栈组件；PyTorch 训练循环基本步骤；`DataLoader` 的 `num_workers` 与 Windows 问题；Transformers `AutoTokenizer/AutoModel`；vLLM 与 Ollama 的定位差异。

---

### 阶段 06：工程化、测试与桌面（4 篇）

**目标**：把 Python 当工程干——可安装、可测试、可调试、可交付。**对应菜鸟教程基础篇：虚拟环境的创建、类型注解、标准库概览的工程化收口。**

| # | 标题 | 核心知识点 | JS/TS 对照 |
|---|------|-----------|-----------|
| 01 | 工程化：uv、pyproject、src layout、ruff、mypy、pre-commit、CI、打包发布 | `pyproject.toml`、依赖分组（dev/test）、`src/` 布局、ruff（lint+format）、mypy 配置、pre-commit、GitHub Actions；**打包发布：`uv build` / `hatchling` / `twine`，可安装包与发布流程**（阶段一只引入最小配置，本篇讲工程化深化与 CI） | uv ≈ pnpm；pyproject ≈ package.json；ruff ≈ ESLint+Prettier；mypy ≈ tsc |
| 02 | pytest：fixture、parametrize、mock | 测试发现、fixture 作用域、`parametrize`、`pytest-mock`、覆盖率、异步测试（`pytest-asyncio`）、`monkeypatch`；**FastAPI `TestClient` / `httpx.AsyncClient` 接口测试**；可选 `hypothesis` 属性测试 | pytest ≈ Vitest；fixture ≈ setup/teardown + 依赖注入 |
| 03 | 日志、配置、调试与性能剖析 | `logging` 配置与分级、`pydantic-settings` / dotenv、`pdb`/`breakpoint()`、`cProfile`/`line_profiler`、内存剖析（`tracemalloc`）；**`py-spy`（线上 / 无侵入剖析）**；结构化日志可提 `structlog`（可选） | logging ≈ 结构化日志库；cProfile ≈ Chrome DevTools Profiler 的 Python 版 |
| 04 | 桌面端：PyQt / Tkinter（了解） | `PyQt6` 信号槽、布局、Tkinter 最小窗口 | Electron 的 Python 对应物（前端专题第 28 篇），选型看团队栈：Web 栈选 Electron，要复用 Python 数据 / AI 生态选 PyQt；只要求了解，不做深挖 |

**阶段六面试重点**：virtualenv / conda / uv 的区别；`pyproject.toml` 与 `requirements.txt`；pytest fixture 作用域；mock 在哪一层打桩；`logging` 为什么不要用 `print`；如何定位内存泄漏与慢函数。

---

### 阶段 07：生产化与综合项目（3 篇）

**目标**：把前面所有能力收口成一个能上线的项目，补齐生产化与合规视角。**对应菜鸟教程高级篇：量化、Markdown（可选扩展）。**

| # | 标题 | 核心知识点 | 说明 |
|---|------|-----------|------|
| 01 | 生产架构、可观测性、安全与合规 | 分层架构、配置与密钥管理、结构化日志与链路追踪（OpenTelemetry）、健康检查、限流熔断、依赖安全（`pip-audit`）、医疗数据合规（脱敏、最小权限） | 复用 AI 工程阶段九的评估/可观测/安全框架，落到 Python 技术栈 |
| 02 | 综合项目：医疗 AI 服务（FastAPI + RAG + 部署） | 把 FastAPI、SQLAlchemy、Redis、LangChain/RAG、Ollama/vLLM、Docker、CI 串起来，做一个「药品说明书问答」后端；**本机降级路径**：无 Docker 时宿主机直装跑通、向量检索用 SQLite / 内存 + 余弦相似度、本地模型用 Ollama 或远程 API 替代 vLLM | 与 AI 工程系列的 `apps/api` / `apps/agent` 对照/互补，形成完整交付闭环 |
| 03 | 可选扩展：量化数据处理与 Markdown 处理 | `pandas`/`numpy` 金融时间序列基础、`markdown` 库与文档转换 | 菜鸟教程条目的收口，按兴趣选做，不纳入主线考核 |

**阶段七面试重点**：Python 服务如何做优雅停机与健康检查；GIL 对多 worker 部署的影响；生产环境依赖锁定与漏洞扫描；医疗场景的数据脱敏与审计日志。

---

## 三、菜鸟教程目录覆盖映射

> 说明：下表逐项列出菜鸟教程条目与其落点，确保「无遗漏」；标注「了解 / 可选 / 跳过」的条目不作为必学要求。

### 3.1 基础篇（35 项）

| 菜鸟教程条目 | 落点篇目 | 处理 |
|-------------|---------|------|
| Python3 简介 / 环境搭建 / Pycharm / VScode / 解释器 | 01-01 | 必学 |
| Python3 基础语法 / 注释 / 运算符 / 输入输出 / 编程第一步 / `__name__` | 01-02 | 必学 |
| Python3 数字(Number) / 字符串 / 数据类型转换 | 01-03 | 必学 |
| Python3 列表 / 元组 / 字典 / 集合 / 推导式 / 数据结构 | 01-04 | 必学 |
| Python3 条件控制 / 循环语句 | 01-05 | 必学 |
| Python3 函数 / lambda | 01-06 | 必学 |
| Python3 命名空间/作用域 | 01-06、02-02 | 必学 |
| Python3 模块 / 标准库概览 / File / OS / with | 01-07 | 必学 |
| Python3 输入和输出 | 01-02、01-07 | 必学 |
| Python3 错误和异常 | 01-08 | 必学 |
| Python3 面向对象 | 01-09 入门、02-03 进阶 | 必学 |
| Python3 类型注解 | 01-09 入门、02-04 进阶 | 必学 |
| Python 虚拟环境的创建 | 01-01、06-01 | 必学（uv 主线 + venv 兼容） |
| Python3 迭代器与生成器 | 02-01 | 必学 |
| Python3 装饰器 | 02-02 | 必学 |
| Python3 实例 / 测验 | 各阶段实验与自测 | 融入阶段实验 |

### 3.2 高级篇（43 项）

| 菜鸟教程条目 | 落点篇目 | 处理 |
|-------------|---------|------|
| Python3 正则表达式 / re 模块 | 02-06 | 必学 |
| Python3 JSON / XML 解析 | 02-06 | JSON 必学；XML 了解 |
| Python3 日期和时间 / datetime 模块 | 02-06 | 必学 |
| Python3 内置函数 / operator / math / random / statistics | 01-04、03-05 | 必学 |
| Python3 logging 模块 | 02-06、06-03 | 必学 |
| Python hashlib | 02-06 | 必学 |
| Python csv 模块 | 02-06 | 必学 |
| Python3 CGI 编程 | — | **已过时，跳过**（现代 Web 后端走阶段 04） |
| Python3 MySQL(mysql-connector) / MySQL(PyMySQL) | 04-03 | 必学，二选一为主、了解另一 |
| Python3 MongoDB | 04-04 | 必学 |
| Python3 pip | 01-01、06-01 | 必学（uv 为主） |
| Python uWSGI 安装配置 | 04-06 | 了解，并入 gunicorn/uvicorn 对比 |
| Python3 多线程 / threading 模块 / queue 模块 | 03-01 | 必学 |
| Python asyncio 模块 | 03-03 | 必学 |
| Python3 网络编程 / urllib / requests | 03-04 | 必学 |
| Python3 SMTP 发送邮件 | 03-06 | 了解 |
| Python sys 模块 / subprocess 模块 / Pickle 模块 / StringIO 模块 | 03-05 | 必学 |
| Python3 爬虫 / Scrapy 库 / selenium 库 | 05-01 | 必学 |
| Python pyecharts | 05-03 | 必学（可视化选学） |
| Python OpenAI / AI 绘画 | 05-04 | OpenAI 必学；AI 绘画了解 |
| Python 有帮助的资源 | 文末参考资源池 | 参考 |
| Python 量化 | 07-03 | 可选 |
| Python Markdown | 07-03 | 可选 |

### 3.3 本路线新增（菜鸟教程未覆盖、现代 Python 必备）

- 01-03 `str` vs `bytes`、`encode/decode` 与 Unicode 陷阱
- 01-04 / 01-06 / 01-07 `collections`（`deque`/`Counter`/`defaultdict`/`namedtuple`）、`enum`、`dataclasses`、`contextlib`、`functools`（`lru_cache`/`cache`/`partial`/`singledispatch`）、循环导入的成因与规避
- 01-01 最小工具链前置：`uv init` + `ruff` + `mypy` 基础配置
- 02-04 现代 typing（`Self`、`override`、`ParamSpec`、`TypeVarTuple` / `Unpack`、`NotRequired`、`Annotated`、`type` 语句、`Final`）与 mypy 严格模式
- 02-05 对象模型、内存管理、GC 与 GIL；free-threaded Python / JIT 延伸了解
- 02-06 `datetime` 的 aware vs naive 与 `zoneinfo` 时区处理
- 03-02 `multiprocessing`
- 03-03 结构化并发（`TaskGroup`、`asyncio.timeout`、`anyio`）与 `async with` / `async for` / `asynccontextmanager` / `asyncio.Semaphore`
- 03-04 `httpx`（同步 + 异步）
- 03-05 CLI 参数解析（`argparse` / `typer` / `click`）与 `subprocess` `shell=True` 注入风险
- 04-01 ~ 04-06 Web 后端与部署现代化（FastAPI `lifespan`、SQLAlchemy 2.0 同步 + 异步、Alembic、pgvector、现代认证库、后台任务与消息队列）
- 05-01 Playwright（Python）、05-02 NumPy / Pandas / Jupyter、05-04 结构化输出（PydanticAI / Instructor）、05-05 ~ 05-07 LangChain / MCP Python SDK / Ragas / PyTorch / vLLM
- 06-01 ~ 06-03 工程化、打包发布（`uv build` / `hatchling` / `twine`）、pytest（含 FastAPI `TestClient`）、`py-spy` 性能剖析

---

## 四、参考资源池

- **官方文档**：Python 官方文档（docs.python.org/zh-cn/3/）、PEP 8、PEP 484（类型提示）、PEP 492（async/await）
- **教程与路线**：菜鸟教程《Python3 教程》（本篇覆盖映射对象）、roadmap.sh Python 路线图
- **工具链**：uv 官方文档、ruff、mypy、pytest、FastAPI、SQLAlchemy、LangChain、PyTorch、vLLM
- **本项目对照**：`docs/roadmap/ai-agent-fullstack-roadmap.md`（现行主线，AI 工程分工与阶段依赖）、`docs/plans/00 frontend-engineering-outline.md`（总索引）

---

*创建时间：2026-12-21｜本次仅落大纲；实验目录后改为全系列共用 `labs/python/`（2026-12-25），文章归档 `docs/articles/14 python/{NN} {阶段名}/`｜更新：2026-12-21 审阅修正（Node 篇号 13/14、01-08 拆分为 01-08 异常 / 01-09 OOP + 类型注解，合计 41 篇；41 篇定性为覆盖清单，阶段开工前再定稿；最小工具链前置到 01-01；补现代 Python 必备知识点与本机降级路径）｜审阅二：2026-12-21（与现有大纲对齐：补 `str` vs `bytes` / 循环导入 / `TypeVarTuple` / `zoneinfo` / `async with` / `shell=True` 风险 / FastAPI `lifespan` / 异步 SQLAlchemy 八个知识点，篇数不变；3.2 映射表 JSON 落点修正为 02-06；05-04 / 06-04 补与 AI 路线图、前端专题的分工）*
