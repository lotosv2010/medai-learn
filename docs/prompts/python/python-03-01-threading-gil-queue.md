# Python 学习提示词 · 阶段03「并发与系统编程」· 第01篇：多线程 threading：GIL、锁、queue、线程池

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段03 第01篇 ｜ 阶段大纲 `docs/roadmap/python-phase-03-concurrency-outline.md` ｜ 实验 `labs/python/phase03-concurrency/01-threading-gil-queue/` ｜ 文章 `docs/articles/14 python/03 并发与系统编程/`

## 〇、开工前置

- **本阶段第一篇（03-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-03-concurrency-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段03「并发与系统编程」第01篇《多线程 threading：GIL、锁、queue、线程池》
- 副标题：Node 把 worker_threads 当「最后手段」，Python 却把线程当「I/O 等待时的免费午餐」——前提是你先弄清 GIL 到底挡住了什么
- 核心知识点：`threading.Thread`、`Lock/RLock/Event/Condition/Semaphore`、`queue.Queue`、`concurrent.futures.ThreadPoolExecutor`、GIL 对 CPU 密集无效、I/O 等待时释放 GIL；延伸了解：free-threaded Python（3.13 no-GIL 构建）现状
- JS/TS 对照：类似 Node 的 worker_threads，但 Python 线程共享 GIL
- 对应菜鸟教程条目：Python3 多线程 / threading 模块 / queue 模块
- 与前后篇的分工：本篇只讲 `threading` 的线程、锁、协调原语、`queue.Queue`、线程池，以及 GIL 对 CPU 密集任务无效、I/O 等待时释放；绕开 GIL 的多进程留给 03-02，单线程并发的 asyncio 留给 03-03，用线程池 / httpx 真正发 HTTP 请求留给 03-04

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase03-concurrency/01-threading-gil-queue/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase03-concurrency/01-threading-gil-queue/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库，无外部依赖、无 key、无网络。计时统一用 `time.perf_counter()`；CPU 密集任务用纯 Python 循环（对说明书文本反复做 `hashlib.sha256` 或字符统计），I/O 密集用 `time.sleep()` 模拟等待。Windows 上 `time.sleep()` 的实际分辨率约 15ms，模拟 I/O 的 sleep 时间设 ≥ 0.1s，保证串行与并发的差异足够明显。

### 本篇实验要看见的三件事
① 同一个 CPU 密集任务（对说明书文本做大量哈希计算），串行与 4 线程计时几乎相同甚至更慢，证明 GIL 下多线程对 CPU 密集无效；② 用 `time.sleep(0.1)` 模拟 I/O 等待的 10 个任务，4 线程比串行快数倍，证明阻塞等待时线程会释放 GIL；③ 不加 `Lock` 的共享计数器 `counter += 1` 跑 10 万次后结果小于 100000，加 `Lock` 后等于 100000（以实际输出为准）
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段03「并发与系统编程」的第01篇文章，具体如下：
{{
## 知识点范围

### 第 01 篇：多线程 threading：GIL、锁、queue、线程池

**副标题**：Node 把 worker_threads 当「最后手段」，Python 却把线程当「I/O 等待时的免费午餐」——前提是你先弄清 GIL 到底挡住了什么

> 本篇讲 `threading` 的线程、锁、协调原语、`queue.Queue`、线程池，以及 GIL 对 CPU 密集任务无效、I/O 等待时释放；绕开 GIL 的多进程留给 03-02，单线程并发的 asyncio 留给 03-03，用线程池 / httpx 真正发 HTTP 请求留给 03-04

#### 一、使用与实践

- 批量校验 500 份药品说明书文本时，每份都要等外部接口返回，线程池把等待时间重叠起来，总耗时从「求和」变成「接近最慢的那一个」
- 多个线程同时更新「已处理 drug_id」计数器或字典做去重，不加 `Lock` 会出现丢失更新，导致说明书漏处理或重复处理
- 用 `queue.Queue` 做生产者-消费者：主线程往队列塞 `drug_id`，工作线程取出后解析成 `Instruction`，比共享列表加锁更安全也更清晰

#### 二、设计与原理

- `threading.Thread`：机制 → Python 线程是操作系统真实线程，`Thread(target=fn)` 显式创建、`start()` 启动、`join()` 等待；为什么这样设计 → 并发边界必须由开发者显式声明，而不是藏在运行时里；与 JS/TS 的心智差异 → Node 默认单线程，worker_threads 之间只能 `postMessage`，Python 线程直接共享同一份内存
- GIL（全局解释器锁）：机制 → 同一时刻只允许一个线程执行 Python 字节码，但线程进入 I/O 阻塞（sleep、socket、文件）时会释放它；为什么这样设计 → 用一把锁保护 CPython 对象的引用计数，换来实现简单和单线程性能；与 JS/TS 的心智差异 → JS 根本没有这个概念，V8 单线程执行加每个 worker 独立实例；这也是「多线程跑满 CPU 不行、等 I/O 却可以」的根源
- `Lock` / `RLock`：机制 → 互斥锁，`with lock:` 自动获取与释放，`RLock` 允许同一线程重复获取；为什么这样设计 → 共享状态的「读-改-写」不是原子操作，`with` 语法保证异常时也释放锁；与 JS/TS 的心智差异 → JS 单线程没有内存级竞态，Python 多线程必须显式加锁，且忘了加不会报错只会出错
- `Event` / `Condition` / `Semaphore`：机制 → 线程间协调原语：`Event` 发一次性信号、`Condition` 等待某个条件成立、`Semaphore` 限制同时进入的线程数；为什么这样设计 → 生产者-消费者、限流等场景需要比「互斥」更高层的协调语义；与 JS/TS 的心智差异 → JS 用 Promise / 事件实现类似语义，Python 是阻塞式等待，线程真的会挂起
- `queue.Queue`：机制 → 线程安全 FIFO，`put` / `get` / `task_done` / `join`；为什么这样设计 → 把「锁 + 条件变量」封装成开箱即用的队列，避免每个人手写同步；与 JS/TS 的心智差异 → Node 没有内置线程安全队列，worker 间只能靠消息传递
- `ThreadPoolExecutor`：机制 → `with ThreadPoolExecutor(max_workers=4) as pool`，`pool.map` / `submit` 返回 `Future`；为什么这样设计 → 复用线程、统一生命周期，并与 `ProcessPoolExecutor` 共享同一接口；与 JS/TS 的心智差异 → 类似 p-limit + `Promise.all` 的并发数控制，但 Python 这里是真实线程而非调度 Promise
- 延伸了解 free-threaded Python（3.13 no-GIL 构建）：机制 → 去掉 GIL 后每个线程独立执行；为什么这样设计 → 解决多核利用率，代价是单线程有一定性能开销；与 JS/TS 的心智差异 → 这是 CPython 特有的演进方向，主线仍以 3.12 为准，面试提一句即可

#### 三、工程落地参考

```python
# druglabel: 线程池并发拉取说明书，Lock 保护共享计数器
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass

@dataclass(frozen=True)
class Drug:
    drug_id: str
    name: str

DRUGS: list[Drug] = [Drug("D001", "阿莫西林胶囊"), Drug("D002", "布洛芬缓释胶囊"), Drug("D003", "氯雷他定片")]

class Stats:
    def __init__(self) -> None:
        self.lock = threading.Lock()  # 👈 一把锁只保护它下面的共享状态
        self.total_chars = 0
        self.done: list[str] = []

    def record(self, drug_id: str, text: str) -> None:
        with self.lock:  # 👈 不加锁，多线程 += 会丢失更新
            self.total_chars += len(text)
            self.done.append(drug_id)

def fetch_instruction(drug: Drug, stats: Stats) -> str:
    time.sleep(0.1)  # 👈 模拟 I/O 等待，阻塞时线程会释放 GIL
    text = f"{drug.name} 说明书"
    stats.record(drug.drug_id, text)
    return text

def main() -> None:
    stats = Stats()
    start = time.perf_counter()
    with ThreadPoolExecutor(max_workers=3) as pool:  # 👈 3 个线程复用，等待时间重叠
        list(pool.map(lambda d: fetch_instruction(d, stats), DRUGS))
    print(f"完成={stats.done} 总字数={stats.total_chars} 耗时={time.perf_counter() - start:.2f}s")

if __name__ == "__main__":
    main()
```

#### 四、实践演示与验证

实验目录 `labs/python/phase03-concurrency/01-threading-gil-queue/`，在 `labs/python/` 下执行 `uv run python phase03-concurrency/01-threading-gil-queue/main.py`。实验要看见的三件事：① 同一个 CPU 密集任务（对说明书文本做大量哈希计算），串行与 4 线程计时几乎相同甚至更慢，证明 GIL 下多线程对 CPU 密集无效；② 用 `time.sleep(0.1)` 模拟 I/O 等待的 10 个任务，4 线程比串行快数倍，证明阻塞等待时线程会释放 GIL；③ 不加 `Lock` 的共享计数器 `counter += 1` 跑 10 万次后结果小于 100000，加 `Lock` 后等于 100000（以实际输出为准）。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 多线程 / threading 模块 / queue 模块
- Python 官方文档《threading — 基于线程的并行》《queue — 同步队列》《concurrent.futures — 并发执行》

**面试核心问**：
- GIL 是什么？为什么多线程跑 CPU 密集任务不会更快，跑 I/O 密集任务却可以？
- 为什么 CPython 要设计 GIL？它换来了什么、又放弃了什么？如果让你去掉它会遇到哪些问题？
- `counter += 1` 在多线程下为什么不是原子的？`Lock` 和 `RLock` 的区别是什么，什么场景必须用 `RLock`？
- `queue.Queue` 相比「`list` + `Lock`」好在哪里？`task_done` / `join` 怎么配合实现「主线程等所有任务处理完」？
- 什么场景不该用多线程？（CPU 密集任务改用多进程；任务极轻、启动线程的开销超过收益；共享状态太多难以保证一致性）
}}

## 已有笔记

- @labs/python/phase03-concurrency/01-threading-gil-queue/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段03「并发与系统编程」的第01篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
