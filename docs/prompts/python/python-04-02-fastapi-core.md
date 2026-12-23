# Python 学习提示词 · 阶段04「Web 后端与数据库」· 第02篇：FastAPI 核心：路由、Pydantic、依赖注入、OpenAPI

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段04 第02篇 ｜ 阶段大纲 `docs/roadmap/python-phase-04-web-backend-outline.md` ｜ 实验 `labs/python/phase04-web-backend/02-fastapi-core/` ｜ 文章 `docs/articles/14 python/04 Web 后端与数据库/`

## 〇、开工前置

- **本阶段第一篇（04-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-04-web-backend-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段04「Web 后端与数据库」第02篇《FastAPI 核心：路由、Pydantic、依赖注入、OpenAPI》
- 副标题：把 Zod schema、中间件和 Swagger 三件事合成一份类型注解——FastAPI 的依赖注入就是 NestJS 的 provider，只是不需要装饰器工厂
- 核心知识点：路由与参数、`pydantic` 模型校验、依赖注入（`Depends`）、`lifespan` 上下文管理器（`@app.on_event` 已废弃）、中间件、异常处理、自动文档
- JS/TS 对照：Pydantic ≈ Zod；依赖注入思路与 NestJS 对照
- 对应菜鸟教程条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- 与前后篇的分工：本篇讲 FastAPI 的路由、Pydantic 校验、`Depends` 依赖注入、`lifespan`、中间件与异常处理、自动文档；数据库 Session 的具体注入实现留给 04-03（本篇用内存 dict 模拟一个「存储依赖」演示 `Depends` 复用），鉴权依赖 `get_current_user` 留给 04-05，SSE / WebSocket 留给 04-05，部署与多 worker 留给 04-06

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase04-web-backend/02-fastapi-core/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase04-web-backend/02-fastapi-core/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
4. 记录真实输出：把实际运行输出（数字、报错、对比结果）原样贴进 README 的「## 实际输出（YYYY-MM-DD）」小节；不允许写「预期输出」，不允许编造。
5. 自测面试题：用本篇「面试核心问」和阶段面试重点考我（可用 /quiz），我答完后给标准答案与加分答案；答不清的知识点回到第 1 步重讲。
6. 回填进度：在 `docs/learning/progress.json` 的 `knowledgeMap` 下新建或更新 `python` 分组（状态只用：未开始｜了解｜理解｜掌握；值形如 `{"知识点": "理解"}`），并在 `completedTopics` 追加 `{"Python": [本篇知识点...]}`（已存在 "Python" 分组则追加到其数组）。不建 `docs/learning/notes/` 笔记、不调用 /learn 建笔记，实验 README 就是笔记。

### 约束
- 本段只学与练，不写文章、不调用 /publish。
- 环境：Windows 10 + PowerShell，Python 3.12.10 + uv；无 Docker，本地 PostgreSQL 无 pgvector；需要外部服务的实验按下面「前置准备 / 降级路径」执行。
- 密钥只从仓库根目录 `.env.local` 读；uv 不会自动加载它，用 `python-dotenv` / `pydantic-settings` 显式加载；缺 key 时给中文提示和获取地址，不抛栈。
- 实验代码过 `ruff check` + `ruff format` + `mypy --strict`（阶段 01 第 01 篇负责初始化这三项配置）。
- 公开内容不得出现任何公司名或业务线名称。
- 本篇实验预算：纯本地 ¥0（无 API key，全部用 `TestClient` 在进程内测，不起真实端口）

### 本篇前置准备 / 降级路径
在 `labs/python/` 下执行 `uv add fastapi uvicorn pydantic`（`httpx` 是 `TestClient` 的依赖，`fastapi[standard]` 或单独 `uv add httpx` 都可以）。全部实验用 `fastapi.testclient.TestClient(app)` 在进程内发请求，不监听端口、不需要管理员权限、不弹防火墙提示。`lifespan` 的启动 / 关闭日志要在 `with TestClient(app) as client:` 上下文里才会触发——直接 `TestClient(app).get(...)` 不会进 lifespan，这一点本身就是实验要看见的现象之一。无数据库：`Depends` 注入的「数据库 session」用一个内存 dict 包装成 `DrugStore` 类演示，04-03 再换成 SQLAlchemy Session。无需 Docker / MySQL / Redis。

### 本篇实验要看见的三件事
① 给 `POST /prescriptions` 传一个 `drug_id: "abc"`（Pydantic 模型声明为 `int`），响应状态码 422，响应体是 FastAPI 统一格式的 `{"detail": [{"loc": [...], "msg": "...", "type": "..."}]}`，把真实响应体贴进 README；② 两个路由 `GET /drugs/{id}` 与 `GET /instructions/{id}` 都通过 `Depends(get_store)` 拿同一个 `DrugStore` 实例——在 `get_store` 里打一行日志，连续请求两个接口只打印一次（`Depends` 默认按请求缓存，同一请求内复用），并且把 `Depends(get_store)` 换成 `Depends(get_store, use_cache=False)` 后打印次数的变化记录下来；③ `with TestClient(app) as client:` 进入时打印「startup」、退出时打印「shutdown」（证明 `lifespan` 生效），并且 `client.get("/docs")` 与 `client.get("/openapi.json")` 都返回 200。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段04「Web 后端与数据库」的第02篇文章，具体如下：
{{
## 知识点范围

### 第 02 篇：FastAPI 核心：路由、Pydantic、依赖注入、OpenAPI

**副标题**：把 Zod schema、中间件和 Swagger 三件事合成一份类型注解——FastAPI 的依赖注入就是 NestJS 的 provider，只是不需要装饰器工厂

> 本篇讲 FastAPI 的路由、Pydantic 校验、`Depends` 依赖注入、`lifespan`、中间件与异常处理、自动文档；数据库 Session 的真实注入留给 04-03（本篇用内存 dict 模拟存储依赖），鉴权依赖与 SSE / WebSocket 留给 04-05，部署留给 04-06

#### 一、使用与实践

- 前端提交一张处方 `Prescription`，`items` 里每个 `PrescriptionItem.drug_id` 必须是整数、`quantity` 必须大于 0——在 Hono 里要手写 `z.object({...})` 再挂 `zValidator`，FastAPI 里直接声明 Pydantic 模型作为请求体参数，校验失败自动 422 且错误信息带字段路径
- `/drugs` `/instructions` `/prescriptions` 三个接口都要先「拿到存储层」再查数据，用 `Depends(get_store)` 把这步抽成一个函数，路由签名里只写 `store: DrugStore = Depends(get_store)`——这就是 NestJS 里 `constructor(private readonly store: DrugStore)` 的注入，只是 Python 用参数默认值代替构造函数
- 说明书助手启动时要预热一份药品索引、关闭时要释放资源，用 `lifespan` 上下文管理器包住 `yield` 前后两段；老的 `@app.on_event("startup")` 已废弃，新项目一律用 `lifespan`，否则升级 FastAPI 版本时会收到弃用警告

#### 二、设计与原理

- 路由与参数：`@app.get("/drugs/{drug_id}")` + 函数参数 `drug_id: int`，路径参数、查询参数（`?skip=0&limit=10`）、请求体（Pydantic 模型）、Header / Cookie 都由「参数类型 + 默认值」自动区分；设计上把「参数从哪来」编码进签名而不是手动 `req.params / req.query / req.body`，是为了让 OpenAPI 能从签名反推文档。对照 Hono 的 `c.req.param()` / `c.req.query()` / `c.req.json()`：Hono 是在 handler 内部按需取，FastAPI 是在签名里声明、框架注入，后者多了一层「声明即文档」
- Pydantic 模型校验：`class PrescriptionItem(BaseModel): drug_id: int; quantity: int = Field(gt=0)`，请求体自动解析 + 校验，失败返回 422 且 `detail` 里带 `loc / msg / type`；Pydantic v2 用 Rust 核心（pydantic-core），校验速度接近 Zod。为什么这样设计：Python 的类型注解是运行时可读的（`__annotations__`），所以框架能在启动时读签名、在请求时按注解校验——JS 的 TS 类型编译后被擦除，所以 Zod 必须手写一份 schema 再用 `z.infer` 反推类型，而 Pydantic 是「一份类定义同时是类型和校验器」
- 依赖注入 `Depends`：`store: DrugStore = Depends(get_store)`，框架在请求时调用 `get_store()` 并把返回值注入参数；依赖可以嵌套（`get_store` 自己也可以 `Depends(get_config)`），默认同一请求内缓存复用（`use_cache=False` 关闭）。为什么这样设计：Python 没有装饰器元数据 + class 装饰器的 DI 生态，用「参数默认值是一个函数调用」是最轻量的声明方式，且与类型注解天然配合。对照 NestJS：NestJS 用 `@Injectable()` + 构造函数参数 + 反射元数据实现，容器管理生命周期；FastAPI 没有容器、没有单例树，每个依赖就是一个函数、生命周期就是一次请求（`yield` 依赖可用 try/finally 做清理）
- `lifespan` 上下文管理器：`@asynccontextmanager async def lifespan(app): ...; yield; ...`，再 `FastAPI(lifespan=lifespan)`；`yield` 之前是启动逻辑、之后是关闭逻辑。为什么这样设计：把「启动」和「关闭」放进同一个函数体，资源共享与释放写在同一处，不会像两个独立事件那样分散在文件两端；且 `async with` 语法让异步资源的初始化顺序清晰可控。`@app.on_event` 已废弃。对照 Node：没有直接等价，类似 `server.on('listening')` + `process.on('SIGTERM')` 的组合，但 `lifespan` 是语言级的上下文管理器协议
- 中间件：`@app.middleware("http")` 装饰一个 `async def (request, call_next)`，在 `call_next` 前后写逻辑；也可以 `app.add_middleware(CORSMiddleware, ...)` 挂 Starlette 自带的。对照 Express / Hono 的 `app.use(async (c, next) => {...})` 几乎一致，区别是 FastAPI 中间件拿到的 `request` 是 Starlette Request，不能直接改响应体，要改只能重新构造 `Response`
- 异常处理：`@app.exception_handler(DrugNotFound)` 把业务异常映射成 `JSONResponse(status_code=404, ...)`，也可以直接 `raise HTTPException(404, detail="...")`；设计上把「业务层抛什么」和「HTTP 层返回什么」解耦，业务层不需要知道 HTTP 状态码。对照 NestJS 的 `@Catch()` + ExceptionFilter：思路一致，FastAPI 更轻、不用注册 provider
- 自动文档：FastAPI 启动时根据路由签名 + Pydantic 模型生成 OpenAPI 3.1 schema（`/openapi.json`），并挂 Swagger UI（`/docs`）与 ReDoc（`/redoc`）。对照 Hono：`@hono/zod-openapi` 需要手动用 `createRoute()` 描述每个接口再 `app.openapi(route)`，FastAPI 是「零配置自动」，代价是路由签名必须严格按 FastAPI 的约定写，否则文档里就不显示

#### 三、工程落地参考

```python
# druglabel: Pydantic 校验 + Depends 注入存储 + lifespan 日志，TestClient 全程进程内验证
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field


class PrescriptionItem(BaseModel):
    drug_id: int  # 👈 传 "abc" 会直接 422，不用手写校验
    quantity: int = Field(gt=0)


class Prescription(BaseModel):
    patient_ref: str
    items: list[PrescriptionItem]


class DrugStore:
    """内存存储，04-03 会换成 SQLAlchemy Session，但注入方式不变"""

    def __init__(self) -> None:
        self.hits: int = 0

    def name_of(self, drug_id: int) -> str | None:
        self.hits += 1
        return {1: "阿莫西林胶囊", 2: "布洛芬缓释胶囊"}.get(drug_id)


def get_store() -> DrugStore:
    return STORE  # 👈 依赖就是一个普通函数，返回什么就注入什么


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    print("startup: 预热药品索引")
    yield  # 👈 yield 之前 = 启动，之后 = 关闭
    print("shutdown: 释放资源")


STORE = DrugStore()
app = FastAPI(lifespan=lifespan)


@app.get("/drugs/{drug_id}")
def get_drug(drug_id: int, store: DrugStore = Depends(get_store)) -> dict[str, str]:
    name = store.name_of(drug_id)
    if name is None:
        raise HTTPException(404, "drug not found")
    return {"drug_id": str(drug_id), "name": name}


@app.post("/prescriptions")
def create_prescription(p: Prescription, store: DrugStore = Depends(get_store)) -> dict[str, int]:
    return {"items": len(p.items), "store_hits": store.hits}


if __name__ == "__main__":
    with TestClient(app) as client:  # 👈 只有 with 才触发 lifespan
        r = client.post("/prescriptions", json={"patient_ref": "p-1", "items": [{"drug_id": "abc", "quantity": 1}]})
        print(r.status_code, r.json())  # 👈 422 + detail[].loc
        print(client.get("/drugs/1").json(), client.get("/docs").status_code)
```

#### 四、实践演示与验证

实验目录 `labs/python/phase04-web-backend/02-fastapi-core/`，在 `labs/python/` 下执行 `uv run python phase04-web-backend/02-fastapi-core/main.py`。实验要看见的三件事：① 给 `POST /prescriptions` 传 `drug_id: "abc"`，响应 422，响应体是统一格式的 `{"detail": [{"loc": [...], "msg": "...", "type": "..."}]}`，把真实响应体贴进 README；② 两个路由都通过 `Depends(get_store)` 拿同一个 `DrugStore` 实例，`get_store` 里的日志连续请求两个接口只打印一次（`Depends` 默认按请求缓存），换成 `use_cache=False` 后打印次数的变化记录下来；③ `with TestClient(app) as client:` 进入时打印「startup」、退出时打印「shutdown」，且 `client.get("/docs")` 与 `client.get("/openapi.json")` 都返回 200。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- FastAPI 官方文档（User Guide：Path / Query / Body Parameters、Dependencies、Lifespan Events、Middleware、Handling Errors、Async Tests）；Pydantic 官方文档（Models / Validators / Fields）；Starlette 官方文档（Middleware / Lifespan）

**面试核心问**：
- FastAPI 的 `Depends` 是怎么实现的？为什么一个普通函数放在参数默认值位置就能被框架识别并注入？（追问：依赖的缓存粒度是什么？`yield` 依赖的清理代码在什么时机执行？）
- Pydantic 模型和 Zod schema 都能「一份定义同时做校验和类型」，为什么 Python 可以直接用类注解，而 TS 必须单独写一个 schema 对象再用 `z.infer` 反推？
- `lifespan` 为什么要用上下文管理器而不是两个独立的事件钩子？`yield` 前后的代码分别对应什么生命周期阶段？
- FastAPI 的 422 响应体里 `loc` 字段的结构是什么？嵌套的 `items[0].drug_id` 出错时 `loc` 怎么表达？前端怎么用它直接高亮表单字段？
- 容易踩的坑：在 FastAPI 里把 `Depends` 当 NestJS 的单例 provider 用——在依赖函数里 `DrugStore()` 新建实例并期望它跨请求存活，实际每个请求都会新建一份；正确的跨请求共享方式是什么？（提示：模块级实例或 `app.state`）
}}

## 已有笔记

- @labs/python/phase04-web-backend/02-fastapi-core/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段04「Web 后端与数据库」的第02篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
