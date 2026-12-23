# Python 学习提示词 · 阶段03「并发与系统编程」· 第03篇：asyncio 异步编程

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段03 第03篇 ｜ 阶段大纲 `docs/roadmap/python-phase-03-concurrency-outline.md` ｜ 实验 `labs/python/phase03-concurrency/03-asyncio/` ｜ 文章 `docs/articles/14 python/03 并发与系统编程/`

## 〇、开工前置

- **本阶段第一篇（03-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-03-concurrency-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段03「并发与系统编程」第03篇《asyncio 异步编程》
- 副标题：你早就会用 `async/await`，但 Python 的 asyncio 把 JS 藏起来的事件循环摆到了台面上——`asyncio.run`、`async with`、`TaskGroup` 这些差异才是迁移的真正门槛
- 核心知识点：事件循环、`async/await`、协程、`async with` / `async for`、`asynccontextmanager`、`Task`/`gather`/`wait`、`asyncio.Queue`、`asyncio.Semaphore`、`timeout`、`to_thread`、**结构化并发：`asyncio.TaskGroup`、`asyncio.timeout`、`anyio`**、`aiohttp/httpx`
- JS/TS 对照：与 JS `Promise`/事件循环概念几乎一致，但需显式启动 loop/`asyncio.run`；`async with` 是 JS 没有的语法
- 对应菜鸟教程条目：Python asyncio 模块
- 与前后篇的分工：本篇讲事件循环、协程、`async with` / `async for`、`Task` / `gather` / `wait` / `TaskGroup`、`asyncio.Queue`、`Semaphore`、`timeout`、`to_thread`，是阶段 03「批量说明书处理管道」的主篇；线程与进程留在 03-01 / 03-02，真正发 HTTP 请求的 `httpx` 用法留给 03-04，本篇用 `asyncio.sleep` 模拟等待

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase03-concurrency/03-asyncio/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase03-concurrency/03-asyncio/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库，无外部依赖、无 key、无网络；`uv add httpx` 可选，本篇实验只用 `asyncio.sleep()` 模拟 I/O，不需要真发请求（03-04 才用 httpx）。入口统一用 `asyncio.run(main())`，直接调用协程函数只会得到一个协程对象、不会执行。计时用 `time.perf_counter()`，每个任务开始时打印当前相对时间以观察 `Semaphore` 的间隔效果。

### 本篇实验要看见的三件事
① `asyncio.gather` 并发 5 个 `asyncio.sleep(0.5)` 任务，总耗时 ≈ 0.5s 而不是 2.5s，证明协程在 `await` 处让出控制权；② `asyncio.timeout(0.2)` 包住一个 `sleep(1)` 的任务，触发 `TimeoutError` 并被 `except` 捕获；③ `asyncio.Semaphore(2)` 限制 6 个任务，打印每个任务的开始时间，看到任务成对启动、相邻两批间隔约 0.3s（以实际输出为准）
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段03「并发与系统编程」的第03篇文章，具体如下：
{{
## 知识点范围

### 第 03 篇：asyncio 异步编程

**副标题**：你早就会用 `async/await`，但 Python 的 asyncio 把 JS 藏起来的事件循环摆到了台面上——`asyncio.run`、`async with`、`TaskGroup` 这些差异才是迁移的真正门槛

> 本篇讲事件循环、协程、`async with` / `async for`、`Task` / `gather` / `wait` / `TaskGroup`、`asyncio.Queue`、`Semaphore`、`timeout`、`to_thread`，是阶段 03「批量说明书处理管道」的主篇；线程与进程留在 03-01 / 03-02，真正发 HTTP 请求的 `httpx` 用法留给 03-04

#### 一、使用与实践

- 批量处理 200 份药品说明书、每份都要等接口或模型返回，`gather` 把等待重叠，再用 `Semaphore(5)` 限流防止打爆下游——这是阶段 03 批量管道的核心写法
- 对接说明书解析服务时，单份超时就卡住整批；用 `asyncio.timeout` 给每个任务单独设上限，超时的记为失败、其余照常完成
- `async with` 管理数据库连接或 HTTP 客户端的生命周期，`async for` 逐条消费流式返回的说明书内容，`asyncio.Queue` 在解析协程和入库协程之间解耦

#### 二、设计与原理

- 事件循环与 `asyncio.run`：机制 → 协程只在事件循环里运行，`asyncio.run(main())` 创建循环、运行入口协程、结束时关闭；为什么这样设计 → 把循环的生命周期显式交给开发者，库代码和入口代码职责分明；与 JS/TS 的心智差异 → JS 的事件循环由运行时隐式提供、`async` 函数自动调度，Python 调用协程函数只得到协程对象，不 `run` / `await` 就什么都不执行
- `async/await` 与协程：机制 → `async def` 定义协程函数，`await` 挂起当前协程并把控制权交回循环；为什么这样设计 → 用同步的写法表达异步的等待，避免回调地狱；与 JS/TS 的心智差异 → 语法几乎一致，但 Python 的 `await` 只能在 `async def` 内使用，且协程是惰性的、需要被 `Task` 调度才会推进
- `async with` / `async for` / `asynccontextmanager`：机制 → 异步上下文管理器在进入和退出时可以 `await`，`async for` 的每次迭代也可以等待；为什么这样设计 → 连接池、锁、HTTP 客户端的获取与释放本身就是异步操作；与 JS/TS 的心智差异 → JS 没有这两个语法，只能用 `try/finally` 或异步迭代器协议模拟，这是 Python 独有的「语法级」便利
- `Task` / `gather` / `wait`：机制 → `create_task` 把协程注册成可调度的 `Task`，`gather` 并发运行并按顺序收集结果，`wait` 更底层、可控制何时返回；为什么这样设计 → 没有显式 `Task` 的协程不会被并发调度，`gather` 对标 `Promise.all`；与 JS/TS 的心智差异 → JS 的 Promise 创建即运行，Python 协程创建后「挂起不动」，这是最容易让 JS 开发者困惑的一点
- `asyncio.Queue` / `asyncio.Semaphore`：机制 → 队列 `put` / `get` 都可等待，`Semaphore(n)` 限制同时持有的协程数，`async with sem:` 自动释放；为什么这样设计 → 协程间协作和生产者-消费者解耦需要与线程版同名的原语，但等待不阻塞线程；与 JS/TS 的心智差异 → Node 没有内置并发限制原语，通常靠 p-limit 之类的库，Python 是标准库自带
- `asyncio.timeout` / `TaskGroup` 与结构化并发：机制 → `asyncio.timeout(n)` 在代码块超时后向当前任务抛 `TimeoutError`；`TaskGroup` 保证块内所有任务完成后才退出，任一失败则取消其余并抛 `ExceptionGroup`；为什么这样设计 → 3.11 引入结构化并发，杜绝「孤儿任务」和「泄漏的任务」；与 JS/TS 的心智差异 → `Promise.all` 失败不会取消其他 Promise，`AbortController` 需要手动传递，Python 把取消和超时做成了语言级机制
- `to_thread` 与 `aiohttp` / `httpx`：机制 → `asyncio.to_thread(fn)` 把阻塞函数丢进线程避免卡住循环，`httpx.AsyncClient` 提供异步 HTTP；为什么这样设计 → 事件循环是单线程的，任何同步阻塞调用都会冻结全部协程；与 JS/TS 的心智差异 → JS 里同步阻塞同样会卡住循环，但 Node 提供了更多非阻塞 API，Python 必须显式区分同步 / 异步两套库

#### 三、工程落地参考

```python
# druglabel: asyncio + Semaphore + timeout 做批量说明书处理管道
import asyncio
import time
from dataclasses import dataclass

@dataclass(frozen=True)
class Instruction:
    drug_id: str
    content: str

async def fetch_instruction(drug_id: str, sem: asyncio.Semaphore, start: float) -> Instruction | None:
    async with sem:  # 👈 最多 2 个协程同时进入，其余在此排队
        began = time.perf_counter() - start
        try:
            async with asyncio.timeout(0.25):  # 👈 单任务超时上限，到点抛 TimeoutError
                await asyncio.sleep(0.2 if drug_id != "D003" else 1.0)  # 👈 模拟接口耗时，D003 故意超时
        except TimeoutError:
            print(f"{drug_id} 超时 开始={began:.2f}s")
            return None
        print(f"{drug_id} 完成 开始={began:.2f}s")
        return Instruction(drug_id, f"{drug_id} 说明书")

async def main() -> None:
    start = time.perf_counter()
    sem = asyncio.Semaphore(2)
    ids = ["D001", "D002", "D003", "D004"]
    results = await asyncio.gather(*(fetch_instruction(i, sem, start) for i in ids))  # 👈 并发调度
    done = [r for r in results if r is not None]
    print(f"成功={len(done)} 失败={len(ids) - len(done)} 总耗时={time.perf_counter() - start:.2f}s")

if __name__ == "__main__":
    asyncio.run(main())  # 👈 创建事件循环并运行入口协程
```

#### 四、实践演示与验证

实验目录 `labs/python/phase03-concurrency/03-asyncio/`，在 `labs/python/` 下执行 `uv run python phase03-concurrency/03-asyncio/main.py`。实验要看见的三件事：① `asyncio.gather` 并发 5 个 `asyncio.sleep(0.5)` 任务，总耗时 ≈ 0.5s 而不是 2.5s，证明协程在 `await` 处让出控制权；② `asyncio.timeout(0.2)` 包住一个 `sleep(1)` 的任务，触发 `TimeoutError` 并被 `except` 捕获；③ `asyncio.Semaphore(2)` 限制 6 个任务，打印每个任务的开始时间，看到任务成对启动、相邻两批间隔约 0.3s（以实际输出为准）。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python asyncio 模块
- Python 官方文档《asyncio — 异步 I/O》《contextlib — asynccontextmanager》；AnyIO 官方文档；HTTPX 官方文档《Async Support》

**面试核心问**：
- 协程调用后为什么不执行？`asyncio.run`、`create_task`、`await` 三者分别做了什么？
- `asyncio.gather` 和 JS 的 `Promise.all` 有什么区别？`TaskGroup` 解决了 `gather` 的哪些问题，为什么 3.11 要引入它？
- 事件循环里调用了一个同步阻塞函数（如 `time.sleep(1)`）会发生什么？`to_thread` 是怎么解决的？
- `asyncio.Semaphore(2)` 和 03-01 里的 `threading.Semaphore(2)` 看起来一样，它们等待时底层行为有什么本质区别？
- 什么场景不该用 asyncio？（CPU 密集任务会卡住整个循环；调用的库只有同步版本且没有异步替代；任务量很小、起事件循环的开销超过收益；代码里到处是不 await 的协程对象）
}}

## 已有笔记

- @labs/python/phase03-concurrency/03-asyncio/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-03-concurrency-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/03 并发与系统编程/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段03「并发与系统编程」的第03篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
