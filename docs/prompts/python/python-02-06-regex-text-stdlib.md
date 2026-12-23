# Python 学习提示词 · 阶段02「进阶特性与运行时」· 第06篇：正则表达式与文本/数据标准库

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段02 第06篇 ｜ 阶段大纲 `docs/roadmap/python-phase-02-advanced-outline.md` ｜ 实验 `labs/python/phase02-advanced/06-regex-text-stdlib/` ｜ 文章 `docs/articles/14 python/02 进阶特性与运行时/`

## 〇、开工前置

- **本阶段第一篇（02-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-02-advanced-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段02「进阶特性与运行时」第06篇《正则表达式与文本/数据标准库》
- 副标题：正则语法 Python 和 JS 几乎一样，但 JS 的 `Date` 永远是 UTC 时间戳，Python 的 naive `datetime` 却是一个「没有时区、也不告诉你是哪个时区」的定时炸弹
- 核心知识点：`re` 模块、`csv`、`json`、`datetime`（**aware vs naive 时间、`zoneinfo` 时区处理（3.9+）**）、`XML`（`xml.etree`）、`logging`、`hashlib`
- JS/TS 对照：`re` vs JS RegExp；`datetime` vs `Date`/Temporal；Python 的 naive datetime 是坑源，JS `Date` 永远是 UTC 时间戳
- 对应菜鸟教程条目：Python3 正则表达式 / re 模块；Python3 JSON / XML 解析；Python3 日期和时间 / datetime 模块；Python3 logging 模块；Python hashlib；Python csv 模块
- 与前后篇的分工：本篇讲 `re`（含贪婪 / 非贪婪、命名分组、`re.compile`）、`csv` / `json` / `xml.etree` 读写、`datetime` 的 aware / naive 与 `zoneinfo`、`logging` 基础配置、`hashlib` 哈希；`str` / `bytes` 与 `encode` / `decode` 已在阶段 01 第 03 篇讲过，本篇不重复；文件读写的上下文管理器与路径处理留在阶段 01 第 07 篇；用正则 + 描述符 + `Protocol` 做完整的「迷你 ORM」结构化解析是阶段 02 的综合落地，本篇只负责正则提取这一环，描述符与 `Protocol` 分别在第 03 / 04 篇

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase02-advanced/06-regex-text-stdlib/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase02-advanced/06-regex-text-stdlib/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
纯标准库（`re` / `csv` / `json` / `datetime` / `zoneinfo` / `xml.etree` / `logging` / `hashlib`），无外部依赖、无 key、无网络；`ruff` + `mypy --strict` 已在阶段 01 第 01 篇初始化。注意：Windows 下 `zoneinfo` 依赖系统时区数据库，Windows 没有自带的 IANA tzdata，`ZoneInfo("Asia/Shanghai")` 可能抛 `ZoneInfoNotFoundError`；降级路径是 `uv add tzdata`（纯数据包，¥0）装在 `labs/python/` 下，或用 `datetime.timezone(timedelta(hours=8))` 固定偏移量替代。另外 Windows 系统本地时间是 naive 的（`datetime.now()` 无 `tzinfo`），这正是本篇要暴露的坑，不要用 `tzlocal` 之类的第三方库「修复」它。

### 本篇实验要看见的三件事
① naive `datetime` 直接比较 / 相减的报错，以及 aware 与 naive 混用的报错：`datetime(2026, 12, 21, 8, 0)` 与 `datetime(2026, 12, 21, 8, 0, tzinfo=ZoneInfo("Asia/Shanghai"))` 用 `>` 比较抛 `TypeError: can't compare offset-naive and offset-aware datetimes`，相减同样抛 `TypeError`；而两个 naive 相减正常得到 `timedelta`，两个 aware 相减得到的是「绝对时间差」（同一时刻不同时区相减为 0）；② 正则贪婪与非贪婪的差别：对 `"【用法用量】口服 一次0.5g【禁忌】对青霉素过敏者禁用"` 用 `r"【用法用量】(.*)【禁忌】"` 与 `r"【用法用量】(.*?)【禁忌】"` 分别匹配，贪婪版在多段落文本里会一口吞到最后一个 `【禁忌】`，非贪婪版只取到最近一个——同时打印 `re.match` / `re.search` / `re.fullmatch` 的区别（`match` 从头开始、`search` 全文找）；③ 用 `csv` / `json` / `hashlib` 把解析出的 3 条药品（阿莫西林 / 布洛芬 / 氯雷他定）写成 CSV 与 JSON 再读回，CSV 读回的数字变成字符串（`"24"` 而非 `24`）而 JSON 保留类型；`hashlib.sha256` 对同一内容两次哈希一致、改动一个字符后完全不同，用 `logging` 输出 `INFO` 级别的「已解析 N 条」日志，证明日志配置一次、模块级 logger 处处可用。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段02「进阶特性与运行时」的第06篇文章，具体如下：
{{
## 知识点范围

### 第 06 篇：正则表达式与文本/数据标准库

**副标题**：正则语法 Python 和 JS 几乎一样，但 JS 的 `Date` 永远是 UTC 时间戳，Python 的 naive `datetime` 却是一个「没有时区、也不告诉你是哪个时区」的定时炸弹

> 本篇讲 `re`（贪婪 / 非贪婪、命名分组、`compile`）、`csv` / `json` / `xml.etree`、`datetime` 的 aware / naive 与 `zoneinfo`、`logging` 与 `hashlib`，用正则把说明书里的「用法用量」「禁忌」段落抽成结构化字段；`str` / `bytes` 编码不重复，完整迷你 ORM 的描述符与 `Protocol` 分别在第 03 / 04 篇

#### 一、使用与实践

- 药品说明书是半结构化文本，「【用法用量】口服 一次0.5g【禁忌】…」这种格式用字符串 `split` 很快就会失控；用命名分组 `(?P<dosage>...)` 一次抽出所有段落，字段名直接对上 `Instruction` 的字段
- 处方 `Prescription` 里有「开方时间」，从 CSV / 接口读进来是字符串且无时区；直接 `datetime.fromisoformat()` 得到 naive 对象，与带 `Asia/Shanghai` 的当前时间比较时抛 `TypeError`，或在跨时区服务器上差 8 小时——不知道 naive / aware 区别的人会把它当「偶发 bug」排查很久
- 对外提供说明书数据时要算内容哈希做去重与缓存 key，`hashlib.sha256` 要的是 `bytes`；解析出的 `Drug` 列表要同时导出 CSV 给运营、JSON 给接口，两种格式的类型行为不同（CSV 回读全是字符串）必须在代码里显式处理

#### 二、设计与原理

- `re` 模块：`re.search` / `re.match` / `re.fullmatch` / `re.findall` / `re.sub` 是函数，`re.compile` 预编译模式对象复用；命名分组 `(?P<name>...)` 比 JS 的数字分组更可读；设计动机是把正则从「字符串字面量语法」（JS `/…/`）改成「普通字符串 + 模块函数」，这样正则可以作为参数传递、可以从配置加载；JS 的 `RegExp` 是原生对象且有字面量语法，Python 全部走 `re` 模块，且 `re.X` verbose 模式允许在正则里写注释
- 贪婪与非贪婪：`.*` 贪婪（尽可能多匹配）、`.*?` 非贪婪（尽可能少匹配），`.` 默认不匹配换行；设计动机是同一语法下用 `?` 切换量词的「倾向性」；与 JS 完全一致，但 Python 开发者更常处理多行文本（日志、说明书），所以非贪婪 / `re.DOTALL` / `re.MULTILINE` 的使用频率远高于前端日常
- `csv` / `json`：`csv.DictReader` / `DictWriter` 按行读写，`json.dumps` / `json.loads` 带 `ensure_ascii=False` 才能保留中文；设计动机是标准库直接覆盖最常见的两种数据交换格式；JS 的 `JSON` 是原生对象且天然保留中文，Python 的 `json` 默认把非 ASCII 转成 `\uXXXX`，这是中文场景下最常见的「输出难看」问题；CSV 在 JS 里没有标准库，Python 有
- `datetime` aware vs naive：`datetime` 对象可选地带 `tzinfo`，带的是 aware、不带的是 naive；两者不能比较或相减（抛 `TypeError`）；设计动机是让「时间点」和「本地墙上时钟」成为两种不同的值，而不是像 JS `Date` 那样只有「UTC 时间戳」一种真相；JS 开发者习惯了 `Date` 永远是 UTC、显示时再转本地时区，Python 的 naive `datetime` 看起来像本地时间但不承诺任何时区，这正是坑源
- `zoneinfo`（3.9+）：`ZoneInfo("Asia/Shanghai")` 从 IANA 时区数据库加载时区，替代 `pytz` 成为标准；设计动机是让时区处理进入标准库、不再依赖第三方；Windows 没有自带 tzdata，需要 `pip install tzdata`；JS 的 `Temporal` 提案（stage 3）正在补 `Date` 缺失的「带日历 / 带时区」能力，Python 已经有了
- `xml.etree`：`ElementTree.parse` / `fromstring` 解析 XML，`find` / `findall` / `iter` 用 XPath 子集查找；设计动机是标准库提供「够用」的 XML 支持，不追求完整 XPath；JS 的 `DOMParser` 在 Node 里不存在，`xml2js` / `fast-xml-parser` 都是第三方——Python 这点比 Node 友好
- `logging` / `hashlib`：`logging.basicConfig` 一次配置、`getLogger(__name__)` 处处获取；`hashlib.sha256(bytes)` 计算哈希；设计动机是日志与哈希都是「基础设施」，不该每个项目自己造；JS 的 `console.log` 没有级别、没有 handler，生产要靠 `winston` / `pino`；`crypto.createHash` 是 Node 专有，浏览器端 `SubtleCrypto` 是异步的——Python 的 `hashlib` 同步且全平台一致

#### 三、工程落地参考

```python
# druglabel: 用正则把说明书段落抽成结构化字段，再处理带时区的开方时间
import hashlib
import json
import logging
import re
from dataclasses import dataclass, field
from datetime import datetime
from zoneinfo import ZoneInfo

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log: logging.Logger = logging.getLogger(__name__)
SECTION: re.Pattern[str] = re.compile(r"【(?P<title>[^】]+)】(?P<body>.*?)(?=【|$)", re.DOTALL)  # 👈 非贪婪 + DOTALL


@dataclass
class Instruction:
    drug_id: str
    sections: dict[str, str] = field(default_factory=dict)

    def section(self, title: str) -> str:
        return self.sections.get(title, "")  # 👈 字段名直接对上说明书段落标题


def parse(text: str, drug_id: str) -> Instruction:
    found: dict[str, str] = {m.group("title"): m.group("body").strip() for m in SECTION.finditer(text)}
    log.info("已解析 %s 的 %d 个段落", drug_id, len(found))
    return Instruction(drug_id=drug_id, sections=found)


raw: str = "【用法用量】口服 一次0.5g 每6~8小时1次【禁忌】对青霉素类药物过敏者禁用"
ins: Instruction = parse(raw, "D001")
print(ins.section("用法用量"), "|", hashlib.sha256(raw.encode("utf-8")).hexdigest()[:12])  # 👈 hashlib 只吃 bytes
print(json.dumps(ins.sections, ensure_ascii=False))  # 👈 不加 ensure_ascii=False 中文会变成 \uXXXX

naive: datetime = datetime.fromisoformat("2026-12-21T08:00:00")  # 👈 从 CSV / 接口读进来的时间通常没有时区
aware: datetime = datetime.now(ZoneInfo("Asia/Shanghai"))  # 👈 带时区的「现在」
try:
    _ = aware - naive  # 👈 aware 与 naive 混用：TypeError
except TypeError as exc:
    print("混用报错：", exc)
fixed: datetime = naive.replace(tzinfo=ZoneInfo("Asia/Shanghai"))  # 👈 显式补上时区，而不是靠猜
print("开方时间：", fixed.isoformat(), "| 距今小时：", round((aware - fixed).total_seconds() / 3600, 1))
```

#### 四、实践演示与验证

实验目录 `labs/python/phase02-advanced/06-regex-text-stdlib/`，在 `labs/python/` 下执行 `uv run python phase02-advanced/06-regex-text-stdlib/main.py`。实验要看见的三件事：① naive `datetime` 直接比较 / 相减的报错，以及 aware 与 naive 混用的报错：`datetime(2026, 12, 21, 8, 0)` 与 `datetime(2026, 12, 21, 8, 0, tzinfo=ZoneInfo("Asia/Shanghai"))` 用 `>` 比较抛 `TypeError: can't compare offset-naive and offset-aware datetimes`，相减同样抛 `TypeError`；而两个 naive 相减正常得到 `timedelta`，两个 aware 相减得到的是「绝对时间差」（同一时刻不同时区相减为 0）；② 正则贪婪与非贪婪的差别：对 `"【用法用量】口服 一次0.5g【禁忌】对青霉素过敏者禁用"` 用 `r"【用法用量】(.*)【禁忌】"` 与 `r"【用法用量】(.*?)【禁忌】"` 分别匹配，贪婪版在多段落文本里会一口吞到最后一个 `【禁忌】`，非贪婪版只取到最近一个——同时打印 `re.match` / `re.search` / `re.fullmatch` 的区别（`match` 从头开始、`search` 全文找）；③ 用 `csv` / `json` / `hashlib` 把解析出的 3 条药品（阿莫西林 / 布洛芬 / 氯雷他定）写成 CSV 与 JSON 再读回，CSV 读回的数字变成字符串（`"24"` 而非 `24`）而 JSON 保留类型；`hashlib.sha256` 对同一内容两次哈希一致、改动一个字符后完全不同，用 `logging` 输出 `INFO` 级别的「已解析 N 条」日志，证明日志配置一次、模块级 logger 处处可用。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 正则表达式 / re 模块；Python3 JSON / XML 解析；Python3 日期和时间 / datetime 模块；Python3 logging 模块；Python hashlib；Python csv 模块
- Python 官方文档《re — 正则表达式操作》：docs.python.org/zh-cn/3.12/library/re.html；Python 官方文档《datetime — 基本日期和时间类型》：docs.python.org/zh-cn/3.12/library/datetime.html；Python 官方文档《zoneinfo — IANA 时区支持》：docs.python.org/zh-cn/3.12/library/zoneinfo.html；Python 官方文档《csv — CSV 文件读写》：docs.python.org/zh-cn/3.12/library/csv.html；Python 官方文档《json — JSON 编码和解码器》：docs.python.org/zh-cn/3.12/library/json.html；Python 官方文档《logging — Python 的日志记录工具》：docs.python.org/zh-cn/3.12/library/logging.html；Python 官方文档《hashlib — 安全哈希与消息摘要》：docs.python.org/zh-cn/3.12/library/hashlib.html

**面试核心问**：
- `re.match` / `re.search` / `re.fullmatch` 有什么区别？贪婪 `.*` 与非贪婪 `.*?` 在「多段落文本」上的表现差异是什么？
- 为什么 Python 要区分 aware 与 naive `datetime`？`TypeError: can't compare offset-naive and offset-aware datetimes` 是怎么产生的，生产代码该怎么规避？
- 为什么 Python 的 `datetime` 不像 JS `Date` 那样只有 UTC 一种表示？两种设计各自的权衡是什么？
- `re.compile` 有什么用？不编译直接用 `re.search(pattern, text)` 每次调用会发生什么？
- 什么场景不该用正则？（提示：真正的 HTML / XML 解析、嵌套结构、需要精确语法的地方用对应解析器；以及 `xml.etree` 处理不可信 XML 时的实体膨胀风险、`json.loads` 对不可信输入的安全边界）
}}

## 已有笔记

- @labs/python/phase02-advanced/06-regex-text-stdlib/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段02「进阶特性与运行时」的第06篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
