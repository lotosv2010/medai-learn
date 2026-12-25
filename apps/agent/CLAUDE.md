# apps/agent — AI 服务（Python）

## 模块定位

所有 AI 能力的核心实现层（RAG / Agent / MCP Server / 评估），对前端（`apps/web` 的 Route Handler）提供 HTTP / SSE 接口，并对 `apps/api` 暴露「业务动作触发 AI」的内部接口（如处方相互作用检查）。药品 / 处方 / 用户 / 会话等确定性业务 API 在 `apps/api`，不在本服务。
**学习重点：RAG 系统 / AI Agent / MCP 协议 / 评估与可观测**

> **启动时机**：新主线阶段三（RAG）末首次启动。在此之前，所有 AI 实验在 `labs/python/` 完成；阶段末把被 ≥2 个实验复用或需要被前端调用的模块整理进本目录。选型依据见 `docs/roadmap/ai-agent-fullstack-roadmap.md` 第二章。

## 技术栈

- **运行时**：Python 3.12 + uv（独立 `pyproject.toml`，不与 `apps/api` 共用虚拟环境）
- **质量门槛**：ruff（lint + format）+ mypy 严格模式 + pytest
- **Web 框架**：FastAPI（ASGI、`StreamingResponse` 做 SSE、`Depends` 依赖注入）
- **数据校验**：Pydantic v2
- **数据库**：PostgreSQL 16 + pgvector；SQLAlchemy 2.0 async + Alembic
- **缓存 / 会话**：Redis 7（redis-py async）
- **LLM**：openai Python SDK（DeepSeek 主线 / 通义对照）；结构化输出用 PydanticAI / Instructor
- **Embedding**：Ollama `qwen3-embedding:0.6b`（本地，1024 维）
- **Agent 编排**：手写 ReAct 循环 → LangGraph（Python）
- **MCP**：FastMCP（`mcp` Python SDK）
- **可观测**：OpenTelemetry + Langfuse（JSONL trace 为 labs 级降级）

## 目录结构

```
apps/agent/
├── pyproject.toml             # uv 项目，依赖与工具配置
├── README.md
├── src/
│   └── agent/
│       ├── llm/                    # 📚 学：多模型抽象层设计
│       │   ├── providers/
│       │   │   ├── deepseek.py     # DeepSeek 接入（主线）
│       │   │   ├── dashscope.py    # 通义千问接入（json_schema 对照）
│       │   │   └── anthropic.py    # Claude 接入（机制对比）
│       │   ├── router.py           # 📚 学：策略模式 - 根据成本/速度路由模型
│       │   ├── fallback.py         # 📚 学：降级链（retryable vs terminal 错误二分）
│       │   └── types.py            # 统一的 LLM 接口类型（Protocol）
│       │
│       ├── rag/                    # 📚 学：RAG 完整流程（阶段三搬入）
│       │   ├── pipeline/
│       │   │   ├── ingestion.py    # 文档摄入（PDF 解析 + 分块）
│       │   │   ├── embedding.py    # 向量化（批量处理 + 重试）
│       │   │   ├── retrieval.py    # 检索（语义 + 关键词混合 + RRF）
│       │   │   └── reranking.py    # 重排序（提升精度）
│       │   ├── chunking/
│       │   │   ├── fixed.py        # 固定大小分块
│       │   │   ├── semantic.py     # 语义分块（按句子/段落）
│       │   │   └── drug_specific.py # 📚 药品说明书专用分块策略
│       │   └── store.py            # 向量存储（pgvector / SQLite 降级双实现）
│       │
│       ├── agent/                  # 📚 学：AI Agent 设计（阶段四搬入）
│       │   ├── loop.py             # 📚 学：ReAct 循环 + 停止条件 + 工具结果回填
│       │   ├── tools/
│       │   │   ├── drug_search.py      # 工具：药品信息检索（只读）
│       │   │   ├── interaction_check.py # 工具：药物相互作用检查（只读）
│       │   │   └── prescription.py     # 工具：处方解读（只读）
│       │   ├── memory/
│       │   │   ├── short_term.py   # 对话历史（滑动窗口）
│       │   │   └── long_term.py    # 用户偏好持久化
│       │   ├── hitl.py             # 📚 学：Human-in-the-Loop 暂停 / 恢复
│       │   └── executor.py         # 工具执行 + 错误处理 + 参数校验
│       │
│       ├── mcp/                    # 📚 学：MCP Server（阶段五搬入）
│       │   ├── server.py           # FastMCP 服务端
│       │   └── skills.py           # 📚 学：Agents Skills 渐进式披露
│       │
│       ├── prompt/                 # 📚 学：Prompt Engineering
│       │   ├── templates/
│       │   │   ├── drug_advisor.py      # 用药顾问 Prompt
│       │   │   ├── prescription_reader.py # 处方解读 Prompt
│       │   │   └── health_qa.py         # 健康问答 Prompt
│       │   └── optimizer.py        # Prompt 版本管理 + A/B 测试
│       │
│       ├── evals/                  # 📚 学：评估体系（阶段六搬入）
│       │   ├── datasets.py         # 测试集管理
│       │   ├── judges.py           # LLM as Judge
│       │   └── ci_gate.py          # 📚 学：评测进 CI（Eval Gate）
│       │
│       └── streaming/              # 📚 学：流式输出核心
│           ├── handler.py          # SSE 处理器（StreamingResponse）
│           └── transformer.py      # 流数据转换
└── tests/
    ├── test_loop.py
    ├── test_retrieval.py
    └── test_tools.py
```

## 与其他服务的边界

| 方向 | 关系 |
|---|---|
| `apps/web` → `apps/agent` | AI 对话流由前端 Route Handler 直接转发到本服务的 `/chat` SSE 端点 |
| `apps/api` → `apps/agent` | 仅在「业务动作触发 AI」时调用内部接口（如处方提交触发相互作用检查）；本服务不反向调用 `apps/api` |
| 共享数据模型 | `Drug` / `Instruction` / `Prescription` 在阶段六之前允许与 `apps/api` 各持一份 Pydantic schema，被 ≥2 个服务复用后再抽共享包 |

## 核心学习路径（对应新主线阶段）

### 阶段三：RAG 系统（首次启动本模块）
```
药品说明书 PDF
  ↓ ingestion.py（解析）
  ↓ chunking/drug_specific.py（分块）
  ↓ embedding.py（向量化，Ollama qwen3-embedding）
  ↓ store.py（pgvector / SQLite 降级）
  ↓ retrieval.py（混合检索 + RRF）
  ↓ reranking.py（重排）
  ↓ LLM 生成答案
```

### 阶段四：Agent 循环
```
用户问题
  ↓ loop.py（ReAct：思考 → 调用工具 → 观察 → 继续/停止）
  ↓ executor.py（校验参数 + 选择工具）
  ↓ tools/*.py（执行工具，只读 / 写操作分离）
  ↓ 观察结果，继续推理或输出
```

### 阶段五：MCP 与多 Agent
```
内部工具 → mcp/server.py（FastMCP 暴露）
  ↓ Claude Code 作为 Host 发现并调用
LangGraph 多智能体会诊（Supervisor 模式）
```

## 关键概念标注

每个文件中遇到以下模式时，使用 `/explain` 深入理解：

- `StreamingResponse` + `async generator` → 流式处理
- `asyncio.TaskGroup` / `Semaphore` → 并发控制
- `Protocol` + `Pydantic` → 接口抽象与运行时校验
- `finish_reason == 'tool_calls'` → 判断「模型停了还是没停」
- `cosine_similarity` → 向量相似度计算
- `@mcp.tool()` → FastMCP 工具声明

## 评估指标（需要能解释清楚）

| 指标 | 含义 | 优化方向 |
|------|------|--------|
| Faithfulness | 答案是否基于检索内容 | 减少幻觉 |
| Answer Relevancy | 答案是否回答了问题 | Prompt 优化 |
| Context Recall | 检索是否覆盖了所需信息 | 分块策略 |
| Latency (TTFT) | 首 Token 时间 | 模型选择 + 缓存 |
