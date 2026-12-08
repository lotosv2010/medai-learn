# Kubernetes 配置与网络全解：ConfigMap/Secret、Ingress 路由、PV/PVC 存储与服务发现（面试收藏级）

> **副标题**：应用配置怎么和镜像解耦，外部流量怎么进入集群，以及集群内部服务怎么找到彼此

> 面试官问你：「你们线上数据库密码是怎么管的？」你答：「写配置文件里。」他点点头，追问：「那 Pod 一删，里面存的数据会丢吗？拆成微服务之后，几十个服务之间怎么互相找到对方？外部的用户流量，到底是怎么进到集群里、又被分流到具体某个服务的？」你盯着屏幕，第一句勉强能答，后三句全卡壳了。这四个问题的答案，其实是同一个东西：**第 16 篇讲了 Kubernetes 的对象模型（Pod/Deployment/Service 怎么分工），但一个应用要真正"跑起来、被访问到、数据不丢"，还差四块拼图**——配置从哪来、数据存哪、内部怎么互访、外部怎么进来。这篇文章要补的，就是这四块拼图，以及它们背后的设计权衡。

---

## 这篇文章解决什么问题

第 16 篇把最核心的东西讲完了：Pod 是最小调度单元，Deployment 管副本，Service 管稳定入口，整个系统靠"声明式 + 控制器"自动收敛。但如果你只学了那一篇，上手部署时会立刻卡在四个地方：

- 我的应用有配置（数据库地址、日志级别、功能开关），**这些配置该写在哪**？写进镜像吗？那测试环境和生产环境岂不是要打两个镜像？
- 我的数据库要持久化数据，**Pod 删了数据会不会跟着没**？怎么保证容器销毁了数据还在？
- 我把应用拆成了十几个微服务，**服务之间怎么知道对方的地址**？Pod 的 IP 天天变，总不能每次手动配一遍吧？
- 外部用户要通过域名访问我的应用，**流量怎么进到集群**？进了集群之后又怎么分流到"挂号服务"还是"药房服务"？

这四个问题，Compose 时代你可能靠"环境变量写 docker-compose.yml、数据卷挂载、服务名直连、Nginx 反代"零零散散地解决过，但 Kubernetes 用一套更统一、更声明式的方式重新回答了它们。

这篇文章全篇只有一条主线，按"**从内到外**"的顺序推进：

> **配置从哪来（ConfigMap/Secret）→ 数据存哪（PV/PVC）→ 内部怎么互访（服务发现）→ 外部怎么进来（Ingress）**

每一章回答一个"为什么"，命令和 YAML 只是把答案落到手上的工具。读完你会得到两样东西：一套"这四个对象为什么这样设计"的判断框架，以及四份能直接拿去面试的分层答案。

---

## 🔑 配置从哪来：ConfigMap 与 Secret

### 为什么镜像不该塞配置

先回到一个最朴素的直觉：一个应用肯定有配置——数据库连接串、日志级别、第三方 API 地址、功能开关。这些配置**应该放在哪**？

很多人的第一反应是：写进镜像里不就行了？打包的时候把配置文件 `COPY` 进去。这在单环境、小规模下确实能跑，但一到多环境就崩了。拿医疗 HIS 系统举例：测试环境的数据库地址是 `test-db.internal`，生产环境是 `prod-db.internal`，第三方医保接口的密钥两个环境也完全不同。**如果你把这些配置写进镜像，那么测试环境和生产环境就必须打出两个不同的镜像**——镜像不再是"同一份构建产物"，而是被环境信息污染了。

这就违背了容器化（第 11 篇讲的）最核心的一条设计原则：**镜像是环境无关的构建产物**。同一个镜像，应该不做任何修改地部署到测试、预发、生产任何一个环境，区别只在于运行时注入进去的配置不同。这条原则的价值在于：你测试环境里跑的那份镜像，和生产环境里跑的是**字节级完全相同**的镜像，测试通过意味着生产也大概率通过，不会出现"测试环境是好的，一到生产就出问题，排查半天发现是打包时配置打错了"这种恶心事。

Kubernetes 为这条原则提供了落地工具：**ConfigMap** 和 **Secret**。它们把配置从镜像里剥离出来，变成集群里独立的资源对象，在 Pod 运行时把配置注入进去。镜像只管"跑什么代码"，配置对象管"代码跑的时候读到什么参数"，两者彻底解耦。

### ConfigMap：非敏感配置的独立管理

**ConfigMap 是"配置"的容器**，里面存的是键值对（key-value），专门放非敏感配置——日志级别、功能开关、超时时间、某个服务的地址这类信息。

创建 ConfigMap 有两种方式，命令式和声明式。命令式最直接：

```bash
# 从字面量创建
kubectl create configmap his-config \
  --from-literal=log.level=info \
  --from-literal=feature.prescription.enabled=true

# 从文件创建（一个文件对应一个 key）
kubectl create configmap his-nginx-conf --from-file=nginx.conf
```

但生产环境更推荐声明式——把 ConfigMap 也写成 YAML，和其他资源一样进 Git 做版本管理：

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: his-config
data:                          # data 里放明文配置
  log.level: "info"
  feature.prescription.enabled: "true"
  db.properties: |             # 也支持多行文件式内容
    db.host=his-db
    db.port=5432
    db.pool.size=10
```

注意几个细节：`data` 字段里放的是明文字符串；键名只能包含字母、数字、`-`、`_`、`.`；单个 ConfigMap 大小不能超过 1 MiB（这是设计上限，倒逼你把"大配置文件"拆开，而不是把整个应用配置都塞进一个对象里）。

### ConfigMap 的两种注入方式：环境变量 vs 挂载文件

ConfigMap 创建出来之后，怎么进到 Pod 里？有两条路，**这是本章第一个需要吃透的对比点**。

**方式一：注入成环境变量。** 在容器的 `env` 里用 `valueFrom.configMapKeyRef` 引用某个具体的 key：

```yaml
spec:
  containers:
  - name: his-web
    image: his-web:1.0
    env:
    - name: LOG_LEVEL                              # 环境变量名（可以和 key 不同）
      valueFrom:
        configMapKeyRef:
          name: his-config                         # 引用哪个 ConfigMap
          key: log.level                           # 引用哪个 key
    - name: FEATURE_PRESCRIPTION_ENABLED
      valueFrom:
        configMapKeyRef:
          name: his-config
          key: feature.prescription.enabled
```

这种方式的特点是"逐 key 取值"——每个环境变量对应一个 key，你需要哪个就引哪个。适合配置项数量少、且应用习惯用环境变量读配置（比如 Node.js 里 `process.env.LOG_LEVEL`）的场景。

**方式二：挂载成文件。** 把整个 ConfigMap 作为一个"卷"挂载到容器里的某个目录，每个 key 变成一个文件：

```yaml
spec:
  containers:
  - name: his-web
    image: his-web:1.0
    volumeMounts:
    - name: config
      mountPath: /etc/his             # 挂载到这个目录
      readOnly: true
  volumes:
  - name: config
    configMap:
      name: his-config                # 把这个 ConfigMap 挂成卷
      items:                          # items 可以挑 key，还能重命名文件
      - key: db.properties
        path: db.properties
```

挂载之后，容器里 `/etc/his/db.properties` 这个文件就出现了，内容是 ConfigMap 里 `db.properties` 的值。这种方式适合"应用本身就是读配置文件启动"的场景——比如一个 Java 应用读 `application.properties`，一个 Nginx 读 `nginx.conf`，你把 ConfigMap 挂成文件，应用不用改任何代码，直接读文件就行。

两条路的取舍一句话：**环境变量适合"少量、简单、应用用 env 读"的配置；挂载文件适合"整份配置文件、应用读文件启动"的场景**。但更重要的是下面这个区别——它直接决定了"改了配置会不会生效"，留到本章最后一小节专门讲。

### Secret 与 base64 的真相

**Secret 在结构上和 ConfigMap 几乎一样**，也是键值对，也是环境变量/挂载文件两种注入方式。唯一的分工是：ConfigMap 放非敏感配置，**Secret 放敏感信息**——密码、密钥、证书、token。

创建一个 Secret（命令式）：

```bash
kubectl create secret generic his-db-secret \
  --from-literal=db.password=HIS@2026 \
  --from-literal=api.key=sk-xxxx
```

对应的 YAML 长这样：

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: his-db-secret
type: Opaque                     # 最通用的类型，表示"不透明"的键值对
data:                            # 注意：data 里的值必须 base64 编码
  db.password: SElTQDIwMjY=      # 这是 "HIS@2026" 的 base64 编码
  api.key: c2steHh4eA==
```

看到 `data` 里那串 `SElTQDIwMjY=` 了没有？这就是**本章最容易在面试里翻车的一个点**。很多人以为 Secret 的 base64 是"加密"，其实**base64 只是编码，不是加密**。

编码和加密的区别在于：**编码是可逆的、无需密钥的**。`HIS@2026` 经过 base64 编码变成 `SElTQDIwMjY=`，任何人拿到这串字符，用一条命令就能反解回原文：

```bash
echo 'SElTQDIwMjY=' | base64 -d
# 输出：HIS@2026
```

所以 Secret 里存的东西，**任何一个能 `kubectl get secret -o yaml` 的人都看得见明文**。base64 存在的目的只是为了解决"值里可能包含不可见字符、二进制内容"的存储问题，它**从来没有承诺过保密**。

那敏感信息靠什么保护？答案是两件事，都不是 base64 提供的：

1. **etcd 静态加密（Encryption at Rest）**：Kubernetes 所有对象都存在 etcd 里，默认是明文存储。生产环境需要显式开启 etcd 的加密能力，让数据落盘时真正被加密——这才是"存储层"的保密。
2. **RBAC 访问控制**：通过 Role/RoleBinding 精确控制"谁、在哪个命名空间、能读哪个 Secret"。严格限制谁能 `get secret`，比纠结 base64 有意义得多——这是"访问层"的保密。

所以面试里被问"Secret 的 base64 能起到安全保护作用吗"，标准答案是"不能，它只是编码；真正的保护靠 etcd 加密和 RBAC 权限控制"。

顺带一提 Secret 的常见类型（`type` 字段），它们决定了 Secret 的用途和数据格式：

| type | 用途 |
|---|---|
| `Opaque` | 最通用的键值对，绝大多数场景用这个 |
| `kubernetes.io/tls` | 存 TLS 证书和私钥（Ingress 的 HTTPS 会用） |
| `kubernetes.io/dockerconfigjson` | 存镜像仓库的登录凭证（拉私有镜像用） |
| `kubernetes.io/basic-auth` | 存基础的用户名密码 |

### 改了配置为什么不生效（高频排查点）

这是 ConfigMap/Secret 使用里最让人困惑、也最常被问到的一点。场景是：你改了 ConfigMap 里的一个值，满怀期待地刷新应用，发现**应用根本没变**。为什么？

答案藏在两种注入方式的本质差异里：

**环境变量注入：改了不重启，永远不会生效。** 环境变量是在**容器进程启动的那一刻**被读取并固定在进程内存里的。进程运行期间，你改 ConfigMap，apiserver 里的数据确实变了，但那个已经在运行的进程的环境变量早就"定格"了，它不会、也没有机制去重新读一遍。**想让环境变量配置生效，唯一的办法是重启 Pod**（让进程重新启动、重新读一次环境变量）。

**挂载文件注入：文件会自动更新，但应用未必会 reload。** 如果是挂载文件的方式，kubelet 会定期同步 ConfigMap 的最新内容到容器挂载目录里的文件——注意两点：第一，这个同步有延迟（量级是 kubelet 的同步周期，默认几十秒到一分钟级别，不是实时的）；第二，更关键的，**文件内容更新了，不代表应用重新读了**。绝大多数应用是启动时读一次配置、之后一直用内存里的那份，文件变了它根本不知道。所以你会看到：ConfigMap 改了，容器里的文件也更新了，但应用行为没变——因为应用没有"检测文件变化并重新加载"的逻辑。

所以这句经验要记住：**环境变量注入 = 改配置必重启；挂载文件注入 = 文件会更新，但应用要自己实现 reload**。这也是为什么很多配置中心、热更新方案要做成"应用主动 watch 配置变化"，因为 Kubernetes 只保证把新配置送到 Pod 里，不保证应用会用它。

如果某个 ConfigMap 你想明确告诉别人"这个绝对不能改、改了也没用"，可以加 `immutable: true` 把它标成不可变对象——改不了内容，只能删了重建。

> 💬 **面试官**：ConfigMap 和 Secret 的区别是什么？Secret 的 base64 编码能起到安全保护作用吗？
>
> ✅ **标准答案**：ConfigMap 和 Secret 结构上几乎一样，都是键值对、都有环境变量和挂载文件两种注入方式，分工在于：ConfigMap 存非敏感配置（日志级别、功能开关），Secret 存敏感信息（密码、密钥、证书）。Secret 的 base64 只是编码不是加密，用 `base64 -d` 一条命令就能反解回明文，它解决的是"值里可能有不可见字符"的存储问题，不提供任何保密性；敏感信息的真正保护靠的是 etcd 静态加密（落盘加密）和 RBAC 访问控制（谁能读）。
>
> 🎁 **加分答案**：能补一句"两者背后是同一个设计动机——让镜像保持环境无关，配置在运行时注入，所以同一个镜像能不改动地跑测试和生产"。再补一句工程细节："改了 ConfigMap 环境变量不重启不生效，挂载文件虽然 kubelet 会同步但应用要自己 reload"，说明你不只是背定义，还真的在线上踩过配置不生效的坑。

---

## 💾 数据存哪：PV 与 PVC

### 容器数据的易失性：为什么需要单独的存储抽象

回到第 10、11 篇讲过的容器本质：容器的可写层是"叠加在只读镜像层之上的一层"，容器一删，这个可写层就跟着没了。所以一个跑数据库的 Pod，如果它的数据就写在容器自己的文件系统里，**Pod 一旦被删除重建，数据就永久丢失**。

这问题单机 Docker 时代就有，第 11 篇的答案是"数据卷（Volume）"——把宿主机的目录挂载进容器，让数据的生命周期独立于容器。Kubernetes 面对的是同一个问题，但它比单机复杂得多：**Pod 会被调度到集群里的任意一台机器上**。如果 Pod 挂载的是"某台宿主机上的某个目录"，那 Pod 下次被调度到另一台机器，这个目录还在原来那台机器上，数据就"断"了。所以 Kubernetes 需要一个**集群级别的、与具体节点解耦的**存储抽象——这就是 PV/PVC。

### PV 与 PVC：提供与申请分离

这是本章最核心的一对概念，也是"关注点分离"设计原则在存储上的经典体现。它要回答的是：**谁来"提供"存储，谁来"使用"存储，怎么让使用方不关心存储的具体实现。**

**PersistentVolume（PV，持久卷）是"提供方"的角色。** 它代表集群里一块实际存在的存储资源——可能是一块云盘、一个 NFS 目录、一块本地磁盘。PV 是**集群管理员**预先准备好的（或者通过 StorageClass 自动创建的），它封装了底层存储的实现细节。一个 PV 对象的 YAML 大概长这样：

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: his-db-pv
spec:
  capacity:
    storage: 10Gi              # 这块存储有多大
  accessModes:
  - ReadWriteOnce              # 访问模式：单节点读写
  persistentVolumeReclaimPolicy: Retain   # 回收策略
  nfs:                         # 底层实现：这是一个 NFS 存储
    server: nfs-server.internal
    path: /data/his-db
```

注意 `nfs:` 这一段——它暴露了这块存储的"真实身份"。而下面要讲的 PVC，就是要让应用**永远不用看到这一段**。

**PersistentVolumeClaim（PVC，持久卷声明）是"使用方"的角色。** 它是应用方发出的一个"申请"：我需要一块具备某些特性的存储。应用（Deployment 的 Pod 模板）里只写 PVC，不写 PV：

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: his-db-pvc
spec:
  accessModes:
  - ReadWriteOnce              # 我申请"单节点读写"
  resources:
    requests:
      storage: 10Gi            # 我申请"10GB"
```

看出这套设计的关键了吗：**应用方的 YAML 里没有任何关于"这块存储是云盘还是 NFS"的信息**。应用只声明"我要 10GB 可读写"，具体给它的是哪种存储，由集群层面决定。这就好比一个应用声明"我要 2 核 CPU 4G 内存"，它不关心这些资源来自哪台物理机——**PVC 之于存储，就像 Pod 的 CPU/内存请求之于计算资源**：都是"声明需求，屏蔽实现"。

这套"提供与申请分离"的设计带来一个直接好处：**运维可以随时换存储后端**。今天用 NFS，明天迁到云盘，应用方的 YAML 一个字都不用改，只要集群里的 PV（或 StorageClass）变了，PVC 会自动绑到新的存储上。应用和底层存储彻底解耦。

### 绑定流程：一条 PVC 怎么找到它的 PV

PVC 创建之后，集群内部会发生一个"匹配"过程，可以分三步理解：

1. **PVC 发出申请**：声明了"要 10GB、ReadWriteOnce"。
2. **控制器寻找匹配的 PV**：控制平面里有一个循环（又是控制器模式！），监听到新 PVC 后，去遍历集群里的 PV，找"容量 >= 申请容量、访问模式匹配"的那个。
3. **双向绑定**：找到后，PVC 和 PV 一对一绑定（排他的，一个 PV 只能被一个 PVC 绑定），绑定关系双向记录。

如果**没有匹配的 PV**（比如你申请 100GB，但集群里最大的 PV 只有 50GB），PVC 就会一直停留在 `Pending`（未绑定）状态，直到有人补上一块足够大的 PV。这个"等不到就 Pending"的行为，和 Pod 调度不到节点就一直 `Pending` 是同一个逻辑——**声明式系统里，期望状态满足不了，就一直在等**。

绑定完成后，Pod 就可以通过 PVC 挂载这块存储了：

```yaml
spec:
  containers:
  - name: his-db
    image: postgres:16
    volumeMounts:
    - name: data
      mountPath: /var/lib/postgresql/data    # 数据挂到这个目录
  volumes:
  - name: data
    persistentVolumeClaim:
      claimName: his-db-pvc                  # 引用 PVC，而不是 PV
```

注意最后一行：Pod 引用的是 **PVC**，而不是 PV。这就是"提供与申请分离"在挂载环节的体现——应用永远只跟 PVC 打交道，PV 是什么、在哪、底层是啥，应用一概不知。

### StorageClass：不用预建 PV 的动态供应

上面讲的是"静态供应"：管理员先手动建好 PV，PVC 再去找现成的 PV 匹配。这套模式有个麻烦：**每申请一块存储，管理员都得先手动建一个 PV**，申请多了就变成了运维的重复劳动。

于是有了**动态供应（Dynamic Provisioning）**：管理员不建具体的 PV，而是定义一个 **StorageClass**（存储类别）——一个"存储模板"，描述"凡是通过这个类别申请的存储，应该由什么插件、以什么参数自动创建"。然后 PVC 里指定 `storageClassName`，控制器就会**自动按模板创建一块 PV** 并绑定给这个 PVC：

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast-ssd
provisioner: ebs.csi.aws.com             # 由什么插件供应（AWS EBS 走 CSI 驱动）
parameters:
  type: gp3                             # 供应参数：SSD 类型

---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: his-db-pvc
spec:
  storageClassName: fast-ssd            # 指定类别，触发动态供应
  accessModes:
  - ReadWriteOnce
  resources:
    requests:
      storage: 10Gi
```

这份 YAML 里没有 PV 对象——`kubectl get pv` 时会看到，PVC 创建后**自动冒出来一块 PV**，那就是 StorageClass 动态供应的产物。对比一下两种模式：

- **静态供应**：管理员建 PV → 应用建 PVC → 匹配绑定。适合存储资源固定、需要精细控制"哪块盘给谁用"的场景。
- **动态供应**：管理员只建 StorageClass → 应用建 PVC 并指定类别 → 自动创建 PV 并绑定。这是云环境下的主流做法，应用方几乎无感。

如果 PVC 里写 `storageClassName: ""`（空字符串），意思是"明确关闭动态供应，只用静态预建的 PV"。反过来，如果 PVC **完全没写** `storageClassName` 这个字段，那它会使用集群配置的**默认 StorageClass**（通常名字就叫 `default`）去做动态供应——这才是最常见的省略写法。

### 访问模式与回收策略

两个比较轻量但常被问到字段，简单记一下：

**访问模式（accessModes）**——这块存储能被几个节点同时挂载：

| 模式 | 缩写 | 含义 |
|---|---|---|
| ReadWriteOnce | RWO | 单节点读写（最常用，单实例数据库用它） |
| ReadOnlyMany | ROX | 多节点只读（多实例共享读） |
| ReadWriteMany | RWX | 多节点读写（多个 Pod 同时写，需要底层存储支持，NFS 类才行） |
| ReadWriteOncePod | RWOP | 单 Pod 读写（更严格的 RWO） |

**回收策略（reclaimPolicy）**——PVC 删除后，那块 PV 怎么处理：

| 策略 | 含义 |
|---|---|
| Retain | 保留。PV 释放后数据还在，管理员手动回收 |
| Delete | 删除。PV 释放时连后端存储资产一起删掉（动态供应的默认行为，谨慎！） |
| Recycle | 已废弃的旧策略，现在推荐用动态供应替代 |

其中 `Delete` 策略要特别警惕：动态供应的 PV 默认是 `Delete`，意味着**你删了 PVC，后端那块云盘的数据就真的被删了**。生产上数据库的存储要小心这个，重要数据该用 `Retain` 或额外做备份。

> 💬 **面试官**：PV 和 PVC 分别代表什么角色，这种设计解决了什么问题？
>
> ✅ **标准答案**：PV（PersistentVolume）是"提供方"，代表集群里一块实际的存储资源（云盘、NFS 等），由管理员准备，封装了底层实现细节；PVC（PersistentVolumeClaim）是"使用方"，是应用发出的存储申请，声明"我要多大、什么访问模式"。应用只跟 PVC 打交道、引用 PVC 挂载，不关心底层存储是什么。这种"提供与申请分离"的设计，让应用 YAML 与存储实现彻底解耦——运维换存储后端（NFS 换云盘），应用一个字不用改。
>
> 🎁 **加分答案**：能补一句"这跟 Pod 申请 CPU/内存是同一个思路——声明需求、屏蔽实现"，再展开动态供应："有了 StorageClass，管理员不用预建 PV，PVC 指定 storageClassName 就能自动创建 PV，云环境下主流是动态供应"。如果能再提醒一句"动态供应默认回收策略是 Delete，删 PVC 会连数据一起删，数据库要小心"，说明你有真实的生产经验。

---

## 🔍 服务发现原理：集群内服务怎么找到彼此

### 从第 16 篇的 Service 再往前一步

第 16 篇讲 Service 时留了一句话："Service 提供一个固定的虚拟 IP 和 DNS 名称，请求会被自动转发到当前存活的某个后端 Pod。"当时为了讲清楚"为什么需要 Service"，我们没往下钻。这一章，就把这条链路**彻底钻透**：当集群里一个 Pod 里的应用，用服务名去访问另一个服务时，背后到底发生了什么。

这是"内部怎么互访"的完整答案，也是理解 Kubernetes 网络的基础。

### 一次集群内调用的完整链路

假设 HIS 系统里，挂号服务（`register`）需要调用患者服务（`patient`）查患者档案。挂号服务里代码写的是：

```text
GET http://patient/api/patient/12345
```

注意：代码里写的是服务名 `patient`，不是 IP。这个请求发出后，会经历下面四步：

1. **应用发起 DNS 查询**：挂号服务的 Pod 要连 `patient`，先得知道它的 IP。Pod 里发的 DNS 查询，会被送到集群内置的 DNS 服务——通常是 **CoreDNS**。
2. **CoreDNS 解析出 Service 的 ClusterIP**：CoreDNS 维护着集群里所有 Service 的 DNS 记录。它把 `patient` 解析成这个 Service 的 ClusterIP（那个虚拟 IP）。
3. **请求发往 ClusterIP**：应用拿到 ClusterIP 后，向它发起 HTTP 请求。这个 ClusterIP 是虚拟的，不属于任何真实网卡，数据包发出去后，会被节点上的一条网络规则"拦截"。
4. **kube-proxy 规则转发到健康 Pod**：拦截这个数据包的，是 `kube-proxy` 在每个节点上维护的网络规则。规则把"发往 `patient` 这个 ClusterIP 的流量"改写（DNAT）成"发往某个健康后端 Pod 的真实 IP"。最终请求落到一个活着的患者服务 Pod 上。

这条链路可以用一句话概括：**服务名 → CoreDNS 解析 → ClusterIP → kube-proxy 转发 → 健康 Pod**。理解了它，你就同时理解了"服务发现"和"负载均衡"在 K8s 里是怎么实现的——它们不是两个独立系统，而是这条链路上相邻的两环：DNS 负责"找到入口"，kube-proxy 负责"分发到实例"。

### DNS 记录格式：那个又长又绕的全限定名

CoreDNS 里，每个 Service 的完整 DNS 记录格式是：

```text
<service-name>.<namespace>.svc.cluster.local
```

比如 `default` 命名空间里的 `patient` 服务，全限定名（FQDN）就是 `patient.default.svc.cluster.local`（`cluster.local` 是默认的集群域名后缀）。

那为什么挂号服务的代码里，只写一个 `patient` 就能解析到？这就涉及 Kubernetes 给每个 Pod 生成的 `/etc/resolv.conf` 里的 **search 列表**。进到任意一个 Pod 里看这个文件，大概长这样：

```text
nameserver 10.96.0.10          # 指向集群 DNS（CoreDNS）的地址
search default.svc.cluster.local svc.cluster.local cluster.local
options ndots:5
```

那个 `search` 列表的意思是：当你查询一个**不带点或点不够多**的名字时，DNS 会依次用这些后缀去补全、逐个尝试。这里 `options ndots:5` 里的 `ndots` 决定了「点不够多」的判定标准——**名字里的点少于 5 个时，解析器会优先按 search 列表补全尝试**（`patient` 一个点都没有，自然先试 `patient.default.svc.cluster.local`）；只有名字里的点 ≥ 5 个，才会被当作一个已完整的域名、不补全直接查询。所以查 `patient` 时，会先尝试 `patient.default.svc.cluster.local`——命中，于是解析成功。这就是"同命名空间里直接用服务名"能工作的原理：**靠 search 列表自动补全了命名空间和域名后缀**。

跨命名空间访问就要多写一点了。如果挂号服务在 `default` 命名空间，患者服务在 `prod` 命名空间，那挂号服务里得写 `patient.prod`（或完整写 `patient.prod.svc.cluster.local`）——因为 search 列表只会补 `default` 命名空间，不带命名空间的 `patient` 只会去 `default` 里找，找不到 `prod` 里的那个。

还有一个值得知道的变体：**Headless Service（无头服务）**。如果 Service 的 `clusterIP: None`，它就没有虚拟 IP，DNS 解析 `patient` 时返回的不是一个 ClusterIP，而是**所有后端 Pod 的 IP 列表**。这种模式用于"应用要自己选择连哪个实例"的场景（比如数据库主从、要精确连接每个节点的分布式系统），客户端拿到 Pod IP 列表后自己决定连谁、自己轮询。普通 Service 和 Headless Service 的 DNS 行为差异，是理解"服务发现"进阶场景的一把钥匙。

### CoreDNS 的角色：不是静态配置文件

一个容易有的误解是：CoreDNS 是不是像传统 DNS 服务器那样，有个配置文件静态列着"patient 对应 10.96.0.x"？**不是。**

CoreDNS 是动态的。它通过 watch apiserver，持续监听集群里 **Service 和 Endpoints（Service 背后的 Pod 列表）的增删改事件**。每当有新的 Service 创建，CoreDNS 自动为它生成一条 DNS 记录；每当 Service 背后的 Pod 变化（旧 Pod 挂了、新 Pod 起来了），CoreDNS 自动更新对应的解析结果。它维护的 DNS 记录，**永远是集群当前状态的实时反映**——这正是"声明式 + 控制器"模式在服务发现里的体现：CoreDNS 也是一个"观察者"，持续把"集群里有哪些服务"这个实际状态，同步成 DNS 查询能拿到的结果。

这也解释了为什么 Service 能提供"稳定入口"：Pod 的 IP 天天变，但 Service 的名字和 ClusterIP 不变，CoreDNS 始终把 `patient` 指向那个稳定的 ClusterIP，至于 ClusterIP 背后转发到哪个 Pod，那是 kube-proxy 的活。

### kube-proxy 的两种实现：iptables 模式与 IPVS 模式

链路里最后一步——"ClusterIP 怎么转发到健康 Pod"，是 kube-proxy 实现的。它有两种主要模式，这也是个面试爱问的对比点。

**iptables 模式（默认，历史最久）**：kube-proxy 为每个 Service 在节点上写一堆 iptables 规则。发往 ClusterIP 的包，会被这些规则匹配到，然后以随机（或轮询）的方式 DNAT 到某个后端 Pod 的 IP。它的问题是：**所有转发逻辑都是靠一条条 iptables 规则线性匹配的**，当集群里 Service 和 Pod 数量很大时，规则数量爆炸，不仅匹配性能下降，而且**每次 Pod 增删，整批规则都要重写**，更新延迟变大。下面是官方文档里 iptables 模式的示意图：

![Kubernetes Service 的 iptables 模式工作原理示意：发往 ClusterIP 的流量被节点上的 iptables 规则匹配，再由规则改写转发到某个后端 Pod](assets/services-iptables-overview.png)

**IPVS 模式（大规模推荐）**：IPVS 是 Linux 内核里一个专门做四层负载均衡的模块（LVS 的核心）。kube-proxy 用 IPVS 时，转发逻辑变成内核里的一个哈希表查找——**O(1) 的查找效率**，不随 Service 数量线性退化，而且支持更多负载均衡算法（轮询、最少连接、源地址哈希等），转发延迟更低。规模一大，IPVS 的优势就体现出来了。官方文档里 IPVS 模式的示意图：

![Kubernetes Service 的 IPVS 模式工作原理示意：流量通过内核 IPVS 模块做负载均衡，哈希查找转发到后端 Pod，效率更高且支持更多算法](assets/services-ipvs-overview.png)

两者对比一句话：**iptables 简单够用但规模大时性能退化，IPVS 高效但需要内核模块支持**。中小集群 iptables 完全够用，大型集群才需要考虑 IPVS。这是"面试向 + 能看懂线上配置"定位下，需要知道但不必精通的部分。

### 回扣第 11 篇：Compose 的"服务名互访"是同一套思想

第 11 篇讲 Docker Compose 时提过一句：Compose 编排的多个服务默认放进同一个网络，服务之间能直接"用服务名互访"，背后是 Docker 内置的 DNS 解析。现在你能看出来了：**Kubernetes 的 CoreDNS + Service 服务发现，是同一套"用名字而不是 IP 互相访问"思想的更完整版本**。

Compose 的场景是单机，DNS 记录相对静态；Kubernetes 的场景是集群，Service 背后的 Pod 随时在变，所以它需要 CoreDNS 动态维护记录、kube-proxy 动态转发流量，把"服务发现"做成了一套能应对 Pod 频繁生灭的完整机制。理解了这条演化脉络，你就不是孤立地背"CoreDNS 是什么"，而是知道它从哪来、为什么长这样。

> 💬 **面试官**：Kubernetes 集群内的服务发现是怎么工作的？
>
> ✅ **标准答案**：集群内置 CoreDNS 作为 DNS 服务，每个 Service 创建时自动获得一条 DNS 记录，格式是 `<service-name>.<namespace>.svc.cluster.local`，同命名空间内可以直接用服务名简写（靠 Pod 的 `/etc/resolv.conf` search 列表自动补全）。Pod 里的应用用服务名发请求，先经 CoreDNS 解析出 Service 的 ClusterIP，请求发往这个虚拟 IP，再由每个节点上 kube-proxy 维护的网络规则转发到某个健康的后端 Pod。整个过程应用代码里写的是稳定的服务名，而不是易变的 Pod IP。
>
> 🎁 **加分答案**：能补一句"CoreDNS 不是静态配置文件，而是 watch apiserver 动态维护记录，是控制器模式在服务发现里的体现"，再补"kube-proxy 有 iptables 和 IPVS 两种实现，iptables 简单但大规模下规则爆炸、IPVS 是内核哈希查找 O(1) 更高效"，说明你把服务发现的完整链路和它的工程实现都吃透了。

---

## 🚪 外部流量怎么进集群：Ingress

### 问题：Service 不能直接对外吗？

前面第三章解决了"集群内部怎么互访"，但外部用户（浏览器、App）要访问你的应用，流量得先进到集群。有人会问：Service 不是有四种类型吗？NodePort、LoadBalancer 不是能对外吗？**为什么还需要 Ingress？**

答案在于：Service 的对外方式都有明显局限，而且**解决不了"HTTP 层的路由"问题**。把 Service 的四种类型按"怎么对外"重新排一遍，能看清这个演进：

| 类型 | 怎么对外 | 局限 |
|---|---|---|
| ClusterIP | 只在集群内部可达 | 外部根本进不来 |
| NodePort | 每个节点开一个固定端口（如 30000+） | 用户得记"节点 IP + 端口"，端口不优雅，且一个端口对应一个服务 |
| LoadBalancer | 调用云厂商的负载均衡器 | 每暴露一个服务就建一个云 LB，**贵**，且是四层转发 |
| Ingress | 一个入口，按域名/路径分流到多个服务 | 需要集群里跑 Ingress Controller |

关键差别在最后一列：**NodePort 和 LoadBalancer 是"四层（L4）"的**，它们只做 TCP/UDP 级别的转发，不理解 HTTP——不知道你访问的是哪个域名、哪条路径。而真实世界的 Web 流量，恰恰需要"七层（L7）"的路由能力：`his.example.com/register` 去挂号服务，`his.example.com/pharmacy` 去药房服务，`api.his.example.com` 去后端 API。**这个"按域名和路径分流"的需求，Service 满足不了，得靠 Ingress。**

### Ingress 与 Service 的分工

现在可以给这两个对象一个清晰的分工了：

- **Service**：集群内部的稳定访问入口 + 四层（TCP/UDP）负载均衡。它回答"集群里这一组 Pod 的稳定入口在哪"。
- **Ingress**：处理外部 HTTP(S) 流量，按域名/路径规则，把流量路由到集群内不同的 Service。它回答"外部流量按什么规则分给哪个服务"。

两者是**互补的，不是替代的**。Ingress 的每条路由规则，最终还是要指向某个 Service——Ingress 负责"分流"，Service 负责"分发到 Pod"。一个典型的组合是：前端静态资源一个 Service，后端 API 一个 Service，Ingress 按路径把 `/api` 分给后端、其余分给前端。

### Ingress 只是规则声明，Ingress Controller 才落地

这是本章最核心、也最容易踩坑的一个概念区分。先看官方这张示意图，建立起"Ingress 是一个入口、按规则把流量分流到多个后端 Service"的整体印象：

![Ingress 工作原理示意：外部流量进入 Ingress 后，由 Ingress Controller 根据规则把流量分流到集群内不同的 Service](assets/ingress.png)

**Ingress 对象本身，只是一份"路由规则"的声明**，写在 YAML 里：

```yaml
apiVersion: networking.k8s.io/v1   # 稳定版本，1.19 起
kind: Ingress
metadata:
  name: his-ingress
spec:
  rules:
  - host: his.example.com          # 按域名匹配
    http:
      paths:
      - path: /register            # 按路径匹配
        pathType: Prefix
        backend:
          service:
            name: register-svc     # 路由到挂号服务的 Service
            port:
              number: 80
      - path: /pharmacy
        pathType: Prefix
        backend:
          service:
            name: pharmacy-svc     # 路由到药房服务的 Service
            port:
              number: 80
```

这份 YAML 清楚地声明了"谁访问 `his.example.com/register` 就转到挂号服务，访问 `his.example.com/pharmacy` 就转到药房服务"。但关键来了：**你 `kubectl apply` 这份 Ingress YAML，它只是被写进了 etcd，什么都没发生**——集群里没有谁去真正执行这些路由规则。

要让它生效，集群里必须跑着一个 **Ingress Controller**（入口控制器）——一个真正监听端口、接收外部流量、执行路由规则的组件。最常用的是 **Nginx Ingress Controller**：它本身是跑在集群里的一个应用，持续 watch Ingress 对象的增删改，然后**动态生成 Nginx 的配置并 reload**，用 Nginx 作为实际的外部流量入口，执行那些域名/路径路由规则。

看到这里，本系列第 12、13 篇讲的 Nginx 知识就全串起来了：**Ingress Controller 本质上是把 Kubernetes 声明式的路由意图，翻译成了具体的 Nginx `server`/`location` 配置**。你写的 `host: his.example.com` 对应 Nginx 的 `server_name`，`path: /register` 对应一个 `location /register`，`backend.service` 对应 `proxy_pass` 到那个 Service。Ingress 把"我要什么路由"声明出来，Ingress Controller 负责"用 Nginx 把它落地"。这也解释了为什么官方文档会说"只创建 Ingress 资源没有任何效果"——因为规则声明和规则执行，是解耦的两个角色。

不同的 Ingress Controller 有不同的实现（Nginx、Traefik、HAProxy、各大云的 Ingress 等），但它们都遵守同一套 Ingress 规则声明。所以选哪个 Controller 是运维的选型，而 Ingress 这份声明是通用的。

### 外部访问的四级演进

把 Service 四类型 + Ingress 串起来，能看到 Kubernetes 里"怎么把服务暴露给外部"有一条清晰的演进路径，理解它比死记每种类型有用得多：

1. **ClusterIP**：只在集群内部。外部进不来，不是给外部用的。
2. **NodePort**：在每个节点开一个高位端口（30000-32767 区间），外部通过"任意节点 IP + 端口"访问。能用，但不优雅——用户要记端口号，端口是稀缺资源，一个服务占一个端口，服务多了端口管理就是噩梦。
3. **LoadBalancer**：调用云厂商的负载均衡器，外部通过云 LB 的 IP 访问。体验好，但**每暴露一个服务就要建一个云 LB**，几十个服务就是几十个 LB，成本高、还都是四层转发、没有七层路由能力。
4. **Ingress**：一个统一的入口（一个 Ingress Controller + 一个对外 IP/域名），按域名和路径把流量分流到几十个不同的 Service。**一次配置，一个入口，服务全部可达**——这是生产环境的主流做法。

这条演进路径的终点是 Ingress，因为它是唯一一个"既省钱（一个入口）、又有七层路由能力（按域名路径分流）"的方案。理解了这条路径，你就理解了为什么微服务架构下，Ingress 几乎是标配。

### 规则类型与 TLS 终止

Ingress 的路由规则支持几种常见形态，都在 `spec.rules` 里：

- **基于域名（host）**：`api.his.example.com` 和 `web.his.example.com` 指向不同服务——类似 Nginx 的虚拟主机。
- **基于路径（path）**：同一个域名下，`/register`、`/pharmacy` 分流到不同服务——类似 Nginx 的 `location`。
- **TLS 终止**：在 Ingress 上配置 HTTPS，由 Ingress Controller 终结 TLS 连接，证书存在 `kubernetes.io/tls` 类型的 Secret 里。这正好接上了第一章讲的 Secret 类型。

这三种规则可以组合使用，一份 Ingress 声明里可以既有域名分流、又有路径分流、还带 HTTPS。

> 💬 **面试官**：Service 和 Ingress 的分工区别是什么？为什么需要单独的 Ingress Controller？
>
> ✅ **标准答案**：Service 提供的是集群内部的稳定访问入口和四层（TCP/UDP）负载均衡，不做 HTTP 层的域名/路径路由；Ingress 专门处理外部 HTTP(S) 流量，按域名和路径规则把流量路由到集群内不同的 Service。Ingress 本身只是一份路由规则的声明，不执行任何转发——必须由集群里跑着的 Ingress Controller（如 Nginx Ingress Controller）去 watch Ingress 规则、真正落地执行，所以只创建 Ingress 资源是没有效果的。
>
> 🎁 **加分答案**：能补一句"NodePort 和 LoadBalancer 都是四层转发、不懂 HTTP，而 Web 流量需要按域名/路径分流，这是七层能力，只有 Ingress 有"，再补"Ingress Controller 本质是把声明式路由翻译成 Nginx 的 server/location 配置，对应 proxy_pass 到 Service"——这句话能把本系列 Nginx 的知识和 K8s 串起来，是区分"背过定义"和"真懂机制"的关键。如果能再提一句"一个 Ingress Controller 一个入口就能分流到几十个服务，相比每个服务建一个云 LB 省钱得多"，说明你理解的是工程选型，不只是概念。

---

## 🛠️ 实践演示：亲自踩一遍"改了配置不生效"和"按路径分流"

概念讲完了，动手验证两件最值得亲手做一次的事。

### 演示一：ConfigMap 环境变量注入，验证"改了不生效"

这个演示专门用来亲身体会第一章那个"改了配置为什么不生效"的坑，它比任何文字解释都深刻。

1. **创建一个 ConfigMap，注入一个测试 Pod。** 先建一个 ConfigMap，里面存一个环境变量：

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: demo-config
data:
  APP_MESSAGE: "hello-v1"
```

再建一个 Pod，用环境变量方式把这个值注入，让 Pod 里能打印出来：

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: demo-pod
spec:
  containers:
  - name: demo
    image: nginx:1.25
    env:
    - name: APP_MESSAGE
      valueFrom:
        configMapKeyRef:
          name: demo-config
          key: APP_MESSAGE
```

`kubectl apply` 之后，进 Pod 里验证能读到这个环境变量：

```bash
kubectl exec demo-pod -- printenv APP_MESSAGE
# 输出：hello-v1
```

2. **改 ConfigMap，不重启 Pod，验证不生效。** 把 ConfigMap 里的值从 `hello-v1` 改成 `hello-v2`：

```bash
kubectl create configmap demo-config --from-literal=APP_MESSAGE=hello-v2 --dry-run=client -o yaml | kubectl apply -f -
```

然后再进同一个 Pod 读环境变量：

```bash
kubectl exec demo-pod -- printenv APP_MESSAGE
# 输出依然是：hello-v1
```

看到了吗？ConfigMap 改了，但 Pod 里读到的还是旧值。这就是"环境变量在进程启动时固定"的直接证据。

3. **重启 Pod，验证生效。** 删掉 Pod 让它重建（Pod 本身没有控制器管理，直接删了手动重建，或者用 Deployment 让它自动补）：

```bash
kubectl delete pod demo-pod
kubectl apply -f demo-pod.yaml   # 重新创建
kubectl exec demo-pod -- printenv APP_MESSAGE
# 输出：hello-v2
```

重启后，新进程启动时重新读了环境变量，才拿到新值。这三步走完，"改了配置为什么不生效"就不再是背下来的结论，而是你亲手验证过的事实。

### 演示二：两个应用 + Ingress 按路径分流

这个演示验证第四章的 Ingress 路由，需要本地集群跑一个 Ingress Controller（Minikube 里 `minikube addons enable ingress` 一条命令开启）。

1. **部署两个返回不同标识的简单应用，各配一个 Service。** 比如两个 Nginx 应用，一个页面显示"我是挂号服务"，一个显示"我是药房服务"，分别配好 `register-svc` 和 `pharmacy-svc` 两个 Service。

2. **写一份 Ingress，按路径前缀路由。** 用第四章那份 YAML：`/register` 前缀路由到 `register-svc`，`/pharmacy` 前缀路由到 `pharmacy-svc`。

3. **用不同路径请求，验证分流。** 通过 Ingress 的入口（本地可以是 `curl -H "Host: his.example.com" http://<ingress-ip>/register`）分别请求两个路径，确认返回的内容分别来自挂号服务和药房服务——一个入口，按路径分流到了两个不同的服务。

这个演示把"Ingress 是一个入口、按规则分流到多个 Service"从概念变成了亲眼所见。

---

## 💡 一张图总结（面试速记表）

| 知识点 | 一句话说清 | 考察频率 |
|---|---|---|
| ConfigMap vs Secret | 结构相同，分工不同：ConfigMap 放非敏感配置，Secret 放密码密钥证书 | 高 |
| base64 不是加密 | 编码可无密钥反解，保护靠 etcd 加密 + RBAC，不靠 base64 | 高 |
| 两种注入方式 | 环境变量逐 key、进程启动时固定；挂载文件整份配置、应用读文件 | 高 |
| 配置更新生效 | 环境变量改了必重启；挂载文件 kubelet 会同步但应用要自己 reload | 高 |
| PV vs PVC | PV 是提供方（实际存储），PVC 是使用方（申请声明），提供与申请分离 | 高 |
| StorageClass | 存储模板，PVC 指定它就能自动创建 PV，动态供应是云环境主流 | 中 |
| 访问模式 | RWO 单节点读写 / ROX 多节点只读 / RWX 多节点读写 | 中 |
| 服务发现链路 | 服务名 → CoreDNS 解析 → ClusterIP → kube-proxy 转发 → 健康 Pod | 高 |
| DNS 全限定名 | `<service>.<namespace>.svc.cluster.local`，同命名空间可简写服务名 | 高 |
| CoreDNS | 不是静态配置，watch apiserver 动态维护记录 | 中 |
| kube-proxy 两模式 | iptables 简单但规模大退化，IPVS 内核哈希 O(1) 高效 | 中 |
| Service vs Ingress | Service 管内部入口 + L4，Ingress 管 L7 域名/路径路由 | 高 |
| Ingress vs Controller | Ingress 是规则声明，Controller 才落地执行（如 Nginx Ingress） | 高 |
| 对外演进 | ClusterIP → NodePort → LoadBalancer → Ingress（一个入口分流多服务） | 中 |

---

## 📝 留个问题

你在线上改了一个 ConfigMap 的值，改完发现应用行为没变。

先别急着说"重启试试"。想一想：这个配置是用环境变量注入的，还是挂载文件注入的？如果是环境变量，为什么改了一定不生效？如果是挂载文件，容器里的文件更新了吗，如果更新了应用为什么还是没反应？要让它生效，除了重启 Pod，还有没有别的办法？顺着这几个问题往深处想，你会把"配置注入方式"和"应用加载配置的时机"这两件事彻底分清——这正是一线排查"改了配置不生效"时，第一件事要判断的。

等你带着这个问题的答案，进入下一篇讲"滚动更新与健康检查"时，还会再遇到同一个主题：那时不是改一个配置，而是发布一个新版本，怎么让旧 Pod 优雅退场、新 Pod 优雅接管——又是"状态变化"和"应用感知"之间那套微妙的关系。

---

## 参考资料

- ConfigMaps（配置对象的创建方式与注入方法），https://kubernetes.io/docs/concepts/configuration/configmap/
- Secrets（敏感信息对象与 base64 编码说明），https://kubernetes.io/docs/concepts/configuration/secret/
- Persistent Volumes（PV/PVC/StorageClass 的存储抽象模型），https://kubernetes.io/docs/concepts/storage/persistent-volumes/
- DNS for Services and Pods（集群内 DNS 服务发现原理），https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/
- Service（Service 的虚拟 IP、DNS 与 kube-proxy 转发机制），https://kubernetes.io/docs/concepts/services-networking/service/
- Virtual IPs and Service Proxies（kube-proxy 的 iptables/IPVS 模式说明），https://kubernetes.io/docs/reference/networking/virtual-ips/
- Ingress（Ingress 资源与 Ingress Controller 的关系），https://kubernetes.io/docs/concepts/services-networking/ingress/

---

> 🔖 这是「前端运维深度拆解」系列的第 17 篇。上一篇：《Kubernetes 核心概念：架构组件、Pod-Deployment-Service 与命名空间》；下一篇预告：《Kubernetes 前端部署实战：容器化部署、滚动更新与健康检查、HPA 自动扩缩容》。
