# Python 学习提示词 · 阶段01「基础语法与开发环境」· 第06篇：函数、lambda、作用域与命名空间

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段01 第06篇 ｜ 阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md` ｜ 实验 `labs/python/phase01-basics/06-functions-scope/` ｜ 文章 `docs/articles/14 python/01 基础语法与开发环境/`

## 〇、开工前置

- **本阶段第一篇（01-01）开工时**：先把本阶段全部 9 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段01「基础语法与开发环境」第06篇《函数、lambda、作用域与命名空间》
- 副标题：JS 的默认参数每次调用都重新求值，Python 的默认参数却只在定义时算一次——这个差异坑过每一个迁移者
- 核心知识点：`def`、默认参数（可变默认值陷阱）、`*args/**kwargs`、关键字参数、`lambda`、LEGB 作用域、`global/nonlocal`；`functools`（`lru_cache`/`cache`/`partial`/`singledispatch`）
- JS/TS 对照：Python 没有 JS 的 `function` 提升；LEGB vs JS 词法作用域
- 对应菜鸟教程条目：Python3 函数 / lambda；Python3 命名空间/作用域
- 与前后篇的分工：本篇只讲 `def`、默认参数、`*args/**kwargs`、仅关键字参数、`lambda`、LEGB 作用域与 `functools` 四件套；函数作为「一等公民」被装饰器包装、闭包捕获变量的进阶用法留给阶段 02 第 02 篇；类方法的 `self` 与绑定留给 01-09

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase01-basics/06-functions-scope/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase01-basics/06-functions-scope/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库，无外部依赖、无 key、无网络；`functools` 是内置模块，`uv run` 直接可用。本篇实验刻意要写一个「可变默认参数」的反例函数（`items: list[str] = []`）并在 ruff 下看到它被标为 `B006`（需开启 flake8-bugbear 规则）或至少看见运行时的共享状态——这是阶段一面试必考题，不要跳过反例。

### 本篇实验要看见的三件事
① 「可变默认参数陷阱」：`def add(drug_id: str, items: list[str] = [])` 连续调用两次 `add("AMX-001")`、`add("IBU-002")`，第二次返回 `['AMX-001', 'IBU-002']`——默认列表在函数定义时创建一次、所有调用共享；改成 `items: list[str] | None = None` 后两次返回互不影响；② `def merge(*drug_ids: str, pharmacy: str, **tags: str)` 调用 `merge("A", "B", pharmacy="一店")` 时 `drug_ids` 是 `tuple`、`tags` 是 `dict`，而漏传 `pharmacy` 报 `TypeError: missing 1 required keyword-only argument`——`*` 之后的参数只能按名传；③ 在函数内对同名变量赋值后读外层变量报 `UnboundLocalError`，加上 `nonlocal` 后正常——亲眼看到 LEGB 的「Local 先于 Enclosing」查找顺序
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段01「基础语法与开发环境」的第06篇文章，具体如下：
{{
## 知识点范围

### 第 06 篇：函数、lambda、作用域与命名空间

**副标题**：JS 的默认参数每次调用都重新求值，Python 的默认参数却只在定义时算一次——这个差异坑过每一个迁移者

> 本篇讲 `def`、默认参数、`*args/**kwargs`、仅关键字参数、`lambda`、LEGB 作用域与 `functools` 四件套；函数作为一等公民被装饰器包装留给阶段 02 第 02 篇，类方法的 `self` 留给 01-09

#### 一、使用与实践

- 「药品说明书助手」里每个清洗函数都有「可选的跳过列表」「可选的输出目录」这类参数，默认值一旦写成 `[]` / `{}`，第一次调用后这个默认值就被污染——下一批药品说明书会莫名其妙被跳过
- `merge_prescription(*drug_ids, pharmacy: str, **tags)` 把「门店」设为仅关键字参数，调用方必须写 `pharmacy="一店"`；不这样设计，`merge("AMX-001", "一店")` 里第二个位置参数到底是什么，三个月后没人记得
- 药品名标准化 `normalize_name(" 阿莫西林 胶囊 ")` 在一批处理里会被调用上万次，`@lru_cache` 让同名药品只算一次；不加缓存，阶段三批量跑一万份说明书时 CPU 时间有一半花在重复 `strip` / `replace` 上

#### 二、设计与原理

- `def` 与无提升：函数必须先定义再调用，没有 JS 的 `function` 提升；设计动机是「执行顺序即阅读顺序」——JS 的提升是为了兼容旧设计，Python 从一开始就拒绝这个包袱，`main()` 写在文件末尾并靠 `if __name__` 调用是惯例
- 默认参数只求值一次：`def f(x=[])` 的 `[]` 在函数对象创建时求值，之后所有调用共享同一个对象；设计动机是「性能——避免每次调用重新计算默认值」，代价是可变默认值会变成共享状态——JS 的默认参数每次调用重新求值，这是两种语言最反直觉的差异，解法是 `None` 哨兵 + 函数体内创建
- `*args` / `**kwargs`：可变位置参数收集为 `tuple`、可变关键字参数收集为 `dict`；设计上是「函数签名即接口契约」——对标 JS 的 rest 参数 `...args`，但 Python 多了「`*` 之后的参数只能按名传」这条规则，用它可以把易混淆的参数强制显式化
- 关键字参数与仅位置参数：调用时可按名传参 `f(drug_id="A")`、可跳过中间参数；`def f(a, /, b, *, c)` 中 `/` 之前只能按位置、`*` 之后只能按名——JS 直到 ES2015 才有命名参数的替代（对象解构），Python 从设计之初就有「参数名属于 API」
- `lambda`：单表达式匿名函数，没有函数体、不能写语句；设计动机是「给 `sorted(key=...)` 这类高阶函数配一个轻量回调」——对标 JS 的箭头函数，但 Python 的 `lambda` 故意残缺（不能多行、不能赋值），目的是逼你把复杂逻辑命名成 `def`
- LEGB 作用域：Local → Enclosing → Global → Built-in 四层查找，函数内赋值即视为局部变量，读外层要在闭包里用 `nonlocal`、模块级用 `global`；设计动机是「赋值即声明」——与 JS 词法作用域的最大差异：JS 函数内读外层变量是天然的，Python 函数内一旦有同名赋值，整个函数里这个名字都变成局部的，读在外层赋值前就报 `UnboundLocalError`
- `functools`：`lru_cache` 按参数缓存、`cache` 是无限版的 `lru_cache`、`partial` 固定部分参数生成新函数、`singledispatch` 按第一个参数类型分派；设计动机是「函数式工具标准库直接给」——JS 里要 lodash 的 `memoize` / `partial`，Python 把它们收进了标准库且带类型支持

#### 三、工程落地参考

```python
# druglabel: 默认参数陷阱、仅关键字参数与 lru_cache
from functools import lru_cache


def add_item(drug_id: str, items: list[str] | None = None) -> list[str]:
    # 默认值在定义时只求值一次，所以写 None、在函数体内创建新列表
    if items is None:
        items = []
    items.append(drug_id)
    return items


def merge_prescription(*drug_ids: str, pharmacy: str, **tags: str) -> dict[str, object]:
    # * 之后必须按名传参：pharmacy 不允许被位置参数悄悄顶替
    return {"drug_ids": drug_ids, "pharmacy": pharmacy, "tags": tags}


@lru_cache(maxsize=128)  # 按参数缓存返回值；参数必须可哈希
def normalize_name(name: str) -> str:
    return name.strip().replace(" ", "")


def main() -> None:
    print(add_item("AMX-001"), add_item("IBU-002"))  # 两次调用互不影响
    print(merge_prescription("AMX-001", "IBU-002", pharmacy="一店", urgent="yes"))
    normalize_name("阿莫西林胶囊")
    print(normalize_name.cache_info())


if __name__ == "__main__":
    main()
```

#### 四、实践演示与验证

实验目录 `labs/python/phase01-basics/06-functions-scope/`，在 `labs/python/` 下执行 `uv run python phase01-basics/06-functions-scope/main.py`。实验要看见的三件事：① 「可变默认参数陷阱」：`def add(drug_id: str, items: list[str] = [])` 连续调用两次 `add("AMX-001")`、`add("IBU-002")`，第二次返回 `['AMX-001', 'IBU-002']`——默认列表在函数定义时创建一次、所有调用共享；改成 `items: list[str] | None = None` 后两次返回互不影响；② `def merge(*drug_ids: str, pharmacy: str, **tags: str)` 调用 `merge("A", "B", pharmacy="一店")` 时 `drug_ids` 是 `tuple`、`tags` 是 `dict`，而漏传 `pharmacy` 报 `TypeError: missing 1 required keyword-only argument`——`*` 之后的参数只能按名传；③ 在函数内对同名变量赋值后读外层变量报 `UnboundLocalError`，加上 `nonlocal` 后正常——亲眼看到 LEGB 的「Local 先于 Enclosing」查找顺序。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 函数 / lambda；Python3 命名空间/作用域
- Python 官方文档教程第 4 章「定义函数」与 `functools` 模块参考：docs.python.org/zh-cn/3.12/library/functools.html

**面试核心问**：
- 为什么 Python 的可变默认参数是一个陷阱？它的设计动机是什么，正确的写法是什么？
- Python 没有 JS 的函数提升，这背后是怎样的设计取舍？`main()` 为什么习惯写在文件末尾？
- `*args` 和 `**kwargs` 分别收集成什么类型？`def f(a, *, b)` 里的 `*` 是什么意思，为什么要用它？
- Python 的 LEGB 和 JS 的词法作用域有什么区别？什么情况下会触发 `UnboundLocalError`？
- 什么场景下不该用 `lambda`？（提示：多行逻辑、需要复用、需要文档字符串、异常处理）
}}

## 已有笔记

- @labs/python/phase01-basics/06-functions-scope/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-01-basics-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/01 基础语法与开发环境/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段01「基础语法与开发环境」的第06篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
