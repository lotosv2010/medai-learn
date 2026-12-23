# Python 学习提示词 · 阶段02「进阶特性与运行时」· 第01篇：迭代器与生成器

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段02 第01篇 ｜ 阶段大纲 `docs/roadmap/python-phase-02-advanced-outline.md` ｜ 实验 `labs/python/phase02-advanced/01-iterators-generators/` ｜ 文章 `docs/articles/14 python/02 进阶特性与运行时/`

## 〇、开工前置

- **本阶段第一篇（02-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-02-advanced-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段02「进阶特性与运行时」第01篇《迭代器与生成器》
- 副标题：JS 里生成器是可选的语法糖，Python 里迭代器协议是整门语言的地基——连 `for` 本身都只是 `iter()` + `next()` + `StopIteration` 的语法糖
- 核心知识点：可迭代协议（`__iter__`/`__next__`）、`iter()`/`next()`、生成器函数 `yield`、生成器表达式、`itertools`
- JS/TS 对照：生成器 ≈ JS `function*`/`yield`；Python 迭代器协议比 JS 更显式
- 对应菜鸟教程条目：Python3 迭代器与生成器
- 与前后篇的分工：本篇只讲迭代器协议（`__iter__` / `__next__`）、`iter()` / `next()`、生成器函数 `yield`、生成器表达式与 `itertools`；`for ... in` / `range` / `enumerate` / `zip` 的基础用法已在阶段 01 讲过，本篇不重复；「函数是一等公民」的进阶（闭包、装饰器）留给阶段 02 第 02 篇；`async for` / 异步生成器留给阶段 03 第 03 篇

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase02-advanced/01-iterators-generators/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase02-advanced/01-iterators-generators/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库（`itertools` / `sys` / `tracemalloc`），无外部依赖、无 key、无网络；`ruff` + `mypy --strict` 已在阶段 01 第 01 篇初始化，实验代码直接过检。`sys.getsizeof` 与 `tracemalloc` 在 Windows 下开箱可用，无需任何降级。

### 本篇实验要看见的三件事
① 生成器 vs 列表的内存占用对比：同一批 10 万行说明书文本，`[line for line in lines]` 与 `(line for line in lines)` 用 `sys.getsizeof` 看对象大小（列表是生成器的上千倍量级），再用 `tracemalloc` 看两者峰值内存的真实数字；② 手写 `__iter__` / `__next__` 的 `LabelLines` 类能被 `for` 遍历，`next()` 越界抛 `StopIteration`；而生成器函数被调用时不执行任何代码——用 `print` 顺序证明「调用不执行、`next()` 才执行」；③ 生成器只能消费一次：同一个生成器第二次 `list()` 得到 `[]`，而 `itertools.islice` / `chain` 组合后的管道仍是惰性的（打印顺序证明未消费的部分根本没被计算）。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段02「进阶特性与运行时」的第01篇文章，具体如下：
{{
## 知识点范围

### 第 01 篇：迭代器与生成器

**副标题**：JS 里生成器是可选的语法糖，Python 里迭代器协议是整门语言的地基——连 `for` 本身都只是 `iter()` + `next()` + `StopIteration` 的语法糖

> 本篇讲迭代器协议、`yield` 与 `itertools`，把说明书文本流做成惰性管道；`for` / `range` / `enumerate` 的基础用法不重复，闭包与装饰器留给第 02 篇，`async for` / 异步生成器留给阶段 03

#### 一、使用与实践

- 一份药品说明书动辄几十 KB，批量处理上千份时先 `readlines()` 成列表会把内存打满；改成按行 `yield` 的生成器，内存占用从「全部文本」降到「一行文本」
- 解析说明书时要串起「去空行 → 去页眉页脚 → 截取【用法用量】段落」多步，用 `itertools.islice` / `takewhile` / `chain` 组合惰性管道，不用每一步都生成一个中间列表
- 把说明书里的「【成分】」「【适应症】」等段落按 `StopIteration` 边界逐段取出，写成 `__iter__` / `__next__` 后，`for section in label` 就能直接用，不用手写下标遍历

#### 二、设计与原理

- 可迭代协议 `__iter__` / `__next__`：可迭代对象实现 `__iter__` 返回一个迭代器，迭代器实现 `__next__` 返回下一个值、耗尽时抛 `StopIteration`；这样设计是为了把「怎么产生数据」和「怎么消费数据」解耦，`for` 循环只需认 `iter()` 和 `next()` 两个入口；JS 的 `Symbol.iterator` 是同一思路，但 Python 把「可迭代」与「迭代器」拆成两个角色，更显式
- `iter()` / `next()`：`iter(obj)` 调用 `obj.__iter__()`，`next(it)` 调用 `it.__next__()`，两者都是内置函数而非方法；显式暴露这两个入口是为了让你能手动控制迭代节奏（取一个值、停下、稍后继续）；JS 没有等价的内置函数，只能拿迭代器对象调 `.next()`
- 生成器函数 `yield`：函数体含 `yield` 时调用它不执行任何代码，只返回生成器对象，每次 `next()` 才推进到下一个 `yield`；这样设计让「惰性序列」的写法和普通函数一样简单，不用手写迭代器类；与 JS `function*` 几乎一致，但 Python 的 `yield` 可以 `return` 值并被 `StopIteration.value` 捕获
- 生成器表达式：`(x for x in it if cond)` 是列表推导式的惰性版本，圆括号即生成器；设计动机是让「临时管道」不必先建中间列表；JS 完全没有这个语法，只能写 `function*` 或用生成器函数
- 生成器只能消费一次：生成器是状态机，耗尽后 `next()` 永远抛 `StopIteration`，不能 `reset`；这是为了保持迭代器协议的简单性与可预测性；JS 生成器同样是一次性的，但 JS 开发者常因为用数组链式调用而从未踩过这个坑
- `itertools` 工具集：`islice` / `chain` / `takewhile` / `dropwhile` / `groupby` / `count` / `cycle` 等全部返回惰性迭代器，彼此可无限组合；标准库把它们做成迭代器而非列表，是为了处理无限序列和大数据集；JS 的数组方法 `map` / `filter` / `slice` 都是急切的，每次都产生新数组
- 迭代器 vs 可迭代对象：迭代器本身也可迭代（`__iter__` 返回自身），但列表、字典、字符串只是可迭代对象而不是迭代器；区分这两者是为了让 `for` 可以接受任何「能产出迭代器的东西」；JS 中协议只有一个 `Symbol.iterator`，没有这层命名区分

#### 三、工程落地参考

```python
# druglabel: 用生成器把说明书文本流做成惰性管道
from itertools import dropwhile, takewhile
from typing import Iterator

RAW: str = """【药品名称】阿莫西林胶囊
【规格】0.25g × 24 粒
【用法用量】口服 成人一次0.5g
每6~8小时1次 一日剂量不超过4g
【禁忌】对青霉素类药物过敏者禁用"""


def lines(text: str) -> Iterator[str]:
    # 👈 含 yield 的函数是生成器：调用它不执行代码，只返回生成器对象
    for line in text.splitlines():
        if line.strip():
            yield line.strip()


def section(text: str, title: str) -> Iterator[str]:
    stream = lines(text)
    # 👈 dropwhile：跳过目标段落标题之前的所有行
    body = dropwhile(lambda s: not s.startswith(f"【{title}】"), stream)
    next(body)  # 👈 跳过段落标题行本身
    # 👈 takewhile：遇到下一个【】段落标题就停，中间不产生任何中间列表
    return takewhile(lambda s: not s.startswith("【"), body)


dosage: list[str] = list(section(RAW, "用法用量"))
print(dosage)  # 👈 只在 list() 时才真正逐行计算；输出 ['每6~8小时1次 一日剂量不超过4g']

gen: Iterator[str] = lines(RAW)
print(next(gen), "|", next(gen))  # 👈 手动 next() 控制迭代节奏
print(list(gen))  # 👈 同一生成器再 list()：只剩未消费的部分，不会重来
```

#### 四、实践演示与验证

实验目录 `labs/python/phase02-advanced/01-iterators-generators/`，在 `labs/python/` 下执行 `uv run python phase02-advanced/01-iterators-generators/main.py`。实验要看见的三件事：① 生成器 vs 列表的内存占用对比：同一批 10 万行说明书文本，`[line for line in lines]` 与 `(line for line in lines)` 用 `sys.getsizeof` 看对象大小（列表是生成器的上千倍量级），再用 `tracemalloc` 看两者峰值内存的真实数字；② 手写 `__iter__` / `__next__` 的 `LabelLines` 类能被 `for` 遍历，`next()` 越界抛 `StopIteration`；而生成器函数被调用时不执行任何代码——用 `print` 顺序证明「调用不执行、`next()` 才执行」；③ 生成器只能消费一次：同一个生成器第二次 `list()` 得到 `[]`，而 `itertools.islice` / `chain` 组合后的管道仍是惰性的（打印顺序证明未消费的部分根本没被计算）。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 迭代器与生成器
- Python 官方文档《itertools — 为高效循环而创建迭代器的函数》：docs.python.org/zh-cn/3.12/library/itertools.html；Python 官方文档《迭代器类型》：docs.python.org/zh-cn/3.12/library/stdtypes.html#iterator-types

**面试核心问**：
- 生成器与迭代器是什么关系？为什么说「生成器是迭代器的一种，但迭代器不一定是生成器」？
- 为什么 Python 要把 `yield` 设计成「调用时不执行、`next()` 时才执行」？这样做解决了什么问题？
- `for x in obj` 在解释器层面实际做了什么？为什么自定义类只要实现 `__iter__` 和 `__next__` 就能被 `for` 遍历？
- 为什么生成器只能消费一次？把生成器传给两个 `for` 循环会发生什么，生产代码里该怎么规避？
- `itertools.islice` 和列表切片 `lst[1:]` 有什么本质区别？什么场景下用生成器反而不如列表（提示：需要多次遍历、需要 `len()`、需要随机下标）？
}}

## 已有笔记

- @labs/python/phase02-advanced/01-iterators-generators/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段02「进阶特性与运行时」的第01篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
