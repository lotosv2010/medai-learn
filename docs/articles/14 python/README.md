# 14 python — 文章归档说明

> 本目录装着《Python 学习路线》系列（33 篇）。全系列共用一个 uv 项目 `labs/python/`，一篇一本 notebook，文章按阶段大纲 `docs/plans/12 python-learning-series-outline.md` 的子阶段归档到五个文件夹。

## 为什么按阶段分文件夹

Python 路线是「0 基础新学」的轨道，按**子阶段**推进：学完一个子阶段、跑完一批实验，才集中写这个子阶段的几篇。所以文章也按子阶段归堆，而不是全部平铺在一个目录里。

**本系列不建 `docs/notes/` 笔记目录**——实验输出（notebook 的实际运行结果）直接就是文章的输入，中间不设笔记这一层。

## 文件夹与篇号对应

| 文件夹 | 篇号 | 主题 |
|--------|------|------|
| `01 基础语法与运行时/` | 01~15 | 工具链、语法、类型注解、标准库、CLI |
| `02 并发与系统编程/` | 16~21 | 线程、进程、asyncio、批量处理管道 |
| `03 Web 后端与数据库/` | 22~27 | FastAPI、SQLAlchemy、Redis、SSE |
| `04 数据处理/` | 28~30 | 爬取、Pandas、可视化 |
| `05 工程化与测试/` | 31~33 | 打包、pytest、logging 与 CI |

## 每个阶段文件夹里放什么

`YYYY-MM-DD-{slug}.md` —— 本子阶段的公众号文章，一篇一个文件。

> 阶段文件夹里**不再放**「本阶段说明」——篇目清单、命名规则与实验映射统一由 `docs/plans/12 python-learning-series-outline.md` 维护，避免同一份信息两处维护、互相过期。

## 写一篇的流程

```
读原理 → 跑实验（labs/python/notebooks/）→ 写文章（本目录对应子阶段文件夹）
```

## 相关文档

- 阶段大纲：`docs/plans/12 python-learning-series-outline.md`（33 篇，篇目清单与 slug 以它为准）
- 实验目录：`labs/python/`（全系列共用一个 uv 项目）
- 系列总索引：`docs/plans/00 frontend-engineering-outline.md`
