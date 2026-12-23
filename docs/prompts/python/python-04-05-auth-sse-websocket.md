# Python 学习提示词 · 阶段04「Web 后端与数据库」· 第05篇：认证鉴权、SSE 与 WebSocket

> **用法**：本文件分两段、分两次用。先复制「一、「学」段」到 Claude Code 对话，学完、跑完实验、记录真实输出；再复制「二、「写」段」发布文章。顺序不能反——没有真实实验输出，不写文章。
>
> **对应**：路线图 `docs/roadmap/python-learning-roadmap.md` 阶段04 第05篇 ｜ 阶段大纲 `docs/roadmap/python-phase-04-web-backend-outline.md` ｜ 实验 `labs/python/phase04-web-backend/05-auth-sse-websocket/` ｜ 文章 `docs/articles/14 python/04 Web 后端与数据库/`

## 〇、开工前置

- **本阶段第一篇（04-01）开工时**：先把本阶段全部 6 篇提示词的「本篇范围」合成一份阶段大纲 `docs/roadmap/python-phase-04-web-backend-outline.md`，骨架照 `docs/roadmap/ai-phase-01-cognitive-foundation-outline.md`：头部引用块 → 系列定位 → 文章规划总览表（编号｜标题｜核心主题｜覆盖路线图知识点｜实验｜状态）→ 各篇详细大纲（副标题 / 学习目标 / 前置准备 / 五段式：认知切入 → 原理讲透 → 动手实验 → 结论与边界 → 面试核心问 / 产出物）→ 实验区约定 → 面试高频专题 → 参考资源池。**大纲落定前不写文章。**
- **其余各篇**：确认上述阶段大纲已存在；不存在就先按上一条补齐，再开始本篇。
- 本篇知识点若与 roadmap 冲突，以 roadmap 为准：先改 roadmap，再改本文件。

## 一、「学」段（复制到对话；本段只学与练，不写文章）

````text
你是我的 Python 导师兼面试官。我有 10 年前端 / Node.js 全栈经验，Python 零基础，日常业务在医疗电商场景（药品说明书、处方、用药咨询），现在按《Python 学习路线》系统补 Python。请按下面步骤带我学完本篇：全程中文，代码全部带类型注解，重点放 Python 独有机制，不要重复讲我已会的 JS/TS 基础。

### 本篇范围
- 篇目：阶段04「Web 后端与数据库」第05篇《认证鉴权、SSE 与 WebSocket》
- 副标题：JWT 还是 Session、SSE 还是 WebSocket——协议原理你在 Node 里早就会了，到了 FastAPI 只是换成「`Depends(get_current_user)` 一个函数搞定所有接口的鉴权」
- 核心知识点：JWT/OAuth2、Session、中间件鉴权、SSE（`StreamingResponse`）、WebSocket、依赖注入取当前用户；**现代选型：`pyjwt` / `authlib`、`argon2-cffi` / `pwdlib`**（`passlib` 已停更、`python-jose` 有 CVE 历史，只作「了解历史」）
- JS/TS 对照：与 Node 全栈第 06 篇协议原理一致，本篇讲 FastAPI 落地
- 对应菜鸟教程条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- 与前后篇的分工：本篇讲 JWT / Session / 中间件鉴权 / `Depends` 取当前用户 / 密码哈希选型 / SSE（`StreamingResponse`）/ WebSocket；协议原理（JWT 结构、OAuth2 流程、SSE 事件格式）与 Node 全栈第 06 篇一致，本篇只讲 FastAPI 落地、不重复讲协议；Redis 存 token 黑名单在 04-04 的 Redis 基础上本篇只补一句；真实的大模型流式问答留给阶段 05，本篇 SSE 推的是「模拟分段输出说明书」；部署时 WebSocket 的粘性会话 / 反向代理配置留给 04-06

### 学习步骤（按顺序做，每步做完停下来等我确认再下一步）
1. 讲原理：从我会的 JS/TS 概念切入，由浅入深把「核心知识点」逐条讲透；每条给一个类比 + 一段最小可运行示例；明确标出「Python 独有、JS 没有」的机制。
2. JS/TS 对照三列表：输出一张 `| JS/TS 写法 | Python 写法 | 心智差异 |` 表格，覆盖本篇全部知识点。
3. 跑实验：在 `labs/python/phase04-web-backend/05-auth-sse-websocket/` 下新建 `main.py` + `README.md`，在 `labs/python/` 目录用 `uv run python phase04-web-backend/05-auth-sse-websocket/main.py` 运行（新增依赖用 `uv add`，在 `labs/python/` 下执行）。实验围绕「药品说明书助手」案例，验证本篇核心知识点；README 写清三件事：验证什么 / 怎么跑 / 看到什么算成功。
4. 记录真实输出：把实际运行输出（数字、报错、对比结果）原样贴进 README 的「## 实际输出（YYYY-MM-DD）」小节；不允许写「预期输出」，不允许编造。
5. 自测面试题：用本篇「面试核心问」和阶段面试重点考我（可用 /quiz），我答完后给标准答案与加分答案；答不清的知识点回到第 1 步重讲。
6. 回填进度：在 `docs/learning/progress.json` 的 `knowledgeMap` 下新建或更新 `python` 分组（状态只用：未开始｜了解｜理解｜掌握；值形如 `{"知识点": "理解"}`），并在 `completedTopics` 追加 `{"Python": [本篇知识点...]}`（已存在 "Python" 分组则追加到其数组）。不建 `docs/learning/notes/` 笔记、不调用 /learn 建笔记，实验 README 就是笔记。

### 约束
- 本段只学与练，不写文章、不调用 /publish。
- 环境：Windows 10 + PowerShell，Python 3.12.10 + uv；无 Docker，本地 PostgreSQL 无 pgvector；需要外部服务的实验按下面「前置准备 / 降级路径」执行。
- 密钥只从仓库根目录 `.env.local` 读；uv 不会自动加载它，用 `python-dotenv` / `pydantic-settings` 显式加载；缺 key 时给中文提示和获取地址，不抛栈。
- 实验代码过 `ruff check` + `ruff format` + `mypy --strict`（阶段 01 第 01 篇负责初始化这三项配置）。
- 公开内容不得出现任何公司名或业务线名称。
- 本篇实验预算：纯本地 ¥0（无 API key，JWT 签发 / argon2 哈希 / SSE / WebSocket 全部进程内用 `TestClient` 测，不起端口、不连大模型）

### 本篇前置准备 / 降级路径
在 `labs/python/` 下执行 `uv add pyjwt argon2-cffi`（`fastapi` / `httpx` 已在 04-02 安装）。JWT 用 `pyjwt` 签发 / 校验，密钥用实验目录里写死的 `SECRET = "dev-secret-change-me"`、不读 `.env.local`（文章里注明生产环境必须走环境变量）。密码哈希用 `argon2-cffi` 的 `PasswordHasher()`，不装 `passlib`（已停更）与 `python-jose`（有 CVE 历史）。SSE 用 `fastapi.responses.StreamingResponse` 推 `text/event-stream`，WebSocket 用 `@app.websocket("/ws")` + `websocket.accept()` / `receive_text()` / `send_text()`；两者都用 `TestClient` 测——SSE 走 `client.stream("GET", "/instructions/1/stream")` 或 `client.get(...)` 一次读完，WebSocket 走 `with client.websocket_connect("/ws") as ws:`，不起真实端口。若想演示异步客户端，可 `uv add httpx` 后用 `httpx.AsyncClient` 配合 `ASGITransport(app=app)`。无需 Docker / 数据库 / Redis。

### 本篇实验要看见的三件事
① `pyjwt.encode({"sub": "pharmacist-1", "exp": now + 60}, SECRET, algorithm="HS256")` 签发后立刻 `decode` 成功、拿到 payload；签发时 `exp` 设为 `now - 1` 再 decode 抛 `jwt.ExpiredSignatureError`；篡改 payload 一个字符后 decode 抛 `jwt.InvalidTokenError`——三种结果的真实输出贴进 README；② `PasswordHasher().hash("aspirin-123")` 得到以 `$argon2id$` 开头的哈希（每次运行都不同，因为盐是随机的），`verify(hash, "aspirin-123")` 返回 `True`、`verify(hash, "wrong")` 抛 `VerifyMismatchError`；③ `StreamingResponse` 按 `event: chunk` 格式推 3 条说明书分段，`TestClient` 收到的文本按顺序包含 `data: 第 1 段` / `第 2 段` / `第 3 段`，且 `Content-Type` 是 `text/event-stream`；`with client.websocket_connect("/ws") as ws:` 里 `ws.send_text("布洛芬怎么吃")` 后 `ws.receive_text()` 收到回显或应答——证明全双工通道在进程内也能测。
````

## 二、「写」段（实验跑通、README 记录真实输出后，复制发布文章）

````text
/publish 下面我们规划 Python 学习路线 阶段04「Web 后端与数据库」的第05篇文章，具体如下：
{{
## 知识点范围

### 第 05 篇：认证鉴权、SSE 与 WebSocket

**副标题**：JWT 还是 Session、SSE 还是 WebSocket——协议原理你在 Node 里早就会了，到了 FastAPI 只是换成「`Depends(get_current_user)` 一个函数搞定所有接口的鉴权」

> 本篇讲 JWT / Session / 中间件鉴权 / `Depends` 取当前用户 / 密码哈希选型 / SSE / WebSocket 的 FastAPI 落地；协议原理与 Node 全栈第 06 篇一致、不重复讲；真实大模型流式问答留给阶段 05，本篇 SSE 推的是模拟的说明书分段；WebSocket 的反向代理配置留给 04-06

#### 一、使用与实践

- 说明书助手的 `/prescriptions` 只允许药师角色访问，`/drugs` 对所有登录用户开放——在 Express 里每个路由手写 `if (!req.user) return 401`，FastAPI 里写一次 `get_current_user` 依赖，需要鉴权的路由加一个 `user: User = Depends(get_current_user)` 参数即可，401 / 403 由依赖统一抛出
- 药师账号密码不能明文入库，也不能用 MD5 / SHA1——`argon2-cffi` 的 `PasswordHasher` 默认 argon2id 算法、自动加盐、`verify` 时校验参数，一行代码完成哈希与验证；`passlib` 已停更、`python-jose` 有 CVE 历史，新项目不要选
- 说明书问答接口要「边生成边显示」，大模型输出是一段段到达的——用 SSE（`StreamingResponse` + `text/event-stream`）单向推送，比 WebSocket 简单（不需要协议升级、复用 HTTP、浏览器 `EventSource` 原生支持）；只有需要客户端中途取消 / 双向发消息时才升级到 WebSocket

#### 二、设计与原理

- JWT 机制：`pyjwt.encode(payload, secret, algorithm="HS256")` 生成 `header.payload.signature` 三段 base64url 字符串，`decode` 时重算签名比对；payload 里放 `sub`（用户标识）、`exp`（过期时间戳）、`role` 等声明，签名保证不被篡改但不加密。为什么这样设计：无状态——服务端不存任何会话，每次请求带 token 就能验，天然适合多实例部署。对照 Node 的 `jsonwebtoken`：`jwt.sign()` / `jwt.verify()` 几乎同名，差别是 `pyjwt` 默认要求 `exp` 是数字时间戳（Node 接受 `Date` 或字符串），且 `pyjwt` 的 `decode` 默认不校验算法声明，必须显式传 `algorithms=["HS256"]` 防止算法混淆攻击
- Session vs JWT：Session 是「服务端存状态、客户端只拿一个 id」，JWT 是「状态全在客户端、服务端只验签名」；Session 可以主动踢人（删掉服务端记录），JWT 签发后无法撤销——要撤销就得配黑名单（Redis 存 jti 到过期）。为什么这样设计：两种方案分别优化「可撤销」和「无状态扩展性」。对照 Express 的 `express-session` / `cookie-session`：Python 侧对应 `starlette-session` / `itsdangerous` 签名 cookie，FastAPI 没有内建 session，一般是直接用 JWT 或自己接 `itsdangerous`
- 中间件鉴权 vs 依赖注入鉴权：中间件（`@app.middleware("http")`）在所有请求前统一检查 `Authorization` 头，适合「全局都要登录」；依赖注入（`Depends(get_current_user)`）按路由声明、适合「部分接口公开、部分要角色」；FastAPI 推荐后者，因为能用 `Security` 声明 OAuth2 scheme 让 `/docs` 页面自带登录按钮。为什么这样设计：依赖注入的粒度是「每个路由自己决定要不要」，比中间件的「一刀切」更贴近业务。对照 NestJS 的 `AuthGuard`：思路一致——守卫 / 依赖可以挂在控制器级或方法级；区别是 FastAPI 用参数默认值、NestJS 用装饰器
- 密码哈希选型：`argon2-cffi` 的 `PasswordHasher().hash(pwd)` 返回 `$argon2id$v=19$m=65536,t=3,p=4$<salt>$<hash>` 格式字符串（盐和参数编码在里面），`verify(hash, pwd)` 用同样的参数重算比对；默认 argon2id 抗 GPU 与侧信道攻击。为什么这样设计：哈希必须慢（argon2 故意耗时几十毫秒），快哈希（MD5 / SHA256）被撞库时几秒就能跑完字典。对照 Node 的 `bcrypt` / `argon2`：API 几乎一样，`bcrypt` 仍是 Node 主流，Python 社区已转向 argon2；`passlib` 停更、`python-jose` 有 CVE 历史，新项目不要选
- SSE（`StreamingResponse`）：`StreamingResponse(event_generator(), media_type="text/event-stream")`，generator 每次yield 一个 `f"event: chunk\ndata: {text}\n\n"` 字符串，浏览器 `EventSource` 收到的就是一条条事件；HTTP 连接保持打开、服务端持续写。为什么这样设计：SSE 复用 HTTP/1.1 长连接、单向（服务端 → 客户端）、自动重连，对「流式输出」这种单向场景够用且简单。对照 Node 的 `res.write()` + `text/event-stream`：完全一样的事件格式，但 FastAPI 的 `StreamingResponse` 接收一个 async generator、`yield` 一次就 flush 一次，不需要手动 `res.flushHeaders()`
- WebSocket：`@app.websocket("/ws")` + `async def(ws: WebSocket): await ws.accept(); while True: msg = await ws.receive_text(); await ws.send_text(...)`；连接建立时走 HTTP Upgrade 握手，之后是全双工帧。为什么这样设计：双向实时通信（聊天、协作、游戏）必须用 WebSocket；SSE 做不到客户端中途发消息。对照 Node 的 `ws` 库 / `socket.io`：FastAPI 的 WebSocket 由 Starlette 提供，没有 socket.io 的房间 / 重连 / 降级，这些要自己做；部署时 Nginx 要加 `Upgrade` / `Connection` 头透传，多 worker 要粘性会话（留给 04-06）
- 依赖注入取当前用户：`def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User: payload = jwt.decode(token, SECRET, algorithms=["HS256"]); user = db.get(User, int(payload["sub"])); if user is None: raise HTTPException(401); return user`；`oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")` 让 `/docs` 自带登录表单。为什么这样设计：把「解析 token → 查用户 → 校验角色」封装成一个依赖，所有受保护路由只写一个参数；依赖内部可以再 `Depends` 数据库，形成依赖树。对照 NestJS：`@UseGuards(JwtGuard)` + `@Req() req` 取 `req.user`，FastAPI 用参数默认值代替装饰器，更轻但没有 Guard 的全局注册能力

#### 三、工程落地参考

```python
# druglabel: JWT 签发/校验 + Depends 取当前用户 + SSE 推说明书分段 + WebSocket 问答
from collections.abc import AsyncIterator

import jwt
from fastapi import Depends, FastAPI, HTTPException, WebSocket
from fastapi.responses import StreamingResponse
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel

SECRET, ALGO = "dev-secret-change-me", "HS256"
oauth2 = OAuth2PasswordBearer(tokenUrl="login")  # 👈 让 /docs 页面自带登录按钮
app = FastAPI()


class User(BaseModel):
    username: str
    role: str


def issue_token(user: User, expires_in: int = 3600) -> str:
    import time

    payload = {"sub": user.username, "role": user.role, "exp": int(time.time()) + expires_in}
    return jwt.encode(payload, SECRET, algorithm=ALGO)  # 👈 exp 过期后再 decode 抛 ExpiredSignatureError


def get_current_user(token: str = Depends(oauth2)) -> User:
    try:
        payload = jwt.decode(token, SECRET, algorithms=[ALGO])  # 👈 必须显式指定算法，防算法混淆
    except jwt.ExpiredSignatureError as e:
        raise HTTPException(401, "token 已过期") from e
    except jwt.InvalidTokenError as e:
        raise HTTPException(401, "token 无效") from e
    return User(username=payload["sub"], role=payload["role"])


@app.get("/prescriptions")
def list_prescriptions(user: User = Depends(get_current_user)) -> dict[str, str]:
    if user.role != "pharmacist":  # 👈 鉴权（是谁）之后还有授权（能做什么）
        raise HTTPException(403, "仅药师可访问")
    return {"prescription_id": "rx-001", "status": "审核中"}


@app.get("/instructions/{drug_id}/stream")
async def stream_instruction(drug_id: int) -> StreamingResponse:
    async def gen() -> AsyncIterator[str]:
        for i, seg in enumerate(["阿莫西林胶囊用于敏感菌所致感染。", "成人一次 0.5g，每 8 小时一次。", "对青霉素过敏者禁用。"], 1):
            yield f"event: chunk\ndata: 第{i}段：{seg}\n\n"  # 👈 SSE 事件格式，两次换行分隔
    return StreamingResponse(gen(), media_type="text/event-stream")


@app.websocket("/ws")
async def qa_ws(ws: WebSocket) -> None:
    await ws.accept()  # 👈 完成协议升级握手
    question = await ws.receive_text()
    await ws.send_text(f"你问的是「{question}」，请以说明书为准。")
```

#### 四、实践演示与验证

实验目录 `labs/python/phase04-web-backend/05-auth-sse-websocket/`，在 `labs/python/` 下执行 `uv run python phase04-web-backend/05-auth-sse-websocket/main.py`。实验要看见的三件事：① `pyjwt` 签发后立刻 `decode` 成功；`exp` 设为过去时间再 decode 抛 `jwt.ExpiredSignatureError`；篡改 payload 一个字符后抛 `jwt.InvalidTokenError`——三种结果贴进 README；② `PasswordHasher().hash("aspirin-123")` 得到 `$argon2id$` 开头的哈希（每次运行不同），`verify` 正确密码返回 `True`、错误密码抛 `VerifyMismatchError`；③ `StreamingResponse` 推 3 条 `event: chunk` 说明书分段，`TestClient` 按顺序收到 `第 1 段` / `第 2 段` / `第 3 段` 且 `Content-Type` 是 `text/event-stream`；`websocket_connect("/ws")` 里 `send_text` 后 `receive_text` 收到应答。文章里的数字与输出必须来自该目录 README 的「实际输出」。

#### 五、参考

- Python 官方文档 3.12（中文）：docs.python.org/zh-cn/3.12/
- 菜鸟教程《Python3 教程》对应条目：（本篇为路线新增内容，菜鸟教程无直接对应条目）
- FastAPI 官方文档（Security：OAuth2 with Password / Security Schemes；WebSockets；StreamingResponse）；PyJWT 官方文档（Usage / Algorithms / Handling Invalid Tokens）；argon2-cffi 官方文档（PasswordHasher / Parameters）；RFC 7519 JWT 规范

**面试核心问**：
- JWT 签发后无法撤销，这是设计缺陷还是有意为之？如果产品要求「药师退出登录后 token 立刻失效」，你会怎么改？代价是什么？（追问：access token 与 refresh token 各设多长过期时间？为什么要拆成两个？）
- `pyjwt.decode()` 为什么必须显式传 `algorithms=["HS256"]`，不传会有什么安全风险？`HS256` 与 `RS256` 分别适合什么场景？
- 为什么密码哈希要用 argon2 / bcrypt 而不是 MD5 或 SHA-256？`argon2id` 里的 `m / t / p` 三个参数分别控制什么？调大它们对登录接口意味着什么？
- SSE 和 WebSocket 的选型标准是什么？说明书助手的流式问答为什么首选 SSE？什么情况下必须换成 WebSocket？
- 容易踩的坑：把 JWT 存在 localStorage 并在前端手动拼 `Authorization` 头、或者 `get_current_user` 里只解码不查库——分别会带来什么安全问题？正确做法是什么？
}}

## 已有笔记

- @labs/python/phase04-web-backend/05-auth-sse-websocket/README.md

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
- 文末加系列导航：`> 🔖 这是「Python 学习路线」阶段04「Web 后端与数据库」的第05篇。上一篇：《…》；下一篇预告：《…》`（第 01 篇无上一篇，只写下一篇）

## 补充

全系列以**同一个虚拟项目「药品说明书助手」（包名 `druglabel`）**为案例串联：从一份脏乱的药品说明书文本开始，逐阶段把它做成「清洗 → 解析 → 并发处理 → Web API → RAG 问答 →可安装包 → 生产服务」的完整工具链。读者读完 41 篇，等于完整走了一遍这个项目的演进。

- **案例设定**：面向药房与患者的「药品说明书问答」工具。核心数据模型全系列复用同一套命名与字段：`Drug`（药品：`drug_id` / `name` / `spec` / `form` / `manufacturer`）、`Instruction`（说明书：`instruction_id` / `drug_id` / `indications` / `dosage` / `contraindications` / `adverse_reactions` / `storage`，与 `Drug` 一对一）、`Prescription`（处方：`prescription_id` / `patient_ref` / `items` / `status`）、`PrescriptionItem`（处方明细：`drug_id` / `quantity` / `usage`）。示例数据统一用 3-5 种常见非处方药（如阿莫西林胶囊、布洛芬缓释胶囊、氯雷他定片），不出现真实患者信息。
- **各阶段递进**：阶段 01 用纯标准库写 `druglabel clean` CLI，把脏文本洗成 `Drug` / `Instruction`（dataclass）；02 用正则 + 描述符 + `Protocol` 做结构化解析与手写迷你 ORM；03 用 asyncio + `Semaphore` + `timeout` 做批量说明书处理管道；04 用 FastAPI + SQLAlchemy + Redis 暴露 `/drugs` `/instructions` `/prescriptions` 与 SSE 问答流；05 爬取公开说明书、Pandas 分析、RAG 检索问答、PyTorch 小模型、Ollama 本地推理；06 把 `druglabel` 打成可安装包并配 pytest / logging / CI；07 收口为「药品说明书问答」生产级服务。
- **不新建 apps**：仓库里只落 `labs/python/` 实验（一阶段一目录、一篇一子目录），不建独立 `apps/` 工程；文章代码完整可复制，但不以「仓库里能整体跑起来」为目标。
- **每篇只补完整代码块**：类型定义有出处、函数体有实现、变量有来源；跨篇复用同一套模型与命名，不另起名。
````
