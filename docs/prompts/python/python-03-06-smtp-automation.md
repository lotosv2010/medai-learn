# Python 学习提示词 · 阶段03「并发与系统编程」· 第06篇：SMTP 邮件与自动化脚本（了解）

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段03 第06篇 ｜ 阶段大纲 `docs/roadmap/python-phase-03-concurrency-outline.md` ｜ 实验 `labs/python/phase03-concurrency/06-smtp-automation/` ｜ 文章 `docs/articles/14 python/03 并发与系统编程/`

## 〇、开工前置

- **本阶段第一篇（03-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-03-concurrency-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段03「并发与系统编程」第06篇《SMTP 邮件与自动化脚本（了解）》
- 副标题：发一封邮件在 JS 里是调一个 SDK，在 Python 里你能用标准库直接拼出 MIME、和 SMTP 服务器对话——这正是「了解即可」篇要讲清的边界
- 核心知识点：`smtplib`、`email` 构造、定时任务与脚本化（`APScheduler` 入门）
- JS/TS 对照：了解即可，生产中多由第三方邮件服务替代
- 对应菜鸟教程条目：Python3 SMTP 发送邮件
- 与前后篇的分工：本篇只讲 `smtplib` 发信、`email.message.EmailMessage` 构造、`APScheduler` 定时任务入门，定位是「了解即可」；真正的定时任务调度、消息队列、第三方邮件服务集成留给阶段 07 的生产服务篇，网络客户端的通用用法留在 03-04

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase03-concurrency/06-smtp-automation/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase03-concurrency/06-smtp-automation/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
4. 记录真实输出：把实际运行输出（数字、报错、对比结果）原样贴进 README 的「## 实际输出（YYYY-MM-DD）」小节；不允许写「预期输出」，不允许编造。
5. 自测面试题：用本篇「面试核心问」和阶段面试重点考我（可用 /quiz），我答完后给标准答案与加分答案；答不清的知识点回到第 1 步重讲。
6. 回填进度：在 `docs/learning/progress.json` 的 `knowledgeMap` 下新建或更新 `python` 分组（状态只用：未开始｜了解｜理解｜掌握；值形如 `{"知识点": "理解"}`），并在 `completedTopics` 追加 `{"Python": [本篇知识点...]}`（已存在 "Python" 分组则追加到其数组）。不建 `docs/learning/notes/` 笔记、不调用 /learn 建笔记，实验 README 就是笔记。

### 约束
- 本段只学与练，不写文章、不调用 /publish。
- 环境：Windows 10 + PowerShell，Python 3.12.10 + uv；无 Docker，本地 PostgreSQL 无 pgvector；需要外部服务的实验按下面「前置准备 / 降级路径」执行。
- 密钥只从仓库根目录 `.env.local` 读；uv 不会自动加载它，用 `python-dotenv` / `pydantic-settings` 显式加载；缺 key 时给中文提示和获取地址，不抛栈。
- 实验代码过 `ruff check` + `ruff format` + `mypy --strict`（阶段 01 第 01 篇负责初始化这三项配置）。
- 公开内容不得出现任何公司名或业务线名称。
- 本篇实验预算：纯本地 ¥0（无 SMTP 凭证时走本地调试模式，不真发邮件；有凭证也可用免费邮箱的 SMTP，同样 ¥0）

### 本篇前置准备 / 降级路径
在 `labs/python/` 下执行 `uv add apscheduler`。**无 SMTP 凭证时用 `email` 模块构造 + 打印代替发送**：用 `EmailMessage` 拼出主题 / 正文后，`print(msg.as_string())` 打印完整 MIME 文本，再用 `smtplib.SMTP("127.0.0.1", 2525)` 连接一个本地不存在的端口，观察 `ConnectionRefusedError` 异常类型。有凭证时从仓库根目录 `.env.local` 读 `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS`（用 `python-dotenv` 显式加载），不要把凭证写进代码或 README。

### 本篇实验要看见的三件事
① 用 `email.message.EmailMessage` 构造带 `Subject` / `From` / `To` / 正文的邮件，`as_string()` 打印出完整的 MIME 文本（含 `Content-Type: text/html; charset="utf-8"` 与 `MIME-Version: 1.0` 头）；② `smtplib.SMTP("127.0.0.1", 2525)` 连接本地不存在的服务器，抛出 `ConnectionRefusedError`（WinError 10061），而不是 `SMTPException`；③ `APScheduler` 的 `BlockingScheduler` 配 `interval(seconds=2)` 的任务，运行约 5 秒后看到同一函数被触发 2 次、打印两次时间戳
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段03「并发与系统编程」的第06篇文章，具体如下：
{{
## 知识点范围

### 第 06 篇：SMTP 邮件与自动化脚本（了解）

**副标题**：发一封邮件在 JS 里是调一个 SDK，在 Python 里你能用标准库直接拼出 MIME、和 SMTP 服务器对话——这正是「了解即可」篇要讲清的边界

> 本篇只讲 `smtplib` 发信、`email.message.EmailMessage` 构造、`APScheduler` 定时任务入门，定位是「了解即可」；真正的调度、消息队列、第三方邮件服务集成留给阶段 07 的生产服务篇，网络客户端的通用用法留在 03-04

#### 一、使用与实践

- 每天早上把「昨日新增 / 变更的药品说明书」汇总成一封邮件发给药房审核员，用 `EmailMessage` 拼 HTML 正文、`smtplib` 发送，几十行标准库代码就能跑
- 说明书解析任务失败时用 `APScheduler` 每小时重跑一次，并在重试 3 次仍失败时发告警邮件——这是最小可行的「定时 + 通知」组合
- 生产环境真正群发患者用药提醒时，直连 SMTP 容易被当垃圾邮件、也没有送达回执，应换成第三方邮件服务的 HTTP API；本篇讲清这条边界，而不是把 SMTP 当生产方案

#### 二、设计与原理

- `smtplib`：机制 → `SMTP(host, port)` 建立连接，`starttls()` 升级加密，`login()` 认证，`send_message(msg)` 发送；为什么这样设计 → SMTP 是文本协议，标准库把它封装成最薄的客户端，开发者能看清每一步；与 JS/TS 的心智差异 → Node 生态几乎都用 `nodemailer` 这类第三方库，Python 这里是标准库直连，连接失败抛的是 `ConnectionRefusedError` 这类 OSError 子类而不是库自定义异常
- `email` 构造（`EmailMessage`）：机制 → `EmailMessage` 设置 `Subject` / `From` / `To`，`set_content()` 写纯文本正文，`add_alternative()` 追加 HTML 版本，`as_string()` 输出完整 MIME；为什么这样设计 → MIME 是多部分、带编码声明的格式，手拼极易出错，标准库负责边界与编码；与 JS/TS 的心智差异 → JS 开发者通常只传一个 `html` 字符串给 SDK，Python 把「邮件 = 头 + 多部分正文」这层结构暴露给你
- 定时任务与脚本化（`APScheduler` 入门）：机制 → `BlockingScheduler` 配 `add_job(fn, "interval", seconds=2)` 后 `start()` 阻塞运行，也有 `cron` 与 `date` 触发器；为什么这样设计 → 进程内调度比系统 crontab 更可移植、更易测试，但不适合多实例部署；与 JS/TS 的心智差异 → 对应 `node-cron`，但 Python 的调度器通常跑在长驻脚本里，而不是与 Web 服务同进程
- 为什么定位为「了解即可」：机制 → 生产中多由第三方邮件服务替代；为什么这样设计 → SMTP 直发面临 SPF / DKIM / 送达率 / 回执等一整套运维问题，不是应用层该重复解决的；与 JS/TS 的心智差异 → 前端工程师习惯「调一个 SDK 就完事」，Python 这篇的价值是让你看清 SDK 底下发生了什么，以及什么时候不该自己实现

#### 三、工程落地参考

```python
# druglabel: 构造说明书变更通知邮件，本地调试模式只打印不发送
import smtplib
from dataclasses import dataclass
from datetime import datetime
from email.message import EmailMessage

@dataclass(frozen=True)
class Drug:
    drug_id: str
    name: str

CHANGED: list[Drug] = [Drug("D001", "阿莫西林胶囊"), Drug("D003", "氯雷他定片")]

def build_digest(to_addr: str) -> EmailMessage:
    msg = EmailMessage()  # 👈 标准库 EmailMessage，自动处理 MIME 边界与编码
    msg["Subject"] = f"说明书变更汇总 {datetime.now():%Y-%m-%d}"
    msg["From"] = "druglabel@example.local"
    msg["To"] = to_addr
    lines = "\n".join(f"- {d.drug_id} {d.name}" for d in CHANGED)
    msg.set_content(f"以下说明书有更新：\n{lines}")  # 👈 纯文本正文
    msg.add_alternative(f"<ul>{''.join(f'<li>{d.name}</li>' for d in CHANGED)}</ul>", subtype="html")  # 👈 HTML 版本
    return msg

def send(msg: EmailMessage, dry_run: bool = True) -> None:
    if dry_run:  # 👈 无 SMTP 凭证时的降级路径：只打印 MIME
        print(msg.as_string())
        return
    with smtplib.SMTP("127.0.0.1", 2525) as smtp:  # 👈 本地无服务时抛 ConnectionRefusedError
        smtp.send_message(msg)

if __name__ == "__main__":
    send(build_digest("pharmacist@example.local"))
```

#### 四、实践演示与验证

实验目录 `labs/python/phase03-concurrency/06-smtp-automation/`，在 `labs/python/` 下执行 `uv run python phase03-concurrency/06-smtp-automation/main.py`。实验要看见的三件事：① 用 `email.message.EmailMessage` 构造带 `Subject` / `From` / `To` / 正文的邮件，`as_string()` 打印出完整的 MIME 文本（含 `Content-Type: text/html; charset="utf-8"` 与 `MIME-Version: 1.0` 头）；② `smtplib.SMTP("127.0.0.1", 2525)` 连接本地不存在的服务器，抛出 `ConnectionRefusedError`（WinError 10061），而不是 `SMTPException`；③ `APScheduler` 的 `BlockingScheduler` 配 `interval(seconds=2)` 的任务，运行约 5 秒后看到同一函数被触发 2 次、打印两次时间戳。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python3 SMTP 发送邮件
- Python 官方文档《smtplib — SMTP 协议客户端》《email — 电子邮件与 MIME 处理包》；APScheduler 官方文档《用户指南》

**面试核心问**：
- `smtplib.SMTP` 连接一个不存在的服务器抛的是什么异常？为什么不是 `SMTPException`？这反映了标准库的什么设计？
- 一封「同时有纯文本和 HTML 正文」的邮件在 MIME 层面是怎么组织的？`set_content` 和 `add_alternative` 各做了什么？
- `starttls()` 和直接用 465 端口的 SMTP_SSL 有什么区别？为什么现代邮件服务都要求加密连接？
- `APScheduler` 的 `interval` / `cron` / `date` 三种触发器分别适合什么任务？进程内调度和系统 crontab 各有什么优劣？
- 什么场景不该用 `smtplib` 直连 SMTP 发邮件？（群发患者通知、需要送达回执与退信处理、需要通过 SPF / DKIM 验证——这些场景一律接第三方邮件服务的 HTTP API；另外 `BlockingScheduler` 不适合多实例部署，会重复触发）
}}

## 已有笔记

- @labs/python/phase03-concurrency/06-smtp-automation/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段03「并发与系统编程」的第06篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
