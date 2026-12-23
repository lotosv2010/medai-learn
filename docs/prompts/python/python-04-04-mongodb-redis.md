# Python 学习提示词 · 阶段04「Web 后端与数据库」· 第04篇：NoSQL：MongoDB 与 Redis

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段04 第04篇 ｜ 阶段大纲 `docs/roadmap/python-phase-04-web-backend-outline.md` ｜ 实验 `labs/python/phase04-web-backend/04-mongodb-redis/` ｜ 文章 `docs/articles/14 python/04 Web 后端与数据库/`

## 〇、开工前置

- **本阶段第一篇（04-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-04-web-backend-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段04「Web 后端与数据库」第04篇《NoSQL：MongoDB 与 Redis》
- 副标题：MongoDB 是「JSON 直接落库」，Redis 是「所有进程共享的一个 dict」——前端最熟的两个数据结构，在 Python 里要重新学的是「什么时候该用、什么时候是滥用」
- 核心知识点：`pymongo`、文档模型、索引；`redis-py`、缓存、过期、分布式锁、限流
- JS/TS 对照：对应 Node 系列第 13/14 篇的 Python 侧实现
- 对应菜鸟教程条目：Python3 MongoDB
- 与前后篇的分工：本篇讲 MongoDB 文档模型与 pymongo 风格、Redis 缓存 / 过期 / 分布式锁 / 限流；关系型数据（药品 / 说明书 / 处方）仍以 04-03 的 SQLAlchemy 为主，本篇只讲「哪些数据适合放文档库」；Redis 的鉴权 session / token 黑名单留给 04-05，消息队列客户端（RabbitMQ / Kafka）与 Celery 只在 04-06 做说明

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase04-web-backend/04-mongodb-redis/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase04-web-backend/04-mongodb-redis/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
4. 记录真实输出：把实际运行输出（数字、报错、对比结果）原样贴进 README 的「## 实际输出（YYYY-MM-DD）」小节；不允许写「预期输出」，不允许编造。
5. 自测面试题：用本篇「面试核心问」和阶段面试重点考我（可用 /quiz），我答完后给标准答案与加分答案；答不清的知识点回到第 1 步重讲。
6. 回填进度：在 `docs/learning/progress.json` 的 `knowledgeMap` 下新建或更新 `python` 分组（状态只用：未开始｜了解｜理解｜掌握；值形如 `{"知识点": "理解"}`），并在 `completedTopics` 追加 `{"Python": [本篇知识点...]}`（已存在 "Python" 分组则追加到其数组）。不建 `docs/learning/notes/` 笔记、不调用 /learn 建笔记，实验 README 就是笔记。

### 约束
- 本段只学与练，不写文章、不调用 /publish。
- 环境：Windows 10 + PowerShell，Python 3.12.10 + uv；无 Docker，本地 PostgreSQL 无 pgvector；需要外部服务的实验按下面「前置准备 / 降级路径」执行。
- 密钥只从仓库根目录 `.env.local` 读；uv 不会自动加载它，用 `python-dotenv` / `pydantic-settings` 显式加载；缺 key 时给中文提示和获取地址，不抛栈。
- 实验代码过 `ruff check` + `ruff format` + `mypy --strict`（阶段 01 第 01 篇负责初始化这三项配置）。
- 公开内容不得出现任何公司名或业务线名称。
- 本篇实验预算：纯本地 ¥0（无 API key；Redis 用 `fakeredis` 内存替代，MongoDB 用 `mongomock` 或内存 dict 模拟，真实服务可选）

### 本篇前置准备 / 降级路径
在 `labs/python/` 下执行 `uv add fakeredis pymongo mongomock`。Redis 主线用 `fakeredis.FakeRedis()`（与 `redis-py` 同一套 API，数据在进程内存里，TTL / `SET NX EX` / 限流脚本全部可跑）；本机若已装 Redis，把 `FakeRedis()` 换成 `redis.Redis(host="localhost", port=6379, decode_responses=True)` 即可，代码不变。MongoDB 部分：本机是否已装不确定，主线用 `mongomock.MongoClient().druglabel`（pymongo 风格的内存实现）或直接用一个 `dict[str, dict]` 模拟集合，只演示文档结构与 `find_one` / `create_index` 的调用形态，不要求连真实服务；pymongo 代码要完整写出但不强制执行。无需 Docker / MySQL / PostgreSQL。

### 本篇实验要看见的三件事
① `fakeredis` 里 `r.set("drug:1", json, ex=10)` 后立刻 `r.ttl("drug:1")` 返回 10，`time.sleep(2)` 后再 `ttl` 返回 8（真实递减数字以输出为准），`sleep` 到过期后 `r.get("drug:1")` 返回 `None`、`ttl` 返回 -2——把三次 `ttl` 真实值贴进 README；② 两个 `FakeRedis` 客户端 A / B 对同一个 key 执行 `r.set("lock:import", "A", nx=True, ex=5)`，A 返回 `True`、B 立刻执行返回 `None`（一胜一负），A 执行 `r.delete` 后 B 再 `set nx` 才成功——证明「SET NX EX」是原子操作，比 `SETNX` + `EXPIRE` 两条命令安全；③ 用 mongomock 或内存 dict 存一条「药品说明书问答日志」文档 `{"drug_id": 1, "question": "...", "answer": "...", "created_at": ...}`，`collection.create_index([("drug_id", 1)])` 后执行 `find({"drug_id": 1})` 能查到，再打印 `explain()` 或索引列表证明索引存在——演示「文档库适合存这种字段不固定的日志，而不适合存处方主表」。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段04「Web 后端与数据库」的第04篇文章，具体如下：
{{
## 知识点范围

### 第 04 篇：NoSQL：MongoDB 与 Redis

**副标题**：MongoDB 是「JSON 直接落库」，Redis 是「所有进程共享的一个 dict」——前端最熟的两个数据结构，在 Python 里要重新学的是「什么时候该用、什么时候是滥用」

> 本篇讲 MongoDB 文档模型与 pymongo 风格、Redis 缓存 / 过期 / 分布式锁 / 限流；关系型主数据仍以 04-03 的 SQLAlchemy 为主，本篇只回答「哪些数据适合放文档库 / 缓存」；Redis 的 token 黑名单留给 04-05，消息队列与 Celery 只在 04-06 做说明

#### 一、使用与实践

- `GET /drugs/{id}` 的说明书正文半年才改一次，每次请求都查 SQLAlchemy 再 join 一次是浪费——把说明书 JSON 以 `drug:{id}` 为 key 存进 Redis 并设 1 小时 TTL，命中时响应从几十毫秒降到 1 毫秒以内，DB 压力直接消失；TTL 而不是「永久缓存」是因为说明书更新后不可能逐个 key 删
- 多个 uvicorn worker 同时跑「每晚 2 点重新导入全部说明书」的定时任务，不加锁会导致同一份说明书被导入两遍；用 Redis `SET lock:import <token> NX EX 300` 让所有 worker 抢同一把锁，只有一个能执行，其余跳过——这是 04-06 多 worker 部署后必须补的一课
- 说明书问答的「用户问了什么、答了什么、命中哪段说明书」这类日志字段随版本不断变化，塞进关系表就要频繁改表；放进 MongoDB 一个集合、按 `drug_id` 建索引即可，而处方 `Prescription` 这种要事务和强一致的主数据坚决不放文档库

#### 二、设计与原理

- pymongo 与文档模型：`MongoClient()["druglabel"]["qa_logs"]` 拿到集合，`insert_one({...})` 直接存一个 dict，`find({"drug_id": 1})` 用 dict 当查询条件、`_id` 自动生成；没有 schema，字段随写随有。为什么这样设计：MongoDB 的定位是「文档即数据」，适合字段不固定、读多写少、按文档整体取出的场景。对照 Node 的 mongoose：mongoose 要先定义 `Schema` 再建 `Model`，pymongo 没有这一层，校验要靠 `pydantic` 自己在应用层做——从 Node 过来会不习惯「没有 schema 定义文件」，但这也意味着更少样板
- MongoDB 索引：`collection.create_index([("drug_id", 1)])`（1 升序、-1 降序），`create_index([("drug_id", 1), ("created_at", -1)], unique=False)` 是复合索引；没建索引的 `find` 是全集合扫描。为什么这样设计：与关系库一样，索引是「用空间换查询时间」，但 Mongo 的索引建在文档字段路径上、可以索引数组内元素。对照 mongoose：`schema.index({ drug_id: 1 })` 写在 Schema 定义里，pymongo 是运行时命令、不在模型里，所以索引管理要自己写脚本或迁移
- redis-py 与缓存：`r.set("drug:1", json.dumps(drug), ex=3600)` 存字符串，`r.get("drug:1")` 取出来要自己 `json.loads`；`decode_responses=True` 让返回值是 `str` 而不是 `bytes`。为什么这样设计：Redis 是内存 KV，值只有 string / hash / list / set / zset 五种基础类型，复杂对象必须序列化成字符串。对照 Node 的 `ioredis` / `node-redis`：API 几乎一一对应，区别是 Python 里 `json.dumps` / `loads` 要显式写，Node 里 `JSON.stringify` / `parse` 也要显式写——这一步两边都省不掉
- 过期（TTL）：`set(..., ex=10)` 设 10 秒过期，`ttl(key)` 返回剩余秒数（过期后返回 -2，无过期设置返回 -1），Redis 用惰性删除 + 定期抽样删除两种策略清理过期 key。为什么这样设计：TTL 是缓存的核心语义，「数据可以在一段时间后自动失效」让业务不需要关心缓存清理。对照 Node：`redis.set(key, val, "EX", 10)` 与 Python 的 `ex=10` 等价；`fakeredis` 完整模拟了 TTL 递减行为，本地无 Redis 也能验证
- 分布式锁：`r.set("lock:import", token, nx=True, ex=5)` 一条命令完成「不存在才设置 + 设过期」，`nx=True` 保证互斥，`ex=5` 防止持有者崩溃后死锁；释放时用 Lua 脚本比对 token 再 `delete`，避免删掉别人的锁。为什么这样设计：`SETNX` + `EXPIRE` 是两条命令，中间崩溃就永远锁死；Redis 2.6.12 把两者合成一条原子命令。对照 Node：`redis.set(key, token, { NX: true, EX: 5 })` 完全一致；这是面试高频题，重点是「为什么要一条命令」和「为什么释放要比对 token」
- 限流：固定窗口用 `INCR key` + `EXPIRE key 60` 每分钟重置，滑动窗口用 `ZADD` 时间戳 + `ZREMRANGEBYSCORE` 裁剪，令牌桶用 Lua 脚本保证原子；每种都是「Redis 单线程串行执行 → 天然并发安全」。为什么这样设计：多实例部署时本地内存计数器无法共享，Redis 是所有实例都能访问的「同一份计数器」。对照 Node：express-rate-limit 默认用进程内存存储，多实例要换成 `rate-limit-redis`——Python 这边 `slowapi` 同理，默认内存、多实例要配 Redis 存储

#### 三、工程落地参考

```python
# druglabel: 说明书缓存（TTL）+ 定时导入分布式锁（SET NX EX），fakeredis 本地可跑
import json
import time
import uuid

from fakeredis import FakeRedis

r = FakeRedis(decode_responses=True)  # 👈 换真 Redis 只改这一行：redis.Redis(host="localhost")


def cache_instruction(drug_id: int, data: dict[str, str]) -> None:
    key = f"drug:{drug_id}"
    r.set(key, json.dumps(data, ensure_ascii=False), ex=10)  # 👈 ex=10：10 秒后自动失效
    print("ttl 立刻:", r.ttl(key))


def read_instruction(drug_id: int) -> dict[str, str] | None:
    raw = r.get(f"drug:{drug_id}")
    return json.loads(raw) if raw else None  # 👈 未命中返回 None，调用方回源查库


def try_acquire_lock(name: str, ttl: int = 5) -> str | None:
    token = uuid.uuid4().hex
    ok: bool | None = r.set(f"lock:{name}", token, nx=True, ex=ttl)  # 👈 NX + EX 一条原子命令
    return token if ok else None


def run_nightly_import() -> None:
    token = try_acquire_lock("import")
    if token is None:
        print("别的 worker 已持锁，本次跳过")
        return
    try:
        print("拿到锁，开始导入说明书...")
    finally:
        if r.get("lock:import") == token:  # 👈 只删自己的锁，防止误删他人的
            r.delete("lock:import")


if __name__ == "__main__":
    cache_instruction(1, {"name": "阿莫西林胶囊", "dosage": "一次 0.5g，每 8 小时一次"})
    time.sleep(2)
    print("ttl 2 秒后:", r.ttl("drug:1"), "读到:", read_instruction(1))
    run_nightly_import()  # 👈 连续调两次：第一次拿锁，第二次跳过
    run_nightly_import()
```

#### 四、实践演示与验证

实验目录 `labs/python/phase04-web-backend/04-mongodb-redis/`，在 `labs/python/` 下执行 `uv run python phase04-web-backend/04-mongodb-redis/main.py`。实验要看见的三件事：① `fakeredis` 里 `r.set("drug:1", json, ex=10)` 后立刻 `r.ttl("drug:1")` 返回 10，`time.sleep(2)` 后返回 8，再等到过期后 `r.get` 返回 `None`、`ttl` 返回 -2——把三次 `ttl` 真实值贴进 README；② 两个客户端对同一 key 执行 `SET NX EX`，A 返回 `True`、B 返回 `None`（一胜一负），A `delete` 后 B 再 `set nx` 才成功，证明「SET NX EX」是原子操作；③ 用 mongomock 或内存 dict 存一条「问答日志」文档，`create_index([("drug_id", 1)])` 后 `find({"drug_id": 1})` 能查到、索引列表里能看到该索引——演示「文档库适合存字段不固定的日志，不适合存处方主表」。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 MongoDB
- Redis 官方文档（Commands：SET / TTL / INCR / ZADD；Keyspace expiration）；redis-py 官方文档（GitHub README / Connections）；MongoDB 官方文档（ pymongo Tutorial / Indexes）；fakeredis 官方文档（GitHub README）；mongomock 官方文档（GitHub README）

**面试核心问**：
- Redis 分布式锁为什么必须用 `SET key value NX EX` 一条命令，而不是 `SETNX` + `EXPIRE` 两条？释放锁时为什么先比对 token 再 `delete`，直接 `delete` 会出什么问题？（追问：锁的过期时间设多少合适？持有者业务还没跑完锁先过期了怎么办？）
- Redis 的过期 key 是怎么被清理的？惰性删除和定期删除各指什么？为什么说「大量 key 同一时刻过期会导致请求卡顿」？
- 缓存穿透 / 缓存击穿 / 缓存雪崩分别是什么？在说明书助手里，一个不存在的 `drug_id` 被恶意反复请求属于哪一种？怎么防？
- 什么数据适合放 MongoDB、什么数据必须留在关系库？以 `Drug` / `Prescription` / 问答日志三类数据为例说明判断依据
- 容易踩的坑：把 Redis 当成持久化数据库存处方或用户资料，或者缓存对象时不设 TTL、也不在说明书更新时主动失效——分别会导致什么后果？正确做法是什么？
}}

## 已有笔记

- @labs/python/phase04-web-backend/04-mongodb-redis/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段04「Web 后端与数据库」的第04篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
