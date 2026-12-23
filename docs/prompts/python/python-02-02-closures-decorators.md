# Python 学习提示词 · 阶段02「进阶特性与运行时」· 第02篇：闭包与装饰器

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段02 第02篇 ｜ 阶段大纲 `docs/roadmap/python-phase-02-advanced-outline.md` ｜ 实验 `labs/python/phase02-advanced/02-closures-decorators/` ｜ 文章 `docs/articles/14 python/02 进阶特性与运行时/`

## 〇、开工前置

- **本阶段第一篇（02-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-02-advanced-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段02「进阶特性与运行时」第02篇《闭包与装饰器》
- 副标题：JS 的 HOC 是「包装组件」的设计模式，Python 的装饰器是「包装函数」的语言语法——而支撑它的闭包，Python 用 LEGB 规则写得比 JS 更直白
- 核心知识点：闭包、函数是一等公民、装饰器语法糖（`@decorator`）、带参装饰器、`functools.wraps`
- JS/TS 对照：装饰器 ≈ HOC + 函数包装；无 `this` 绑定烦恼
- 对应菜鸟教程条目：Python3 命名空间/作用域；Python3 装饰器
- 与前后篇的分工：本篇只讲闭包（LEGB、`nonlocal`）、函数作为对象、无参与带参装饰器、`functools.wraps`；作用域与函数定义基础已在阶段 01 讲过，本篇不重复；类装饰器、`@property`、描述符留给阶段 02 第 03 篇；`@overload` / `@override` 等类型相关装饰器留给第 04 篇

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase02-advanced/02-closures-decorators/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase02-advanced/02-closures-decorators/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库（`functools` / `time` / `collections.abc`），无外部依赖、无 key、无网络；`ruff` + `mypy --strict` 已在阶段 01 第 01 篇初始化。装饰器类型注解在 `mypy --strict` 下需要 `Callable` / `ParamSpec`，`ParamSpec` 是 `typing` 标准库内容，无需额外安装。

### 本篇实验要看见的三件事
① `functools.wraps` 前后 `__name__` 对比：不包 `wraps` 的装饰器返回的函数 `__name__` 变成 `wrapper`、`__doc__` 变成 `None`；加上 `@functools.wraps(func)` 后 `__name__` 恢复为原函数名、`__doc__` 恢复——这正是 wraps 存在的全部理由；② 闭包捕获的是变量而非值：用循环创建 3 个 `lambda`（分别对应阿莫西林 / 布洛芬 / 氯雷他定），打印时全部输出最后一个药名；换成默认参数或工厂函数后才各自正确；③ 带参装饰器 `@retry(times=3)` 包裹一个解析说明书的函数，前 2 次抛 `ValueError`、第 3 次成功，日志打印出「第 1 次失败重试」「第 2 次失败重试」「成功」，证明三层嵌套（参数 → 装饰器 → 包装器）的执行顺序。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段02「进阶特性与运行时」的第02篇文章，具体如下：
{{
## 知识点范围

### 第 02 篇：闭包与装饰器

**副标题**：JS 的 HOC 是「包装组件」的设计模式，Python 的装饰器是「包装函数」的语言语法——而支撑它的闭包，Python 用 LEGB 规则写得比 JS 更直白

> 本篇讲闭包、函数是一等公民、无参与带参装饰器、`functools.wraps`，用装饰器给说明书解析函数统一加上重试与计时；作用域基础不重复，类装饰器 / `@property` / 描述符留给第 03 篇，`@override` 等类型装饰器留给第 04 篇

#### 一、使用与实践

- 说明书解析函数要对接外部数据源，偶发失败是常态；用 `@retry(times=3)` 装饰器统一加重试，不用在每个解析函数里手写 `while` 重试循环
- 想知道哪一步解析最慢（正则提取用法用量、还是 JSON 序列化），用 `@timed` 装饰器统一计时并打日志，不用在每个函数开头结尾手写 `time.perf_counter()`
- 不加 `functools.wraps` 的装饰器会把所有被包装函数的 `__name__` 都变成 `wrapper`，日志、调试器、`inspect.signature` 全部失效——排查生产问题时根本分不清是哪个解析函数报的错

#### 二、设计与原理

- 闭包：内层函数引用外层函数的局部变量，外层返回后这些变量仍被内层「捕获」而不销毁；这样设计是为了让函数可以携带状态而不必定义类；JS 闭包机制完全一致，但 Python 用 LEGB（Local → Enclosing → Global → Built-in）四级作用域把这个规则写进了语言规范，JS 没有对应的命名
- `nonlocal` 与可变捕获：闭包捕获的是变量本身而不是值的快照，内层想重新绑定外层变量必须声明 `nonlocal`；设计动机是区分「读外层变量」和「改外层变量」两种意图，避免隐式修改；JS 的 `let` + 闭包可以随意重新赋值，Python 刻意要求显式声明
- 函数是一等公民：函数是 `function` 类型的对象，可以赋值给变量、作为参数传递、作为返回值、存进字典；这是装饰器能成立的前提；JS 函数同样是一等公民，但 Python 函数调用必须带括号——写 `func` 是传函数对象，写 `func()` 是调用，JS 开发者常在装饰器里漏掉或多余加括号
- 装饰器语法糖 `@decorator`：`@deco` 放在 `def f` 上等价于 `f = deco(f)`，`deco` 必须接收函数并返回可调用对象；这样设计是为了让「包装」这一常见模式有统一的书写位置（紧贴函数定义）而不是散落在业务代码里；JS 的装饰器提案长期停留在 stage，而 Python 从 2.4 起就是稳定语法
- 带参装饰器 `@deco(arg)`：`@deco(arg)` 先调用 `deco(arg)` 返回真正的装饰器，再把它应用到函数上，本质是三层嵌套（参数 → 装饰器 → 包装器）；这样设计是为了让装饰器可配置（重试次数、超时时间）；HOC 里传配置要用柯里化或再包一层函数，Python 的三层嵌套写法更固定
- `functools.wraps`：把原函数的 `__name__` / `__doc__` / `__wrapped__` 等元数据复制到包装器上；设计动机是装饰器默认会「抹掉」原函数身份，导致日志与调试信息失真；JS 没有 `wraps` 的直接等价物，HOC 通常要手动设置 `displayName`，且这是约定而非语言机制
- 无 `this` 绑定烦恼：Python 函数没有 `this`，方法通过显式 `self` 接收实例；装饰器包装函数时不需要像 JS HOC 那样担心 `this` 丢失或要用 `.bind()`；这是 Python 把「方法」和「函数」都统一成「接收第一个参数的函数」的结果

#### 三、工程落地参考

```python
# druglabel: 用带参装饰器给说明书解析函数统一加重试
import functools
import logging
from collections.abc import Callable
from typing import TypeVar

T = TypeVar("T")
logging.basicConfig(level=logging.INFO, format="%(message)s")
log: logging.Logger = logging.getLogger("druglabel")
_calls: list[str] = []


def retry(times: int) -> Callable[[Callable[[], T]], Callable[[], T]]:
    # 👈 带参装饰器：先接收参数，返回真正的装饰器（三层嵌套的最外层）
    def decorator(func: Callable[[], T]) -> Callable[[], T]:
        @functools.wraps(func)  # 👈 没有这行，parse_label.__name__ 会变成 "wrapper"
        def wrapper() -> T:
            for attempt in range(1, times + 1):
                try:
                    return func()
                except ValueError as exc:
                    log.info("第 %d 次失败重试：%s", attempt, exc)
            return func()  # 👈 最后一次仍失败就把异常抛给调用方

        return wrapper

    return decorator


@retry(times=3)
def parse_label() -> dict[str, str]:
    # 👈 模拟前两次数据源返回脏数据，第三次才成功
    _calls.append("call")
    if len(_calls) < 3:
        raise ValueError("说明书字段缺失")
    return {"name": "阿莫西林胶囊", "spec": "0.25g × 24 粒"}


print(parse_label())  # 👈 日志打出两次重试，第三次成功
print(parse_label.__name__)  # 👈 输出 "parse_label" 而非 "wrapper"
```

#### 四、实践演示与验证

实验目录 `labs/python/phase02-advanced/02-closures-decorators/`，在 `labs/python/` 下执行 `uv run python phase02-advanced/02-closures-decorators/main.py`。实验要看见的三件事：① `functools.wraps` 前后 `__name__` 对比：不包 `wraps` 的装饰器返回的函数 `__name__` 变成 `wrapper`、`__doc__` 变成 `None`；加上 `@functools.wraps(func)` 后 `__name__` 恢复为原函数名、`__doc__` 恢复——这正是 wraps 存在的全部理由；② 闭包捕获的是变量而非值：用循环创建 3 个 `lambda`（分别对应阿莫西林 / 布洛芬 / 氯雷他定），打印时全部输出最后一个药名；换成默认参数或工厂函数后才各自正确；③ 带参装饰器 `@retry(times=3)` 包裹一个解析说明书的函数，前 2 次抛 `ValueError`、第 3 次成功，日志打印出「第 1 次失败重试」「第 2 次失败重试」「成功」，证明三层嵌套（参数 → 装饰器 → 包装器）的执行顺序。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 命名空间/作用域；Python3 装饰器
- Python 官方文档《functools — 高阶函数和可调用对象上的操作》：docs.python.org/zh-cn/3.12/library/functools.html；Python 官方文档《编程常见问题 — 如何使用装饰器》：docs.python.org/zh-cn/3.12/faq/programming.html

**面试核心问**：
- 装饰器 `@deco` 在解释器层面等价于什么？为什么说它只是「语法糖」而不是新机制？
- 为什么需要 `functools.wraps`？不加它会丢失哪些信息，生产中会造成什么具体问题（日志、调试、序列化）？
- 带参装饰器为什么要三层嵌套？能不能只写两层，代价是什么？
- 闭包捕获的是变量还是值？用循环创建多个闭包时为什么会「全部输出最后一个」？`nonlocal` 在这里起什么作用？
- 什么场景不该用装饰器？（提示：需要改变函数签名、需要返回非函数对象、装饰逻辑与业务强耦合且不复用；层层叠加后调试栈会变得难以追踪）
}}

## 已有笔记

- @labs/python/phase02-advanced/02-closures-decorators/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段02「进阶特性与运行时」的第02篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
