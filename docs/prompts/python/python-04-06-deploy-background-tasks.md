# Python 学习提示词 · 阶段04「Web 后端与数据库」· 第06篇：部署：gunicorn / uvicorn、uWSGI 对比、Nginx、Docker；后台任务与消息队列

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段04 第06篇 ｜ 阶段大纲 `docs/roadmap/python-phase-04-web-backend-outline.md` ｜ 实验 `labs/python/phase04-web-backend/06-deploy-background-tasks/` ｜ 文章 `docs/articles/14 python/04 Web 后端与数据库/`

## 〇、开工前置

- **本阶段第一篇（04-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-04-web-backend-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段04「Web 后端与数据库」第06篇《部署：gunicorn / uvicorn、uWSGI 对比、Nginx、Docker；后台任务与消息队列》
- 副标题：pm2 的 `-i max` 换成 gunicorn 的 `--workers`，Nginx 反代一段不变——Python 部署真正的新知识点只有「WSGI / ASGI worker 类型」和「后台任务不能塞进请求周期」
- 核心知识点：ASGI 服务器、worker 模型、反向代理、Dockerfile 多阶段构建、健康检查；后台任务与调度：Celery / RQ / ARQ / Dramatiq / APScheduler，消息队列客户端（RabbitMQ / Kafka，了解）；**本机降级路径**：无 Docker 时用宿主机直装（uvicorn + Nginx / 远程环境）跑通，Dockerfile 只写不强制本地构建
- JS/TS 对照：uWSGI 作为历史方案对比；部署通用原理对话《13 前端运维》
- 对应菜鸟教程条目：Python uWSGI 安装配置
- 与前后篇的分工：本篇讲 ASGI 服务器（uvicorn / gunicorn / uWSGI 对比）、worker 模型、Nginx 反代、Dockerfile 多阶段构建、健康检查、后台任务与调度（`asyncio.create_task` / APScheduler 本地演示，Celery / RQ / ARQ / Dramatiq 做选型说明）；前面 04-02 的 `lifespan` 是本篇后台任务的启动入口、04-04 的 Redis 锁是多 worker 定时任务的并发保护；Kubernetes、CI/CD、日志聚合、监控告警不在 Python 路线内，与《13 前端运维》系列对话

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase04-web-backend/06-deploy-background-tasks/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase04-web-backend/06-deploy-background-tasks/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
4. 记录真实输出：把实际运行输出（数字、报错、对比结果）原样贴进 README 的「## 实际输出（YYYY-MM-DD）」小节；不允许写「预期输出」，不允许编造。
5. 自测面试题：用本篇「面试核心问」和阶段面试重点考我（可用 /quiz），我答完后给标准答案与加分答案；答不清的知识点回到第 1 步重讲。
6. 回填进度：在 `docs/learning/progress.json` 的 `knowledgeMap` 下新建或更新 `python` 分组（状态只用：未开始｜了解｜理解｜掌握；值形如 `{"知识点": "理解"}`），并在 `completedTopics` 追加 `{"Python": [本篇知识点...]}`（已存在 "Python" 分组则追加到其数组）。不建 `docs/learning/notes/` 笔记、不调用 /learn 建笔记，实验 README 就是笔记。

### 约束
- 本段只学与练，不写文章、不调用 /publish。
- 环境：Windows 10 + PowerShell，Python 3.12.10 + uv；无 Docker，本地 PostgreSQL 无 pgvector；需要外部服务的实验按下面「前置准备 / 降级路径」执行。
- 密钥只从仓库根目录 `.env.local` 读；uv 不会自动加载它，用 `python-dotenv` / `pydantic-settings` 显式加载；缺 key 时给中文提示和获取地址，不抛栈。
- 实验代码过 `ruff check` + `ruff format` + `mypy --strict`（阶段 01 第 01 篇负责初始化这三项配置）。
- 公开内容不得出现任何公司名或业务线名称。
- 本篇实验预算：纯本地 ¥0（无 API key、无 Docker；uvicorn 宿主机直装 + `/health` 跑通，Dockerfile / Nginx 配置只写不构建）

### 本篇前置准备 / 降级路径
本机无 Docker，主线用宿主机直装：在 `labs/python/` 下执行 `uv add fastapi uvicorn apscheduler httpx`（`uvicorn` 已在 04-01 安装），在实验目录里执行 `uv run uvicorn main:app --host 127.0.0.1 --port 8000 --workers 2` 启动（Windows 下 `--workers` 走 subprocess 派生，若报错就改用 `--workers 1` 并在 README 里注明），再用 `httpx.get("http://127.0.0.1:8000/health")` 或 PowerShell 的 `Invoke-WebRequest` 验证 200；`gunicorn` 在 Windows 上装不上（依赖 `fcntl`），只做命令行与 worker 类型说明、不要求本地运行。Dockerfile 多阶段构建文件在实验目录下写出（`dockerfile` + `.dockerignore`），**不执行 `docker build`**；Nginx 反代配置写成 `nginx.conf` 片段，**不安装 Nginx**。后台任务用 `asyncio.create_task` 在 `lifespan` 里启动、与请求并行；定时调度用 `APScheduler` 的 `AsyncIOScheduler` 本地演示；Celery / RQ / ARQ / Dramatiq 与 RabbitMQ / Kafka 只做选型对比表、不装不连。无需 MySQL / Redis / 大模型。

### 本篇实验要看见的三件事
① `uv run uvicorn main:app --port 8000 --workers 2` 启动后控制台打印两行 `Started server process [pid]`（两个 worker 各一行），`httpx.get("http://127.0.0.1:8000/health")` 返回 200 且响应体 `{"status": "ok", "pid": <数字>}`——连续请求 10 次，README 里统计出现几个不同的 pid（证明请求被分摊到多个 worker）；② `lifespan` 里 `asyncio.create_task(refresh_cache())` 启动一个每秒打印一次「后台刷新说明书缓存」的协程，同时 `httpx.get("/drugs/1")` 立刻返回不阻塞，两段日志交错出现——证明后台任务与请求在同一个事件循环里并行；③ 实验目录下写出多阶段 `Dockerfile`（`FROM python:3.12-slim AS builder` 装依赖 → `FROM python:3.12-slim` 只复制虚拟环境与代码 → `CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]`）和 `nginx.conf` 反代片段（`proxy_pass http://127.0.0.1:8000` + `proxy_set_header Upgrade / Connection` 透传 WebSocket），README 里只贴文件内容不执行构建；并写出 gunicorn worker 数经验值 `2 × CPU 核数 + 1` 与「异步 worker（`uvicorn.workers.UvicornWorker`）不能用这个公式、应等于核数」的说明。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段04「Web 后端与数据库」的第06篇文章，具体如下：
{{
## 知识点范围

### 第 06 篇：部署：gunicorn / uvicorn、uWSGI 对比、Nginx、Docker；后台任务与消息队列

**副标题**：pm2 的 `-i max` 换成 gunicorn 的 `--workers`，Nginx 反代一段不变——Python 部署真正的新知识点只有「WSGI / ASGI worker 类型」和「后台任务不能塞进请求周期」

> 本篇讲 ASGI 服务器与 worker 模型、Nginx 反代、Dockerfile 多阶段构建、健康检查、后台任务与调度（`asyncio.create_task` / APScheduler 本地演示，Celery 等做选型说明）；无 Docker 时用宿主机 uvicorn 直装跑通、Dockerfile 与 Nginx 只写不构建；K8s / CI/CD / 监控不在 Python 路线内，与《13 前端运维》对话

#### 一、使用与实践

- 说明书助手从「本机 uvicorn 单进程」走向「服务器多 worker」，第一个要补的是 `/health` 健康检查——Nginx / 负载均衡 / 容器编排都靠它判断实例是否存活，没有它就不能做滚动发布和自动重启
- 「每晚 2 点重新导入全部说明书」这种任务不能写在请求处理里（用户等不起、请求超时就中断），也不能在 4 个 worker 里各跑一份（数据重复导入 4 遍）；用 `lifespan` 启动后台任务 + 04-04 的 Redis 锁，或者拆成独立的 Celery worker，是两种正解
- 给 Dockerfile 做多阶段构建后镜像从 1.2GB 降到 150MB 左右——第一阶段装编译依赖，第二阶段只复制虚拟环境与业务代码；对说明书助手这种要部署到多台机器、每次发布都拉镜像的服务，镜像体积直接决定发布速度

#### 二、设计与原理

- ASGI 服务器（uvicorn）：`uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4`，uvicorn 是实现了 ASGI 协议的服务器，负责「接受 TCP 连接 → 解析 HTTP → 调用 `app(scope, receive, send)`」；`--workers N` 用 multiprocessing 派生 N 个独立进程，各自一个事件循环。为什么这样设计：Python 的 GIL 让单进程只能用一个核，多进程是绕开 GIL 的唯一方式（阶段 03 讲过），所以「worker = 进程」而不是「worker = 线程」。对照 Node 的 `pm2 -i max` / `cluster`：概念完全一致——pm2 的 cluster mode 也是按 CPU 核数派生进程；区别是 pm2 自带进程守护与零停机重启，uvicorn 不带，生产环境要在前面套 gunicorn 或 systemd
- gunicorn 与 worker 类型：`gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker`，gunicorn 是 WSGI 时代的进程管理器，通过 `-k` 指定 worker 类——`sync`（同步 WSGI）、`gthread`（线程 WSGI）、`uvicorn.workers.UvicornWorker`（ASGI）。为什么这样设计：gunicorn 把「进程管理（重启 / 平滑升级 / 超时杀进程）」和「协议处理」拆开，所以能用同一个进程管理器管不同协议的 app。worker 数经验值：同步 worker `2 × CPU 核数 + 1`（每个 worker 大部分时间在等 I/O，多派几个能填满 CPU），异步 worker 等于核数（每个 worker 自己就有事件循环、能同时处理成百上千连接，多派只会争抢 CPU）。对照 pm2：pm2 的 `-i max` 对应「等于核数」，因为 Node worker 天然异步；Python 这边要根据 worker 类型选公式——这是 Node 工程师最容易带过来的错误直觉
- uWSGI 作为历史方案：`uwsgi --http :8000 --wsgi-file main.py --processes 4`，C 实现、自带路由 / 缓存 / cron / 进程管理，是 Django 时代的标配；但它只支持 WSGI（异步要靠 `--gevent` 或 `-wsgi-file` 配 `async` 模式）、配置文件风格独特、调试困难。为什么现在不选：FastAPI 是 ASGI，uWSGI 对 ASGI 支持不完整；uvicorn + gunicorn 组合覆盖了它 90% 的能力且更易调试。菜鸟教程的 uWSGI 条目要学，但只作「读懂老项目」用
- Nginx 反向代理：`location / { proxy_pass http://127.0.0.1:8000; proxy_set_header Host $host; proxy_set_header X-Real-IP $remote_addr; proxy_set_header Upgrade $http_upgrade; proxy_set_header Connection "upgrade"; }`，Nginx 在 80 / 443 端口接请求、转发给 uvicorn，并负责 TLS 终止、静态文件、gzip、限流。为什么这样设计：Python 进程不擅长直接面对公网（没有 TLS、慢连接会占 worker），Nginx 用 C 处理这些脏活。对照 Node 部署：一模一样——Nginx 反代 `localhost:3000` 的写法与反代 `localhost:8000` 只差端口；`Upgrade` / `Connection` 头透传是为了 04-05 的 WebSocket
- Dockerfile 多阶段构建：`FROM python:3.12-slim AS builder` 阶段 `uv pip install --prefix=/install -r requirements.txt`，`FROM python:3.12-slim` 阶段 `COPY --from=builder /install /usr/local` 再 `COPY . /app`，最后 `CMD`；第一阶段带编译工具链（gcc、python headers），第二阶段只有运行时。为什么这样设计：SQLAlchemy / argon2 / psycopg 等 C 扩展需要编译，编译依赖装进最终镜像会让体积翻几倍、攻击面也变大；多阶段让「编译环境」和「运行环境」分离。对照 Node 的 `node:20 AS builder` + `node:20-alpine` 多阶段：思路完全一致，Python 多出的坑是 `uv` / `pip` 装到哪个路径、`COPY --from` 要复制 `site-packages` 还是整个 venv
- 健康检查：`@app.get("/health") def health(): return {"status": "ok", "pid": os.getpid()}`，返回 200 + 进程 id；Docker `HEALTHCHECK CMD curl -f http://localhost:8000/health`、K8s `livenessProbe` / `readinessProbe`、Nginx / 负载均衡的被动健康检查都打这个接口。为什么这样设计：进程活着不等于服务可用（数据库连不上、缓存挂了都会让请求 500），健康检查要让编排系统主动探活；返回 pid 还能验证多 worker 是否分摊请求。对照 Node：Express 项目里通常也是 `/health` 或 `/healthz`，但 Node 的 `process.pid` 在 pm2 cluster 下每个 worker 不同——Python 这边同理
- 后台任务与调度（`asyncio.create_task` + APScheduler）：`lifespan` 里 `task = asyncio.create_task(refresh_cache())` 启动一个长生命周期协程、`yield` 后 `task.cancel()` 关闭；APScheduler 的 `AsyncIOScheduler().add_job(refresh_cache, "interval", seconds=60)` 做定时。为什么这样设计：请求处理函数的生命周期只有一次请求，`await` 一个 10 秒任务会让请求挂 10 秒，所以「耗时但不急」的任务要扔到请求周期之外；`create_task` 把协程注册到事件循环但不等待它。对照 Node：`setInterval()` / `setTimeout()` 不 await 就是后台任务，Node 工程师对这种「fire and forget」很熟；Python 多出的问题是 `create_task` 返回的 Task 必须保存引用，否则可能被垃圾回收，且 `lifespan` 退出时要显式 `cancel()`
- Celery / RQ / ARQ / Dramatiq 与消息队列：Celery 是最重的（支持 RabbitMQ / Redis 作 broker，有任务路由 / 重试 / 结果后端 / 定时），RQ 只支持 Redis、API 简单，ARQ 是 asyncio 原生、与 FastAPI 同一事件循环，Dramatiq 是 Celery 的轻量替代；RabbitMQ / Kafka 是 broker，本篇只做了解。为什么这样设计：进程内的 `create_task` 在 worker 重启时就丢了，多 worker 之间也无法共享；要把任务「持久化 + 跨进程分发」就必须有 broker。对照 Node：BullMQ + Redis 是 Node 生态的标准答案，Celery + Redis 是 Python 的对应物；选型判断一致——「任务能否容忍丢失」「延迟要求」「要不要重试与结果」

#### 三、工程落地参考

```python
# druglabel: /health 健康检查 + lifespan 内后台任务并行；运行：uvicorn main:app --workers 2
import asyncio
import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI

CACHE: dict[str, str] = {}


async def refresh_cache() -> None:
    """后台协程：每秒刷新一次说明书缓存，与请求共享同一个事件循环"""
    while True:
        CACHE["drug:1"] = f"阿莫西林胶囊 @ {asyncio.get_running_loop().time():.1f}"
        print(f"[worker {os.getpid()}] 刷新缓存")
        await asyncio.sleep(1)  # 👈 让出事件循环，请求在此期间照常处理


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    task = asyncio.create_task(refresh_cache())  # 👈 后台任务必须保存引用，否则可能被 GC
    yield
    task.cancel()  # 👈 关闭时显式取消，否则 uvicorn 退出会报 Task was destroyed


app = FastAPI(lifespan=lifespan)


@app.get("/health")
def health() -> dict[str, str | int]:
    return {"status": "ok", "pid": os.getpid()}  # 👈 返回 pid：多 worker 时能看到不同进程


@app.get("/drugs/{drug_id}")
def get_drug(drug_id: int) -> dict[str, str]:
    return {"name": CACHE.get(f"drug:{drug_id}", "缓存尚未就绪，请稍后重试")}


# ---- Dockerfile（多阶段，只写不构建）----
# FROM python:3.12-slim AS builder
# WORKDIR /app
# COPY requirements.txt .
# RUN pip install --prefix=/install -r requirements.txt
# FROM python:3.12-slim
# COPY --from=builder /install /usr/local
# COPY . /app
# WORKDIR /app
# EXPOSE 8000
# HEALTHCHECK CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health')"
# CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### 四、实践演示与验证

实验目录 `labs/python/phase04-web-backend/06-deploy-background-tasks/`，在 `labs/python/` 下执行 `uv run python phase04-web-backend/06-deploy-background-tasks/main.py`。实验要看见的三件事：① `uv run uvicorn main:app --port 8000 --workers 2` 启动后控制台打印两行 `Started server process`，`httpx.get("http://127.0.0.1:8000/health")` 返回 200 且响应体含 `pid`——连续请求 10 次统计出现几个不同 pid（证明请求被分摊到多个 worker）；② `lifespan` 里 `asyncio.create_task(refresh_cache())` 每秒打印一次「刷新缓存」，同时 `GET /drugs/1` 立刻返回不阻塞，两段日志交错出现——证明后台任务与请求在同一个事件循环里并行；③ 实验目录下写出多阶段 `Dockerfile`（builder 装依赖 → 运行阶段只复制虚拟环境与代码 → `CMD uvicorn`）和 `nginx.conf` 反代片段（`proxy_pass` + `Upgrade / Connection` 透传 WebSocket），README 只贴文件内容不执行构建，并写出 gunicorn worker 数经验值「同步 worker `2 × 核数 + 1`、异步 worker 等于核数」的说明。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：Python uWSGI 安装配置
- uvicorn 官方文档（Settings / Server runtimes）；gunicorn 官方文档（Design / Configuration / Worker types）；FastAPI 官方文档（Deployment / Docker / Workers）；Docker 官方文档（Multi-stage builds）；Nginx 官方文档（Module ngx_http_proxy_module）；APScheduler 官方文档（User guide）；Celery 官方文档（Getting Started / Tasks）

**面试核心问**：
- gunicorn 的 worker 数为什么有 `2 × CPU 核数 + 1` 这个经验值？这个公式适用于哪种 worker 类型？换成 `UvicornWorker` 后为什么应该等于核数？（追问：worker 数、线程数、数据库连接池 `pool_size` 三者怎么一起算才不会把数据库打满？）
- uvicorn `--workers 4` 启动后，4 个 worker 各自有一份 `lifespan`、一份模块级全局变量——这意味着什么？「每晚 2 点导入说明书」的任务在每个 worker 里都会触发一次，怎么保证只执行一次？
- Dockerfile 多阶段构建解决了什么问题？不做多阶段、直接在一个 `python:3.12` 镜像里 `pip install` 会导致镜像多大、为什么？
- `asyncio.create_task()` 创建的后台任务，如果 `lifespan` 退出时不 `cancel()` 会发生什么？为什么文档要求保存 Task 的引用？
- 什么场景不该用进程内 `create_task` / APScheduler 而必须上 Celery / ARQ + 消息队列？以说明书助手的「批量导入 10 万份说明书」为例说明判断依据
}}

## 已有笔记

- @labs/python/phase04-web-backend/06-deploy-background-tasks/README.md

## plans 地址

- @docs/roadmap/python-learning-roadmap.md
- @docs/roadmap/python-phase-04-web-backend-outline.md

## 规则

- 以实验 README「实际输出」为唯一事实来源：文章里的数字、报错、对比表必须来自实验，不编造；README 内容只增不删
- 将整理后的内容生成公众号文章，输出到 @docs/articles/14 python/04 Web 后端与数据库/
- 文章结构：先出大纲等我确认，再逐节写作
- 代码全部带类型注解；案例代码完整可复制（类型有出处、函数体有实现），但不要求仓库里跨文件编译通过
- 配图用外链真实图片 + 中文完整句子图注；公众号不支持 mermaid，不用 mermaid / ASCII 图

## 注意⚠️
- 本系列适用于有 5-10 年前端经验、Python 零基础、想系统性掌握 Python 的开发者
- 排版铁律：标题只用 # / ## / ### 三层且不带数字编号；正文不出现 [文字](url) Markdown 链接（改为「搜索关键词：XXX」）、不用 <details>、不用脚注；代码块必须带语言标记（python / typescript）；emoji 只出现在 ## 标题前
- 公开发布内容不得出现任何公司名或业务线名称（包括背景介绍）；医疗场景一律用「药品说明书助手」虚拟项目
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点由浅入深讲透；每个知识点后跟 💬 面试官 → ✅ 标准答案 → 🎁 加分答案 → 🔧 真实案例
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段04「Web 后端与数据库」的第06篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
