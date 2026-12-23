# Python 学习提示词 · 阶段05「数据采集、分析与 AI 生态」· 第01篇：爬虫：requests、BeautifulSoup、Scrapy、Selenium / Playwright

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段05 第01篇 ｜ 阶段大纲 `docs/roadmap/python-phase-05-data-ai-outline.md` ｜ 实验 `labs/python/phase05-data-ai/01-crawler-scrapy-playwright/` ｜ 文章 `docs/articles/14 python/05 数据采集、分析与 AI 生态/`

## 〇、开工前置

- **本阶段第一篇（05-01）开工时**：先把本阶段全部 7 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-05-data-ai-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段05「数据采集、分析与 AI 生态」第01篇《爬虫：requests、BeautifulSoup、Scrapy、Selenium / Playwright》
- 副标题：浏览器里「页面天然就是 DOM」这件事，到了 Python 爬虫里要你自己争取——而能不能爬，robots 与频率比解析技巧更先给出答案
- 核心知识点：请求与解析（`BeautifulSoup`/`lxml`）、反爬与合规（robots、频率、Headers）、Scrapy 架构、动态渲染（**Playwright（Python）为主，Selenium 作对比**）
- JS/TS 对照 / 说明：医疗场景注意合规：只采集公开药品说明书，不碰患者数据
- 对应菜鸟教程条目：Python3 爬虫 / Scrapy 库 / selenium 库
- 与前后篇的分工：本篇只讲「requests 发请求 + BeautifulSoup 解析静态 HTML + robots / Headers / 频率的合规底线 + Playwright 渲染动态页」，Scrapy 只讲架构不展开；解析出的字段直接落进阶段 01 的 `Drug` / `Instruction` dataclass，不再重讲模型；采集到的数据怎么清洗统计留给 05-02 Pandas；批量并发抓取复用阶段 03 的 asyncio 管道思路，本篇不重复

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase05-data-ai/01-crawler-scrapy-playwright/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase05-data-ai/01-crawler-scrapy-playwright/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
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
在 `labs/python/` 下执行 `uv add requests beautifulsoup4 lxml`，无需任何 key、无需 Docker / GPU。Playwright 为可选项：`uv add playwright` 之后再执行 `uv run playwright install chromium`（浏览器体积数百 MB，网络慢可跳过，降级为只跑 requests + BeautifulSoup）。实验主路径先把一份公开药品说明书页面另存为本地 `sample_label.html` 再解析，不依赖外站是否可达；真实网络请求只打公开药品说明书页面，先读 robots.txt、`time.sleep(1)` 控制频率、Headers 里带可联系的 User-Agent，不碰任何患者数据。

### 本篇实验要看见的三件事
① 用 BeautifulSoup 从本地 `sample_label.html` 解析出药品名 / 规格 / 禁忌等结构化字段并打印，与页面上肉眼看到的文本逐一对应；② 对同一个公开 URL 分别带 / 不带 `User-Agent` Headers 发请求，记录两次状态码的差异（如 200 vs 403），证明「Headers 是反爬的第一道门」；③（可选）用 Playwright 渲染同一页面，对比 requests 直接拿到的 HTML 与渲染后 `page.content()` 的 DOM 节点数 / 关键元素有无，证明「动态页 requests 拿到的是空壳」
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段05「数据采集、分析与 AI 生态」的第01篇文章，具体如下：
{{
## 知识点范围

### 第 01 篇：爬虫：requests、BeautifulSoup、Scrapy、Selenium / Playwright

**副标题**：浏览器里「页面天然就是 DOM」这件事，到了 Python 爬虫里要你自己争取——而能不能爬，robots 与频率比解析技巧更先给出答案

> 本篇讲 requests 发请求、BeautifulSoup 解析静态 HTML、robots / Headers / 频率的合规底线与 Playwright 渲染动态页，Scrapy 只讲架构；解析结果直接落进阶段 01 的 `Drug` / `Instruction`，数据清洗统计留给 05-02，批量并发抓取复用阶段 03 的 asyncio 管道

#### 一、使用与实践

- 药品说明书助手最初只有几十份手工录入的说明书，用爬虫把公开药品说明书页面批量采下来，解析成 `Instruction` 的 `indications` / `dosage` / `contraindications` 字段，才有后面的检索与问答；不采集就只能靠人工复制粘贴
- 公开站点的页面结构经常变，用 BeautifulSoup 的 `select("css 选择器")` + 字段缺失时的 `None` 兜底，比正则硬抠 HTML 稳得多；直接正则匹配 HTML 标签是新手最常翻车的地方
- 医疗数据合规要求高：只采集公开药品说明书页面，先读 robots.txt、控制频率、带可联系的 User-Agent，不碰任何患者数据——爬虫被 ban 事小，踩合规红线事大

#### 二、设计与原理

- 请求层 `requests.get(url, headers=..., timeout=...)`：`requests` 是同步 HTTP 客户端，`timeout` 必须显式传（默认无限等待）；对标 Node 的 `fetch` / `axios`，但 Python 侧没有内置 fetch，`urllib` 太底层所以社区默认用 `requests`
- 反爬与合规（robots / 频率 / Headers）：很多站点用 `User-Agent` 判别爬虫，不带 Headers 直接 403；`urllib.robotparser` 可以解析 robots.txt，`time.sleep(1)` 控制频率。为什么这样设计——服务端需要在「开放数据」与「保护负载」之间划线，爬虫遵守规则才能长期稳定采集
- 解析层 `BeautifulSoup(html, "lxml")`：`find` / `find_all` / `select` 三种定位方式，`lxml` 解析器比默认 `html.parser` 快；对标 JS 的 `cheerio` / `jsdom`，但 Python 不需要先有浏览器环境，纯字符串进、DOM 树出
- Scrapy 架构（Engine / Scheduler / Downloader / Spider / Pipeline）：只讲「请求调度 + 中间件 + Item Pipeline」的分工，类比 Node 侧自己用队列 + 并发写的抓取框架，Scrapy 把这些骨架内置了
- 动态渲染 Playwright（Python）：`async_playwright()` 启动 chromium，`page.goto()` 后 `page.content()` 拿到的是 JS 执行后的 DOM；对标 Node 的 Puppeteer，API 几乎一一对应，Python 侧是 `async with` 上下文管理；Selenium 作历史对比，新项目优先 Playwright
- 与 JS/TS 的心智差异：前端拿 DOM 是「页面已经在那」，Python 爬虫要先自己发请求、再自己解析、再自己处理编码；`response.encoding` 不指定可能拿到乱码，这点和 01-03 讲的 `bytes` → `str` 边界一脉相承

#### 三、工程落地参考

```python
# druglabel: 从本地 HTML 解析一份公开药品说明书为 Instruction 字段
from dataclasses import dataclass
from pathlib import Path
from bs4 import BeautifulSoup
import urllib.robotparser

@dataclass
class Instruction:
    drug_name: str
    spec: str
    contraindications: str

def can_fetch(url: str) -> bool:
    rp = urllib.robotparser.RobotFileParser()  # 👈 先读 robots 再决定要不要爬
    rp.set_url(url.replace("/label", "/robots.txt"))
    rp.read()
    return rp.can_fetch("druglabel-bot", url)

def parse_label(html: str) -> Instruction:
    soup = BeautifulSoup(html, "lxml")  # 👈 lxml 解析器，比 html.parser 快
    return Instruction(
        drug_name=soup.select_one("h1.drug-name").get_text(strip=True),
        spec=soup.select_one(".spec").get_text(strip=True),
        contraindications=soup.select_one("#contraindications").get_text(strip=True),
    )

html: str = Path("sample_label.html").read_text(encoding="utf-8")  # 👈 显式 utf-8
print(parse_label(html))  # 👈 阿莫西林胶囊 / 0.25g×24粒 / 对青霉素过敏者禁用
```

#### 四、实践演示与验证

实验目录 `labs/python/phase05-data-ai/01-crawler-scrapy-playwright/`，在 `labs/python/` 下执行 `uv run python phase05-data-ai/01-crawler-scrapy-playwright/main.py`。实验要看见的三件事：① 用 BeautifulSoup 从本地 `sample_label.html` 解析出药品名 / 规格 / 禁忌等结构化字段并打印，与页面上肉眼看到的文本逐一对应；② 对同一个公开 URL 分别带 / 不带 `User-Agent` Headers 发请求，记录两次状态码的差异（如 200 vs 403），证明「Headers 是反爬的第一道门」；③（可选）用 Playwright 渲染同一页面，对比 requests 直接拿到的 HTML 与渲染后 `page.content()` 的 DOM 节点数 / 关键元素有无，证明「动态页 requests 拿到的是空壳」。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 爬虫 / Scrapy 库 / selenium 库
- Requests 官方文档（HTTP for Humans）、Beautiful Soup 官方文档、Scrapy 官方文档、Playwright Python 官方文档

**面试核心问**：
- 爬虫为什么一定要先看 robots.txt 和控制请求频率？如果目标站没有 robots.txt，你会怎么决定要不要爬？
- `requests.get()` 不传 `timeout` 会发生什么？为什么 `requests` 的默认值是无限等待而不是一个合理超时？
- BeautifulSoup 的 `find_all` 与 `select` 有什么区别？什么情况下用 CSS 选择器比 `find` 更合适？
- 为什么 requests 拿到的页面里没有数据、而浏览器里能看到？Playwright 解决的是什么层面的问题？
- 什么场景不应该上 Playwright / Selenium 这类浏览器渲染方案？（提示：静态页、大规模采集、资源开销与稳定性）
- `response.text` 出现乱码的根本原因是什么？和 Python 的 `str` / `bytes` 边界有什么关系？
}}

## 已有笔记

- @labs/python/phase05-data-ai/01-crawler-scrapy-playwright/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-05-data-ai-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/05 数据采集、分析与 AI 生态/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段05「数据采集、分析与 AI 生态」的第01篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
