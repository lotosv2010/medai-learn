# prompt

```text
/publish 下面我们规划端运维系列的第12篇文章，具体如下：
{{
## 知识点范围

### 第 12 篇：Nginx 核心与反向代理配置：master-worker 进程模型/配置文件结构/反向代理与负载均衡实操

**副标题**：为什么 Nginx 能用少量进程扛住海量并发连接，以及怎么把它配置成流量入口

#### 一、使用与实践

- `nginx -t` 检查配置文件语法，`nginx -s reload` 不中断服务的情况下重新加载配置
- 编写最简 `server` 块配置一个静态站点，配置 `location` 块处理不同路径的请求
- `proxy_pass` 配置反向代理，把请求转发到后端的 Node.js 服务
- `upstream` 块配置多个后端实例，`ps aux | grep nginx` 观察 master/worker 进程数量
- 医院 HIS 系统场景：Nginx 作为统一入口，把 `/api/*` 路径的请求反代到后端 Node.js 服务，其余路径返回前端静态资源

#### 二、设计与原理

- **master-worker 进程模型**（重点）：Nginx 启动后有一个 master 进程负责读取配置、管理 worker 进程的生命周期（不直接处理请求），以及若干个 worker 进程真正处理网络请求——worker 进程数量通常配置为等于 CPU 核心数（`worker_processes auto;`），每个 worker 是单线程的事件循环，通过操作系统的 I/O 多路复用机制（Linux 下是 `epoll`）同时监听大量连接的事件，一个 worker 能用非阻塞的方式并发处理数千甚至上万个连接——这是"Nginx 用远少于 Apache 传统模型（每个连接一个进程/线程）的进程数量却能支撑更高并发"的核心原因
- **`nginx -s reload` 的热更新机制**：收到 reload 信号后，master 进程重新读取并校验配置文件，如果校验通过就启动一批新的 worker 进程（用新配置），同时给旧的 worker 进程发送信号让它们不再接受新连接，处理完当前已有的连接后再退出——这个"新旧 worker 交替"的过程实现了配置更新时不丢失正在处理的请求，是生产环境修改配置后能做到"零停机重载"的关键设计
- **配置文件的层级结构**：Nginx 配置由 `http` 块（全局 HTTP 相关配置）→ `server` 块（对应一个虚拟主机，通过 `server_name` 匹配域名）→ `location` 块（对应一类 URL 路径规则）逐层嵌套，子级配置项默认继承父级，也可以覆盖——`location` 的匹配规则有精确匹配（`=`）、正则匹配（`~`/`~*`）、前缀匹配等多种，且存在优先级顺序（不是简单按配置文件里出现的顺序匹配），这是"明明配置了一个 location 规则却没生效，因为被另一个优先级更高的规则先匹配了"这类问题的原因
- **`proxy_pass` 反向代理的请求头处理**：Nginx 把请求转发给后端时，默认后端看到的 `Host` 头、客户端 IP 等信息可能已经失真（后端看到的连接来源 IP 是 Nginx 自己，不是真实客户端）——需要显式配置 `proxy_set_header X-Real-IP $remote_addr;`、`proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;` 等指令，把真实客户端信息通过约定的请求头传递给后端，后端应用需要读取这些头而不是直接用连接层面的 IP 信息——这是"后端日志里记录的用户 IP 全部显示成 Nginx 所在服务器的 IP"这个高频问题的根源
- **`upstream` 与负载均衡策略**：`upstream` 块定义一组后端服务器地址，默认策略是加权轮询（可以用 `weight` 指定权重比例），此外还支持 `ip_hash`（同一客户端 IP 固定分配到同一台后端，用于需要会话保持的场景）、`least_conn`（优先分配给当前连接数最少的后端）——这几种策略与网络原理系列反向代理篇讲的负载均衡算法原理一一对应，本篇聚焦"在 Nginx 配置里具体怎么写这几种策略"

#### 三、配置解析

1. Nginx 官方文档 *Nginx Architecture* — master/worker 进程模型与事件驱动机制说明
2. Nginx 官方文档 `ngx_http_core_module` — `server`/`location` 块的匹配规则与优先级
3. Nginx 官方文档 `ngx_http_upstream_module` — 负载均衡策略配置项

#### 四、实践演示与验证

配置一个 Nginx 反向代理，后端启动两个不同端口的简单 HTTP 服务（分别返回不同的标识字符串），`upstream` 块加入这两个实例，用默认轮询策略连续发起多次请求，观察响应交替来自两个后端；改用 `ip_hash` 策略后从同一个客户端连续请求，验证请求始终落在同一个后端实例上；修改配置后执行 `nginx -s reload`，在持续请求的同时观察是否有请求失败，验证热更新不中断服务。

#### 五、参考
- https://nginx.org/en/docs/
- https://nginx.org/en/docs/http/ngx_http_core_module.html
- https://nginx.org/en/docs/http/ngx_http_upstream_module.html

**面试核心问**：
- Nginx 的 master-worker 进程模型是怎么支撑高并发的？和传统的每连接一个进程/线程模型相比优势在哪？
- `nginx -s reload` 是怎么做到不中断现有连接的情况下更新配置的？
- `location` 块的匹配优先级规则是怎样的？
- 反向代理场景下，为什么后端应用看到的客户端 IP 会失真？怎么正确获取真实客户端 IP？

---

## 已有笔记

- @docs\notes\12 ops\03  Nginx\01 Nginx.md

## plans 地址

- @docs\plans\10 frontend-ops-series-outline.md

## 规则

- 笔记只关注 @docs\notes\12 ops 目录下的，其他目录禁止自行读取
- 补全内容（保留原有内容，只增不删），保留图片，一些知识点的说明图片可以从网络上获取，尽量使用图片加以说明，这样跟容易学习和理解
- 将整理后的内容生成公众号文章，输出到 @docs\articles\12 ops
- 文章结构：先出大纲等我确认，再逐节写作
}}
，注意⚠️：
- 本系列 适用于 5-10年的开发者，想要系统性的学习，并且想要完全掌握 前端运维 相关 的开发者。
- 保留笔记完整代码和图片，一些笔记中没有的配图从网络上搜索。
- 样式格式保持一致和这篇@docs\articles\12 ops\2026-11-18-linux-basics-fhs-inode-and-permissions.md，不读我没要求到的文件；
- 可以根据你的经验和最佳实践查漏补缺；主线要明确清晰；每个知识点都要由浅入深的彻底讲透，讲明白。

```


```text
 /publish 根据大纲@docs\roadmap\ai-phase-03-context-engineering-outline.md 和学习路线@docs\roadmap\ai-agent-learning-roadmap.md，规划第三阶段第4篇文章(第 04 篇：记忆系统：跨会话长期记忆)，公众号不支持 mermaid，直接从网络上搜索图片，案例代码不需要太复杂，只要简短讲解清楚就行，参考@labs\phase2-api\02-sse-server, 先讲概念-再讲应用-再讲原理-再写案例代码-再讲扩展-再总结-再面试-再参考 按照这条主线规划文章
```
