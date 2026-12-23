# Python 学习提示词 · 阶段01「基础语法与开发环境」· 第05篇：条件控制与循环

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段01 第05篇 ｜ 阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md` ｜ 实验 `labs/python/phase01-basics/05-control-flow/` ｜ 文章 `docs/articles/14 python/01 基础语法与开发环境/`

## 〇、开工前置

- **本阶段第一篇（01-01）开工时**：先把本阶段全部 9 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-01-basics-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段01「基础语法与开发环境」第05篇《条件控制与循环》
- 副标题：JS 的 `else` 只配 `if`，Python 却给循环也配了一个 `else`——这是最容易写错的地方
- 核心知识点：`if/elif/else`、`for/in`、`while`、`break/continue/else`、`match/case`（3.10+）
- JS/TS 对照：`for...of` 更接近 `for x in iterable`；循环 `else` 是 Python 特有
- 对应菜鸟教程条目：Python3 条件控制 / 循环语句
- 与前后篇的分工：本篇只讲 `if/elif/else`、`for`、`while`、`break/continue/else` 和 `match/case` 的分支语法；迭代器协议、生成器与 `yield` 留给阶段 02 第 01 篇；`while` 轮询 + `sleep` 的异步替代方案留给阶段 03

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase01-basics/05-control-flow/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase01-basics/05-control-flow/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库，无外部依赖、无 key、无网络；`match/case` 需要 Python 3.10+，本机 3.12.10 直接可用。注意本篇实验刻意不用 `range(len(items))` 的下标循环——这是 JS `for (let i = 0; ...)` 习惯的迁移，ruff 不会报错但 Python 社区视为反模式。

### 本篇实验要看见的三件事
① `for ... else` 在循环被 `break` 时 `else` 不执行、正常跑完时才执行——用「在处方里找某个药」做对照，看 `else` 如何省掉 `found = False` 标志变量；② `match/case` 的 `case "待审核" if total > 3:` 守卫条件命中、`case "已通过" | "已驳回":` 或模式命中、`case _:` 兜底命中，三条分支各自打印不同结果，且不会像 JS `switch` 那样 fall-through；③ `while True` + `break` 读取用户输入，与 JS 的 `while (true)` 写法对照，看到 Python 没有 `do...while`，只能靠 `while True` + 末尾 `break` 模拟
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段01「基础语法与开发环境」的第05篇文章，具体如下：
{{
## 知识点范围

### 第 05 篇：条件控制与循环

**副标题**：JS 的 `else` 只配 `if`，Python 却给循环也配了一个 `else`——这是最容易写错的地方

> 本篇讲 `if/elif/else`、`for`、`while`、`break/continue/else` 与 `match/case` 的分支语法；迭代器协议与生成器留给阶段 02 第 01 篇，异步轮询留给阶段 03

#### 一、使用与实践

- 「药品说明书助手」在处方里按药品 id 找一条明细，`for ... else` 让「没找到」的分支不用额外声明 `found` 变量——JS 里要靠 `let found` + 循环后 `if` 判断，Python 把这个模式做进了语法
- 处方状态「草稿 / 待审核 / 已通过 / 已驳回」对应不同的审核流程，`match/case` 比 `if/elif` 链更清晰；用 JS 的 `switch` 思维写 Python，会忘记 `case _:` 兜底，新增状态时整段代码静默跳过
- 处方里某药品数量超过 3 盒要触发药师复核，`case "待审核" if total > 3:` 的守卫条件把「状态 + 数量」两个判断合在一个分支里；不用守卫，就得在 `case` 内再嵌一层 `if`

#### 二、设计与原理

- `if/elif/else`：条件表达式不需要括号、分支体靠缩进；设计上「可读性优先」——与 JS 的 `if/else if/else` 逻辑等价，但 Python 没有 `switch` 的 fall-through，`elif` 是唯一的链式写法
- `for x in iterable`：遍历的是「元素」而不是下标，任何可迭代对象都能遍历；设计动机是「迭代协议统一」——对标 JS 的 `for...of`，而不是 `for (let i = 0; i < arr.length; i++)`，Python 里 `range(len(xs))` 被视为 JS 习惯残留
- `while` + `break` / `continue`：语义与 JS 一致；Python 没有 `do...while`，设计上用 `while True:` + 末尾 `break` 替代——写法一样，但 Python 社区更倾向把「循环条件」写在 `while` 后面而不是藏在 `break` 里
- 循环 `else`（Python 独有）：`for/while` 正常跑完才执行 `else`，被 `break` 打断则不执行；设计动机是「搜索失败」这个常见模式不需要标志变量——JS 没有任何对应物，面试高频，而且 90% 的人第一次都理解反
- `match/case`（3.10+）：结构化模式匹配，支持字面量、或模式 `|`、守卫 `if`、解包赋值、通配 `_`；设计动机是「按结构分支」比 `if/elif` 链更声明式——对标 JS 的 `switch`，但不会 fall-through、能匹配字面量以外的结构（序列、映射、类属性），能力更接近 TS 的判别联合类型
- 分支风格的边界：`match/case` 适合「按离散值或结构分派」，`if/elif` 适合「按范围或复杂布尔条件」；设计上两者并存——不像 JS 推荐 `switch` 全部替换为对象映射，Python 让 `match` 与 `if` 各管一类场景

#### 三、工程落地参考

```python
# druglabel: 用 for/else 查药，用 match/case 做处方状态分支
from dataclasses import dataclass


@dataclass(frozen=True)
class PrescriptionItem:
    drug_id: str
    quantity: int


def find_drug(items: list[PrescriptionItem], drug_id: str) -> PrescriptionItem | None:
    for item in items:  # 遍历元素本身，不要 range(len(items))
        if item.drug_id == drug_id:
            break
    else:
        # 循环没被 break 才执行：这就是「没找到」，省掉 found 标志变量
        print(f"未找到 {drug_id}")
        return None
    return item


def review_label(status: str, total: int) -> str:
    match status:  # 3.10+ 结构化匹配，不会 fall-through
        case "草稿":
            return "无需审核"
        case "待审核" if total > 3:  # 守卫条件：同一状态按数量细分
            return "药师复核"
        case "待审核":
            return "常规审核"
        case "已通过" | "已驳回":  # 或模式：多个字面量合并为一个分支
            return f"终态：{status}"
        case _:  # 兜底分支：新增状态漏写时不会静默跳过
            return f"未知状态：{status}"


def main() -> None:
    items: list[PrescriptionItem] = [
        PrescriptionItem("AMX-001", 2),
        PrescriptionItem("IBU-002", 5),
    ]
    hit = find_drug(items, "IBU-002")
    miss = find_drug(items, "LOR-003")
    print(f"命中={hit} 未找到={miss}")
    print(review_label("待审核", 5), "|", review_label("已过期", 0))


if __name__ == "__main__":
    main()
```

#### 四、实践演示与验证

实验目录 `labs/python/phase01-basics/05-control-flow/`，在 `labs/python/` 下执行 `uv run python phase01-basics/05-control-flow/main.py`。实验要看见的三件事：① `for ... else` 在循环被 `break` 时 `else` 不执行、正常跑完时才执行——用「在处方里找某个药」做对照，看 `else` 如何省掉 `found = False` 标志变量；② `match/case` 的 `case "待审核" if total > 3:` 守卫条件命中、`case "已通过" | "已驳回":` 或模式命中、`case _:` 兜底命中，三条分支各自打印不同结果，且不会像 JS `switch` 那样 fall-through；③ `while True` + `break` 读取用户输入，与 JS 的 `while (true)` 写法对照，看到 Python 没有 `do...while`，只能靠 `while True` + 末尾 `break` 模拟。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 条件控制 / 循环语句
- Python 官方文档教程第 4 章「其他流程控制工具」（含 `match` 语句）：docs.python.org/zh-cn/3.12/tutorial/controlflow.html

**面试核心问**：
- Python 的 `for ... else` 中 `else` 什么时候执行？它解决的是 JS 里哪种代码模式？
- `match/case` 和 JS 的 `switch/case` 有什么本质区别？为什么说 `match` 更接近 TS 的判别联合？
- Python 为什么没有 `do...while`？用 `while True` + `break` 替代时要注意什么？
- 为什么 Python 社区不推荐 `for i in range(len(items))`？它和 `for item in items` 在语义上差在哪？
- 什么场景下用 `match/case` 反而不如 `if/elif`？（提示：按数值范围分支、条件是复杂布尔表达式、只有一个分支）
}}

## 已有笔记

- @labs/python/phase01-basics/05-control-flow/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段01「基础语法与开发环境」的第05篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
