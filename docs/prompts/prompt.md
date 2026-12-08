# prompt

```text
/publish 下面我们规划端运维系列的第18篇文章，具体如下：
{{
## 知识点范围

### 第 18 篇：Kubernetes 前端部署实战：容器化部署/滚动更新与健康检查/HPA 自动扩缩容/故障排查

**副标题**：把前端项目的完整部署流程串起来，以及线上问题排查的基本思路

#### 一、使用与实践

- 为一个前端项目编写完整的 `Deployment` + `Service` + `Ingress` 三件套 YAML，串联本系列 Docker 篇构建的镜像
- 配置 `readinessProbe`/`livenessProbe` 健康检查，观察探针失败时 Pod 的状态变化
- `kubectl rollout status`/`kubectl rollout undo` 观察和回滚一次滚动更新
- 配置 `HorizontalPodAutoscaler`（HPA）基于 CPU 使用率自动扩缩容
- 医院 HIS 系统场景：前端应用更新版本时如何做到用户无感知的滚动更新，流量高峰期自动扩容应对负载

#### 二、设计与原理

- **滚动更新（Rolling Update）机制**（重点）：Deployment 更新镜像版本时，默认策略是滚动更新——按配置的步长（`maxSurge`/`maxUnavailable`）逐步创建新版本 Pod、逐步终止旧版本 Pod，整个过程始终保持一定数量的可用 Pod 在线，不会出现"全部旧 Pod 同时下线导致服务中断"的情况——这是"部署新版本不影响线上用户访问"这一诉求在 Kubernetes 层面的标准解法；如果新版本上线后发现问题，`kubectl rollout undo` 能快速回滚到上一个版本，Kubernetes 内部记录了 Deployment 的历史版本信息支撑这个回滚能力
- **健康检查探针的两种类型与区别**（重点）：`readinessProbe`（就绪探针）判断 Pod 是否"准备好接收流量"，探测失败时 Pod 会被从 Service 的负载均衡后端列表中临时移除（但不会被重启），常用于应用启动后有一段初始化时间（如预热缓存、建立数据库连接池）的场景，避免流量打到还没准备好的实例上；`livenessProbe`（存活探针）判断 Pod 是否"仍然存活正常"，探测失败会触发 Pod 被杀掉重启，用于应对"进程存活但业务逻辑已经死锁/卡死无响应"这类僵死状态——混淆这两种探针的用途是常见的配置误区，比如误把 `livenessProbe` 配置成检测一个依赖数据库的接口，数据库短暂波动时会导致大量 Pod 被无谓重启，反而加剧故障
- **滚动更新与就绪探针的配合**：滚动更新过程中，Kubernetes 判断"新 Pod 是否可以开始接收流量、旧 Pod 是否可以被终止"依赖的正是就绪探针的状态——如果没有正确配置就绪探针，Kubernetes 可能会把流量过早导向一个容器进程已经启动但应用逻辑还没完全初始化好的新 Pod，导致滚动更新期间出现短暂的请求失败，这是"配置了滚动更新但发布时仍有零星报错"的常见原因
- **HPA 自动扩缩容原理**：HPA 持续从 Metrics Server 获取 Pod 的资源使用指标（默认是 CPU/内存使用率，也可以扩展为自定义指标如 QPS），当实际使用率超过配置的目标阈值时自动增加副本数，负载降低后自动缩减副本数——这套自动化能力建立在前面篇章的基础之上：HPA 调整的是 Deployment 管理的副本数量（依赖声明式控制器模式），扩容出的新 Pod 要靠就绪探针判断何时能接收流量，多个副本之间的流量分发靠 Service 的负载均衡机制
- **前端项目部署实战的完整链路**：本地开发的前端项目代码 → Jenkins Pipeline（14-15 篇）检出代码并执行 lint/测试/构建 → 用 Dockerfile 多阶段构建（10-11 篇）打包成一个精简的生产镜像并推送到镜像仓库 → Kubernetes Deployment 引用该镜像版本创建 Pod → Service 提供稳定访问入口 → Ingress（17 篇）把外部域名请求路由到该 Service——这条链路把本系列前面所有篇章串成了一个完整的"代码提交到用户访问"的工程闭环
- **故障排查基本思路**：Pod 处于 `Pending` 状态通常是调度失败（资源不足或没有匹配的节点），需要 `kubectl describe pod` 查看 Events 里的调度失败原因；Pod 处于 `CrashLoopBackOff` 意味着容器反复启动后立即退出，需要 `kubectl logs --previous` 查看上一次崩溃前的日志定位应用层面的错误；Pod 状态正常但访问不通，则回到 Service 的 selector 标签是否与 Pod 标签匹配、Ingress 规则是否正确这条链路逐层排查——这套排查顺序本质是"先看资源对象状态是否符合期望，再看网络链路是否通"的分层思路，与 09 篇 Linux 网络排查的分层思想是同一套方法论在不同层级的应用

#### 三、配置解析

1. Kubernetes 官方文档 *Performing a Rolling Update* — 滚动更新策略配置与回滚操作
2. Kubernetes 官方文档 *Configure Liveness, Readiness and Startup Probes* — 三种探针的配置字段与行为差异
3. Kubernetes 官方文档 *Horizontal Pod Autoscaling* — HPA 的工作原理与配置方式

#### 四、实践演示与验证

给一个前端应用的 Deployment 配置滚动更新策略和就绪/存活探针，先部署 v1 版本验证正常访问；修改镜像版本为 v2 并 `kubectl apply`，用 `kubectl get pods -w` 观察滚动更新过程中新旧 Pod 交替的完整过程，确认更新期间持续请求没有失败；故意让 v2 版本的健康检查接口返回失败，观察 Kubernetes 是否正确识别并阻止有问题的新版本完全替换旧版本（配合 `maxUnavailable` 配置观察效果）；用 `kubectl rollout undo` 回滚到 v1，验证回滚过程同样是滚动进行。

#### 五、参考
- https://kubernetes.io/docs/tutorials/kubernetes-basics/update/update-intro/
- https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/
- https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/

**面试核心问**：
- 滚动更新是怎么做到发布过程中不中断服务的？
- `readinessProbe` 和 `livenessProbe` 的区别是什么？配置错误分别会导致什么问题？
- HPA 自动扩缩容依赖哪些前置机制才能正常工作？
- Pod 处于 `CrashLoopBackOff` 状态，你会怎么一步步排查？

---

## 已有笔记

- @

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
