# Linux 网络配置与排查全解：ip 命令、ss 端口监听、iptables 防火墙与分层排障（面试收藏级）

> **副标题**：不是背命令清单，而是建立一套「服务起了但连不上」的分层排查动线

> 面试官问你：「服务在本机 `curl localhost` 是通的，从别的机器访问就是连接超时，你怎么排查？」你开始背命令：「先 ping 一下……再 telnet 试试……」他打断你：「ping 通说明什么？telnet 不通又说明什么？这两步之间你跳过了哪几层？」大部分人的问题不是不会敲命令，而是**从来没有把这些命令组织成一条按层次推进的排查链路**。这篇文章要补的，就是这条链路，以及链路上每个环节背后的原理。

---

## 这篇文章解决什么问题

很多做了五到十年开发的人，服务部署了无数个，却说不清几件事：

- 服务明明启动成功了，为什么外部就是连不上？该按什么顺序查？
- `ss -tlnp` 那几列输出，到底每一列在说什么？
- 为什么推荐用 `ss` 而不是 `netstat`？`ip` 替代 `ifconfig` 又是为了什么？
- iptables 和 firewalld 是什么关系？REJECT 和 DROP 有什么区别？
- 容器里的应用明明监听了 3000 端口，宿主机外面为什么访问不到？

这些问题看起来散，其实只有一条主线：

> **先认识这台机器的网络（`ip` 两件套）→ 看清谁在监听（`ss` 逐列读 + `127.0.0.1` vs `0.0.0.0`）→ 分层测连通（ping/telnet/nc/curl 各管一层）→ 防火墙层（iptables 与 firewalld）→ 串成排障动线（服务起了但连不上）→ 网络命名空间（容器网络的第一块积木）**

全篇按这条线展开。每一章都回答一个「为什么」，命令只是把答案落到手上的工具。读完之后，你会得到两样东西：一套遇到「连不上」就能直接套用的分层排查清单，以及一份能直接拿去面试的答案模板。

---

## 🧭 先认识这台机器的网络：ip 命令与新旧交替

排查网络问题的第一步，不是急着 ping 谁，而是先看清这台机器自己的网络长什么样：有哪些网卡、每个网卡的 IP 是什么、默认网关在哪。这一步用两条命令就够了。

### ip addr：机器有哪些网卡、哪些 IP

```bash
ip addr          # 查看所有网络接口与 IP 地址，可简写为 ip a
```

```text
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc mq state UP
    link/ether 00:0c:29:13:5d:74 brd ff:ff:ff:ff:ff:ff
    inet 192.168.1.11/24 brd 192.168.1.255 scope global dynamic eth0
```

逐行读这段输出：

- `lo` 是**回环接口**（loopback），IP 固定是 `127.0.0.1/8`。它不对应任何物理网卡，本机进程之间通过它通信。后面讲监听地址时会回到它。
- `eth0` 是第一块以太网卡。`link/ether` 后面是它的 MAC 地址；`inet` 后面是它的 IPv4 地址，`/24` 是子网掩码（255.255.255.0）。
- `state UP` 表示接口已启用。如果一台机器「连自己都 ping 不通外部」，先看这里是不是 DOWN。
- 网卡名不一定是 `eth0`。新的命名规范下可能是 `ens33`、`enp0s3` 这种「固件位置」命名，虚拟机里尤其常见。

### ip route：包往哪走

```bash
ip route         # 查看路由表，可简写为 ip r
```

```text
default via 192.168.1.1 dev eth0
192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.11
```

第一条是**默认路由**：目的地不在路由表里明确列出的包，全部交给 `192.168.1.1` 这个网关转发。「机器能不能上网」的第一判断点就在这——没有 default 路由，跨网段的通信一律不通。第二条是说本网段（`192.168.1.0/24`）内的机器直接通过 `eth0` 直达，不走网关。

### ifconfig 和 route 为什么成了「旧命令」

`ifconfig`、`route`、`netstat` 同属 **net-tools** 这个老工具包，2001 年之后就停止新增功能了。它们有三个硬伤：

- 每次执行都要遍历 `/proc/net/` 下的文本文件再解析，连接一多就慢。
- 功能割裂：`ifconfig` 管不了路由，`route` 管不了网卡，而 `ip` 一个命令通过子命令（`ip addr`/`ip route`/`ip link`）全覆盖。
- 部分现代内核特性（多地址、策略路由）它们根本显示不了。

`ip` 命令来自 **iproute2** 包，直接通过内核的 netlink 接口获取信息——这是后面讲 `ss` 时会再遇到的一条演进主线：**用内核的原生接口替代解析文本文件**。新系统上 `ifconfig` 经常默认就没装，看到它还能用的机器，说明是老环境。

> **面试官**：`ifconfig` 和 `ip` 是什么关系？为什么现在推荐用 `ip`？
>
> **标准答案**：两者都用来查看和配置网络接口。`ifconfig` 来自 net-tools 包，通过解析 `/proc/net/` 下的文本文件获取信息，2001 年后停止功能更新，且管不了路由；`ip` 来自 iproute2 包，通过内核 netlink 接口直接获取信息，速度快，用 `ip addr`、`ip route`、`ip link` 等子命令统一覆盖接口、路由、邻居表的管理，还能操作现代内核特性。
>
> **加分答案**：能补一句「这是一类演进趋势：`ss` 替代 `netstat`、`ip` 替代 `ifconfig`/`route`，都是同一批人推动的『用 netlink 内核接口替代解析 /proc 文本』」——这说明你理解的是设计思路，不是背了两条命令对照表。

### 查漏补缺：老式 ifcfg-eth0 与 ifup/ifdown

在 CentOS 6 时代，网卡配置写在 `/etc/sysconfig/network-scripts/ifcfg-eth0` 里，用 `setup` 工具或直接改文件，然后 `service network restart` 生效。这份笔记里的参数表到今天仍是理解静态 IP 配置的最好教材：

| 参数 | 含义 |
| --- | --- |
| TYPE=Ethernet | 网卡类型 |
| DEVICE=eth0 | 网卡接口名称 |
| ONBOOT=yes | 系统启动时是否自动加载 |
| BOOTPROTO=static | 地址协议：static 静态 / dhcp 动态 |
| IPADDR=192.168.1.11 | 网卡 IP 地址 |
| NETMASK=255.255.255.0 | 子网掩码 |
| GATEWAY=192.168.1.1 | 网关地址 |
| HWADDR=00:0C:29:13:5D:74 | MAC 地址 |
| NM_CONTROLLED=yes | 是否交给 NetworkManager 托管 |

![CentOS 6 时代 setup 工具的网卡配置界面，Device Configuration 里选择要配置的 eth0 网卡](https://cdn.nlark.com/yuque/0/2021/png/738210/1634735930118-bf072da8-0d08-47e6-b2c1-e9d9438f005f.png)

临时重启网卡的命令对：

```bash
ifdown eth0       # 关闭网卡
ifup eth0         # 再启用网卡，重读配置
```

要知道的演进是：RHEL 7 之后这套 `network-scripts` 逐渐退场，改由 **NetworkManager**（`nmcli`/`nmtui`）接管，CentOS 8 开始 `ifcfg-*` 文件也被 keyfile 格式取代。但在遗留系统上，`ONBOOT=no` 仍然是「服务器重启后 IP 没了」的经典原因——机器重启后网络不通，先查配置里这条。

### 查漏补缺：VMware 三种网络模式

用 VMware/GitLab CI 的虚拟机做实验时，虚拟机怎么接入网络决定了「外部能不能访问它」。VMware 提供三种模式：

![VMware 桥接模式示意图：虚拟机经 VMnet0 虚拟网桥直接接入真实网络，与宿主机地位对等](https://cdn.nlark.com/yuque/0/2021/png/738210/1634722615851-3cb68b3a-b15f-4e31-901f-a6362ba35dc0.png)

**bridged（桥接）**：VMnet0 相当于一台虚拟网桥，宿主机和虚拟机各自作为端口挂在上面，**地位对等**。虚拟机像局域网里一台独立主机，需要手工配置同网段 IP；VMnet0 不提供 DHCP。

![VMware 主机模式示意图：虚拟机连在仅主机网络 VMnet1 上，与真实网络隔离，由 VMnet1 的 DHCP 分配地址](https://cdn.nlark.com/yuque/0/2021/png/738210/1634723533954-be85c26b-96f5-4d28-89b1-fb173ac8569b.png)

**host-only（主机模式）**：虚拟机之间可以互访，也能访问宿主机，但**与真实网络隔离**。TCP/IP 配置由 VMnet1 上的 DHCP 动态分配，IP 是随机的。

![VMware NAT 模式示意图：虚拟机借助宿主机的 NAT 功能访问公网，虚拟机可单向访问外部，外部不能主动访问虚拟机](https://cdn.nlark.com/yuque/0/2021/png/738210/1634723862767-b06f910b-42f4-42b0-9dae-ab60e4eb3e9d.png)

**NAT（网络地址转换）**：虚拟机借助宿主机的 NAT 功能，通过宿主机器所在网络访问公网，地址由 VMnet8 的 DHCP 提供。虚拟机可以**单向**访问其他工作站——其他工作站不能主动访问虚拟机。

把 NAT 模式记在心里，后面讲云主机安全组时你会发现：**「里面能主动出去，外面进不来」不是一个 bug，而是一类网络设计的默认姿态**。

---

## 👁 谁在监听：ss -tlnp 逐列拆解

「服务起了但连不上」排查的第一问永远是：**进程真的在监听目标端口吗？**这一问由 `ss` 回答。

```bash
ss -tlnp         # 查看当前监听的 TCP 端口与对应进程
```

```text
State   Recv-Q  Send-Q  Local Address:Port   Peer Address:Port  Process
LISTEN  0       128     0.0.0.0:22           0.0.0.0:*          users:(("sshd",pid=980,fd=3))
LISTEN  0       128     127.0.0.1:3000       0.0.0.0:*          users:(("node",pid=1201,fd=18))
LISTEN  0       80      *:3306               *:*                users:(("mysqld",pid=1560,fd=21))
```

四个选项逐个拆：`-t` 只看 TCP（`-u` 是 UDP），`-l` 只看监听状态的套接字（LISTEN），`-n` 用数字显示端口不做域名解析（否则 `:22` 会变成 `:ssh`，慢且干扰判断），`-p` 显示占用该端口的进程（需要 root 权限才能看到别人的进程）。

输出列逐个读：

- **State**：`LISTEN` 表示正在监听。SSH 监听 22、MySQL 监听 3306，这都是预期内的。
- **Local Address:Port**：**本篇最重要的一列**。`0.0.0.0:22` 表示监听所有网卡的 22 端口；`127.0.0.1:3000` 表示只监听回环接口的 3000 端口——下一节整个讲它。`*:3306` 的 `*` 在 IPv6 套接字上表示同时接收 IPv4/IPv6 连接。
- **Process**：进程名、PID、套接字对应的文件描述符。`pid=1201` 拿到后可以回头用 `ps` 查这个进程的完整命令行。

### 监听地址 127.0.0.1 与 0.0.0.0 的区别

这是「本机能访问、外部连不上」**最高频**的一个原因，也是大纲里明确列出的面试核心问。

进程绑定时写的监听地址，决定了谁能连它：

| 监听地址写法 | 谁能连上 |
| --- | --- |
| `127.0.0.1:3000` | 仅本机进程 |
| `192.168.1.11:3000` | 本机 + 能路由到这个 IP 的机器 |
| `0.0.0.0:3000` | 所有网卡上的所有 IP，谁都可能连 |
| `::`（IPv6） | 同上，IPv6 通配，多数系统默认同时收 IPv4 |

不少开发工具和数据库**默认就绑定 `127.0.0.1`**（Redis、PostgreSQL 的 `listen_addresses`、Flask 开发服务器、Vite dev server 都是），初衷是开发/缺省状态下不暴露到网络。于是出现经典一幕：本机 `curl localhost:3000` 返回 200，从其他机器 `curl 192.168.1.11:3000` 得到 connection refused。因为请求确实到达了这台机器，但内核在 `192.168.1.11` 这个地址上**没有任何进程监听 3000**，按 TCP 协议回一个 RST——表现为「连接被拒绝」。

排查时不需要猜，`ss -tlnp` 的 Local Address 列一眼定案。修复就是把监听地址改成 `0.0.0.0`（或显式写本机内网 IP）再重启进程。

**真实场景**：HIS 系统的药品查询接口部署后，测试同学反馈「部署脚本全绿、健康检查通过」，但浏览器就是打不开。开发在本机 `curl localhost:8080` 是通的，一度怀疑是网络问题。`ss -tlnp` 一看，`127.0.0.1:8080`——Node 应用启动时没传 host 参数，用了框架默认值。改成 `0.0.0.0` 重启，立刻恢复。

### ss 为什么比 netstat 快

`netstat -tlnp` 的输出和 `ss -tlnp` 几乎一样，老系统上 `netstat` 也还在用。但在连接数多的服务器上，两者差距是数量级的：

- `netstat` 通过**遍历并解析 `/proc/net/tcp` 等文本文件**取数。连接数上万时，逐行读文本、做字符串解析，开销线性上涨。
- `ss` 通过内核的 **netlink 接口**直接向内核查询套接字表，内核按需构造二进制数据返回，没有文本解析这一层。

这和 `ip` 替代 `ifconfig` 是同一件事：**Linux 的现代工具在整体性地从「解析内核导出的文本文件」转向「走内核原生接口拿结构化数据」**。理解了这条主线，你就明白为什么新系统里 `netstat`/`ifconfig`/`route` 默认都不装了——不是被删掉了，是被替代了。

> **面试官**：`ss` 相比 `netstat` 有什么改进，为什么更推荐用 `ss`？
>
> **标准答案**：`netstat` 遍历解析 `/proc/net/` 下的文本文件获取连接信息，连接数大时开销大、速度慢；`ss` 走内核 netlink 接口直接查询套接字表，速度快得多，且能显示 netstat 显示不了的 TCP 内部状态信息。两者输出格式接近，`ss -tlnp` 可以无痛替换 `netstat -tlnp`。
>
> **加分答案**：能补一句「这是同一类演进：`ip` 替代 `ifconfig`/`route` 也是从解析 /proc 文本转为 netlink，iproute2 工具族的整体设计」——把单个命令的对比讲成了内核接口设计趋势，这是 5 年以上经验该有的视角。

### 笔记里的两个监控脚本

把 `ss`/`netstat` 的输出接进管道，就是最朴素的端口监控。两个直接可用的例子：

**检查 MySQL 是否在监听**（`netstat -lnt | grep 3306` 有输出就说明活着）：

```bash
#!/bin/sh
PortNum=`netstat -lnt | grep 3306 | wc -l`
if [ $PortNum -eq 1 ]
then
  echo "mysqld is running."
else
  echo "mysqld is stoped."
fi
```

**统计当前已建立的连接数**（ESTABLISHED 是 TCP 三次握手完成、正在传数据的连接）：

```bash
netstat -an | grep ESTABLISHED | wc -l
```

第一条脚本的本质是「端口在监听 ≈ 服务活着」，这也是后面 K8s readiness 探针做端口检查的思路。第二条统计建立中的连接数，压测时用它看并发是否真的打上来了。`grep -c` 可以替代 `grep | wc -l`，一次完成计数。

> **面试官**：监听地址写 `127.0.0.1` 和 `0.0.0.0` 有什么区别？这个区别导致过什么实际问题？
>
> **标准答案**：`127.0.0.1` 只绑定回环接口，仅本机进程可以连接；`0.0.0.0` 绑定所有接口，外部机器可连。绑定 `127.0.0.1` 时，外部请求到达本机后内核发现对应地址上无人监听，直接回 RST，表现为 connection refused——这是「本机 curl 通、外部连不上」的高频原因。`ss -tlnp` 的 Local Address 列可以直接看出绑定的地址。
>
> **加分答案**：能补一句「很多框架默认监听 127.0.0.1 是安全设计，生产化部署时要显式改 host；容器里更隐蔽——监听 127.0.0.1 的进程连 `-p` 端口映射都救不了，因为转发发生在宿主机网卡上」。能主动把容器场景连进来，说明真的踩过。

---

## 📡 分层测连通：ping、telnet、nc、curl 各管一层

确认进程在正确监听之后，下一组工具回答「从我这台机器到目标，每一层通不通」。关键是：**每个工具只负责一层，别用一个工具的结果推断另一层的结论。**

| 工具 | 工作层次 | 回答的问题 |
| --- | --- | --- |
| `ping` | IP 层（ICMP） | 目标主机/网段可达吗 |
| `traceroute` / `mtr` | IP 层路径 | 包沿途经过哪些跳，断在哪一跳 |
| `telnet` / `nc` | TCP 层 | 目标端口能建立 TCP 连接吗 |
| `curl` | HTTP 层 | HTTP 请求有响应吗，状态码是什么 |

### ping：主机可达吗

```bash
ping -c 3 192.168.1.11    # 发 3 个 ICMP 包后停止
```

```text
PING 192.168.1.11 (192.168.1.11) 56(84) bytes of data.
64 bytes from 192.168.1.11: icmp_seq=1 ttl=64 time=0.431 ms
64 bytes from 192.168.1.11: icmp_seq=2 ttl=64 time=0.398 ms
--- 192.168.1.11 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss
```

逐行读：`ttl=64` 是包还能经过的路由跳数，每过一跳减 1，到 0 还没到就丢弃；`time` 是往返时延；`3 transmitted, 3 received` 表示无丢包。

两个必须记住的**边界**：其一，ping 测的是 ICMP，**服务端口不监听时 ping 依然通**——ping 通完全不等于业务可用。其二，很多云服务器**默认禁 ping**（安全组不放通 ICMP），ping 不通也不代表机器有问题。所以 ping 只能作为「主机层」的参考信号，不能作为最终结论。

一个用于批量检查的脚本（对每个参数 IP 发一个包，根据成败输出 ok/wrong）：

```bash
#! /bin/bash
for IP in $@; do
        if ping -c 1 $IP &>/dev/null;then
                echo "$IP is ok"
        else
                echo "$IP is wrong"
        fi
done
```

### telnet 与 nc：TCP 端口能通吗

```bash
telnet 192.168.1.11 3306        # 老牌 TCP 端口探测
```

```text
Trying 192.168.1.11...
Connected to 192.168.1.11.
Escape character is '^]'.
```

看到 `Connected` 就说明 **TCP 三次握手成功**，端口是开的；卡在 `Trying` 直到超时，说明包被丢弃；立刻 `Connection refused`，说明包到了但没人监听（或被 REJECT）。`telnet` 交互能力弱，更现代的替代是 `nc`（netcat）：

```bash
nc -zv 192.168.1.11 3306        # -z 只测连通不发数据，-v 输出详情
```

```text
Connection to 192.168.1.11 3306 port [tcp/mysql] succeeded!
```

`nc` 不需要 root、支持超时参数（`-w 3`）、能测 UDP，是把「端口通不通」做成脚本一行答案的标准选择。

### curl：HTTP 层有响应吗

TCP 通了之后，还差「应用真的处理请求」这一层。`curl -v` 把一次请求的每个阶段全部展开：

```bash
curl -v http://192.168.1.11:8080/api/drugs
```

```text
*   Trying 192.168.1.11:8080...
* TCP_NODELAY set
* Connected to 192.168.1.11
> GET /api/drugs HTTP/1.1
> Host: 192.168.1.11:8080
> User-Agent: curl/7.68.0
>
< HTTP/1.1 200 OK
< Content-Type: application/json
<
{ "code": 0, "data": [...] }
```

从上往下正好是分层的现场教学：`Trying ... Connected` 是 DNS 解析（这里直接用 IP 跳过了）加 TCP 握手；`>` 开头的是发出去的请求头；`<` 开头的是响应。**每一行失败，都对应一个不同的排查方向**：`Could not resolve host` 是 DNS 层；`Connection timed out` 是 TCP 层被丢包；`Connection refused` 是端口没人听；`404`/`502` 才是应用层的事。

监控脚本里最常用的写法是只取状态码（`-o /dev/null` 丢弃正文，`-s` 静默，`-w` 指定输出变量）：

```bash
HTTP_CODE=$(curl -o /dev/null -s -w "%{http_code}" $1)
if [ $HTTP_CODE -ne 200 ]; then
  echo "$1 不可达"
else
  echo "$1 状态正常"
fi
```

`curl -v http://localhost` 也是第 12 篇 Nginx 里验证服务启动的第一条命令——`curl` 通了，从进程监听到 HTTP 处理整条链路才算全部确认。

### connection refused 与 timeout：两种失败，两个方向

把上面所有工具的结果归纳一下，就得到排障时最有分类价值的一张决策表：

| 报错 | 包走到哪了 | 典型原因 |
| --- | --- | --- |
| `Connection refused`（拒绝） | **到了目标机器**，没人监听 | 监听 127.0.0.1、进程没起、端口写错、防火墙 REJECT |
| `Connection timed out`（超时） | **半路被丢**了 | 防火墙 DROP、云安全组没放通、IP/路由错误 |

关键区别：**refused 是目标主机明确回了「没有这个端口」的 RST 包**——这本身就是一次成功的网络往返；**timeout 是包石沉大海**，连「被拒绝」的回音都拿不到。所以看到 refused，问题基本在目标机器自己身上；看到 timeout，要把排查范围扩大到沿途每一跳的防火墙和安全组。

这个区别后面讲 iptables 的 REJECT 与 DROP 时会从规则层面再对应一次：**REJECT 产生 refused，DROP 产生 timeout**。

> **面试官**：`telnet` 通了但 `curl` 返回 502，说明什么？
>
> **标准答案**：说明 TCP 层没问题、端口有人监听，问题在应用层。502 Bad Gateway 是「上游」语义——监听该端口的服务（比如 Nginx 反向代理）自己活着，但它转发的后端挂了或无响应。排查从端口转向后端服务：后端进程状态、后端监听地址（127.0.0.1 陷阱在反向代理场景同样高发）、后端日志。
>
> **加分答案**：能补一句「这正体现分层排查的价值：telnet 把『端口/防火墙』两层排除掉，502 把嫌疑收窄到应用转发链，两个命令合起来把 7 层模型砍到只剩一两层」——用结论反推工具分工，比背工具表更能体现排查经验。

### 查漏补缺：traceroute 与 mtr，路径断在哪一跳

本机到目标机之间可能隔着十几跳路由。`traceroute`（Windows 对应 `tracert`）让包沿途每跳都回报地址，断在哪一跳一目了然：

```bash
traceroute 192.168.1.11
```

```text
 1  192.168.0.1   1.2 ms
 2  10.10.0.1     8.9 ms
 3  * * *
```

第 3 跳 `* * *` 表示那一跳没回应——**可能只是该路由器不回 ICMP**（很常见），也可能是真的断了。区分这两者要看后续跳数：如果后面还有跳数出现，说明路径还在走；如果到 `*` 之后再无输出，那才可能是真的断在那一跳。`mtr` 是 traceroute 的加强版，持续发包并统计**每一跳的丢包率**，比一次性快照更能定位「间歇性丢包」：

```bash
mtr 192.168.1.11        # 持续运行，Ctrl-C 停止后输出统计
```

`mtr` 的 Loss% 列里，「从某一跳开始丢包一直丢到终点」就是断点在那附近；只有中间某一跳丢、后面恢复，则多半是该路由器限速 ICMP，不是真断。

---

## 🧱 防火墙：iptables 与 firewalld 是什么关系

进程在监听、网络可达，包却还是可能被拦——这就是防火墙层。要理解这一层的工具，先记住一个分层：**真正干活的是 Linux 内核里的 netfilter 框架，iptables 和 firewalld 都只是配置它的用户空间前端。**

![netfilter 各组件的关系：内核的 netfilter 框架在各协议栈位置埋钩子，iptables/nftables 等用户空间工具负责配置这些钩子的规则](https://commons.wikimedia.org/w/thumb.php?f=Netfilter-components.svg&w=820)

### iptables：直接面向内核规则的前端

`iptables` 命令接近内核规则本身。内核把规则组织成**表（table）**和**链（chain）**：表决定规则「干什么类型的事」，最常用的是 filter 表（过滤）；链决定规则「在包的哪个位置生效」，外部访问你的服务，走的是 **INPUT 链**。

![iptables 的表、链、规则三级结构：规则挂在链上，链属于表，包按链的顺序逐条匹配规则](https://commons.wikimedia.org/w/thumb.php?f=Iptables-table-chain-rule-structure.png&w=820)

读当前规则：

```bash
iptables -L -n -v        # 列出 filter 表全部规则，-n 不做域名解析，-v 带计数
```

```text
Chain INPUT (policy ACCEPT)
 pkts bytes target  prot opt in   out  source     destination
 102K  15M  ACCEPT   all  --  *    *    0.0.0.0/0  0.0.0.0/0   state ESTABLISHED
    0     0  DROP     tcp  --  *    *    0.0.0.0/0  0.0.0.0/0   tcp dpt:8000
```

每列读法：`pkts/bytes` 是这条规则**已经匹配过的包数和字节数**（排查「规则有没有生效」的硬证据）；`target` 是匹配后的动作（ACCEPT 放行 / DROP 丢弃 / REJECT 拒绝）；`prot` 和最后面的条件描述是匹配条件；`policy ACCEPT` 是链的默认策略——所有规则都不匹配时按它执行。

加一条规则做实验（丢弃所有发往 8000 端口的 TCP 包）：

```bash
iptables -A INPUT -p tcp --dport 8000 -j DROP
```

`-A` 是 append 到链尾，`-p tcp --dport 8000` 是匹配条件，`-j DROP` 是动作。删掉它用 `-D`：

```bash
iptables -D INPUT -p tcp --dport 8000 -j DROP   # 按内容删
iptables -L --line-numbers                        # 或先看行号再按号删
iptables -D INPUT 2                                # 删除 INPUT 链第 2 条
```

这里必须讲透前面埋下的伏笔——**REJECT 和 DROP 的区别直接对应 refused 和 timeout 两种报错**：

- `DROP`：包被**静默丢弃**，来源什么都收不到，一直等到超时。客户端看到 **connection timed out**。
- `REJECT`：内核回一个明确的「端口不可达」ICMP 包。客户端看到 **connection refused**。

所以从客户端报错就能反推防火墙的行为；反过来，想「临时封一个端口观察效果」，用 DROP 还是 REJECT 决定了客户端看到的现象。

**真实场景**：某医院内网要求 HIS 测试服务器「拒绝所有非办公网段访问」。运维同学配了 `-j DROP`，结果监控拨测全部显示「超时」而不是「拒绝」，值班同学按 timeout 把排查方向指向了网络链路，查了一小时路由。规则改成 REJECT 后，拨测报 refused，告警语义和真实原因（策略拒绝）对上了。**规则的动作选择，会直接改变下游所有监控系统的信号语义。**

### firewalld：面向「区域 + 服务」的声明式前端

`firewalld` 是 RHEL 系（CentOS 7+/Rocky/AlmaLinux/Fedora）默认的防火墙管理器。它和 iptables 的关系一句话讲清：**iptables 是命令式配置（「把这条规则插到链的第几位」），firewalld 是声明式配置（「这个区域允许 http 服务」），firewalld 接收声明后替你生成对应的 iptables/nftables 规则。**这和第 8 篇 systemd「声明式 unit 替代命令式启动脚本」是同一类范式转变。

firewalld 的两个核心概念：

- **zone（区域）**：一组信任等级的规则集合。网卡绑定到一个 zone，`public` 是默认（只放行明确允许的服务），`trusted` 是全放行。
- **service（服务）**：预定义的端口集合，比如 `http` 代表 80/tcp，`https` 代表 443/tcp。用服务名而不是裸端口号表达「允许 web 访问」，贴近业务语义。

常用操作：

```bash
firewall-cmd --list-all                    # 看当前默认 zone 的全部配置
firewall-cmd --add-port=8080/tcp           # 临时放行 8080 端口（重启失效）
firewall-cmd --permanent --add-port=8080/tcp  # 永久放行（需 reload 生效）
firewall-cmd --reload                      # 重新加载永久配置
```

`--permanent` 与「运行时配置」的分离是 firewalld 的设计点：不加 `--permanent` 的改动立即生效但重启丢失（适合实验），加了 `--permanent` 的写入磁盘但**要 reload 才生效**——「改了规则没生效」十有八九是忘了 reload。

笔记里多次出现的「关闭防火墙」组合：

```bash
systemctl stop firewalld.service       # 停止防火墙
systemctl disable firewalld.service    # 取消开机自启
```

这两条是**测试环境**为了排除干扰的常规动作（Nginx/Jenkins 环境确认一节都是它），但必须明确：**生产环境不要这么用**。正确做法是把需要的端口加进 firewalld，而不是拆掉整面墙。

Debian 系（Ubuntu）常见的是 **ufw**——它是对 iptables 的进一步简化封装（`ufw allow 8080/tcp` 一条命令完成），或者直接用 iptables。至此三个前端的关系一张表说清：

| 工具 | 层次 | 风格 | 典型发行版 |
| --- | --- | --- | --- |
| iptables/nftables | 最接近内核规则 | 命令式 | 全部可用（Debian 系常见直接用） |
| firewalld | 较高 | 声明式（zone + service） | RHEL 系默认 |
| ufw | 更高（封装 iptables） | 极简声明式 | Ubuntu 默认 |

> **面试官**：iptables 和 firewalld 是什么关系？
>
> **标准答案**：两者都是配置 Linux 内核 netfilter 防火墙的用户空间工具，防火墙的执行者始终是内核。iptables 是命令式的底层前端，直接操作表和链上的规则；firewalld 是声明式的高层前端，用「区域 + 服务」的概念描述意图，内部再翻译成 iptables/nftables 规则。RHEL 系默认 firewalld，Debian 系常见直接 iptables 或 ufw（ufw 又是 iptables 的进一步简化封装）。
>
> **加分答案**：能补一句「这两层不能混用——firewalld 运行时直接改 iptables，reload 会把手工规则冲掉，这是生产上真实的事故来源」。再补一句「命令式 vs 声明式的取舍和 systemd 替代 SysV init 是同一类设计权衡」，一个运维问题就升维成了架构判断。

---

## 🔍 排障现场：服务起了但连不上，按这条链路走

前面四章是工具，这一章把工具串成动线。核心原则只有一条：**按层次从近到远逐层排查，每一层只做一次判断，不要随机尝试。**

### 标准排查清单

| 步骤 | 用什么确认 | 不通时的动作 |
| --- | --- | --- |
| ① 进程真的在监听目标端口吗 | 目标机上 `ss -tlnp` | 看进程/看监听地址是不是 127.0.0.1 |
| ② 本机防火墙放通了吗 | `iptables -L` / `firewall-cmd --list-all` | 加放行规则并 reload |
| ③ 云安全组放通了吗 | 云控制台看入站规则 | 加端口入站规则 |
| ④ DNS 解析对吗 | `ping 域名` + `ping IP` 对比，或 `dig`/`nslookup` | 修解析记录或本地缓存 |
| ⑤ 路径可达吗 | `traceroute` / `mtr` | 断点在丢包的那一跳 |

五步的顺序有讲究：①② 在目标机本地就能完成，成本最低；③ 在云控制台点几下；④⑤ 才是真正的网络层。**从近到远，先便宜后昂贵**——反过来从 traceroute 查起，常常一小时后发现问题根本没出本机。

其中第③步是**最容易漏检的一层**。云主机在操作系统之外还有一层**安全组（Security Group）**——它运行在云平台的虚拟化层，操作系统里完全看不见：`iptables -L` 干干净净、监听一切正常、机器内自测全通，但安全组没放行那个端口，外部的包根本到不了你的内核。**「本机规则全对却连不上」的问题，极高比例出在这一层。**这也正是 VMware NAT 模式「里面出得去、外面进不来」的云上版本。

### 完整案例：HIS 挂号接口超时

把动线走一遍。现象：HIS 挂号接口部署完成，外部用户访问 `http://10.2.30.15:8080/register` 超时。

```bash
# 目标机上：① 进程在监听吗？监听地址对吗？
ss -tlnp | grep 8080
# LISTEN 0 128 0.0.0.0:8080 ... node pid=1201   ← 监听正常，不是 127.0.0.1

# 目标机上：② 本机防火墙放通了吗？
firewall-cmd --list-all
# ports: 22/tcp   ← 没有 8080，就是它
```

```bash
# 放通并 reload
firewall-cmd --permanent --add-port=8080/tcp
firewall-cmd --reload

# 从发起方验证：TCP 层通了
nc -zv 10.2.30.15 8080
# Connection to 10.2.30.15 8080 port [tcp/*] succeeded!
```

最后补一发 HTTP 层验证，确认整条链路：

```bash
curl -o /dev/null -s -w "%{http_code}" http://10.2.30.15:8080/register
# 200
```

如果②放通后仍然超时，才继续往③走：登录云控制台看安全组有没有 8080 的入站规则——这一步只能控制台做，任何本机命令都查不到它。

### 实验：亲手复现三种「连不上」

用 `python3 -m http.server` 在测试机上把三种故障各复现一遍（比背一百遍都有用）：

```bash
# 实验一：只监听 127.0.0.1
python3 -m http.server 8000 --bind 127.0.0.1
# 本机另一终端：curl localhost:8000  → 通
# 外部机器：nc -zv 目标IP 8000 → Connection refused（包到了，没人听这个地址）
```

```bash
# 实验二：改成监听 0.0.0.0，重启
python3 -m http.server 8000 --bind 0.0.0.0
# 外部机器：nc -zv 目标IP 8000 → succeeded，curl 也能拿到目录页
```

```bash
# 实验三：监听正确，但用 iptables 丢弃 8000 端口
iptables -A INPUT -p tcp --dport 8000 -j DROP
# 外部机器：nc -zv 目标IP 8000 → 长时间无响应直到 timeout（DROP 是静默丢弃）
# 改成 -j REJECT 再试：立刻 Connection refused（内核明确回绝）

# 实验后务必清理
iptables -D INPUT -p tcp --dport 8000 -j DROP
```

三个实验对应三种报错：refused（监听地址错）→ 通（修复）→ timeout（防火墙 DROP）。做完这一组，refused/timeout 的决策表就长在手上了。顺带复习一条老命令：`netstat -anpt | grep 8000` 等价于 `ss -tlnp | grep 8000` 加上连接状态，Jenkins 环境确认端口时用的就是它。

> **面试官**：排查「服务连不上」问题，你会按什么顺序逐层排查？
>
> **标准答案**：从近到远五步：① 目标机 `ss -tlnp` 确认进程在监听、且监听地址不是 127.0.0.1；② 目标机本机防火墙 `iptables -L` / `firewall-cmd --list-all` 确认端口放通；③ 云控制台确认安全组入站规则放通——这一层在操作系统里不可见，最容易被漏检；④ DNS 解析是否指向正确 IP，用域名和 IP 分别访问对比；⑤ `traceroute`/`mtr` 看路径断在哪一跳。顺序的原则是成本：前两步在机器本地，后三步才涉及外部。
>
> **加分答案**：能补一句「先区分 refused 和 timeout 再开工：refused 说明包到达了目标机，问题在目标机自身；timeout 说明包半路被丢，优先怀疑 DROP 型防火墙和安全组」——先从报错语义收窄范围，再按层次排查，是更快的那条路径。

---

## 📦 网络命名空间：容器网络的第一块积木

最后一块拼图回答开篇列的第五个问题：容器里的应用明明监听了端口，宿主机外为什么访问不到？答案藏在 **network namespace（网络命名空间)**里。

### 一个命名空间就是一套独立的网络栈

Linux 允许把系统的网络能力切成多份，每份叫一个网络命名空间。每个命名空间拥有**独立的一切网络要素**：网卡接口、路由表、iptables 规则、端口空间。两个命名空间里可以各自有一个进程监听 80 端口，互不冲突——因为「端口」这个资源本身是按命名空间隔离的。

用 `ip netns` 亲手创建一个来观察：

```bash
ip netns add demo           # 创建名为 demo 的网络命名空间
ip netns exec demo ip addr  # 在 demo 里执行 ip addr
```

```text
1: lo: <LOOPBACK> mtu 65536 qdisc noqueue state DOWN
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
```

刚创建的命名空间里**只有一个 DOWN 状态的 lo**——没有网卡、没有路由、连 ping 自己都不行。这就是「独立」的含义：它的网络世界是从零开始的。要让它能用，需要把宿主机的一对虚拟网卡（**veth pair**，两端口对直连的虚拟网线）一端放进命名空间、一端留在宿主机做桥接——Docker 容器网络的 `eth0` 就是这样来的。

### 回看 Docker 的三种网络模式

有了命名空间的概念，Docker 网络模式一下就通了。Docker 安装时自动创建三个网络：

```bash
docker network ls
```

```text
NETWORK ID   NAME    DRIVER
d1f9...      bridge  bridge
3e8a...      none    null
a2c1...      host    host
```

- **bridge（默认）**：每个容器一个独立网络命名空间，Docker 创建虚拟网桥 `docker0`，把容器的 veth 挂上去。容器内有自己独立的 `eth0` 和 IP（`172.17.0.x` 网段）。
- **host**：容器**不创建**自己的网络命名空间，直接共用宿主机的——`docker run --net host` 的 nginx，`ip addr` 看到的就是宿主机的网卡，监听端口直接占宿主机端口。
- **none**：容器有独立命名空间但**不接任何网卡**，对外界完全隔离。

在 bridge 容器里验证一下独立性：

```bash
docker run -d --name nginx1 nginx
docker exec -it nginx1 bash
# 容器内需要装这些工具才能查看（镜像默认很精简）
apt update
apt install -y inetutils-ping dnsutils net-tools iproute2 curl
ip addr         # 看到 eth0：172.17.0.x，独立于宿主机网段
```

自定义网络也是同一套机制（每个网络 IP 范围不同，容器在自定义网络里可以用名字互相 ping 通）：

```bash
docker network create --driver bridge myweb
docker run -d --name mynginx1 --net myweb nginx
docker run -d --name mynginx2 --net myweb nginx
docker exec -it mynginx2 bash
ping mynginx1    # 通——myweb 网络里内置了按名字解析
```

### 端口映射 -p 的本质

最后回答开头的问题。bridge 容器里的 nginx 监听 `0.0.0.0:80`——**但这只是容器命名空间里的 0.0.0.0**，宿主机的命名空间里它不存在。所以：

```bash
docker run -d --name nginx_port -p 8080:80 nginx
docker container port nginx_port   # 8080/tcp -> 80/tcp
```

`-p 8080:80` 做的事：**在宿主机命名空间里由 dockerd 监听 8080，把收到的包转发进容器命名空间的 80**。宿主机 `ss -tlnp` 能看到一个 `docker-proxy` 进程监听 8080——转发发生在宿主机侧。这也解释了前面加分答案里的细节：如果容器内应用绑定的是 `127.0.0.1`，连 `-p` 都救不了，因为转发链的最后一跳「进容器命名空间的 80 端口」上没人监听。

**namespace 只负责隔离，cgroup 负责资源限制**——两者合起来才是容器的完整骨架，这是下一篇《Docker 核心原理》要展开的主线。

> **面试官**：容器里的服务监听了 3000 端口，为什么宿主机外部默认访问不到？`-p` 做了什么？
>
> **标准答案**：bridge 模式下容器运行在独立的网络命名空间里，它监听的 3000 是容器命名空间的端口，宿主机命名空间里不存在这个监听，所以外部访问宿主机 3000 无人应答。`-p 8080:3000` 由 dockerd 在宿主机命名空间监听 8080，把流量转发进容器的 3000，外部因此通过宿主机 8080 访问到容器。
>
> **加分答案**：能补一句「`--net host` 的容器不需要 -p，因为它根本没建独立命名空间，监听直接发生在宿主机端口上」——能对比两种模式说明你理解的是命名空间机制而不是 -p 的记法。再补一句「这也是 -p 性能损耗的来源：默认的 docker-proxy 用户态转发多一跳，生产上常换 host 模式或更低层的转发方式」。

---

## 💡 一张图总结（面试速记表）

| 知识点 | 一句话说清 | 考察频率 |
|---|---|---|
| 分层排查顺序 | 进程监听 → 本机防火墙 → 云安全组 → DNS → 路径，从近到远 | 高 |
| refused vs timeout | refused=包到达但无人监听或 REJECT；timeout=半路被 DROP/安全组拦截 | 高 |
| 监听地址 127.0.0.1 vs 0.0.0.0 | 前者仅本机可连，「本机通外部拒」最高频原因，`ss -tlnp` 直接看出 | 高 |
| ss 替代 netstat | netstat 解析 /proc/net 文本慢，ss 走内核 netlink 快 | 高 |
| ip 替代 ifconfig/route | 同一条 netlink 演进主线，net-tools 已停止演进 | 中 |
| ip route 的 default 行 | 默认网关，没有它跨网段一律不通 | 中 |
| iptables vs firewalld | 都是 netfilter 前端；前者命令式贴内核规则，后者声明式 zone+service | 高 |
| DROP vs REJECT | DROP 静默丢包产生 timeout；REJECT 明确回绝产生 refused | 高 |
| 安全组不可见性 | 运行在虚拟化层，`iptables -L` 看不到，本机全对也可能被它拦截 | 高 |
| firewalld permanent 与 reload | `--permanent` 写盘但需 `--reload` 生效，忘记 reload 是高频坑 | 中 |
| ping 的边界 | 测 ICMP 不测端口；云上常禁 ping，两个方向都不能下结论 | 中 |
| nc/telnet 的层次 | 只回答 TCP 层通不通，502/404 是应用层的事 | 中 |
| 网络命名空间 | 独立网卡/路由表/端口表，两个容器可同时监听 80 | 中 |
| -p 端口映射本质 | 宿主机命名空间监听 + 转发进容器命名空间 | 中 |

---

## 留个问题

`docker run -p 8080:80 -d nginx` 启动后，你在**宿主机**上执行 `ss -tlnp | grep 8080` 和进入**容器**执行 `ss -tlnp | grep 80`，分别会看到什么进程在监听？

先别急着答「都是 nginx」。想一想：这两个 `ss` 分别在哪个网络命名空间里执行？`docker-proxy`（或 dockerd 的转发进程）出现在哪一个里？如果容器内的 nginx 改成监听 `127.0.0.1:80`，外部访问 8080 会变成 refused、timeout 还是 404？把这三个小问的答案想通，本篇的「命名空间」和「监听地址」两块知识就真正长在一起了。答案会在下一篇《Docker 核心原理》讲容器网络时展开。

---

## 参考资料

- `man 8 ss`，https://man7.org/linux/man-pages/man8/ss.8.html —— 输出列与选项的权威定义
- `man 8 ip`，https://man7.org/linux/man-pages/man8/ip.8.html
- `man 8 iptables`，https://man7.org/linux/man-pages/man8/iptables.8.html —— 表（table）与链（chain）结构
- firewalld 官方文档，https://firewalld.org/documentation/ —— zone 与 service 概念
- netfilter 组件关系图，https://commons.wikimedia.org/wiki/File:Netfilter-components.svg
- iptables 表链规则结构图，https://commons.wikimedia.org/wiki/File:Iptables-table-chain-rule-structure.png
- 原学习笔记《Linux 教程》网络配置章节，https://www.runoob.com/linux/linux-tutorial.html
- 原学习笔记《Docker 教程》网络章节，https://www.runoob.com/docker/docker-tutorial.html

---

> 🔖 这是「前端运维深度拆解」系列的第 9 篇。上一篇：《Linux 服务与 systemd 全解：init 演进、unit 文件与服务生命周期》；下一篇预告：《Docker 核心原理：容器与虚拟机对比、Namespace 隔离与 Cgroups 资源限制》。
