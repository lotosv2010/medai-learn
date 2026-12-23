# Python 学习提示词 · 阶段04「Web 后端与数据库」· 第03篇：数据库：MySQL（mysql-connector / PyMySQL）、SQLAlchemy 2.0 + Alembic

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段04 第03篇 ｜ 阶段大纲 `docs/roadmap/python-phase-04-web-backend-outline.md` ｜ 实验 `labs/python/phase04-web-backend/03-mysql-sqlalchemy-alembic/` ｜ 文章 `docs/articles/14 python/04 Web 后端与数据库/`

## 〇、开工前置

- **本阶段第一篇（04-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-04-web-backend-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段04「Web 后端与数据库」第03篇《数据库：MySQL（mysql-connector / PyMySQL）、SQLAlchemy 2.0 + Alembic》
- 副标题：Drizzle 教你「schema 即代码」，SQLAlchemy 2.0 教你「Session 即工作区」——真正要迁的不是语法，是「对象什么时候变成 SQL」的心智模型
- 核心知识点：驱动连接、连接池、ORM 模型、Session、事务、关系映射、迁移（Alembic）；**异步 SQLAlchemy（`create_async_engine` / `async_sessionmaker`）与异步驱动（asyncpg / psycopg 3）**，与 FastAPI 的 `async def` 路由配合；PostgreSQL 侧（`psycopg` / SQLAlchemy + pgvector 向量类型，与 Node 第 15 篇、AI 阶段四对齐）
- JS/TS 对照：SQLAlchemy ≈ Drizzle/Prisma；Alembic ≈ drizzle-kit
- 对应菜鸟教程条目：Python3 MySQL(mysql-connector) / MySQL(PyMySQL)
- 与前后篇的分工：本篇讲驱动 / 连接池 / ORM 模型 / Session / 事务 / 关系映射 / Alembic 迁移 / 异步 SQLAlchemy，用 SQLite 跑通主线、MySQL 驱动与 PostgreSQL + pgvector 只做说明；Redis 缓存与分布式锁留给 04-04，把 Session 注入 FastAPI 路由的完整写法在 04-02 的 `Depends` 基础上本篇只补「`yield` 依赖 + 事务提交 / 回滚」这一段，连接池在生产环境的配置调优留给 04-06

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase04-web-backend/03-mysql-sqlalchemy-alembic/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase04-web-backend/03-mysql-sqlalchemy-alembic/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
4. 记录真实输出：把实际运行输出（数字、报错、对比结果）原样贴进 README 的「## 实际输出（YYYY-MM-DD）」小节；不允许写「预期输出」，不允许编造。
5. 自测面试题：用本篇「面试核心问」和阶段面试重点考我（可用 /quiz），我答完后给标准答案与加分答案；答不清的知识点回到第 1 步重讲。
6. 回填进度：在 `docs/learning/progress.json` 的 `knowledgeMap` 下新建或更新 `python` 分组（状态只用：未开始｜了解｜理解｜掌握；值形如 `{"知识点": "理解"}`），并在 `completedTopics` 追加 `{"Python": [本篇知识点...]}`（已存在 "Python" 分组则追加到其数组）。不建 `docs/learning/notes/` 笔记、不调用 /learn 建笔记，实验 README 就是笔记。

### 约束
- 本段只学与练，不写文章、不调用 /publish。
- 环境：Windows 10 + PowerShell，Python 3.12.10 + uv；无 Docker，本地 PostgreSQL 无 pgvector；需要外部服务的实验按下面「前置准备 / 降级路径」执行。
- 密钥只从仓库根目录 `.env.local` 读；uv 不会自动加载它，用 `python-dotenv` / `pydantic-settings` 显式加载；缺 key 时给中文提示和获取地址，不抛栈。
- 实验代码过 `ruff check` + `ruff format` + `mypy --strict`（阶段 01 第 01 篇负责初始化这三项配置）。
- 公开内容不得出现任何公司名或业务线名称。
- 本篇实验预算：纯本地 ¥0（无 API key，主线用 SQLite 文件库，MySQL / PostgreSQL 可选、不装也能跑通全文）

### 本篇前置准备 / 降级路径
在 `labs/python/` 下执行 `uv add sqlalchemy alembic aiosqlite`，主线全部用 SQLite 文件库（`sqlite:///./druglabel.db`）——SQLAlchemy 2.0 + Alembic 对 SQLite 完全可用，建表、迁移、关系查询、异步查询一行不少。可选真实服务：本机若已装 MySQL，再 `uv add pymysql` 并把 URL 换成 `mysql+pymysql://user:pwd@localhost:3306/druglabel`，代码不变；没装就跳过，README 里注明「MySQL 驱动只做 URL 切换演示」。异步部分用 `aiosqlite` 演示 `create_async_engine` + `async_sessionmaker`；`asyncpg` / `psycopg 3` 只做说明。本地 PostgreSQL 无 pgvector，pgvector 向量类型只做文字说明、不跑实验，阶段 05 讲 RAG 时再用 JS 余弦降级。无需 Docker。Alembic 在实验目录下执行 `uv run alembic init migrations` 初始化，`env.py` 里的 URL 改成 SQLite 文件路径。

### 本篇实验要看见的三件事
① 用 `DeclarativeBase` 声明 `Drug` / `Instruction` 两个模型（一对一关系），`alembic revision --autogenerate -m "create drugs instructions"` 生成首个迁移文件，打开文件看 `upgrade()` 里的 `op.create_table(...)`，再 `alembic upgrade head` 在 SQLite 里建出两张表；② 插入 3 个药品 + 3 份说明书后，开 `create_engine(..., echo=True)`，遍历 `for d in session.scalars(select(Drug))` 再访问 `d.instruction.dosage`，README 里数 SQL 日志条数——1 条查药品 + 3 条逐个查说明书 = 4 条（N+1）；改成 `select(Drug).options(selectinload(Drug.instruction))` 后再跑一遍，日志变成 2 条（1 条药品 + 1 条 `IN (...)` 批量查说明书）；③ 用 `create_async_engine("sqlite+aiosqlite:///./druglabel.db")` + `async_sessionmaker` 在 `async def` 里 `await session.scalar(select(Drug).where(Drug.name == "氯雷他定片"))` 完成一次查询并打印结果，证明异步引擎与同步引擎写法只差 `await`。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段04「Web 后端与数据库」的第03篇文章，具体如下：
{{
## 知识点范围

### 第 03 篇：数据库：MySQL（mysql-connector / PyMySQL）、SQLAlchemy 2.0 + Alembic

**副标题**：Drizzle 教你「schema 即代码」，SQLAlchemy 2.0 教你「Session 即工作区」——真正要迁的不是语法，是「对象什么时候变成 SQL」的心智模型

> 本篇讲驱动 / 连接池 / ORM 模型 / Session / 事务 / 关系映射 / Alembic 迁移 / 异步 SQLAlchemy，用 SQLite 跑通主线，MySQL 驱动与 PostgreSQL + pgvector 只做说明；Redis 缓存留给 04-04，Session 注入 FastAPI 的 `yield` 依赖写法在本篇补齐，连接池调优留给 04-06

#### 一、使用与实践

- 「药品说明书助手」的 `Drug` 与 `Instruction` 是一对一关系，列表页 `GET /drugs` 要同时显示每条药品的用法用量——Drizzle 里要手写 `with: { instruction: true }` 或 `relation("instruction")`，SQLAlchemy 里默认懒加载会变成 N+1，必须显式 `selectinload` 才能一条 `IN` 查完，这个坑在生产环境会把数据库打满
- 处方 `Prescription` 写入时同时要插 `Prescription` 主表和 3 条 `PrescriptionItem` 明细，任何一条失败都要整体回滚——SQLAlchemy 的 Session 天然是事务边界，`with session.begin():` 一行包住，不用像 Node 里手动 `BEGIN / COMMIT / ROLLBACK`
- 表结构会变（给 `Drug` 加一个 `manufacturer` 字段），手工改生产库的表迟早会漂移；Alembic 用 `alembic revision --autogenerate` 从模型 diff 出迁移文件、`alembic upgrade head` 按顺序执行，团队每人一份 SQLite 都能复现同样的表结构

#### 二、设计与原理

- 驱动连接：SQLAlchemy 用一个 URL 描述「驱动 + 数据库 + 地址」，如 `sqlite:///./druglabel.db`、`mysql+pymysql://user:pwd@host/db`、`postgresql+psycopg://...`；`mysql-connector` 与 `PyMySQL` 是两个纯 Python 的 MySQL 驱动，选一个装即可。为什么这样设计：把「数据库方言」和「驱动」都塞进 URL，是为了让 ORM 层代码不感知底层是什么库，换库只改一行字符串。对照 Node：Drizzle / Prisma 也是用 URL / provider 配置区分数据库，但驱动是包内部绑定的，不像 SQLAlchemy 可以在 URL 里任意拼
- 连接池：`create_engine(url, pool_size=5, max_overflow=10, pool_pre_ping=True)`，引擎内部维护连接池，`Session` 每次拿连接是从池里借、用完还回去；`pool_pre_ping=True` 在借出前发一个 `SELECT 1` 防止拿到 MySQL 8 小时断开后的死连接。为什么这样设计：TCP 建连 + 认证握手成本高，池化是后端标配。对照 Node：Prisma / Drizzle（pg）也有连接池，默认值与 SQLAlchemy 不同，迁移时要把 `connection_limit` 换算成 `pool_size + max_overflow`
- ORM 模型（2.0 风格）：`class Base(DeclarativeBase)` + `class Drug(Base): __tablename__ = "drugs"; drug_id: Mapped[int] = mapped_column(primary_key=True)`；`Mapped[int]` 类型注解直接决定列类型，`str` → VARCHAR、`int` → INTEGER。为什么这样设计：2.0 把类型注解和列定义合一，`mypy` 可以直接检查模型字段，老 1.x 的 `Column(Integer)` 与注解是两套。对照 Drizzle：`integer("drug_id").primaryKey()` 是函数式声明，类型推导靠 TS 泛型；SQLAlchemy 是「类注解 → 列类型」反向推导，两者殊途同归，但 Python 的注解在运行时存在，所以 ORM 能直接读
- Session 与事务：`Session` 是「工作区」，对象在里面被追踪，`session.add(obj)` 不发 SQL，`session.commit()` 才把所有变更在一个事务里刷到数据库；`with session.begin():` 自动 commit / rollback。为什么这样设计：Unit of Work 模式——把多次操作攒成一次事务，既减少往返又保证原子性。对照 Prisma：`prisma.$transaction([...])` 要显式传数组，SQLAlchemy 的 Session 默认就是事务，`commit()` 之前所有操作都可回滚；对照 Drizzle：`db.transaction((tx) => ...)` 需要传 `tx`，SQLAlchemy 的 Session 自带事务语义、不需要显式传递
- 关系映射与 N+1：`instruction: Mapped["Instruction"] = relationship(back_populates="drug")`，访问 `drug.instruction` 时默认懒加载（Lazy Load）——在循环里访问 N 次就发 N 条 SQL，这就是 N+1；解法是 `select(Drug).options(selectinload(Drug.instruction))` 预加载，把 N 条合并成 1 条 `IN (...)`。为什么这样设计：默认懒加载是为了「不用的关系不查」，但这个默认在列表接口里几乎总是错的。对照 Prisma：`include: { instruction: true }` 默认就是 `IN` 批量，Prisma 把「不 N+1」做成了默认；Drizzle 的 `with` 也是预加载。从 Node 迁过来最容易踩的就是「以为 ORM 都会自动批量」，SQLAlchemy 要你显式说
- Alembic 迁移：`alembic init` 生成 `alembic.ini` + `env.py`，`alembic revision --autogenerate` 对比「模型定义」与「数据库现状」生成迁移脚本（含 `upgrade()` / ` downgrade()`），`alembic upgrade head` 按版本链执行；每个迁移有唯一 revision id，`alembic_version` 表记录当前版本。为什么这样设计：迁移脚本是 Python 文件，可以手改、可以 code review、可以在不同环境按顺序重放。对照 drizzle-kit：`drizzle-kit generate` 也是从 schema diff 出 SQL 文件，但 Alembic 用 Python 而不是 SQL 写迁移，可以在迁移里写数据转换逻辑（如「把旧的 spec 字段拆成 strength + count」）
- 异步 SQLAlchemy：`create_async_engine("sqlite+aiosqlite:///...")` + `async_sessionmaker(engine)`，查询要 `async with session.begin() as s: result = await s.scalar(select(...))`；异步引擎必须配异步驱动（`aiosqlite` / `asyncpg` / `psycopg 3`），同步驱动会阻塞事件循环。为什么这样设计：FastAPI 的 `async def` 路由跑在事件循环上，任何同步数据库调用都会卡住所有请求，异步引擎让「等数据库」的时间可以让出去给别的请求。对照 Node：Node 的 pg / mysql2 天生异步，从来没有「同步驱动」这个问题；Python 是先有同步生态再补异步，所以要显式选异步驱动 + 异步引擎 + `await`，三处缺一处就退回阻塞
- PostgreSQL 与 pgvector：PostgreSQL 用 `postgresql+psycopg://...` 连接，`pgvector` 扩展提供 `Vector(1536)` 列类型，SQLAlchemy 生态用 `pgvector.sqlalchemy` 包注册向量类型；本机 PostgreSQL 无 pgvector 扩展，向量检索的实验在阶段 05 RAG 时用 SQLite + JS 余弦相似度降级跑通，本篇只做文字说明。对照 Node 第 15 篇与 AI 阶段四：`drizzle-orm` + `pgvector` 的用法一致，都是「一列存浮点数组 + 一个 `<=>` 距离运算符」

#### 三、工程落地参考

```python
# druglabel: SQLAlchemy 2.0 模型 → SQLite 建表 → selectinload 消灭 N+1（alembic 迁移见实验 README）
from sqlalchemy import ForeignKey, String, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship, selectinload

DB_URL = "sqlite:///./druglabel.db"  # 👈 换 MySQL 只改这一行：mysql+pymysql://user:pwd@localhost/druglabel


class Base(DeclarativeBase):
    pass


class Drug(Base):
    __tablename__ = "drugs"
    drug_id: Mapped[int] = mapped_column(primary_key=True)  # 👈 Mapped[int] 直接决定列类型
    name: Mapped[str] = mapped_column(String(64))
    instruction: Mapped["Instruction"] = relationship(back_populates="drug")  # 👈 默认懒加载 = N+1 源头


class Instruction(Base):
    __tablename__ = "instructions"
    instruction_id: Mapped[int] = mapped_column(primary_key=True)
    drug_id: Mapped[int] = mapped_column(ForeignKey("drugs.drug_id"))
    dosage: Mapped[str] = mapped_column(String(255))
    drug: Mapped[Drug] = relationship(back_populates="instruction")


def seed(session: Session) -> None:
    for name, dosage in [("阿莫西林胶囊", "一次 0.5g，每 8 小时一次"), ("布洛芬缓释胶囊", "一次 1 粒，一日 2 次"), ("氯雷他定片", "一次 10mg，一日 1 次")]:
        session.add(Drug(name=name, instruction=Instruction(dosage=dosage)))  # 👈 级联：add 主表自动 add 明细
    session.commit()


def list_with_dosage(session: Session, eager: bool) -> list[tuple[str, str]]:
    stmt = select(Drug).options(selectinload(Drug.instruction)) if eager else select(Drug)  # 👈 eager=True 用 IN 一次查完
    return [(d.name, d.instruction.dosage) for d in session.scalars(stmt)]


if __name__ == "__main__":
    engine = create_engine(DB_URL, echo=True)  # 👈 echo=True 让每条 SQL 打到控制台，README 数条数用
    Base.metadata.create_all(engine)
    with Session(engine) as s:
        seed(s)
        print(list_with_dosage(s, eager=False))  # 👈 日志里 1 + 3 = 4 条 SQL
        print(list_with_dosage(s, eager=True))  # 👈 日志里 1 + 1 = 2 条 SQL
```

#### 四、实践演示与验证

实验目录 `labs/python/phase04-web-backend/03-mysql-sqlalchemy-alembic/`，在 `labs/python/` 下执行 `uv run python phase04-web-backend/03-mysql-sqlalchemy-alembic/main.py`。实验要看见的三件事：① 声明 `Drug` / `Instruction` 模型后 `alembic revision --autogenerate` 生成首个迁移文件，看 `upgrade()` 里的 `op.create_table(...)`，再 `alembic upgrade head` 在 SQLite 里建出两张表；② 插入 3 个药品 + 3 份说明书，开 `echo=True` 遍历药品并访问 `d.instruction.dosage`，README 数 SQL 日志：1 条药品 + 3 条说明书 = 4 条（N+1）；改 `selectinload` 后变 2 条（1 条药品 + 1 条 `IN`）；③ 用 `create_async_engine("sqlite+aiosqlite:///...")` + `async_sessionmaker` 在 `async def` 里 `await session.scalar(select(Drug).where(Drug.name == "氯雷他定片"))` 查到结果，证明异步只差一个 `await`。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 MySQL(mysql-connector) / MySQL(PyMySQL)
- SQLAlchemy 2.0 官方文档（ORM Quickstart / Session Basics / Relationships / Async IO / Connection Pools）；Alembic 官方文档（Tutorial / Autogenerate）；PyMySQL 官方文档（GitHub README）；psycopg 3 官方文档；pgvector 的 Python 绑定 pgvector-python 文档

**面试核心问**：
- 什么是 N+1 查询？SQLAlchemy 默认为什么会这样设计？`selectinload` / `joinedload` / `subqueryload` 三种预加载方式分别在什么场景用？（追问：`lazy="selectin"` 写在 relationship 上和 `options(selectinload(...))` 写在查询上，各自的作用范围是什么？）
- SQLAlchemy 的 Session 是什么？`session.add()` 之后、`commit()` 之前，SQL 发出去了吗？为什么 SQLAlchemy 要这样设计？（追问：Session 和连接池里的连接是什么关系？一个 Session 一定占一个连接吗？）
- Alembic 的迁移流程是什么？`--autogenerate` 能检测出哪些变更、检测不出哪些？（追问：迁移文件里能不能写数据迁移？怎么回滚到某个版本？）
- 连接池的 `pool_size` / `max_overflow` / `pool_pre_ping` 各是什么意思？FastAPI 多 worker 部署时，总连接数怎么算才不会超过数据库的 `max_connections`？
- 什么场景不该用 ORM？给一个「在说明书助手里用 ORM 反而更慢或更难写」的具体例子，并写出对应的原生 SQL / Core 写法
}}

## 已有笔记

- @labs/python/phase04-web-backend/03-mysql-sqlalchemy-alembic/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-04-web-backend-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/04 Web 后端与数据库/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段04「Web 后端与数据库」的第03篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
