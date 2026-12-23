# Python 学习提示词 · 阶段04「Web 后端与数据库」· 第01篇：Web 框架概览：Flask / FastAPI / Django 选型

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段04 第01篇 ｜ 阶段大纲 `docs/roadmap/python-phase-04-web-backend-outline.md` ｜ 实验 `labs/python/phase04-web-backend/01-web-framework-selection/` ｜ 文章 `docs/articles/14 python/04 Web 后端与数据库/`

## 〇、开工前置

- **本阶段第一篇（04-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-04-web-backend-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段04「Web 后端与数据库」第01篇《Web 框架概览：Flask / FastAPI / Django 选型》
- 副标题：Flask 是 Express，FastAPI 是 Hono + Zod，Django 是 NestJS 全家桶——选框架的本质，是决定「多少东西交给框架、多少东西自己拼」
- 核心知识点：WSGI vs ASGI、三大框架定位（Flask 轻量、FastAPI 异步 + 类型、Django 全家桶）、项目结构、选型依据
- JS/TS 对照：Flask ≈ Express；FastAPI ≈ Hono + Zod + OpenAPI；Django ≈ NestJS 全家桶
- 对应菜鸟教程条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- 与前后篇的分工：本篇讲三大框架的定位、WSGI / ASGI 两种协议的边界与选型依据，用三份最小 hello world 做横向对比；FastAPI 的路由 / Pydantic / 依赖注入细节留给 04-02，数据库与 Redis 留给 04-03 / 04-04，鉴权与流式接口留给 04-05，部署留给 04-06；Django 只做到 hello world 级对比，不展开 ORM / admin / 模板

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase04-web-backend/01-web-framework-selection/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase04-web-backend/01-web-framework-selection/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
4. 记录真实输出：把实际运行输出（数字、报错、对比结果）原样贴进 README 的「## 实际输出（YYYY-MM-DD）」小节；不允许写「预期输出」，不允许编造。
5. 自测面试题：用本篇「面试核心问」和阶段面试重点考我（可用 /quiz），我答完后给标准答案与加分答案；答不清的知识点回到第 1 步重讲。
6. 回填进度：在 `docs/learning/progress.json` 的 `knowledgeMap` 下新建或更新 `python` 分组（状态只用：未开始｜了解｜理解｜掌握；值形如 `{"知识点": "理解"}`），并在 `completedTopics` 追加 `{"Python": [本篇知识点...]}`（已存在 "Python" 分组则追加到其数组）。不建 `docs/learning/notes/` 笔记、不调用 /learn 建笔记，实验 README 就是笔记。

### 约束
- 本段只学与练，不写文章、不调用 /publish。
- 环境：Windows 10 + PowerShell，Python 3.12.10 + uv；无 Docker，本地 PostgreSQL 无 pgvector；需要外部服务的实验按下面「前置准备 / 降级路径」执行。
- 密钥只从仓库根目录 `.env.local` 读；uv 不会自动加载它，用 `python-dotenv` / `pydantic-settings` 显式加载；缺 key 时给中文提示和获取地址，不抛栈。
- 实验代码过 `ruff check` + `ruff format` + `mypy --strict`（阶段 01 第 01 篇负责初始化这三项配置）。
- 公开内容不得出现任何公司名或业务线名称。
- 本篇实验预算：纯本地 ¥0（无 API key，三个框架都是 pip 包，不起真实数据库）

### 本篇前置准备 / 降级路径
在 `labs/python/` 下执行 `uv add fastapi flask django uvicorn`，三个框架全部本地安装、无 key、无外部服务。Django 只装 `django` 包、不执行 `django-admin startproject`：用 `settings.configure(DEBUG=True, ROOT_URLCONF=__name__)` + `django.setup()` + 模块级 `urlpatterns` 内联起一个视图即可。并发计时实验把 Flask 以单线程 WSGI 方式、FastAPI 以 `uvicorn.Server` 分别放在后台线程里监听两个端口，再用 `httpx` 并发发请求计时——这样对比的才是「协议层同步阻塞 vs 事件循环」本身；README 里要注明生产环境 WSGI 是靠多进程 / 多线程补并发，而不是单线程硬扛。无需 MySQL / Redis / Docker。

### 本篇实验要看见的三件事
① 同一个 `/drugs/{id}` 接口（返回阿莫西林胶囊的 JSON）在 Flask / FastAPI / Django 三份代码里各写一遍，数出行数与「样板行 / 业务行」的比例——Flask 最少但校验要自己写，FastAPI 多几行类型注解换来校验与文档，Django 需要额外配置但自带 admin；② 对两个带 `time.sleep(0.2)` 模拟 I/O 的接口各并发 5 个请求：WSGI 单线程总耗时约 1 秒（串行），ASGI 总耗时约 0.2 秒（并行），把两组真实计时数字贴进 README；③ 访问 FastAPI 的 `/openapi.json` 与 `/docs` 能拿到自动生成的 schema，Flask / Django 默认访问同路径是 404——「OpenAPI 是不是框架内建」是选型的硬指标。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段04「Web 后端与数据库」的第01篇文章，具体如下：
{{
## 知识点范围

### 第 01 篇：Web 框架概览：Flask / FastAPI / Django 选型

**副标题**：Flask 是 Express，FastAPI 是 Hono + Zod，Django 是 NestJS 全家桶——选框架的本质，是决定「多少东西交给框架、多少东西自己拼」

> 本篇讲三大框架的定位差异与 WSGI / ASGI 两种协议的边界，用三份最小 hello world 横向对比选型依据；FastAPI 的路由 / Pydantic / 依赖注入留给 04-02，数据库 / Redis / 鉴权 / 部署分别在 04-03 到 04-06，Django 只做到 hello world 级对比、不展开 ORM 与 admin

#### 一、使用与实践

- 「药品说明书助手」要给前端暴露 `/drugs` `/instructions` `/prescriptions` 三个接口，并附带一份能直接生成 TS 类型的 OpenAPI 文档——这是选 FastAPI 而不是 Flask 的直接理由，后端写完类型注解，前端的 client 就自动有了
- 药品说明书问答接口要同时等待「查数据库 + 调模型」两段 I/O，ASGI 的事件循环让这些等待可以重叠；如果选了 WSGI 框架，同样并发下每个请求都要独占一个线程，机器很快就被线程数卡住
- 如果项目一开始就是「药房后台管理 + 权限 + 数据表很多」的形态，Django 自带的 admin / ORM / 认证能省掉一周搭脚手架的时间；但只做几个 JSON 接口时，Django 的项目结构、settings、urls 三层文件就是纯开销

#### 二、设计与原理

- WSGI 协议：Python 2 时代定下的同步标准，一个请求 = 一次函数调用 `app(environ, start_response)`，函数返回前请求不会结束；设计初衷是「让 Web 服务器与框架解耦」，所以它只规定了「进一个 environ 字典、出一个可迭代响应」，完全没有异步概念——JS 侧的类比是 Node 里没有 `async` 的 http.createServer 回调，但更死板，因为连事件循环都不在协议里
- ASGI 协议：`async def app(scope, receive, send)` 三参数约定，`scope` 是请求元数据、`receive` / `send` 是两个异步通道；这样设计是因为要让同一个协议同时承载 HTTP、WebSocket、长连接三种场景，`receive` 可以持续拿到事件、`send` 可以多次写响应——这正是 SSE 能在 FastAPI 里直接实现的原因。对照 Hono 的 `async (c) => Response`，心智几乎一致，区别是 Python 协议层把「读」和「写」拆成了两个显式通道
- Flask 的定位：路由就是 `@app.route("/drugs/<int:drug_id>")` 装饰器，视图函数返回 `dict` 自动转 JSON；它刻意不提供校验、ORM、认证，相当于 Express 的「一个路由一个回调」哲学。JS/TS 差异：Flask 视图没有类型约束，`drug_id` 的类型靠路径转换器 `<int:...>` 限定，更多字段校验要自己写或装扩展——这就是 Express 项目最后总有一堆中间件的原因
- FastAPI 的定位：基于 ASGI（底层是 Starlette），路由函数用类型注解声明参数与返回值，Pydantic 负责校验，依赖注入负责复用公共逻辑，OpenAPI schema 由类型注解自动生成；设计目标是「类型注解写一次，校验 + 文档 + 编辑器提示三处受益」。对照 Hono + Zod：Hono 的 `zValidator` 也是「一个 schema 同时做校验和类型推导」，FastAPI 更进一步把 schema 直接变成 OpenAPI 文档，省掉了 Hono 里手动挂 `@hono/zod-openapi` 的步骤
- Django 的定位：一个仓库自带 ORM、模板、admin 后台、表单、认证、迁移（`migrations`），项目结构固定为 `settings / urls / models / views`；设计哲学是「 batteries included 」——所有常见需求都在框架内解决，用不着选型。对照 NestJS：两者都是「全家桶 + 约定目录结构」，差别是 NestJS 的模块 / provider / decorator 是在 Express/Fastify 之上手写的 DI 层，Django 的 ORM / admin 是真的从模型类直接长出来的
- 项目结构对比：Flask 一个文件就能跑；FastAPI 一个文件 + 几个 Pydantic 模型 + `Depends` 函数，中大型项目会按 `routers / schemas / dependencies / models` 拆目录；Django 一个项目由多个 app 组成，每个 app 固定有 `models.py / views.py / admin.py / migrations/`。对前端工程师来说，Django 的「app = 一个业务域文件夹」最像 NestJS 的 module 目录，Flask / FastAPI 的「自己决定怎么拆」更像 Express / Hono
- 选型依据：接口数量少、要快速原型 → Flask；接口多、前后端共享类型、要自动文档、有 I/O 密集场景 → FastAPI；需要后台管理界面、权限体系复杂、团队愿意接受固定结构 → Django。JS/TS 对照的共同点是：Express 和 NestJS 的分歧在「约束多少」，Python 这边多了 WSGI / ASGI 这一条线——选了同步框架，后面要改成异步要重写协议层，选了异步框架，同步代码也能跑

#### 三、工程落地参考

```python
# druglabel: 同一个 /drugs/{id} 在 Flask 与 FastAPI 里的两种写法（Django 见文章正文对比表）
import threading
from typing import Any

import uvicorn
from fastapi import FastAPI, HTTPException
from flask import Flask, jsonify

DRUGS: dict[int, dict[str, str]] = {
    1: {"name": "阿莫西林胶囊", "spec": "0.25g × 24 粒", "form": "胶囊"},
    2: {"name": "布洛芬缓释胶囊", "spec": "0.3g × 20 粒", "form": "胶囊"},
}

# ---- Flask：一个装饰器 + 一个返回 dict 的函数，类型靠路径转换器 <int:> ----
flask_app = Flask(__name__)


@flask_app.route("/drugs/<int:drug_id>")
def get_drug_flask(drug_id: int) -> Any:
    drug = DRUGS.get(drug_id)
    return jsonify(drug) if drug else (jsonify({"error": "not found"}), 404)  # 👈 404 要自己写


# ---- FastAPI：类型注解 → 校验 + OpenAPI，404 由 HTTPException 统一处理 ----
fastapi_app = FastAPI(title="druglabel")


@fastapi_app.get("/drugs/{drug_id}")
def get_drug_fastapi(drug_id: int) -> dict[str, str]:
    if drug_id not in DRUGS:
        raise HTTPException(status_code=404, detail="drug not found")  # 👈 自动进 404 响应模型
    return DRUGS[drug_id]


if __name__ == "__main__":
    # 同一个进程两个端口：Flask 走 WSGI、FastAPI 走 ASGI，并发计时实验打这两个端口
    threading.Thread(target=lambda: flask_app.run(port=5001, threaded=False)).start()  # 👈 单线程 WSGI
    uvicorn.run(fastapi_app, port=5002)  # 👈 ASGI 事件循环
```

#### 四、实践演示与验证

实验目录 `labs/python/phase04-web-backend/01-web-framework-selection/`，在 `labs/python/` 下执行 `uv run python phase04-web-backend/01-web-framework-selection/main.py`。实验要看见的三件事：① 同一个 `/drugs/{id}` 接口在 Flask / FastAPI / Django 三份代码里各写一遍，数出行数与「样板行 / 业务行」的比例——Flask 最少但校验要自己写，FastAPI 多几行类型注解换来校验与文档，Django 需要额外配置但自带 admin；② 对两个带 `time.sleep(0.2)` 模拟 I/O 的接口各并发 5 个请求：WSGI 单线程总耗时约 1 秒（串行），ASGI 总耗时约 0.2 秒（并行），把两组真实计时数字贴进 README；③ 访问 FastAPI 的 `/openapi.json` 与 `/docs` 能拿到自动生成的 schema，Flask / Django 默认访问同路径是 404。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- FastAPI 官方文档（User Guide / Advanced / ASGI 部分）；Flask 官方文档（Quickstart / Deploying to Production）；Django 官方文档（Getting started / How to write a Django app）；ASGI 规范官网 asgi.readthedocs.io

**面试核心问**：
- WSGI 和 ASGI 的核心区别是什么？为什么 Python 社区要新造一个协议而不是在 WSGI 上加异步？（追问：现有 Flask 项目要迁到 FastAPI，哪些代码能直接复用、哪些必须重写？）
- 为什么 FastAPI 能自动生成 OpenAPI 文档，而 Flask 默认不能？这个「自动」依赖的是 Python 的哪个语言特性？
- 同样的 I/O 密集接口，WSGI 用多线程、ASGI 用事件循环，两种方式各自的吞吐上限和资源成本是什么？
- 什么场景下你会选 Django 而不是 FastAPI？什么场景下 Flask 反而比两者都合适？
- 容易踩的坑：把 FastAPI 的路由全部写成同步 `def` 却以为自己在用异步——此时它实际走的是线程池，与 Flask 多线程没有本质区别，怎么验证和避免？
}}

## 已有笔记

- @labs/python/phase04-web-backend/01-web-framework-selection/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段04「Web 后端与数据库」的第01篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
