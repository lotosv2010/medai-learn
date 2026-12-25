# apps/api — 业务后端（Python + FastAPI）

## 模块定位

药品说明书助手的确定性业务层：药品、说明书、处方、用户、会话的 CRUD 与鉴权。
AI 能力（RAG / Agent / MCP）不在本服务，统一走 `apps/agent`。
**学习重点：FastAPI 依赖注入 / SQLAlchemy 2 async / JWT 与 SSE / 服务间调用**

> **启动时机**：新主线阶段一 1.3（Web 后端与数据库）收口时首次启动——把 `labs/python/` 第 23~27 篇在 notebook「落地」cell 里长出的 `druglabel_api` 模块搬进来，补齐 ruff + mypy + pytest。在此之前，所有后端实验在 `labs/python/` 完成。选型依据见 `docs/roadmap/ai-agent-fullstack-roadmap.md` 第二章。

## 技术栈

- **运行时**：Python 3.13 + uv（独立 `pyproject.toml`，不与 `apps/agent` 共用虚拟环境）
- **质量门槛**：ruff（lint + format）+ mypy 严格模式 + pytest
- **Web 框架**：FastAPI（`Depends` 依赖注入、`StreamingResponse` 做 SSE 代理）
- **数据校验**：Pydantic v2
- **数据库**：PostgreSQL 16 + pgvector；SQLAlchemy 2.0 async + Alembic
- **缓存 / 会话**：Redis 7（redis-py async；本机无 Docker 时降级进程内 dict）
- **鉴权**：PyJWT（`algorithms` 必填、`Depends(get_current_user)` 保护路由）

## 目录结构

```
apps/api/
├── pyproject.toml
├── README.md
├── src/
│   └── druglabel_api/
│       ├── main.py            # FastAPI 应用骨架：lifespan、异常处理器、路由注册
│       ├── schemas.py         # DrugCreate / DrugRead / PrescriptionRead 等 Pydantic 模型
│       ├── models.py          # SQLAlchemy 四表：Drug / Instruction / Prescription / PrescriptionItem
│       ├── db.py              # 异步引擎与 Session
│       ├── store.py           # 存储抽象（Protocol）+ 内存 / PG 双实现
│       ├── cache.py           # Redis 缓存、分布式锁、限流（内存降级）
│       ├── auth.py            # JWT 签发与校验
│       ├── stream.py          # SSE：代理 agent 的流式输出
│       └── agent_client.py    # 📚 学：调用 apps/agent 的 HTTP 客户端（httpx）
└── tests/
    ├── test_drugs.py
    ├── test_auth.py
    └── test_agent_client.py
```

## 与其他服务的边界

| 方向 | 关系 |
|---|---|
| `apps/web` → `apps/api` | 前端经 Route Handler 调用本服务的 `/drugs` `/prescriptions` `/sessions` |
| `apps/web` → `apps/agent` | AI 对话流由前端直接转发到 agent，不经过 api |
| `apps/api` → `apps/agent` | 仅在「业务动作触发 AI」时调用（如处方提交触发相互作用检查），走 `agent_client.py` |

业务数据模型（`Drug` / `Instruction` / `Prescription`）在阶段六之前允许 api 与 agent 各持一份 Pydantic schema；等被 ≥2 个服务复用后再抽共享包，不提前设计。

## 核心学习路径

### 阶段一 1.3：从实验搬进来

```
labs/python/notebooks/23~27-*.ipynb 的「落地」cell（druglabel_api 各模块）
  → 搬入 main.py / schemas.py / store.py / db.py / models.py / cache.py / auth.py / stream.py
  → 补 tests/ 与 README，过 ruff + mypy
```

### 阶段六：产品化

接入 OpenTelemetry、限流、审计留痕；与 agent 的调用补超时、重试、熔断（阶段二 2.3 已学的 `timeout` / 退避）。

## 关键概念标注

- `Depends(get_db)` → 依赖注入与生命周期管理
- `Session.flush` vs `Session.commit` → 事务边界
- `StreamingResponse` + `async generator` → SSE 代理（注意 Nginx `proxy_buffering off`）
- `httpx.AsyncClient` + `asyncio.timeout` → 服务间调用的超时与降级
- `jwt.decode(algorithms=[...])` → 算法必须显式指定

## 评估指标

| 指标 | 目标 |
|---|---|
| 接口 P95 延迟 | < 200ms（不含 agent 调用） |
| 测试覆盖 | 业务路由 ≥ 90% |
| mypy | 严格模式零错误 |
