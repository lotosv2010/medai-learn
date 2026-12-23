# Python 学习提示词 · 阶段03「并发与系统编程」· 第04篇：网络编程：socket、urllib、requests / httpx

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段03 第04篇 ｜ 阶段大纲 `docs/roadmap/python-phase-03-concurrency-outline.md` ｜ 实验 `labs/python/phase03-concurrency/04-network-httpx/` ｜ 文章 `docs/articles/14 python/03 并发与系统编程/`

## 〇、开工前置

- **本阶段第一篇（03-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-03-concurrency-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段03「并发与系统编程」第04篇《网络编程：socket、urllib、requests / httpx》
- 副标题：axios 的心智在这里只能用一半——Python 的 HTTP 客户端分成同步与异步两套，而 socket 这一层在 Node 里你从来不用直接碰
- 核心知识点：TCP/UDP socket、HTTP 客户端 `urllib.request`、`requests` 会话与超时、重试、文件上传；**现代默认 `httpx`（同步 + 异步，与 FastAPI / AI SDK 生态一致）**，`requests` 定位为同步老项目 / 维护模式
- JS/TS 对照：`requests` ≈ axios；socket 编程与 Node `net` 类似
- 对应菜鸟教程条目：Python3 网络编程 / urllib / requests
- 与前后篇的分工：本篇讲 TCP/UDP socket、`urllib.request`、`requests` 会话 / 超时 / 重试 / 上传，以及现代默认 `httpx` 的同步与异步两套用法；并发调度本身（`gather` / `Semaphore` / `timeout`）留在 03-03，本篇只把 httpx 当作「真正发请求的那一层」接上去

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase03-concurrency/04-network-httpx/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase03-concurrency/04-network-httpx/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
4. 记录真实输出：把实际运行输出（数字、报错、对比结果）原样贴进 README 的「## 实际输出（YYYY-MM-DD）」小节；不允许写「预期输出」，不允许编造。
5. 自测面试题：用本篇「面试核心问」和阶段面试重点考我（可用 /quiz），我答完后给标准答案与加分答案；答不清的知识点回到第 1 步重讲。
6. 回填进度：在 `docs/learning/progress.json` 的 `knowledgeMap` 下新建或更新 `python` 分组（状态只用：未开始｜了解｜理解｜掌握；值形如 `{"知识点": "理解"}`），并在 `completedTopics` 追加 `{"Python": [本篇知识点...]}`（已存在 "Python" 分组则追加到其数组）。不建 `docs/learning/notes/` 笔记、不调用 /learn 建笔记，实验 README 就是笔记。

### 约束
- 本段只学与练，不写文章、不调用 /publish。
- 环境：Windows 10 + PowerShell，Python 3.12.10 + uv；无 Docker，本地 PostgreSQL 无 pgvector；需要外部服务的实验按下面「前置准备 / 降级路径」执行。
- 密钥只从仓库根目录 `.env.local` 读；uv 不会自动加载它，用 `python-dotenv` / `pydantic-settings` 显式加载；缺 key 时给中文提示和获取地址，不抛栈。
- 实验代码过 `ruff check` + `ruff format` + `mypy --strict`（阶段 01 第 01 篇负责初始化这三项配置）。
- 公开内容不得出现任何公司名或业务线名称。
- 本篇实验预算：纯本地 ¥0（httpbin.org 免费公开服务，无需 key；无网络时走本地 `http.server` 降级，同样 ¥0）

### 本篇前置准备 / 降级路径
在 `labs/python/` 下执行 `uv add httpx`（`requests` 为可对比项，`uv add requests` 可选）。实验默认访问 `https://httpbin.org/delay/1` 与 `/get`，无需 key。无网络或被墙时降级：在实验目录运行 `python -m http.server 8765` 起一个本地静态服务，把请求地址改为 `http://127.0.0.1:8765/`，延迟效果用 `asyncio.sleep` 在客户端侧模拟；或用 `unittest.mock.patch` 替换 `httpx.Client.get` 返回固定响应。socket 实验只用 `127.0.0.1`，服务端与客户端在同一脚本内用线程启动，不访问外网。

### 本篇实验要看见的三件事
① `httpx` 同步客户端顺序请求 3 次 `/delay/1` 总耗时约 3s，异步客户端用 `gather` 并发请求 3 次总耗时约 1s（计时对比，以实际输出为准）；② 对 `/delay/3` 设 `timeout=0.5` 抛 `httpx.TimeoutException`，再用 `httpx.HTTPTransport(retries=2)` 对 502 响应自动重试 2 次后仍失败；③ 用 `socket` 在 `127.0.0.1` 起 TCP 回显服务，客户端发送「阿莫西林胶囊」收到原样返回，`SOCK_DGRAM`（UDP）再演示一次无连接的收发
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段03「并发与系统编程」的第04篇文章，具体如下：
{{
## 知识点范围

### 第 04 篇：网络编程：socket、urllib、requests / httpx

**副标题**：axios 的心智在这里只能用一半——Python 的 HTTP 客户端分成同步与异步两套，而 socket 这一层在 Node 里你从来不用直接碰

> 本篇讲 TCP/UDP socket、`urllib.request`、`requests` 会话 / 超时 / 重试 / 上传，以及现代默认 `httpx` 的同步与异步两套用法；并发调度本身（`gather` / `Semaphore` / `timeout`）留在 03-03，本篇只把 httpx 当作「真正发请求的那一层」接上去

#### 一、使用与实践

- 从公开药品说明书接口批量拉取 3 种药（阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片）的说明书，同步客户端要 3 秒，异步 `httpx.AsyncClient` + `gather` 只要 1 秒
- 对接的接口偶尔超时或返回 502，`httpx.Timeout(5.0)` 与 `HTTPTransport(retries=2)` 让批量任务不会因为一次抖动整批失败，而不设超时的默认行为是永远等
- 用 `Client` 的 `with` 语法复用连接池，并用 `files=` 参数上传说明书 PDF；`urllib.request` 只在零依赖脚本里用，`requests` 只用于维护老项目

#### 二、设计与原理

- TCP / UDP socket：机制 → `socket.socket(AF_INET, SOCK_STREAM)` 建立 TCP，`bind` / `listen` / `accept` 做服务端，`connect` / `send` / `recv` 做客户端，`SOCK_DGRAM` 是无连接的 UDP；为什么这样设计 → socket 是操作系统提供的网络抽象，所有 HTTP 库最终都建立在它之上；与 JS/TS 的心智差异 → 与 Node `net` 模块几乎一一对应，但 Python 默认是阻塞 socket，非阻塞要配合 `selectors` 或 asyncio
- `urllib.request`：机制 → 标准库内置 HTTP 客户端，`urlopen(url)` 返回类文件对象；为什么这样设计 → 零依赖脚本也能发请求，不需要安装任何包；与 JS/TS 的心智差异 → 相当于浏览器 `fetch` 的「乞丐版」，但没有内置 JSON 解析、会话、重试，超时参数不设就是无限等
- `requests` 会话 / 超时 / 重试 / 上传：机制 → `requests.get(url, timeout=5)`、`Session` 复用连接与 Cookie、`HTTPAdapter` 配重试、`files=` 上传；为什么这样设计 → 同步场景用最直观的 API 覆盖 90% 需求；与 JS/TS 的心智差异 → 与 axios 心智几乎一致，但 `requests` 没有 `timeout` 默认值，不像 axios 默认 0 表示无限
- 现代默认 `httpx`（同步 + 异步）：机制 → `httpx.Client` 与 `httpx.AsyncClient` 两套 API，接口几乎对称，`timeout`、`params`、`json`、`files`、`headers` 一应俱全；为什么这样设计 → 与 FastAPI / AI SDK 生态一致，一套代码可以在同步与异步之间切换；与 JS/TS 的心智差异 → axios 只有回调 / Promise 一种模型，Python 必须按调用方是否在事件循环里选同步或异步客户端，选错会阻塞整个循环
- 为什么 `requests` 定位为同步老项目 / 维护模式：机制 → `requests` 不支持异步，维护频率下降；为什么这样设计 → 社区把精力集中到 httpx，避免重复建设；与 JS/TS 的心智差异 → Node 生态没有这种「同步 vs 异步两套库」的分裂，迁移时要先问「我在事件循环里吗」
- 文件上传与流式下载：机制 → `files={"file": open(...)}` 上传，`client.stream("GET", url)` 迭代下载大文件；为什么这样设计 → 大文件不能一次性读进内存，流式处理才可控；与 JS/TS 的心智差异 → 浏览器 `FormData` 与 `ReadableStream` 是对应概念，Python 这里是文件对象与生成器

#### 三、工程落地参考

```python
# druglabel: httpx 异步并发拉取说明书，带超时与重试
import asyncio
import time
from dataclasses import dataclass

import httpx

@dataclass(frozen=True)
class Instruction:
    drug_id: str
    content: str

IDS: list[str] = ["D001", "D002", "D003"]  # 阿莫西林胶囊 / 布洛芬缓释胶囊 / 氯雷他定片
BASE: str = "https://httpbin.org/delay/1"  # 👈 无网络时改为本地 http://127.0.0.1:8765/

def make_client() -> httpx.AsyncClient:
    transport = httpx.AsyncHTTPTransport(retries=2)  # 👈 连接失败自动重试 2 次
    return httpx.AsyncClient(timeout=httpx.Timeout(5.0, connect=2.0), transport=transport)  # 👈 分段超时

async def fetch(client: httpx.AsyncClient, drug_id: str) -> Instruction:
    resp = await client.get(BASE, params={"drug_id": drug_id})  # 👈 在事件循环里必须用异步客户端
    resp.raise_for_status()
    return Instruction(drug_id, f"{drug_id} 说明书 {resp.status_code}")

async def main() -> None:
    start = time.perf_counter()
    async with make_client() as client:  # 👈 复用连接池，退出时自动关闭
        results = await asyncio.gather(*(fetch(client, i) for i in IDS))  # 👈 并发 3 个请求
    print(f"完成={len(results)} 耗时={time.perf_counter() - start:.2f}s")

if __name__ == "__main__":
    asyncio.run(main())
```

#### 四、实践演示与验证

实验目录 `labs/python/phase03-concurrency/04-network-httpx/`，在 `labs/python/` 下执行 `uv run python phase03-concurrency/04-network-httpx/main.py`。实验要看见的三件事：① `httpx` 同步客户端顺序请求 3 次 `/delay/1` 总耗时约 3s，异步客户端用 `gather` 并发请求 3 次总耗时约 1s（计时对比，以实际输出为准）；② 对 `/delay/3` 设 `timeout=0.5` 抛 `httpx.TimeoutException`，再用 `httpx.HTTPTransport(retries=2)` 对 502 响应自动重试 2 次后仍失败；③ 用 `socket` 在 `127.0.0.1` 起 TCP 回显服务，客户端发送「阿莫西林胶囊」收到原样返回，`SOCK_DGRAM`（UDP）再演示一次无连接的收发。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 网络编程 / urllib / requests
- Python 官方文档《socket — 底层网络接口》《urllib.request — 用于打开 URL 的可扩展库》；HTTPX 官方文档；Requests 官方文档《快速上手》与《高级用法》

**面试核心问**：
- `requests` 和 `httpx` 怎么选？为什么说 `requests` 是「维护模式」，新项目为什么默认 `httpx`？
- 为什么 `httpx` 要分成 `Client` 和 `AsyncClient` 两套？在 `async def` 里调用同步 `httpx.Client.get` 会发生什么？
- `timeout` 参数不传会怎样？`httpx.Timeout(5.0, connect=2.0)` 里为什么要把连接超时和读取超时分开？
- TCP 和 UDP 的区别是什么？`socket` 编程里 `listen` / `accept` / `connect` 各自在做什么？
- 什么场景不该用 `httpx` 异步客户端？（调用方本身不在事件循环里；只需发一两个请求、起循环的开销超过收益；目标库只有同步实现且被 `to_thread` 包裹时容易混淆；高并发下忘记设 `Semaphore` 会打爆下游）
}}

## 已有笔记

- @labs/python/phase03-concurrency/04-network-httpx/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-03-concurrency-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/03 并发与系统编程/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段03「并发与系统编程」的第04篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
