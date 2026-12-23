# Python 学习提示词 · 阶段01「基础语法与开发环境」· 第07篇：模块、包与标准库概览：模块机制、`OS`、`File`、I/O、`with`

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段01 第07篇 ｜ 阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md` ｜ 实验 `labs/python/phase01-basics/07-modules-packages-stdlib/` ｜ 文章 `docs/articles/14 python/01 基础语法与开发环境/`

## 〇、开工前置

- **本阶段第一篇（01-01）开工时**：先把本阶段全部 9 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段01「基础语法与开发环境」第07篇《模块、包与标准库概览：模块机制、`OS`、`File`、I/O、`with`》
- 副标题：ESM 的 import 是编译期静态绑定，Python 的 import 是运行期真的在执行一个模块
- 核心知识点：`import` 机制（`sys.path`、包 `__init__.py`）、循环导入的成因与规避（延迟导入 / `TYPE_CHECKING`）、标准库分类、文件读写（文本模式 vs 二进制模式）、`os/pathlib`、`with` 语句、`contextlib`（`contextmanager`/`suppress`）
- JS/TS 对照：ESM import vs Python import；`with` 类似 `try/finally` 的资源管理封装
- 对应菜鸟教程条目：Python3 模块 / 标准库概览 / File / OS / with；Python3 输入和输出
- 与前后篇的分工：本篇只讲 `import` 机制、`sys.path`、包与 `__init__.py`、循环导入的规避、`pathlib` / `with` / 文件读写、`contextlib`；`os` 模块只做对照不展开；`json` / `csv` / `datetime` 等具体标准库留给阶段 02 第 06 篇；`logging` / `argparse` 留给阶段 06

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase01-basics/07-modules-packages-stdlib/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase01-basics/07-modules-packages-stdlib/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库，无外部依赖、无 key、无网络；`pathlib` / `contextlib` / `sys` 都是内置模块。**Windows 特别注意**：路径分隔符是 `\`，不要手拼字符串，统一用 `pathlib.Path` 的 `/` 运算符；终端与文件默认编码可能是 GBK，`open()` 不写 `encoding="utf-8"` 读 UTF-8 文件会报 `UnicodeDecodeError` 或乱码，写文件时还要加 `newline="\n"` 避免 CRLF。实验里要在实验目录下临时生成 `data/raw/*.txt` 再读取，用完删除，不污染仓库。

### 本篇实验要看见的三件事
① 两个模块 `a.py` 导入 `b`、`b.py` 导入 `a`，运行时报 `ImportError: cannot import name ... (most likely due to a circular import)`，把其中一个导入挪到函数体内（延迟导入）后正常——循环导入不是「语法错误」，是「模块初始化期间对方还没执行完」；② 用 `pathlib` 的 `Path("data/raw") / "AMX-001.txt"` 拼出的路径在 Windows 上打印为 `data\raw\AMX-001.txt`，但代码里一个反斜杠都没写，且 `.open("w")` 不写 `encoding="utf-8"` 时文件里中文变成 GBK 字节、用 `encoding="utf-8"` 读回报 `UnicodeDecodeError`；③ 用 `@contextmanager` 写的 `utf8_write` 在块内抛异常时 `finally` 仍然关闭了文件——对比手动 `f = open(...)` + 异常后忘记 `close()` 导致句柄泄漏的写法
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段01「基础语法与开发环境」的第07篇文章，具体如下：
{{
## 知识点范围

### 第 07 篇：模块、包与标准库概览：模块机制、`OS`、`File`、I/O、`with`

**副标题**：ESM 的 import 是编译期静态绑定，Python 的 import 是运行期真的在执行一个模块

> 本篇讲 `import` 机制、`sys.path`、包与 `__init__.py`、循环导入的规避、`pathlib` / `with` / 文件读写与 `contextlib`；`json` / `csv` 等具体标准库留给阶段 02 第 06 篇，`logging` / `argparse` 留给阶段 06

#### 一、使用与实践

- 「药品说明书助手」要从一个包了三层的 `druglabel/` 目录里导入 `models` 和 `cleaner`，两个模块互相引用对方的类，一运行就撞循环导入——不在本篇学会「延迟导入 / `TYPE_CHECKING`」，阶段二写迷你 ORM 时这个问题会成倍放大
- 读写说明书文件必须显式 `encoding="utf-8"` + `newline="\n"`，否则 Windows 下写出的文件是 GBK 编码 + CRLF 换行，交给 Linux 服务器上的 Pandas 读取直接报错——不写这两个参数，跨机器协作的每一步都是赌
- 清洗后的说明书要在处理完成后无论成功失败都关闭文件句柄，`with` + `@contextmanager` 把「打开 → 用 → 关」封装成一行；手动 `open()` + `close()` 的写法，异常一抛句柄就漏，批量跑一万份说明书后进程会被文件句柄耗死

#### 二、设计与原理

- `import` 是运行期执行：`import x` 会把 `x.py` 从头到尾执行一遍并把结果缓存在 `sys.modules`，再次导入直接取缓存；设计动机是「模块即对象，导入即执行」——与 ESM 的静态绑定不同，Python 的 import 可以写在函数体内、可以按条件导入，代价是循环导入会在「初始化期间」出错
- `sys.path` 查找顺序：当前目录 → `PYTHONPATH` → 标准库 → `site-packages`；设计上是「运行时可配置的查找路径」——对标 Node 的 `node_modules` 逐级向上查找，Python 把「当前目录优先」放在第一位，所以实验脚本同名的 `json.py` 会覆盖标准库
- 包与 `__init__.py`：一个目录加 `__init__.py` 就是一个包，`__init__.py` 在包被导入时执行、常用于收拢对外接口；设计动机是「目录即命名空间」——对标 ESM 的 `index.js`，但 Python 的 `__init__.py` 是真模块，可以写代码，也因此更容易写出循环导入
- 循环导入的成因与规避：`a` 导入 `b` 时 `b` 还没执行完就去导入 `a`，拿到的是「半初始化」的 `a`；解法是「延迟导入」（把 import 挪进函数）或「只用于类型注解的导入放进 `if TYPE_CHECKING:`」；设计上 Python 不禁止循环导入，因为「运行期执行」本身就允许——JS 的 ESM 是静态分析，循环依赖在编译期就能被工具发现
- 文本模式 vs 二进制模式：`open()` 默认文本模式会做「编码 + 换行转换」，`"rb"` / `"wb"` 是原始字节；设计动机是「让 90% 的文本读写开箱即用」——与 Node 的 `fs.readFile` 默认返回 `Buffer` 相反，Python 默认给你 `str`，代价是不指定 `encoding` 时编码由系统决定
- `pathlib` / `os`：`Path` 用 `/` 运算符拼路径、`.mkdir` / `.read_text` / `.stat` 都是方法；设计上是「面向对象替代 `os.path` 函数拼装」——对标 Node 的 `path.join()`，但 Python 把「路径」做成了一个类型，`WindowsPath` / `PosixPath` 自动适配平台
- `with` 与 `contextlib`：`with` 调用对象的 `__enter__` / `__exit__`，离开块时无论是否异常都执行 `__exit__`；`@contextmanager` 把生成器变成上下文管理器、`suppress(Exception)` 静默忽略指定异常；设计动机是「资源管理不靠记忆」——对标 `try/finally`，但 `with` 让「清理逻辑」成为语法而不是习惯

#### 三、工程落地参考

```python
# druglabel: 用 pathlib 定位文件、用 with 读写说明书，用 contextmanager 复用清理逻辑
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path
from typing import TextIO


@contextmanager
def utf8_write(path: Path) -> Iterator[TextIO]:
    # Windows 必须显式 encoding + newline，否则默认 GBK / CRLF
    f = path.open("w", encoding="utf-8", newline="\n")
    try:
        yield f
    finally:
        f.close()  # 无论是否异常都关闭，对标 try/finally


def save_cleaned(name: str, text: str, out_dir: Path) -> Path:
    out_dir.mkdir(parents=True, exist_ok=True)  # pathlib 替代 os.makedirs
    target = out_dir / f"{name}.txt"  # / 运算符拼路径，跨平台
    with utf8_write(target) as f:
        f.write(text.strip() + "\n")
    return target


def load_raw(path: Path) -> str:
    with path.open("r", encoding="utf-8") as f:  # 读文件也走 with，离开块自动关闭
        return f.read()


def main() -> None:
    raw = Path("data/raw/AMX-001.txt")
    raw.parent.mkdir(parents=True, exist_ok=True)
    raw.write_text("  阿莫西林胶囊 说明书  ", encoding="utf-8")
    text = load_raw(raw)
    out = save_cleaned("AMX-001", text, Path("data/clean"))
    print(f"写出={out} 字节={out.stat().st_size}")


if __name__ == "__main__":
    main()
```

#### 四、实践演示与验证

实验目录 `labs/python/phase01-basics/07-modules-packages-stdlib/`，在 `labs/python/` 下执行 `uv run python phase01-basics/07-modules-packages-stdlib/main.py`。实验要看见的三件事：① 两个模块 `a.py` 导入 `b`、`b.py` 导入 `a`，运行时报 `ImportError: cannot import name ... (most likely due to a circular import)`，把其中一个导入挪到函数体内（延迟导入）后正常——循环导入不是「语法错误」，是「模块初始化期间对方还没执行完」；② 用 `pathlib` 的 `Path("data/raw") / "AMX-001.txt"` 拼出的路径在 Windows 上打印为 `data\raw\AMX-001.txt`，但代码里一个反斜杠都没写，且 `.open("w")` 不写 `encoding="utf-8"` 时文件里中文变成 GBK 字节、用 `encoding="utf-8"` 读回报 `UnicodeDecodeError`；③ 用 `@contextmanager` 写的 `utf8_write` 在块内抛异常时 `finally` 仍然关闭了文件——对比手动 `f = open(...)` + 异常后忘记 `close()` 导致句柄泄漏的写法。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 模块 / 标准库概览 / File / OS / with；Python3 输入和输出
- Python 官方文档《模块》教程、`pathlib` 模块参考与 `contextlib` 模块参考：docs.python.org/zh-cn/3.12/library/pathlib.html

**面试核心问**：
- Python 的 `import` 和 JS 的 ESM `import` 在「什么时候执行」上有什么本质区别？这导致循环导入的表现有什么不同？
- 循环导入是怎么产生的？说出两种规避方式，并解释各自适用场景
- `open()` 的文本模式和二进制模式分别做了什么？不指定 `encoding` 会发生什么，为什么 Windows 上更容易踩坑？
- `with` 语句背后调用了对象的哪两个方法？`@contextmanager` 做了什么让生成器变成上下文管理器？
- 什么场景下不应该用延迟导入来解决循环导入？（提示：说明模块职责本身划分有问题、只是把耦合藏起来、影响类型检查）
}}

## 已有笔记

- @labs/python/phase01-basics/07-modules-packages-stdlib/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段01「基础语法与开发环境」的第07篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
