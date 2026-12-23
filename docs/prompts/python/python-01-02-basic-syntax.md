# Python 学习提示词 · 阶段01「基础语法与开发环境」· 第02篇：基础语法：注释、变量、运算符、输入输出、`__name__`

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段01 第02篇 ｜ 阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md` ｜ 实验 `labs/python/phase01-basics/02-basic-syntax/` ｜ 文章 `docs/articles/14 python/01 基础语法与开发环境/`

## 〇、开工前置

- **本阶段第一篇（01-01）开工时**：先把本阶段全部 9 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段01「基础语法与开发环境」第02篇《基础语法：注释、变量、运算符、输入输出、`__name__`》
- 副标题：Python 用缩进和大括号说再见，却用 `==` 和 `===` 的合并给你上了一堂类型课
- 核心知识点：缩进语法、动态类型、`#` 与 docstring、算术/比较/逻辑/位运算符、`input`/`print`、`if __name__ == '__main__'`
- JS/TS 对照：JS 的 `===` 对应 Python `==`（Python 没有隐式类型转换）；`__name__` 类似 ESM 的模块入口判断
- 对应菜鸟教程条目：Python3 基础语法 / 注释 / 运算符 / 输入输出 / 编程第一步 / `__name__`；Python3 输入和输出
- 与前后篇的分工：本篇只讲「缩进、变量绑定、运算符、输入输出、`__name__` 入口」这套最小语法骨架；数字与字符串的细节、`str`/`bytes` 边界留给 01-03；条件与循环的分支语法留给 01-05；类型注解留给 01-09

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase01-basics/02-basic-syntax/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase01-basics/02-basic-syntax/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库，无外部依赖、无 key、无网络；`input` 在 PowerShell 下可直接敲入测试，若想避免交互，用 `sys.argv` 传参走同一条解析路径。Windows 终端默认编码可能是 GBK，`print` 中文若出现乱码，在实验里显式设置 `PYTHONIOENCODING=utf-8` 或改用 `sys.stdout.reconfigure(encoding="utf-8")`。

### 本篇实验要看见的三件事
① 同一个 `print` 输出「阿莫西林胶囊 0.25g×24粒」，在 PowerShell 里默认 GBK 编码下可能乱码，加上 `PYTHONIOENCODING=utf-8` 后正常，证明「输出编码是环境决定的，不是语言决定的」；② `1 == True` 与 `"1" == 1` 的结果分别是 `True` 与 `False`——Python 没有 `===`，但也不会像 JS 那样把字符串和数字隐式转成同一个值；③ 直接运行 `main.py` 时 `__name__` 等于 `"__main__"`、`main()` 被执行，从另一个文件 `import main` 时 `__name__` 等于 `"main"`、`main()` 不执行
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段01「基础语法与开发环境」的第02篇文章，具体如下：
{{
## 知识点范围

### 第 02 篇：基础语法：注释、变量、运算符、输入输出、`__name__`

**副标题**：Python 用缩进和大括号说再见，却用 `==` 和 `===` 的合并给你上了一堂类型课

> 本篇讲缩进、变量绑定、运算符、输入输出与 `__name__` 入口这套最小语法骨架；数字与字符串细节、`str`/`bytes` 边界留给 01-03，分支与循环语法留给 01-05，类型注解留给 01-09

#### 一、使用与实践

- 「药品说明书助手」的第一行代码就是把「阿莫西林胶囊|0.25g×24粒」按 `|` 拆成名称和规格——变量绑定、字符串方法、元组解包三件事在这一行里同时发生
- 命令行 `uv run python main.py 7` 拿到的 `7` 是 `str`，直接拿去乘每日期数会报 `TypeError`；不先 `int()` 转换，`druglabel clean` 的「按天数算用量」功能永远跑不通
- 没有 `if __name__ == "__main__"`，阶段六写 pytest 时 `import main` 会把整个 CLI 跑一遍；入口判断不是「仪式感」，是让同一个文件既能当脚本又能当模块

#### 二、设计与原理

- 缩进即语法：Python 用 4 空格缩进代替 `{}` 划分代码块，混用 Tab 和空格直接报 `TabError`；设计动机是「强制统一格式，减少无意义争论」——JS 的 `{}` 是语法要求、缩进只是风格，Python 把风格升级成了语法
- 动态类型 + 变量绑定：变量不是「声明类型」而是「给对象贴名字」，同一个名字可以先绑 `int` 再绑 `str`；设计上牺牲了编译期安全换取灵活——与 JS 的 `let` 一样动态，但 Python 连 `let`/`const` 的区分都没有，类型注解（01-09）只是「可选的元数据」
- 注释与 docstring：`#` 是行注释，模块 / 函数 / 类开头的字符串是 docstring，可以用 `__doc__` 读出来；设计上是把「文档」变成「运行时可访问的数据」——JS 的 JSDoc 是注释约定，Python 的 docstring 是语言特性
- 运算符：`/` 永远返回 `float`、`//` 才是整数除法、`**` 是幂、`and`/`or`/`not` 替代 `&&`/`||`/`!`；设计上让「除法结果的类型」可预测——JS 的 `/` 对整数也返回小数、`%` 对负数行为不同，迁移时最容易踩
- `==` 与 `is`：Python 没有 `===`，`==` 比较值、`is` 比较身份（是否同一对象）；设计上把「值相等」和「同一对象」拆成两个运算符——JS 用 `==` / `===` 区分「宽松 / 严格」，Python 用 `==` / `is` 区分「值 / 身份」，面试高频
- `input` / `print`：`input()` 永远返回 `str`，`print()` 默认换行、支持 `sep` / `end` / `file` 参数；设计上让「终端 I/O」开箱即用——与 Node 要 `readline` 模块才能读一行相比，Python 把它做成了内置函数
- `if __name__ == "__main__"`：模块被直接运行时 `__name__` 是 `"__main__"`，被 import 时是模块名；设计上是「一个文件两种角色」的开关——对标 ESM 里判断 `import.meta.url` 是否等于 `process.argv[1]`，但 Python 把它做成了全局约定

#### 三、工程落地参考

```python
# druglabel: 把一行脏数据洗成药品名与规格——变量、运算符与 __main__ 入口
import sys


def parse_line(line: str) -> tuple[str, str]:
    """把『阿莫西林胶囊|0.25g×24粒』拆成 (名称, 规格)。"""
    parts: list[str] = [p.strip() for p in line.split("|")]
    if len(parts) != 2:  # Python 没有 ===，== 直接比较值
        raise ValueError(f"行格式错误：{line!r}")
    return parts[0], parts[1]


def main() -> None:
    name, spec = parse_line("  阿莫西林胶囊 | 0.25g×24粒 ")  # 元组解包
    per_day: int = 3
    arg = sys.argv[1] if len(sys.argv) > 1 else "7"
    days: int = int(arg)  # 命令行参数永远是 str，参与计算前必须转换
    total: int = per_day * days
    print(f"{name} 规格={spec} {days} 天共需 {total} 粒")
    print(f"7 // 2 = {7 // 2}，7 % 2 = {7 % 2}，2 ** 10 = {2**10}")


if __name__ == "__main__":  # 直接运行才为 True；被 import 时为 False
    main()
```

#### 四、实践演示与验证

实验目录 `labs/python/phase01-basics/02-basic-syntax/`，在 `labs/python/` 下执行 `uv run python phase01-basics/02-basic-syntax/main.py`。实验要看见的三件事：① 同一个 `print` 输出「阿莫西林胶囊 0.25g×24粒」，在 PowerShell 里默认 GBK 编码下可能乱码，加上 `PYTHONIOENCODING=utf-8` 后正常，证明「输出编码是环境决定的，不是语言决定的」；② `1 == True` 与 `"1" == 1` 的结果分别是 `True` 与 `False`——Python 没有 `===`，但也不会像 JS 那样把字符串和数字隐式转成同一个值；③ 直接运行 `main.py` 时 `__name__` 等于 `"__main__"`、`main()` 被执行，从另一个文件 `import main` 时 `__name__` 等于 `"main"`、`main()` 不执行。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 基础语法 / 注释 / 运算符 / 输入输出 / 编程第一步 / `__name__`；Python3 输入和输出
- Python 官方文档《Python 语言参考》第 6 章「表达式」与第 7 章「简单语句」：docs.python.org/zh-cn/3.12/reference/

**面试核心问**：
- Python 为什么选择用缩进而不是大括号划分代码块？这种设计的收益和代价分别是什么？
- Python 没有 `===`，那它如何避免 JS 里 `"1" == 1` 这种隐式转换问题？`==` 和 `is` 分别在什么时候用？
- `7 / 2` 在 Python 和 JS 里分别返回什么？`//` 和 `%` 对负数的行为与 JS 有什么不同？
- `if __name__ == "__main__"` 是做什么的？不加这段代码，模块被 import 时会发生什么？
- 什么场景下不应该依赖 `input()` 做交互？（提示：CI 环境、管道输入、需要超时控制的脚本）
}}

## 已有笔记

- @labs/python/phase01-basics/02-basic-syntax/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段01「基础语法与开发环境」的第02篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
