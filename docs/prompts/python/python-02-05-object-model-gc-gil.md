# Python 学习提示词 · 阶段02「进阶特性与运行时」· 第05篇：对象模型、内存管理、GC 与 GIL（菜鸟无对应，面试必问）

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段02 第05篇 ｜ 阶段大纲 `docs/roadmap/python-phase-02-advanced-outline.md` ｜ 实验 `labs/python/phase02-advanced/05-object-model-gc-gil/` ｜ 文章 `docs/articles/14 python/02 进阶特性与运行时/`

## 〇、开工前置

- **本阶段第一篇（02-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-02-advanced-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段02「进阶特性与运行时」第05篇《对象模型、内存管理、GC 与 GIL（菜鸟无对应，面试必问）》
- 副标题：JS 的 GC 和事件循环是 V8 替你做决定，Python 的引用计数、分代 GC 和 GIL 是写进语言规范的约束——不懂 GIL，就会在「多线程为什么没变快」上栽跟头
- 核心知识点：对象三要素（id/type/value）、引用计数 + 分代 GC（循环引用）、`weakref`、GIL 是什么与为什么存在、对线程/进程/协程选型的影响；延伸了解：free-threaded Python（3.13 no-GIL 构建）、3.13 JIT、3.14 进展（主线内容仍以 3.12 为准）
- JS/TS 对照：JS 的 GC 与事件循环对比；GIL 是 Python 独有约束
- 对应菜鸟教程条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- 与前后篇的分工：本篇讲对象模型（`id` / `type` / `value`）、引用计数、分代 GC 与循环引用、`weakref`、GIL 的原理与选型影响；`is` 与 `==` 的区别、深浅拷贝已在阶段 01 讲过，本篇只从对象模型角度回看，不重复展开；`threading` / `multiprocessing` / `asyncio` 的具体用法与代码模式全部留给阶段 03 第 01-03 篇；free-threaded 构建只作延伸了解，不作为主线

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase02-advanced/05-object-model-gc-gil/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase02-advanced/05-object-model-gc-gil/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库：`sys.getrefcount` / `sys.getsizeof` / `gc` 模块 / `weakref` / `threading` / `time` 全部是内置，无外部依赖、无 key、无网络；`ruff` + `mypy --strict` 已在阶段 01 第 01 篇初始化。GIL 计时实验在 Windows 上线程切换开销略大于 Linux，但不影响「两线程不比串行快」这一结论；若计时差异不明显，把加法次数从 1e7 提高到 5e7 再跑一次。

### 本篇实验要看见的三件事
① 对象三要素与引用计数：同一个 `"阿莫西林胶囊"` 字符串赋给两个变量后 `id()` 相同、`sys.getrefcount` 多 1，`del` 一个变量后计数减 1；再让 `Drug` 与 `Instruction` 互相引用（`drug.instruction = ins; ins.drug = drug`）形成循环，`del` 两者后 `gc.collect()` 前的对象计数（`len(gc.get_objects())` 或 `gc.garbage`）明显高于 `gc.collect()` 之后，证明引用计数无法回收循环引用、必须靠分代 GC；② GIL 下多线程 CPU 密集不加速的计时对比：`threading` 两线程各算 1e7 次加法 vs 串行算两次，用 `time.perf_counter()` 计时，两线程版本耗时与串行持平甚至更慢；③ `weakref` 让缓存不阻止回收：用 `weakref.WeakValueDictionary` 缓存 `Drug` 对象，`del` 原对象后缓存中的键自动消失，而普通 `dict` 缓存会让对象一直存活（`gc.collect()` 后仍存在）。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段02「进阶特性与运行时」的第05篇文章，具体如下：
{{
## 知识点范围

### 第 05 篇：对象模型、内存管理、GC 与 GIL（菜鸟无对应，面试必问）

**副标题**：JS 的 GC 和事件循环是 V8 替你做决定，Python 的引用计数、分代 GC 和 GIL 是写进语言规范的约束——不懂 GIL，就会在「多线程为什么没变快」上栽跟头

> 本篇讲对象三要素、引用计数、分代 GC 与循环引用、`weakref`、GIL 及其对并发选型的影响，用 `gc` / `weakref` / `threading` 把「说明书缓存为什么不释放」「多线程解析为什么不快」量化出来；`is` / `==` / 深浅拷贝不重复，`threading` / `multiprocessing` / `asyncio` 具体写法全部留给阶段 03

#### 一、使用与实践

- 药品说明书助手用全局 `dict` 缓存已解析的 `Drug` 对象，批量处理几万份后内存只涨不降——不是泄漏，是缓存持有强引用让对象永远无法回收；换成 `WeakValueDictionary` 后缓存自动跟随对象生命周期
- `Drug` 与 `Instruction` 互相引用（一对一双向关联），`del` 后内存迟迟不释放；不知道「引用计数不处理循环引用、要等分代 GC」的人会误以为是泄漏而到处找 `del`
- 想用多线程加速上万份说明书的正则解析，跑完发现耗时和单线程一样甚至更慢——这是 GIL 对 CPU 密集任务的硬约束，不是代码写错；换成多进程或减少 CPU 工作量才是正解

#### 二、设计与原理

- 对象三要素 `id` / `type` / `value`：每个对象有唯一 `id()`（CPython 中是内存地址）、`type()` 和值；变量只是贴在对象上的「名字」而非容器，赋值是给对象加名字；这样设计是为了让「一切皆对象」贯彻到底，连类、函数、模块都是对象；JS 的原始类型（string / number）是值而非对象，Python 3 里 `int` 也是完整对象，`is` 比较的是 `id`
- 引用计数：每个对象记录有多少个名字引用它，计数归零立即回收（`sys.getrefcount` 可查看）；设计动机是实现简单、回收即时、没有停顿；JS 的 V8 用分代 GC 而非引用计数（仅做循环收集），开发者感知不到计数；Python 开发者能用 `getrefcount` 看到真实数字，这是 JS 没有的透明度
- 循环引用与分代 GC：`a.b = b; b.a = a` 互相持有时计数永不归零，CPython 用分代 GC（0 / 1 / 2 三代，定期 `gc.collect()`）扫描容器对象找不可达循环并回收；设计动机是弥补引用计数的盲区；JS 的标记-清除天然处理循环引用，所以 JS 开发者从未需要了解「循环引用泄漏」这个概念
- `weakref`：弱引用不增加计数，对象被回收时弱引用自动失效（返回 `None`）；`WeakValueDictionary` / `WeakKeyDictionary` 是基于它的缓存容器；设计动机是让「缓存 / 观察者 / 父子双向关联」不阻止对象回收；JS 的 `WeakMap` / `WeakRef`（ES2020）是等价物，但 JS 的 `WeakMap` 键必须是对象且不可遍历，Python 的 `WeakValueDictionary` 可遍历
- GIL 是什么：CPython 解释器有一把全局解释器锁，同一时刻只允许一个线程执行 Python 字节码；设计动机是保护解释器内部状态（引用计数等）的简单性——没有 GIL 就要给每个对象加细粒度锁，C 扩展生态会变得极其复杂；JS 是单线程事件循环，根本没有「多线程共享内存」的问题，Node 的 `worker_threads` 是独立 V8 实例不共享堆
- GIL 对选型的影响：CPU 密集任务多线程不加速（要换 `multiprocessing`），I/O 等待时释放 GIL 所以多线程 / asyncio 对 I/O 密集有效；设计动机是在「单核性能」与「扩展生态简单性」之间取舍；JS 开发者习惯「单线程 + 异步」处理一切，Python 要先判断任务是 CPU 密集还是 I/O 密集再选并发模型
- 延伸：free-threaded Python（3.13 no-GIL 实验构建）、3.13 JIT、3.14 进展：PEP 703 让 CPython 可以在无 GIL 下构建，但仍为实验选项、单线程性能有折损；主线仍以 3.12 为准；这与 Node 社区讨论「共享内存 worker」的动机相似，都是为了让多核真正可用

#### 三、工程落地参考

```python
# druglabel: 看见循环引用回收、弱引用缓存与 GIL 对多线程的约束
import gc
import threading
import time
import weakref
from collections.abc import Callable
from dataclasses import dataclass


@dataclass
class Drug:
    drug_id: str
    name: str
    instruction: "Instruction | None" = None  # 👈 双向关联的一端


@dataclass
class Instruction:
    drug: Drug | None = None


def live_drugs() -> int:
    return sum(isinstance(o, Drug) for o in gc.get_objects())


def heavy(n: int) -> None:
    total: int = 0
    for i in range(n):
        total += i


def timed(label: str, work: Callable[[], None]) -> float:  # 👈 同一段 CPU 密集代码，串行 vs 两线程
    start: float = time.perf_counter()
    work()
    cost: float = time.perf_counter() - start
    print(f"{label} {cost:.2f}s")
    return cost


def run_two_threads() -> None:
    ts: list[threading.Thread] = [threading.Thread(target=heavy, args=(10_000_000,)) for _ in range(2)]
    for t in ts:
        t.start()
    for t in ts:
        t.join()


drug: Drug = Drug("D001", "阿莫西林胶囊")
drug.instruction = Instruction(drug=drug)  # 👈 循环引用：引用计数永远不会归零
del drug
print("del 后未回收的 Drug：", live_drugs())  # 👈 引用计数对循环引用无能为力
gc.collect()  # 👈 只有分代 GC 能回收循环引用
print("gc.collect() 后：", live_drugs())
cache: weakref.WeakValueDictionary[str, Drug] = weakref.WeakValueDictionary()
d: Drug = Drug("D002", "布洛芬缓释胶囊")
cache[d.drug_id] = d  # 👈 弱引用缓存：不阻止对象回收
del d
gc.collect()
print("del 原对象后缓存里还有 D002 吗：", "D002" in cache)  # 👈 False
serial: float = timed("串行", lambda: (heavy(10_000_000), heavy(10_000_000)))
parallel: float = timed("两线程", run_two_threads)  # 👈 GIL 下 CPU 密集不加速：parallel ≈ serial
print(f"加速比 {serial / parallel:.2f}x（接近 1 说明多线程没有帮忙）")
```

#### 四、实践演示与验证

实验目录 `labs/python/phase02-advanced/05-object-model-gc-gil/`，在 `labs/python/` 下执行 `uv run python phase02-advanced/05-object-model-gc-gil/main.py`。实验要看见的三件事：① 对象三要素与引用计数：同一个 `"阿莫西林胶囊"` 字符串赋给两个变量后 `id()` 相同、`sys.getrefcount` 多 1，`del` 一个变量后计数减 1；再让 `Drug` 与 `Instruction` 互相引用（`drug.instruction = ins; ins.drug = drug`）形成循环，`del` 两者后 `gc.collect()` 前的对象计数（`len(gc.get_objects())` 或 `gc.garbage`）明显高于 `gc.collect()` 之后，证明引用计数无法回收循环引用、必须靠分代 GC；② GIL 下多线程 CPU 密集不加速的计时对比：`threading` 两线程各算 1e7 次加法 vs 串行算两次，用 `time.perf_counter()` 计时，两线程版本耗时与串行持平甚至更慢；③ `weakref` 让缓存不阻止回收：用 `weakref.WeakValueDictionary` 缓存 `Drug` 对象，`del` 原对象后缓存中的键自动消失，而普通 `dict` 缓存会让对象一直存活（`gc.collect()` 后仍存在）。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- Python 官方文档《gc — 垃圾回收器接口》：docs.python.org/zh-cn/3.12/library/gc.html；Python 官方文档《weakref — 弱引用》：docs.python.org/zh-cn/3.12/library/weakref.html；Python 官方文档《sys — 系统参数和函数》：docs.python.org/zh-cn/3.12/library/sys.html；Python 官方文档《threading — 基于线程的并行》：docs.python.org/zh-cn/3.12/library/threading.html

**面试核心问**：
- GIL 是什么？为什么 CPython 要有 GIL？它解决了什么问题、又带来了什么代价？
- 既然有 GIL，多线程在 Python 里还有用吗？什么场景下多线程有效、什么场景下必须用多进程？
- 引用计数和分代 GC 是怎么配合的？为什么 `del` 了两个互相引用的对象后内存没有释放？
- `weakref` 解决什么问题？`WeakValueDictionary` 和普通 `dict` 做缓存有什么本质区别？JS 里的 `WeakMap` 为什么不能遍历？
- 什么场景下容易踩内存管理的坑？（提示：全局缓存 / 单例持有大对象、异常对象持有 traceback 引用、闭包捕获大对象、默认参数持有可变对象；以及 free-threaded Python 目前仍是实验构建，生产不应依赖）
}}

## 已有笔记

- @labs/python/phase02-advanced/05-object-model-gc-gil/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-02-advanced-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/02 进阶特性与运行时/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段02「进阶特性与运行时」的第05篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
