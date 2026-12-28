# labs/python：Python 系列学习实验

Python 系列全部文章共用这一个 uv 项目，一篇一本 notebook：学习代码写在 notebook 里，需要独立进程的实验入口放 `scripts/`，不建 `src/` 包。

## 目录

```
notebooks/          一篇一本 notebook，编号同文章（01-toolchain.ipynb、02-syntax-binding.ipynb ...）
scripts/            少数需要独立进程的实验入口（并发、启动 server 等），同样按篇编号
```

## 怎么跑

```powershell
# 在本目录（labs/python）下
uv run jupyter lab
```

打开 `notebooks/` 下对应的 notebook，kernel 选 `.venv`（项目环境自动识别，不需要注册）。

## 依赖原则

- dev 组只保留 `ipykernel` / `jupyterlab` / `mypy` / `ruff`，是全部文章共用的工具链
- 文章用到其他包时现装：`uv add httpx`（运行时）或 `uv add --dev pytest`（开发期），全系列共享
- 工具链基线：`[tool.ruff]` 旧默认规则集 + E501；`[tool.mypy]` 非严格模式，只检查 `scripts/`（notebook 不在 mypy 范围内）

## 要看见的三件事

对应第 01 篇前置准备的「实验入口」：这三条跑通，说明项目环境正常。

| # | 命令 | 期望 |
|---|---|---|
| ① | `uv run python -c "import sys; print(sys.version)"` | `3.13.x` |
| ② | `uv run ruff check scripts notebooks` | `All checks passed!` |
| ③ | `uv run jupyter lab` | 浏览器打开 JupyterLab，能新建 notebook 并运行 |

## 提交前清输出

```powershell
uv run jupyter nbconvert --clear-output --inplace notebooks/*.ipynb
```
