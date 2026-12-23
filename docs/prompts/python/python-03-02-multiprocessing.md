# Python 学习提示词 · 阶段03「并发与系统编程」· 第02篇：多进程 multiprocessing

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段03 第02篇 ｜ 阶段大纲 `docs/roadmap/python-phase-03-concurrency-outline.md` ｜ 实验 `labs/python/phase03-concurrency/02-multiprocessing/` ｜ 文章 `docs/articles/14 python/03 并发与系统编程/`

## 〇、开工前置

- **本阶段第一篇（03-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-03-concurrency-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段03「并发与系统编程」第02篇《多进程 multiprocessing》
- 副标题：真正让 Python 吃满多核的不是线程而是进程——代价是每个进程都有独立内存，Windows 下还多一条 `if __name__ == "__main__"` 的铁律
- 核心知识点：`Process`、`Pool`、`Queue/Pipe`、共享内存与 Manager、`ProcessPoolExecutor`、Windows 启动方式（spawn）
- JS/TS 对照：多核并行绕开 GIL
- 对应菜鸟教程条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- 与前后篇的分工：本篇只讲 `Process`、`Pool`、`ProcessPoolExecutor`、`Queue/Pipe`、共享内存与 Manager、Windows spawn 启动方式；线程与 GIL 留在 03-01，单线程并发的 asyncio 留给 03-03，从 Python 启动外部命令行的 `subprocess` 留给 03-05（`multiprocessing` 启动的是 Python 函数，`subprocess` 启动的是任意可执行程序）

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase03-concurrency/02-multiprocessing/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase03-concurrency/02-multiprocessing/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库，无外部依赖、无 key、无网络。**Windows 是 spawn 启动，`main.py` 必须有 `if __name__ == "__main__"` 保护，否则子进程无限递归导入**——子进程会重新 import 主模块，没有保护就会再次创建子进程，直到报 `RuntimeError` 或卡死。传给子进程的函数与参数必须可被 pickle；计时用 `time.perf_counter()`，CPU 密集任务用纯 Python 循环（对说明书文本反复做哈希）。

### 本篇实验要看见的三件事
① 同一个 CPU 密集任务（对说明书文本做大量哈希），`ProcessPoolExecutor(max_workers=4)` 比串行明显更快（约 2-4 倍，以实际输出为准），与 03-01 多线程不加速形成对照；② 去掉 `if __name__ == "__main__"` 保护后，Windows 下报 `RuntimeError: An attempt has been made to start a new process before the current process has finished its bootstrapping phase`；③ 用 `multiprocessing.Queue` 把 3 个 `drug_id` 从主进程送到子进程、子进程回传 `Instruction` 摘要，证明队列跨进程传数据靠 pickle 序列化而非共享内存
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段03「并发与系统编程」的第02篇文章，具体如下：
{{
## 知识点范围

### 第 02 篇：多进程 multiprocessing

**副标题**：真正让 Python 吃满多核的不是线程而是进程——代价是每个进程都有独立内存，Windows 下还多一条 `if __name__ == "__main__"` 的铁律

> 本篇讲 `Process`、`Pool`、`ProcessPoolExecutor`、`Queue/Pipe`、共享内存与 Manager、Windows spawn 启动方式；线程与 GIL 留在 03-01，单线程并发的 asyncio 留给 03-03，从 Python 启动外部命令行的 `subprocess` 留给 03-05

#### 一、使用与实践

- 对 500 份药品说明书做正则解析 + 哈希去重这类 CPU 密集任务，`ProcessPoolExecutor` 把耗时从分钟级压到秒级，而多线程在这里毫无帮助
- 用 `multiprocessing.Queue` 做跨进程生产者-消费者：主进程分发 `drug_id`，子进程解析成 `Instruction` 后回传，队列内部靠 pickle 序列化，所以传的对象必须可 pickle
- Windows 下部署批量处理脚本，忘了 `if __name__ == "__main__"` 保护会在启动瞬间无限拉起子进程——这是 Python 新手在 Windows 上最常见的多进程翻车点

#### 二、设计与原理

- `Process`：机制 → `Process(target=fn)` 创建独立进程，有自己的 Python 解释器和内存空间，`start()` / `join()` 与线程 API 对齐；为什么这样设计 → 每个进程独立 GIL，才能真正并行使用多核；与 JS/TS 的心智差异 → 更像 worker_threads 或 `child_process.fork`，但 Python 进程间没有共享内存，只能靠序列化传递
- `Pool` 与 `ProcessPoolExecutor`：机制 → 进程池复用进程，`map` / `submit` 返回结果或 `Future`；为什么这样设计 → 创建进程的开销远大于线程，必须复用；`ProcessPoolExecutor` 与 `ThreadPoolExecutor` 共享接口，便于切换；与 JS/TS 的心智差异 → 类似 `piscina` 之类的 worker 池，但 Python 用同一套 `concurrent.futures` 抽象屏蔽了线程与进程的差异
- `Queue` / `Pipe`：机制 → `multiprocessing.Queue` 是跨进程的线程安全队列，`Pipe` 是两点之间的双向通道；为什么这样设计 → 进程内存隔离，数据必须 pickle 后经管道传输；与 JS/TS 的心智差异 → 与 worker `postMessage` 概念一致，但 Python 对象要可 pickle，且队列开销与数据大小成正比
- 共享内存与 Manager：机制 → `shared_memory.SharedMemory` 共享原始字节缓冲，`Manager().dict()/list()` 提供代理对象；为什么这样设计 → 大块数据用共享内存避免反复 pickle，小状态用 Manager 代理简化；与 JS/TS 的心智差异 → `SharedArrayBuffer` 是 JS 里最接近的概念，但 Python 的 Manager 代理自带锁，用起来更像普通对象
- Windows 启动方式（spawn）：机制 → Windows 没有 `fork`，子进程通过重新导入主模块启动，主模块顶层代码会被再次执行；为什么这样设计 → 保证跨平台一致，代价是必须用 `if __name__ == "__main__"` 保护入口；与 JS/TS 的心智差异 → Node 的 `fork` 会重新执行入口脚本但不重新 import，Python 则是「整个文件重新 import 一遍」，这是 JS 开发者最容易忽略的差异
- 延伸了解：进程池的 `max_workers` 默认等于 CPU 核数；I/O 密集任务用进程池是浪费，应回到 03-01 线程池或 03-03 asyncio

#### 三、工程落地参考

```python
# druglabel: 进程池并行计算说明书哈希，Queue 跨进程回传结果
import hashlib
import time
from concurrent.futures import ProcessPoolExecutor
from dataclasses import dataclass
from multiprocessing import Queue

@dataclass(frozen=True)
class Instruction:
    drug_id: str
    content: str

def heavy_hash(ins: Instruction, rounds: int = 200_000) -> str:
    # 👈 纯 CPU 计算，多线程在这里不会加速
    h = ins.content.encode("utf-8")
    for _ in range(rounds):
        h = hashlib.sha256(h).digest()
    return h.hex()[:12]

def worker(ins: Instruction, out: "Queue[tuple[str, str]]") -> None:
    out.put((ins.drug_id, heavy_hash(ins)))  # 👈 结果经 pickle 序列化后跨进程传递

def main() -> None:
    items = [Instruction("D001", "阿莫西林胶囊"), Instruction("D002", "布洛芬缓释胶囊"), Instruction("D003", "氯雷他定片")]
    out: "Queue[tuple[str, str]]" = Queue()
    start = time.perf_counter()
    with ProcessPoolExecutor(max_workers=3) as pool:  # 👈 3 个独立进程，各自持有 GIL
        list(pool.map(worker, items, [out] * len(items)))
    results = [out.get() for _ in range(len(items))]
    print(f"结果={results} 耗时={time.perf_counter() - start:.2f}s")

if __name__ == "__main__":  # 👈 Windows spawn 启动：没有这行保护会无限创建子进程
    main()
```

#### 四、实践演示与验证

实验目录 `labs/python/phase03-concurrency/02-multiprocessing/`，在 `labs/python/` 下执行 `uv run python phase03-concurrency/02-multiprocessing/main.py`。实验要看见的三件事：① 同一个 CPU 密集任务（对说明书文本做大量哈希），`ProcessPoolExecutor(max_workers=4)` 比串行明显更快（约 2-4 倍，以实际输出为准），与 03-01 多线程不加速形成对照；② 去掉 `if __name__ == "__main__"` 保护后，Windows 下报 `RuntimeError: An attempt has been made to start a new process before the current process has finished its bootstrapping phase`；③ 用 `multiprocessing.Queue` 把 3 个 `drug_id` 从主进程送到子进程、子进程回传 `Instruction` 摘要，证明队列跨进程传数据靠 pickle 序列化而非共享内存。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- Python 官方文档《multiprocessing — 基于进程的并行》《concurrent.futures — 并发执行》《multiprocessing.shared_memory — 共享内存》

**面试核心问**：
- 为什么多进程能绕开 GIL 而多线程不能？进程池 `max_workers` 设成多少合适，是不是越多越快？
- `multiprocessing` 在 Windows 下为什么要写 `if __name__ == "__main__"`？spawn 和 fork 两种启动方式各有什么坑？
- 进程间通信有哪些方式？`Queue` 传一个大字典和用 `shared_memory` 传同样数据，开销差在哪里？
- 传给子进程的函数为什么必须是模块顶层函数、不能是 lambda 或闭包？这背后是什么机制？
- 什么场景不该用多进程？（I/O 密集任务应回到线程或 asyncio；任务极轻时进程创建与 pickle 开销反而拖慢；需要频繁共享大量可变状态时跨进程同步成本很高）
}}

## 已有笔记

- @labs/python/phase03-concurrency/02-multiprocessing/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段03「并发与系统编程」的第02篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
