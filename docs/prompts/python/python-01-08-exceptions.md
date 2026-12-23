# Python 学习提示词 · 阶段01「基础语法与开发环境」· 第08篇：错误和异常

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段01 第08篇 ｜ 阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md` ｜ 实验 `labs/python/phase01-basics/08-exceptions/` ｜ 文章 `docs/articles/14 python/01 基础语法与开发环境/`

## 〇、开工前置

- **本阶段第一篇（01-01）开工时**：先把本阶段全部 9 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段01「基础语法与开发环境」第08篇《错误和异常》
- 副标题：JS 的 `try/catch` 只有两段，Python 给你四段——多出来的 `else` 和 `finally` 是设计，不是装饰
- 核心知识点：`try/except/else/finally`、异常层级、自定义异常、异常链（`raise ... from`）、`assert` 的边界
- JS/TS 对照：JS `try/catch` vs Python 异常体系；Python 用异常做流程控制是反模式
- 对应菜鸟教程条目：Python3 错误和异常
- 与前后篇的分工：本篇只讲 `try/except/else/finally` 的执行顺序、异常层级、自定义异常、`raise ... from` 异常链与 `assert` 的边界；用异常做流程控制的反模式只点到；`logging` 记录异常、`ExceptionGroup`（3.11+）与 `TaskGroup` 留给阶段 03 与阶段 06

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase01-basics/08-exceptions/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase01-basics/08-exceptions/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库，无外部依赖、无 key、无网络。本篇实验刻意要触发真实的异常并打印完整 traceback：不要在实验里用 `except Exception: pass` 把错误吞掉——那样 README 里就没有「实际输出」可记。Windows 终端默认编码可能是 GBK，traceback 里的中文异常消息若乱码，加 `PYTHONIOENCODING=utf-8` 重跑。

### 本篇实验要看见的三件事
① `try/except/else/finally` 执行顺序打印：无异常时按 `try → else → finally` 顺序输出，有异常被捕获时按 `try → except → finally` 顺序输出，`finally` 在两种情况下都执行——亲眼看一遍比背「else 只在无异常时执行」有效十倍；② `raise LabelParseError(...) from exc` 后打印 `err.__cause__` 能看到原始的 `ValueError("could not convert string to float: 'abc'")`，而不加 `from exc` 时 `__cause__` 是 `None`、只剩一段 `During handling of the above exception, another exception occurred` 的隐式链——异常链不是装饰，是排查时唯一能还原「根因」的东西；③ 自定义异常 `class LabelParseError(ValueError)` 既能被 `except LabelParseError` 精确捕获、也能被 `except ValueError` 兜底捕获，证明「继承决定捕获范围」
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段01「基础语法与开发环境」的第08篇文章，具体如下：
{{
## 知识点范围

### 第 08 篇：错误和异常

**副标题**：JS 的 `try/catch` 只有两段，Python 给你四段——多出来的 `else` 和 `finally` 是设计，不是装饰

> 本篇讲 `try/except/else/finally` 的执行顺序、异常层级、自定义异常、`raise ... from` 异常链与 `assert` 的边界；`logging` 记录异常与 `ExceptionGroup` / `TaskGroup` 留给阶段 03 与阶段 06

#### 一、使用与实践

- 「药品说明书助手」解析「0.25g×24粒」这种规格时，`float("abc")` 会抛 `ValueError`；不把它包成 `LabelParseError(drug_id, reason)` 再抛，上游拿到的只有一个裸 `ValueError`，不知道是哪份说明书出了问题
- 批量清洗一千份说明书，某一份格式错误不应该让整个批次中断——`try/except` 捕获单份的解析异常、记录 `drug_id` 后继续；不用异常做「单条失败」的隔离，一个坏文件就让整个 `druglabel clean` 退出
- 自定义异常里 `raise ... from exc` 把原始 `ValueError` 挂在链上，日志里能同时看到「解析失败」和「根因是 float 转换」；不加 `from`，排查时只能看到一个 `LabelParseError`，根因被吞

#### 二、设计与原理

- 四段式 `try/except/else/finally`：`try` 放可能出错的代码、`except` 按类型捕获、`else` 只在无异常时执行、`finally` 无论如何都执行；设计动机是「把『可能出错的』『成功后才做的』『必须收尾的』三件事分开」——JS 只有 `try/catch/finally`，成功路径的代码只能塞在 `try` 里或 `try` 后面，前者会把「成功逻辑的异常」也误捕获
- 异常层级：所有异常继承自 `BaseException`，常规错误继承 `Exception`（`ValueError` / `TypeError` / `KeyError` / `OSError` ...），`KeyboardInterrupt` / `SystemExit` 直接继承 `BaseException`；设计动机是「按类型分派处理」——对标 JS 的 `Error` 子类，但 Python 的层级更严格，`except Exception` 不会吞掉 `Ctrl+C`
- 自定义异常：`class LabelParseError(ValueError)` 一行就定义了一个带语义的异常类型；设计动机是「让调用方能按业务含义捕获，而不是按 Python 内置类型猜」——JS 里 `class MyError extends Error` 要小心 `prototype` 链与 `instanceof` 跨 realm 失效，Python 的异常类就是普通类，继承即可
- 异常链 `raise ... from`：显式把原始异常挂到新异常的 `__cause__` 上；不加 `from` 也会在 `__context__` 上隐式挂链，但语义是「处理过程中又出错了」而不是「我把它包装了」；设计动机是「保留根因」——JS 的 `new Error("...", { cause })` 是 ES2022 才有的，Python 从 3.0 起就有
- `except Exception as err` 捕获后可以在 `except` 块里访问 `err`，块结束时 `err` 被删除（避免循环引用）；设计上「异常变量是块作用域的」——JS 的 `catch (err)` 也是块作用域，但 Python 的 `err.__cause__` / `err.__traceback__` 是真正的运行时对象，能序列化、能打印完整栈
- `assert` 的边界：`assert cond, msg` 在 `python -O` 下会被整体跳过，所以只能用于「开发者自检」，不能用于「运行时校验用户输入」；设计动机是「断言是测试 / 调试工具，不是错误处理」——JS 的 `console.assert` 同理，但 Python 的 `-O` 让这个边界更硬
- 异常做流程控制是反模式：用 `try/except KeyError` 代替 `if key in dict` 在 Python 里比想象中慢、而且会吞掉真正的 bug；设计上 Python 推荐「EAFP」（先做再说）仅限于「预期可能失败且代价低」的场景——与 JS 的「LBYL」（先检查再做）相比，Python 对异常的使用更宽容，但「拿异常当 `goto`」仍然是反模式

#### 三、工程落地参考

```python
# druglabel: 自定义异常 + 异常链 + 四段式 try 的执行顺序
class LabelParseError(ValueError):
    # 继承 ValueError：调用方既能精确捕获，也能按 ValueError 兜底
    def __init__(self, drug_id: str, reason: str) -> None:
        super().__init__(f"说明书 {drug_id} 解析失败：{reason}")
        self.drug_id = drug_id


def parse_strength(drug_id: str, raw: str) -> float:
    try:
        print("try")
        value: float = float(raw.split("g")[0].strip())
    except ValueError as exc:  # 只捕获预期中的异常，不写裸 except
        print("except")
        raise LabelParseError(drug_id, f"规格 {raw!r} 不是合法数字") from exc
    else:
        print("else（无异常时才执行）")
        return value  # 「成功后才做的事」放 else，try 块保持最小
    finally:
        print("finally（无论如何都执行）")


def main() -> None:
    print(parse_strength("AMX-001", "0.25g×24粒"))
    try:
        parse_strength("IBU-002", "abc")
    except LabelParseError as err:
        print(f"捕获：{err}，原因：{err.__cause__!r}")


if __name__ == "__main__":
    main()
```

#### 四、实践演示与验证

实验目录 `labs/python/phase01-basics/08-exceptions/`，在 `labs/python/` 下执行 `uv run python phase01-basics/08-exceptions/main.py`。实验要看见的三件事：① `try/except/else/finally` 执行顺序打印：无异常时按 `try → else → finally` 顺序输出，有异常被捕获时按 `try → except → finally` 顺序输出，`finally` 在两种情况下都执行——亲眼看一遍比背「else 只在无异常时执行」有效十倍；② `raise LabelParseError(...) from exc` 后打印 `err.__cause__` 能看到原始的 `ValueError("could not convert string to float: 'abc'")`，而不加 `from exc` 时 `__cause__` 是 `None`、只剩一段 `During handling of the above exception, another exception occurred` 的隐式链——异常链不是装饰，是排查时唯一能还原「根因」的东西；③ 自定义异常 `class LabelParseError(ValueError)` 既能被 `except LabelParseError` 精确捕获、也能被 `except ValueError` 兜底捕获，证明「继承决定捕获范围」。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 错误和异常
- Python 官方文档《错误和异常》教程与内置异常层级表：docs.python.org/zh-cn/3.12/tutorial/errors.html

**面试核心问**：
- `try/except/else/finally` 四段各自什么时候执行？为什么 Python 要把「成功后才做的」单独放进 `else` 而不是直接写在 `try` 里？
- `except Exception` 和 `except BaseException` 有什么区别？为什么不应该捕获 `BaseException`？
- `raise ... from exc` 和不加 `from` 有什么区别？`__cause__` 和 `__context__` 分别是什么？
- 自定义异常为什么要继承 `ValueError` 或 `Exception` 而不是直接继承 `BaseException`？继承关系如何影响调用方的捕获？
- 什么场景下用 `assert` 是错误的？（提示：校验用户输入、`python -O` 下运行的生产代码、需要给用户友好提示的地方）
}}

## 已有笔记

- @labs/python/phase01-basics/08-exceptions/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段01「基础语法与开发环境」的第08篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
