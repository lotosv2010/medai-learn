# Kubernetes 前端部署实战全解：滚动更新、健康检查、HPA 扩缩容与故障排查（面试收藏级）

> **副标题**：把前端项目的完整部署流程串起来，以及线上问题排查的基本思路

> 面试官问你：「你们发新版本，怎么保证用户在刷页面的时候一点感知都没有？门诊高峰流量翻十倍，机器扛不住了你靠什么撑？线上有个 Pod 一直 CrashLoopBackOff，你上去第一步敲什么命令？」你盯着屏幕，第一句能答，后三句全卡壳了。这三个问题的答案，其实指向同一个东西：**前 17 篇把零件都造好了——Linux 是地基、Docker 是打包、Nginx 是网关、Jenkins 是流水线、Kubernetes 是编排——但零件不等于一台能上路的车**。这篇文章要做的，就是把零件装成车，然后回答「车怎么平稳换挡、怎么在坡上自动加油、抛锚了怎么修」这三个问题。

---

## 这篇文章解决什么问题

这是「前端运维深度拆解」系列的**最后一篇**，也是收官的一篇。前面 17 篇铺好了从操作系统到容器编排的整条链路，但有一个问题始终悬着：**学完了这些，怎么把它们连起来，真正把一个前端项目部署上线、稳定地更新、从容地应对流量？**

这篇要回答的，正是收官的四个问题：

- 一个前端项目，从代码提交到用户访问，**完整的链路长什么样**？前面学的 Jenkins、Docker、Kubernetes 是怎么一环扣一环串起来的？
- 发新版本的时候，**怎么让用户无感知**？滚动更新到底是怎么"滚"的，凭什么发布过程不中断服务？
- Kubernetes 怎么判断一个 Pod **"活着"还是"准备好了"**？就绪探针和存活探针到底有什么区别，配错了会出什么事？
- 流量高峰来了，**怎么让系统自己扩容**？出了故障，**按什么顺序排查**？

全篇一条主线，按"**先串链路、再讲发布、再讲健康、再讲扩容、最后排查**"的顺序推进：

> **完整链路串起来（代码到用户访问的闭环）→ 怎么发布不中断（滚动更新）→ 发布凭什么判断新 Pod 就绪（健康检查探针）→ 探针怎么配合滚动更新（不配就零星报错）→ 流量高峰怎么办（HPA 扩缩容）→ 出问题怎么查（故障排查分层思路）**

每一章回答一个"为什么"，命令和 YAML 只是把答案落到手上的工具。读完你会得到两样东西：一张能串起全系列的完整链路图，以及四份能直接拿去面试的分层答案。

---

## 🔗 先串起来：一个前端项目的完整部署链路

### 从"代码提交"到"用户访问"，中间发生了什么

在进入滚动更新、健康检查这些具体机制之前，先把整条链路立在脑子里。这不是新知识，而是把前面所有篇章**串成一环**——这一步做到了，你才知道这一篇讲的每样东西，是装在哪一环上的。

一个医院 HIS 前端项目的代码，从提交到被用户访问，完整链路是这样的：

```text
本地开发的前端项目代码
   ↓ 提交到 Git 仓库
Jenkins Pipeline（第 14-15 篇）
   → 检出代码，执行 lint / typecheck / 单元测试 / 构建
Dockerfile 多阶段构建（第 10-11 篇）
   → 打出一个精简的生产镜像，推送到镜像仓库
Kubernetes Deployment（第 16 篇）
   → 引用这个镜像版本，创建出对应数量的 Pod
Service（第 16 篇）
   → 给这组 Pod 提供一个稳定的集群内访问入口
Ingress（第 17 篇）
   → 把外部域名请求按规则路由到这个 Service
   ↓
用户通过浏览器访问到 HIS 前端
```

这条链路里，每一环都是前面某一篇的主题，而把它们串起来的"胶水"是同一件事：**每一环的产出，都是下一环的输入**。Jenkins 的产出是"构建好的代码"，Docker 的产出是"可部署的镜像"，Kubernetes 的产出是"跑起来的 Pod"，Service 和 Ingress 的产出是"能被访问到的服务"。理解了这条链路的首尾相接，你就理解了为什么这个系列要按照"Linux → Docker → Nginx → Jenkins → Kubernetes"的顺序排——它是从地基到屋顶的自然依赖关系，不是随意堆叠。

### 这一篇装在哪一环上

这条链路搭起来之后，剩下的问题就集中在这篇要讲的几个点上：

- **链路里"镜像版本"会变**（每次发新版都会打出新镜像）——这是**滚动更新**要处理的问题；
- **链路里"Pod 是否可用"需要被判断**（新 Pod 拉起来 ≠ 能接流量）——这是**健康检查探针**要处理的问题；
- **链路里"Pod 数量"需要跟着流量走**（高峰多、低谷少）——这是 **HPA** 要处理的问题；
- **链路里任何一环出错都需要定位**（Pod 起不来、访问不通）——这是**故障排查**要处理的问题。

下面四章，就一个一个讲透。

---

## 🔄 滚动更新：发布新版本怎么做到用户无感知

### 两种更新策略：Recreate 先删后建，Rolling Update 逐步替换

先从一个最朴素的问题开始：Deployment 管理的 3 个 Pod 跑的是镜像 `his-web:v1`，现在要发新版本，换成 `his-web:v2`，这 3 个 Pod 该怎么换成新的？

最简单的办法是**先全部删掉，再全部重建**——这叫 **Recreate（重建）** 策略。它的缺点是显而易见的：删掉旧 Pod 到建起新 Pod 之间，有一段**所有 Pod 都不存在**的真空期，这段时间服务完全不可用。对于一个医院挂号系统来说，这意味着发布的那几秒钟，用户点"挂号"直接报错。

Kubernetes 默认的做法不是这个，而是 **Rolling Update（滚动更新）**：不一次性替换全部 Pod，而是**按一定步长，逐步创建新版本 Pod、逐步终止旧版本 Pod**。整个过程里，始终有足够数量的 Pod 在线，不会出现"全部旧 Pod 同时下线"的中断窗口。

下图是 Kubernetes 官方教程里滚动更新的示意——更新不是"一刀切"，而是旧 Pod 一个个退场、新 Pod 一个个接替：

![Kubernetes 官方教程中滚动更新初始状态的示意：几个旧版本 Pod 全部在线，用户流量仍由旧版本 Pod 承载](assets/module_06_rollingupdates1.png)

两种策略的对比，一句话就能记住：**Recreate 是"先停机再上线"，Rolling Update 是"边替换边服务"**。除非你的应用明确不能同时跑两个版本（比如有严格的数据库 schema 变更、新旧版本不能共存），否则生产环境都应该用 Rolling Update——这也是 Deployment 的**默认**策略。

### 两个步长参数：maxSurge 和 maxUnavailable

滚动更新"滚"的节奏，由两个参数控制，这两个参数是理解滚动更新的关键，也是面试里容易被追问细节的地方。它们定义在 Deployment 的 `strategy` 字段里：

```yaml
spec:
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1          # 更新期间，最多允许超出期望副本数多少个 Pod
      maxUnavailable: 1    # 更新期间，最多允许多少个 Pod 处于不可用状态
```

两个参数分别管"多出来的"和"少掉的"：

- **`maxSurge`（最大激增）**：更新过程中，集群里 Pod 的总数，最多可以比期望副本数**多**多少个。比如期望 3 个副本，`maxSurge: 1` 表示更新时最多可以同时存在 4 个 Pod（3 旧 + 1 新）。这个"多出来的"名额，就是用来**先建新 Pod 再删旧 Pod** 的——新 Pod 先顶上来，旧 Pod 再退下去。
- **`maxUnavailable`（最大不可用）**：更新过程中，最多允许有多少个 Pod 处于"不可用"状态。比如 `maxUnavailable: 1` 表示更新时最多只允许 1 个 Pod 不在服务，另外 2 个必须始终在线。这个值决定了"更新期间服务的底线"——它越小，更新越平稳，但更新速度越慢。

拿"期望 3 个副本、`maxSurge: 1`、`maxUnavailable: 1`"来算一笔账，看看一次滚动更新是怎么"滚"的：

1. 初始：3 个 `v1` Pod 在线。
2. 第一步：先建 1 个 `v2` Pod（总数变成 4，surge 了 1 个，符合 `maxSurge: 1`）。
3. 第二步：等这个 `v2` Pod 就绪后，删掉 1 个 `v1` Pod（总数回到 3，过程中最多只少过 0 个，符合 `maxUnavailable: 1`）。
4. 重复上述"建新删旧"，直到 3 个 Pod 全部变成 `v2`。

整个过程中，**任何时刻在线的 Pod 都不少于 2 个**，服务从未中断。这就是"发布不停服"的账本——它不是什么魔法，就是"每次只动一部分、始终保持底线数量在线"这个朴素的策略。

这两个参数的取值还可以是百分比（如 `maxUnavailable: 25%`），此时按期望副本数的比例换算。理解了"多出来的名额用来建新、少掉的名额是服务底线"这两句话，这两个参数就彻底吃透了。

### ReplicaSet 版本管理：回滚能力的来源

滚动更新还有一个隐藏能力：**快速回滚**。发了 `v2` 发现问题，一条命令就能退回 `v1`。这个能力是怎么来的？答案是 Deployment 底层的一个机制——**ReplicaSet 的版本管理**。

前面第 16 篇讲控制器模式时提过 Deployment 管副本，但没有展开一个细节：**Deployment 每做一次更新，并不是直接改现有 Pod，而是创建一个新的 ReplicaSet 来管理新版本的 Pod**。于是：

- 第一次部署 `v1`：创建 ReplicaSet A（管理 3 个 `v1` Pod）。
- 更新到 `v2`：创建 ReplicaSet B（管理 `v2` Pod），滚动更新就是"把 Pod 从 A 逐渐迁到 B"——B 的 Pod 数从 0 涨到 3，A 的 Pod 数从 3 降到 0。
- 更新完成后：A 还在（只是 Pod 数变成了 0），B 是当前版本。

**旧的 ReplicaSet 没有被删除，而是被保留了下来**，它们就是 Deployment 的"历史版本"。回滚时，Kubernetes 只需要把 Pod 数"从 B 迁回 A"，就能回到上一个版本——因为 A 管理的那个旧版本 Pod 的完整定义（镜像、配置）都还在。当然，保留不是无限的：Deployment 的 `revisionHistoryLimit` 字段默认保留**最近 10 个**历史版本，超过的旧 ReplicaSet 会被清理，所以不是每发一次版本就永久多一份存档。

官方教程的图展示的正是这个过程——新旧两个 ReplicaSet 在滚动更新中此消彼长：

![Kubernetes 官方教程中滚动更新过程的示意：旧版本 ReplicaSet 管理的 Pod 逐渐减少，新版本 ReplicaSet 管理的 Pod 逐渐增多，两个 ReplicaSet 此消彼长](assets/module_06_rollingupdates2.png)

### rollout 命令：观察、追溯、回滚

配合这套机制，`kubectl rollout` 提供了一组命令来观察和操作滚动更新：

```bash
kubectl rollout status deployment/his-web    # 实时观察滚动更新的进度，直到完成
kubectl rollout history deployment/his-web   # 查看这个 Deployment 的历史版本列表
kubectl rollout undo deployment/his-web      # 回滚到上一个版本
kubectl rollout undo deployment/his-web --to-revision=2   # 回滚到指定的历史版本
```

`rollout status` 会阻塞式地输出"等待更新完成"的进度，适合在发布脚本里用来确认"新版本真的完全上线了"；`rollout history` 列出历史版本（每个版本对应一个 ReplicaSet）；`rollout undo` 就是"把 Pod 迁回上一个 ReplicaSet"，回滚过程**同样是滚动进行的**，不会因为回滚而停机。

到这里，"滚动更新怎么做、靠什么回滚"就讲透了。但还缺一块拼图：**Kubernetes 怎么知道一个刚建出来的 `v2` Pod"可以开始接流量了"？** 这就是下一章健康检查探针要回答的问题——它是滚动更新每一步"建新删旧"时，判断"能不能删、能不能接"的依据。

> 💬 **面试官**：滚动更新是怎么做到发布过程中不中断服务的？
>
> ✅ **标准答案**：滚动更新是 Deployment 的默认更新策略，它不一次性替换全部 Pod，而是按 `maxSurge`（最多超出期望副本数多少个）和 `maxUnavailable`（最多允许多少个 Pod 不可用）两个步长参数，逐步创建新版本 Pod、逐步终止旧版本 Pod，整个过程始终保证一定数量的 Pod 在线，不会出现"全部旧 Pod 同时下线"的中断窗口。对比之下，Recreate 策略是先删后建，中间有一段所有 Pod 都不存在的真空期，服务会中断。
>
> 🎁 **加分答案**：能补一句"滚动更新的回滚能力来自 ReplicaSet 的版本管理——Deployment 每次更新创建一个新 ReplicaSet 并保留旧的，回滚就是把 Pod 迁回上一个 ReplicaSet，所以 `kubectl rollout undo` 也是滚动进行、不停机"。再举一个 HIS 挂号高峰不停服的例子，说明你理解的是"逐步替换 + 保持底线在线"这套机制，而不只是背"滚动更新"四个字。

---

## 🩺 健康检查探针：K8s 凭什么判断 Pod「活着」还是「准备好了」

### 为什么需要探针：容器进程活着 ≠ 应用可用

理解了滚动更新之后，一个更底层的问题浮出来了：**Kubernetes 怎么知道一个 Pod 能不能用？**

最朴素的答案是"看容器进程还在不在"——进程在，Pod 就是好的。但这个判断太粗糙了，有两个它抓不住的典型场景：

- **进程起来了，但应用还没准备好**：容器启动、进程跑起来了，但应用内部还在做初始化——比如 Java 应用在预热、Node 应用在建立数据库连接池、缓存还没加载完。这时候进程是活的，但**此刻给它发请求，它会报错或者超时**。
- **进程活着，但应用已经"僵死"了**：进程没有被 kill，但业务逻辑死锁了、事件循环卡死了，所有请求都得不到响应。这时候进程状态是 Running，但**应用实际上已经不可用**。

这两个场景，光看"进程在不在"是抓不到的。于是 Kubernetes 引入了**健康检查探针（Probe）**：不满足于"进程活着"，而是主动去探测"应用到底还能不能干活"。探针有三种，其中两种是这个系列的绝对重点——**就绪探针**和**存活探针**，第三种是它们的补充。

### readinessProbe：判断「能不能接流量」

**就绪探针（readinessProbe）** 回答的问题是：**这个 Pod 准备好接收流量了吗？**

它的探测结果直接影响一个东西：Pod 是否在 Service 的负载均衡后端列表里。

- 就绪探针**成功**：Pod 被认为是"就绪"的，被加入 Service 的后端列表，开始接收转发过来的流量。
- 就绪探针**失败**：Pod 被**临时从 Service 的后端列表移除**，不再接收流量——但注意，**Pod 本身不会被重启**，它继续运行，只是"不接客"了。

这个设计正好对应上面说的第一个场景：应用启动后有一段初始化时间。就绪探针的作用，就是在这段时间里"挡住流量"，等应用真正准备好了，再把 Pod 放进负载均衡池。所以它特别适合"启动后要预热缓存、建立数据库连接池"这类需要一段初始化时间的应用。

一句话记住：**readinessProbe 管的是"进不进负载均衡池"，失败就摘下来，不重启**。

### livenessProbe：判断「还活着吗」

**存活探针（livenessProbe）** 回答的问题是：**这个 Pod 还正常活着吗？**

它对应的是上面说的第二个场景——进程没死，但应用僵死了。

- 存活探针**成功**：Pod 被认为"还活着"，一切照常。
- 存活探针**失败**：Kubernetes 判断这个容器"虽然进程还在，但已经不可救药了"，于是**杀掉这个容器并重启它**。

重启之后，容器进程重新启动，如果应用只是"偶然死锁"，重启往往就能恢复。所以存活探针是应对"进程存活但业务逻辑死锁/卡死无响应"这类僵死状态的手段——它用"重启"来从僵死中恢复。

一句话记住：**livenessProbe 管的是"要不要重启"，失败就杀 Pod 重启**。

### 两者的核心区别：一张表看清

这两个探针名字像、配置格式也几乎一样，是本章最容易混淆的地方。用一张表把它们的关键差异钉死：

| 对比维度 | readinessProbe（就绪探针） | livenessProbe（存活探针） |
|---|---|---|
| 回答的问题 | Pod 准备好接收流量了吗？ | Pod 还正常活着吗？ |
| 失败后的动作 | 从 Service 后端列表移除（不重启） | 杀掉容器并重启 |
| 对应场景 | 启动预热、连接池建立等初始化期 | 进程存活但逻辑死锁/卡死的僵死状态 |
| 本质 | 控制"进不进流量池" | 控制"要不要重启" |

这张表背下来，两个探针就分清了。

### 最常见的配置误区：把 liveness 配成依赖数据库的接口

两个探针容易混淆，而混淆的代价可能是**放大故障**。最经典的误区是这样的：

有人为了"省事"，把 `livenessProbe` 配置成一个**依赖数据库的接口**——比如探测 `/health/db`，这个接口内部要连数据库做一次查询。平时没问题，可一旦**数据库短暂波动**（慢了几秒、或者抖动了一下）：

- 数据库抖动 → 接口探测失败 → livenessProbe 判定 Pod 不活了 → **杀掉 Pod 重启**。
- 重启后，新 Pod 起来，一探测还是失败（因为数据库还没恢复）→ **又被杀**。
- 于是数据库只是"抖动了一下"，结果**一大批 Pod 被连环重启**，重启本身又消耗资源、又产生新连接压力，反而**加剧了故障**。

这个误区的根源，是**混淆了"依赖不可用"和"应用自己坏了"**。数据库短暂不可用，是"外部依赖问题"，不是"应用僵死了"——它不该触发重启，重启也解决不了它。正确的做法是：**livenessProbe 应该只探测应用自己**（比如探测一个不依赖外部、只返回"我还活着"的轻量接口，或者直接探进程），而把"依赖数据库的接口"这类检查放在 readinessProbe 里——这样数据库抖动时，Pod 只是"暂时不接流量"（从负载均衡池摘除），等数据库恢复就自动加回来，而不是被连环重启。

这一条是生产环境的真实教训，也是面试里"配置错误分别会导致什么问题"这个追问的高分答案。

### 补一个容易漏的：startupProbe 第三种探针

除了上面两个，还有第三种探针 **startupProbe（启动探针）**，它是为"启动特别慢"的应用准备的。

它的作用：**在应用启动阶段，专门负责判断"启动完成了没有"**。在 startupProbe 成功之前，**readinessProbe 和 livenessProbe 都不会执行**（被挂起）；startupProbe 成功后，才轮到那两位接手。

为什么要单独搞一个启动探针？考虑一个启动很慢的遗留应用（比如要 60 秒才能完成初始化）。如果你只配了 livenessProbe，而且给它一个比较紧的阈值（比如 `failureThreshold: 3` 失败 3 次就重启），那么应用启动的这 60 秒里，livenessProbe 早就因为"探测失败"把它杀了重启——**一个本来能正常起来的应用，被 liveness 误杀了**。

解决办法有两个：要么把 livenessProbe 的 `initialDelaySeconds`（首次探测前的延迟）调得很大，要么**用 startupProbe**。startupProbe 的语义更清晰：它专门保护"启动慢"这个窗口期，你给它一个足够宽松的阈值（比如允许失败 30 次），启动期间由它兜底，等它成功、应用就绪后，liveness 和 readiness 再以正常的严格阈值接管。**慢启动应用 + startupProbe**，是比"把 initialDelaySeconds 调大"更干净、意图更明确的配置方式。

### 三种探测方式：httpGet / tcpSocket / exec

三种探针（readiness/liveness/startup）的"探测动作"本身，有同样的三种实现方式，按适用场景选：

| 探测方式 | 怎么做 | 适用场景 |
|---|---|---|
| `httpGet` | 向容器的某个 HTTP 路径发 GET 请求，2xx/3xx 算成功 | Web 应用最常用，探测一个 `/healthz` 健康接口 |
| `tcpSocket` | 尝试建立 TCP 连接，连得上算成功 | 非 HTTP 服务（数据库、缓存等），探端口通不通 |
| `exec` | 在容器内执行一条命令，退出码 0 算成功 | 需要自定义逻辑判断（如检查某个文件是否存在） |

对前端应用（或前端反代的 Node 服务）来说，`httpGet` 是最自然的选择——探测一个轻量的健康接口即可。

### 一个完整的探针配置示例

把上面讲的落到一份 YAML 里。这是一个 HIS 前端应用的 Deployment 里，配了 startup、readiness、liveness 三个探针的完整示例（前端用 Nginx 承载，探测 `/healthz` 健康接口）：

```yaml
spec:
  containers:
  - name: his-web
    image: his-web:v1
    ports:
    - containerPort: 80
    startupProbe:                        # 启动探针：保护慢启动窗口
      httpGet:
        path: /healthz
        port: 80
      failureThreshold: 30               # 最多失败 30 次（宽松，等它慢慢启动）
      periodSeconds: 10                  # 每 10 秒探一次
    readinessProbe:                      # 就绪探针：决定进不进流量池
      httpGet:
        path: /healthz
        port: 80
      initialDelaySeconds: 5             # 启动后延迟 5 秒开始探
      periodSeconds: 5                   # 每 5 秒探一次
      failureThreshold: 3                # 连续失败 3 次，判为"未就绪"，摘出流量池
    livenessProbe:                       # 存活探针：决定要不要重启
      httpGet:
        path: /healthz
        port: 80
      initialDelaySeconds: 15            # 启动后延迟 15 秒开始探（等就绪探针先跑起来）
      periodSeconds: 10                  # 每 10 秒探一次
      failureThreshold: 3                # 连续失败 3 次，杀掉重启
```

几个关键字段快速过一遍：

- `initialDelaySeconds`：容器启动后，延迟多久才开始第一次探测。给应用一个初始化的缓冲时间。
- `periodSeconds`：探测的间隔频率。
- `failureThreshold`：连续失败多少次，才判定为"失败"。它是**防抖**——避免一次偶发抖动就触发摘除或重启。
- `timeoutSeconds`：单次探测的超时时间（示例里省略了，默认 1 秒）。

配置时最容易犯的两个错：一是**没有配 `initialDelaySeconds` 或配得太小**，导致应用还没起来就被判失败；二是**把 liveness 的阈值配得比 readiness 更紧**，导致应用在 readiness 还没判定就绪时，先被 liveness 杀了。

> 💬 **面试官**：readinessProbe 和 livenessProbe 的区别是什么？配置错误分别会导致什么问题？
>
> ✅ **标准答案**：readinessProbe（就绪探针）判断 Pod 是否准备好接收流量，失败时把 Pod 从 Service 的负载均衡后端列表移除但**不重启**，用于启动预热等初始化场景；livenessProbe（存活探针）判断 Pod 是否还正常活着，失败时**杀掉容器重启**，用于进程存活但逻辑死锁/卡死的僵死场景。配置错误的典型后果：把 livenessProbe 配成依赖数据库的接口，数据库短暂波动会导致大量 Pod 被无谓连环重启，反而加剧故障；不配 readinessProbe（或配错），流量会过早打到还没初始化好的 Pod，导致启动期或发布期出现请求失败。
>
> 🎁 **加分答案**：能补一句"第三个 startupProbe 专门保护慢启动应用——它成功前 readiness/liveness 都不执行，避免启动慢的应用被 liveness 误杀"。再补一句"三种探测方式 httpGet/tcpSocket/exec 分别对应 Web 应用、非 HTTP 服务、自定义逻辑判断"，说明你不只背了两个词，而是把这套机制完整吃透了。

---

## 🔗 滚动更新与就绪探针的配合：为什么「配了滚动更新还有零星报错」

### 就绪探针是滚动更新的「红绿灯」

上一章讲了探针，这一章回到滚动更新，看一个容易被忽略的**联动关系**。这正是"配置了滚动更新，但发布时还是有零星报错"的头号原因。

回顾滚动更新的步骤：第一步"建新 Pod"，第二步"等新 Pod 就绪后，删旧 Pod"。这里有个关键词——**"就绪"**。Kubernetes 凭什么判断新 Pod"就绪了、可以开始接流量了"？凭什么判断旧 Pod"可以被安全终止了"？

答案就是**就绪探针**。就绪探针在滚动更新里扮演的角色，是一盏红绿灯：

- 新 Pod 的 readinessProbe **失败**（还没就绪）→ 红灯：这个 Pod 不进 Service 流量池，旧 Pod 也不会被终止。
- 新 Pod 的 readinessProbe **成功**（就绪了）→ 绿灯：新 Pod 进流量池、开始接流量，旧 Pod 才被逐步终止。

所以滚动更新"平稳不报错"的前提，是**新 Pod 真正准备好了才接流量**。而这个"准备好了"的判断，完全依赖就绪探针。

### 没配 readinessProbe 的后果：发布期零星 5xx

反过来，如果**没有正确配置就绪探针**，会发生什么？

Kubernetes 有一个默认行为：如果 Pod 没有定义 readinessProbe，那它会被认为"容器一启动就就绪"。这意味着，一个新 Pod 的容器进程刚起来——**哪怕应用内部还在做初始化、还没真正能处理请求**——Kubernetes 就把它放进了 Service 的流量池，开始给它转发流量。

于是滚动更新时就会出现这一幕：新 Pod 进程起来了、被判定"就绪"、开始接流量，但应用内部连接池还没建好、缓存还没加载完——**打到这个 Pod 的请求，就是零星报错**。而旧 Pod 又已经按滚动策略被终止了，于是这段"新 Pod 半生不熟"的窗口期，用户会零星碰到 5xx。

这就是"**配置了滚动更新，但发布时仍有零星报错**"最常见的根因：滚动更新机制本身没问题，问题在于**没有就绪探针替它把关"什么时候才算真的能接流量"**。配上正确的 readinessProbe，这个窗口期就被封死了——新 Pod 必须真的就绪，才进流量池、才允许旧 Pod 退场。

### 回扣上一系列：状态变化 vs 应用感知

这里还能呼应一下第 17 篇结尾留的那个问题。第 17 篇讲 ConfigMap 时留了一个问题：改了配置，应用为什么可能没反应——那背后是"**配置变了**"和"**应用感知到变化**"之间有一条缝。这一篇的滚动更新 + 就绪探针，讲的是同一个主题的另一个侧面：**"容器状态变了"（进程起来了）和"应用真正可用了"（能处理请求了）之间，也有一条缝**。

就绪探针，就是填这条缝的工具——它不让 Kubernetes 把"进程起来了"误当成"能干活了"。理解了这条缝的存在，你就理解了一整类问题：**凡是涉及"状态变化"和"应用实际可用性"之间有时间差的场景，都需要一个探针/检查机制来兜底**，否则系统就会在"看起来好了、其实没好"的窗口期里出错。

---

## 📈 HPA：流量高峰自动扩缩容

### HPA 的原理：盯指标，超了就加，降了就减

滚动更新解决的是"发新版不中断"，但线上还有另一个更日常的需求：**流量是波动的，Pod 数量得跟着波动走**。

医院挂号系统最典型的场景是"早高峰"——早上 7 点到 10 点，挂号请求量是平时的十几倍。如果 Pod 数量按峰值固定配，那低谷期就是大量资源闲置；如果按低谷配，高峰就扛不住。理想状态是：**高峰自动加 Pod，低谷自动减 Pod**。

这就是 **HPA（HorizontalPodAutoscaler，水平 Pod 自动扩缩容）** 干的事。它的工作方式是：

1. 持续从 **Metrics Server**（集群里的指标采集组件）获取 Pod 的资源使用指标，默认是 **CPU 使用率**，也可以是内存，还可以扩展为自定义指标（如 QPS）。
2. 把实际使用率和配置的**目标阈值**对比：比如你配了"CPU 目标 50%"，实际涨到 80%，HPA 就判定"负载高了"，**增加副本数**；实际跌到 20%，就**减少副本数**。
3. 反复这个"盯指标 → 对比阈值 → 调副本"的循环，让 Pod 数量始终跟着负载走。

这个机制一句话说清：**HPA 是一个盯着指标、自动调节 Deployment 副本数的控制器**。它没有引入什么新魔法，而是把第 16 篇讲的"声明式控制器模式"用在了"副本数量随负载自动变化"这个场景上。

### HPA 依赖的三个前置机制

HPA 本身看起来简单，但它要正常工作，**依赖前面所有篇章铺垫的机制**。这是本章最值得记住的一点，也直接对应面试题"**HPA 依赖哪些前置机制**"。拆开看，有三个：

1. **声明式控制器模式（第 16 篇）**：HPA 调整的，是 Deployment 管理的副本数量。它自己不去直接创建 Pod，而是修改 Deployment 的 `replicas` 字段，由 Deployment 控制器去完成"实际多起一个、少起一个"的收敛。**没有 Deployment 这套声明式控制器，HPA 就没有可调的把手**。
2. **就绪探针（本篇第二章）**：HPA 扩容出的新 Pod，什么时候能真正接流量？靠的就是 readinessProbe。**如果新 Pod 没有就绪探针，HPA 扩出来的 Pod 可能"一启动就被判定可用"，把流量打到还没准备好的实例上**——扩容反而制造了故障。
3. **Service 负载均衡（第 16 篇）**：副本数变了（3 个变 5 个），流量怎么自动分摊到 5 个 Pod？靠的就是 Service 的负载均衡机制，它自动感知后端 Pod 列表的变化，把请求均匀分到所有健康 Pod。**没有 Service，扩容出来的 Pod 也接不到流量**。

这三个前置一列，HPA 就不是一个孤立的功能，而是"站在前 17 篇肩膀上的自动化"。这也正好是面试里区分"背过 HPA 定义"和"真懂 HPA 怎么落地"的分水岭。

### 两个硬前提：Metrics Server 和 resources.requests

HPA 要跑起来，还有两个容易被忽略的**硬前提**，不满足的话 HPA 根本不工作：

**前提一：集群装了 Metrics Server。** HPA 的指标数据从哪来？从 Metrics Server。它本身不是 Kubernetes 核心组件，需要额外安装（Minikube 里 `minikube addons enable metrics-server` 一条命令开启）。如果集群里没有 Metrics Server，HPA 就"看不到"任何指标，自然无法扩缩容——`kubectl get hpa` 里会看到 TARGETS 列显示 `<unknown>`。

**前提二：Pod 配了 resources.requests。** HPA 判断"CPU 使用率 80%"时，这个"80%"是**相对值**——它是"实际使用量 ÷ 申请量（requests）"。如果 Pod 没有配 `resources.requests.cpu`，HPA 就**无法计算使用率百分比**（分母缺失），同样扩不了容。这是一个非常常见的坑：HPA 配好了、Metrics Server 也装了，但 Pod 的 YAML 里漏了 `resources.requests`，结果 HPA 一直不动作。

### HPA 配置示例

一份基于 CPU 使用率的 HPA YAML，目标是把 HIS 挂号服务的 CPU 使用率维持在 50% 左右：

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: his-web-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment          # 扩缩容的目标：这个 Deployment
    name: his-web
  minReplicas: 2              # 副本数下限（负载再低也不少于 2 个）
  maxReplicas: 10             # 副本数上限（负载再高也不超过 10 个）
  metrics:
  - type: Resource
    resource:
      name: cpu               # 基于 CPU 使用率
      target:
        type: Utilization
        averageUtilization: 50   # 目标：平均 CPU 使用率 50%
```

注意 `minReplicas` 和 `maxReplicas` 这两个上下限——它们是**安全阀**：下限保证负载再低也有基础副本在跑（不会缩到 0 导致没服务），上限防止异常情况下无限扩容打爆集群资源。

部署之后，用 `kubectl get hpa` 观察：

```bash
kubectl get hpa his-web-hpa
# NAME          REFERENCE            TARGETS   MINPODS   MAXPODS   REPLICAS   AGE
# his-web-hpa   Deployment/his-web   32%/50%   2         10        3          5m
```

`TARGETS` 列显示 `32%/50%`，意思是"当前 CPU 使用率 32%，目标 50%"。当前低于目标，HPA 暂时不动作；一旦高峰到来、使用率冲到 80%，HPA 就会自动把 `REPLICAS` 往上调，直到使用率回落到目标附近。

### 医疗场景：门诊高峰自动扩容

回到 HIS 系统。挂号服务平时 2 个副本就够，但早高峰请求量暴涨，CPU 使用率从 30% 冲到 80%。配好上面的 HPA 后，系统会自动：

1. HPA 发现使用率 80% > 目标 50%，触发扩容。
2. Deployment 控制器把副本数从 2 往上调（可能一次加到 4，再观察）。
3. 新 Pod 被创建，readinessProbe 判定就绪后进入 Service 流量池。
4. Service 把暴涨的请求分流到新增的 Pod 上，使用率回落。
5. 早高峰过后，使用率跌到 20%，HPA 再逐步缩容，副本数回到 2。

整个过程**无需人工干预**，用户无感知。这就是"声明式 + 控制器 + 探针 + 负载均衡"四个机制协同工作，换来的自动化。

> 💬 **面试官**：HPA 自动扩缩容依赖哪些前置机制才能正常工作？
>
> ✅ **标准答案**：HPA 持续从 Metrics Server 获取 Pod 的资源指标（默认 CPU，可扩展内存或自定义指标），超过目标阈值就加副本、低于就减副本。它依赖三个前置机制：一是声明式控制器模式——HPA 调整的是 Deployment 的副本数，由 Deployment 控制器完成实际收敛；二是就绪探针——扩容出的新 Pod 靠 readinessProbe 判断何时能接流量；三是 Service 负载均衡——副本数变化后靠 Service 把流量分摊到所有健康 Pod。此外还有两个硬前提：集群要装 Metrics Server，Pod 要配 resources.requests（否则使用率百分比算不出来，HPA 无法工作）。
>
> 🎁 **加分答案**：能补一句"使用率是相对值——实际使用量除以 requests，所以没配 requests 的 Pod HPA 算不出分母，这是常见的'配了 HPA 却不动作'的原因"。再补一句"minReplicas/maxReplicas 是安全阀，防止缩到 0 或无限扩容"，说明你有真实的生产落地经验，而不只是背了 HPA 的英文全称。

---

## 🛠️ 故障排查：Pod 出问题的分层排查思路

### 三种典型异常状态，三条排查路径

前面讲的是"怎么好好跑、好好发"，但线上总有出问题的时候。这一章给一套**可复用的排查方法论**。Kubernetes 里 Pod 的异常状态，最典型的是三种，每种对应一条明确的排查路径：

**状态一：`Pending`（一直起不来，卡在调度）。** Pod 创建了，但一直没被真正跑起来，卡在 Pending。这通常是**调度失败**——集群里没有能满足它要求的节点。排查命令：

```bash
kubectl describe pod <pod-name>
```

重点看输出末尾的 **Events** 列表，里面会直接写原因：最常见的是"资源不足"（0/3 nodes are available: insufficient cpu），或者"没有匹配的节点"（比如 Pod 要求了某个节点标签，但没有节点有这个标签）。看到 Events 里的原话，问题基本就定位了。

**状态二：`CrashLoopBackOff`（反复崩溃重启）。** 容器启动了，但马上退出，Kubernetes 反复拉它、它反复崩，进入 CrashLoopBackOff（崩溃循环退避，退避时间越来越长）。这意味着**应用层面有错**——容器里的进程启动就报错退出。排查命令：

```bash
kubectl logs <pod-name> --previous
```

`--previous` 这个参数很关键：它看的是**上一次崩溃前的日志**。因为 Pod 现在可能正处于"刚重启、还没崩"的短暂窗口，不加 `--previous` 看到的是新容器的日志，往往还什么都没打印；加了这个参数，才能看到上一次崩溃那一刻应用到底报了什么错（缺环境变量、数据库连不上、端口冲突……）。

**状态三：`Running` 但访问不通。** Pod 状态正常、是 Running，但外部就是访问不到。这说明**问题不在 Pod 本身，在网络链路**。这时候要回到链路逐层排查：

```bash
kubectl get svc <svc-name> -o wide        # 看 Service 的 selector 和 endpoints
kubectl get endpoints <svc-name>           # 看 Service 背后关联到了哪些 Pod IP
kubectl describe ingress <ingress-name>    # 看 Ingress 规则是否正确
```

排查顺序是：先确认 Service 的 **selector 标签是否和 Pod 的标签匹配**（标签不匹配，Service 就找不到后端 Pod，endpoints 会是空的）；再确认 **Ingress 规则是否正确**（域名、路径、指向的 Service 名对不对）。这两层是"Pod 明明活着但访问不通"的高发区。

### 提炼方法论：先看状态，再看链路

这三条路径串起来，其实是一套通用的**分层排查思路**：

> **第一步，先看资源对象的状态是否符合期望；第二步，再看网络链路是否通。**

- `Pending`、`CrashLoopBackOff` 属于"资源对象状态不符合期望"——用 `describe` 和 `logs` 定位"哪一环出了问题"。
- `Running` 但访问不通，属于"资源状态正常、但链路不通"——用 Service/endpoints/Ingress 逐层查"链路断在哪一环"。

这套"先状态、后链路"的分层思想，和本系列第 09 篇 Linux 网络排查讲的分层思路（先看进程监听、再看防火墙、再看云安全组、再看 DNS、再看路由）**是同一套方法论在不同层级的应用**：第 09 篇是在单机网络栈里分层，这一篇是在 Kubernetes 的资源对象链路里分层。本质都是**别瞎试，按"从哪一层开始对不上"来系统性地定位**。

这套方法论的价值在于，它给了你一个"看到任何 Pod 异常，都知道第一刀切哪"的框架，而不是零散地敲命令。面试里被问"CrashLoopBackOff 怎么排查"，能按这套框架答出来的，和只会说"看日志"的，高下立判。

> 💬 **面试官**：Pod 处于 CrashLoopBackOff 状态，你会怎么一步步排查？
>
> ✅ **标准答案**：CrashLoopBackOff 意味着容器反复启动后立即退出，问题通常在应用层面。排查步骤：第一步 `kubectl describe pod` 看 Events，确认容器退出的直接原因（是 OOM 被杀、还是退出码非 0）；第二步用 `kubectl logs <pod> --previous` 看上一次崩溃前的日志，定位应用启动时报的具体错误（缺环境变量、数据库连不上、端口冲突等）；第三步结合日志修复应用或配置后，用 `kubectl rollout restart` 或重新部署验证。
>
> 🎁 **加分答案**：能补一句"`--previous` 是关键——不加它看到的可能是新容器刚启动的空日志，漏掉崩溃前的真正报错"，再补一句完整的排查框架："先看资源对象状态（Pending 看 describe 的 Events、CrashLoopBackOff 看 logs --previous），状态正常再看网络链路（Service 的 selector 是否匹配 Pod 标签、endpoints 是否为空、Ingress 规则是否正确），这套'先状态后链路'的分层思路和单机网络排查是同一套方法论"。这说明你有系统的排查方法论，而不是只会敲几个命令。

---

## 🛠️ 实践演示：部署 → 滚动更新 → 回滚全流程

概念讲得再多，不如亲手走一遍。这套演示在本地用 Minikube 或 kind 搭一个单节点集群就能做，它把本篇的所有知识点串成一次完整的"发布演练"。

### 第一步：部署三件套，验证 v1 正常访问

先为 HIS 前端应用写完整的 Deployment + Service + Ingress 三件套。Deployment 里把滚动策略、三个探针、resources 都配齐（正是把前面 Docker 篇构建的 `his-web:v1` 镜像串进来）：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: his-web
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 1
  selector:
    matchLabels:
      app: his-web
  template:
    metadata:
      labels:
        app: his-web
    spec:
      containers:
      - name: his-web
        image: his-web:v1          # 第一步部署 v1 版本
        ports:
        - containerPort: 80
        resources:
          requests:
            cpu: 100m               # 配了 requests，HPA 才能算使用率
            memory: 128Mi
        startupProbe:               # 启动探针：保护慢启动窗口
          httpGet:
            path: /healthz
            port: 80
          failureThreshold: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /healthz
            port: 80
          initialDelaySeconds: 5    # 启动后延迟 5 秒开始探
          periodSeconds: 5
          failureThreshold: 3
        livenessProbe:
          httpGet:
            path: /healthz
            port: 80
          initialDelaySeconds: 15
          periodSeconds: 10
          failureThreshold: 3
```

再配 Service 和 Ingress（复用第 16、17 篇的风格）：

```yaml
apiVersion: v1
kind: Service
metadata:
  name: his-web-svc
spec:
  selector:
    app: his-web
  ports:
  - port: 80
    targetPort: 80
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: his-web-ingress
spec:
  rules:
  - host: his.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: his-web-svc
            port:
              number: 80
```

部署并验证：

```bash
kubectl apply -f deployment.yaml -f service.yaml -f ingress.yaml
kubectl get pods -w            # 观察 3 个 Pod 逐个 Running
curl -H "Host: his.example.com" http://<ingress-ip>/   # 验证访问正常
```

### 第二步：更新到 v2，观察滚动更新的新旧交替

把 Deployment 里的镜像从 `his-web:v1` 改成 `his-web:v2`，再次 apply：

```bash
kubectl set image deployment/his-web his-web=his-web:v2
kubectl rollout status deployment/his-web
```

在另一个终端开着 `kubectl get pods -w` 持续观察，你会看到完整的新旧交替过程：先冒出一个新的 `v2` Pod（Running），等它就绪后，一个旧的 `v1` Pod 进入 `Terminating`，如此往复，直到 3 个 Pod 全部变成 `v2`。整个过程里，用 `curl` 持续请求，**没有任何一个请求失败**——这就是"发布不停服"在你眼前的发生。

### 第三步：让 v2 健康检查失败，观察 K8s 阻止问题版本

这是最值得亲手做的一次——验证就绪探针和滚动更新的配合。故意让 v2 版本的 `/healthz` 接口返回失败（比如 v2 镜像里健康检查路径改成了一个会报错的接口）：

```bash
kubectl set image deployment/his-web his-web=his-web:v2-broken
kubectl rollout status deployment/his-web   # 会一直卡住，显示等待新副本就绪
```

观察结果：新的 `v2-broken` Pod 被创建出来，但因为 readinessProbe 一直失败，**它始终不进入"就绪"状态**；而 `maxUnavailable: 1` 限制了"最多只能有 1 个 Pod 不可用"，所以旧 Pod 不会被全部终止——Kubernetes **卡在了"新 Pod 永远不就绪、旧 Pod 又不敢全删"的僵持状态**，问题版本无法完全替换旧版本。这就是就绪探针 + 滚动策略联手"挡住坏版本上线"的直接证据。

### 第四步：回滚到 v1，验证回滚同样滚动

发现问题版本后，一条命令回滚：

```bash
kubectl rollout undo deployment/his-web
kubectl rollout status deployment/his-web
```

观察回滚过程：它**同样是滚动进行的**——旧的 `v1` Pod 一个个回来，`v2-broken` Pod 一个个退场，过程不中断服务。这一步把"ReplicaSet 版本管理支撑回滚"从概念变成了亲眼所见。

### 第五步：HPA 演示（可选）

给这个 Deployment 挂上前面那份 HPA 配置，然后压测（如用 `kubectl run` 起一个压测 Pod 持续请求，或 `ab`/`hey` 打流量）：

```bash
kubectl apply -f hpa.yaml
kubectl get hpa his-web-hpa -w    # 持续观察 TARGETS 和 REPLICAS 的变化
```

压测把 CPU 使用率推高后，观察 `REPLICAS` 自动往上跳；停掉压测，负载降下来后，`REPLICAS` 又自动缩回来。至此，"部署 → 更新 → 回滚 → 扩缩容"的完整闭环，你全部亲手验证过了。

---

## 💡 一张图总结（面试速记表）

| 知识点 | 一句话说清 | 考察频率 |
|---|---|---|
| 完整部署链路 | 代码 → Jenkins → Docker 镜像 → Deployment → Service → Ingress → 用户 | 中 |
| Recreate vs Rolling Update | Recreate 先删后建会停机，Rolling Update 逐步替换不停机（默认） | 高 |
| maxSurge / maxUnavailable | 更新时最多多几个 Pod / 最多少几个 Pod，控制更新节奏与服务底线 | 高 |
| ReplicaSet 版本管理 | 每次更新建新 ReplicaSet 保留旧的，是回滚能力的来源 | 高 |
| readinessProbe | 判断能否接流量，失败摘出流量池不重启 | 高 |
| livenessProbe | 判断是否还活着，失败杀 Pod 重启 | 高 |
| startupProbe | 保护慢启动窗口，成功前 liveness/readiness 不执行 | 中 |
| 探测三方式 | httpGet（Web 应用）/ tcpSocket（非 HTTP）/ exec（自定义逻辑） | 中 |
| liveness 配错依赖接口 | 数据库抖动 → 连环重启，反而加剧故障 | 高 |
| 滚动更新 + 就绪探针 | 就绪探针是红绿灯，新 Pod 就绪才接流量、旧 Pod 才终止 | 高 |
| 不配就绪探针 | 流量过早打进未初始化好的新 Pod，发布期零星 5xx | 高 |
| HPA 三前置 | 声明式控制器（调副本）+ 就绪探针（何时接流量）+ Service（分流） | 高 |
| HPA 两硬前提 | 集群装 Metrics Server，Pod 配 resources.requests | 高 |
| 三种异常排查 | Pending 看 describe Events / CrashLoopBackOff 看 logs --previous / Running 不通查 Service+Ingress | 高 |
| 排查方法论 | 先看资源状态是否符合期望，再看网络链路是否通 | 中 |

---

## 📝 留个问题

你在用 `kubectl get pods -w` 观察一次滚动更新，看到旧的 `v1` Pod 状态变成了 `Terminating`（终止中），几秒后才真正消失。

先别急着说"这是正常的"。想一想：**在这个 Pod 进入 Terminating、到它真正被删除的这几秒钟里，它还在不在 Service 的流量池里？如果还在，那这段时间发到它身上的请求，会不会因为"容器已经开始关停"而失败？** 如果会，那"滚动更新不停服"岂不是有个漏洞？

顺着这个问题往深处想，你会碰到一个本篇刻意留白、但一线部署必考的概念——**优雅退出（Graceful Shutdown）**：`terminationGracePeriodSeconds` 给了 Pod 一个"收到终止信号后、从容处理完存量请求再退出"的时间窗口，`preStop` 钩子让应用在退出前执行清理逻辑（比如 Nginx 先停止接收新连接）。它们和就绪探针是一对搭档：**就绪探针管"进"（新 Pod 何时接流量），优雅退出管"出"（旧 Pod 如何体面离场）**。把这两头都配好，"发布不停服"才是真正无懈可击的。

这道题，就当作这个 18 篇系列的收官思考——它证明你已经能自己顺着"状态变化 vs 应用感知"这条缝，往下推出新知识了。

---

## 参考资料

- Performing a Rolling Update（滚动更新策略配置与回滚操作），https://kubernetes.io/docs/tutorials/kubernetes-basics/update/update-intro/
- Configure Liveness, Readiness and Startup Probes（三种探针的配置字段与行为差异），https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/
- Horizontal Pod Autoscaling（HPA 的工作原理与配置方式），https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/
- Deployments（Deployment 的更新策略与 ReplicaSet 版本管理），https://kubernetes.io/docs/concepts/workloads/controllers/deployment/
- Container Lifecycle Hooks（preStop 钩子与优雅退出），https://kubernetes.io/docs/concepts/containers/container-lifecycle-hooks/

---

> 🔖 这是「前端运维深度拆解」系列的**第 18 篇，也是收官篇**。
>
> 十八篇一路走来，主线是一条从地基到屋顶的完整链路：**Linux 系统底层能力（01-09 篇）→ Docker 容器化（10-11 篇）→ Nginx 网关（12-13 篇）→ Jenkins CI/CD（14-15 篇）→ Kubernetes 容器编排（16-18 篇）**。这一篇是最后一块拼图——它把前面所有零件装成了一台能上路的车：用 Jenkins 把代码打成镜像，用 Deployment 把它跑起来，用滚动更新和健康检查让它平稳换挡，用 HPA 让它在坡上自动加油，用分层排查在它抛锚时快速定位。
>
> 从"看懂 `ls -li` 的 inode"到"讲透滚动更新 + 就绪探针的配合"，这套能力覆盖了 5-10 年开发者补运维底层知识、备战高级/专家岗面试的完整图谱。系列至此收官，但学习没有终点——每一篇末尾的"留个问题"，都是下一段探索的起点。
