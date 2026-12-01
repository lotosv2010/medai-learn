# prompt

```text
/publish 下面我们规划端运维系列的第9篇文章，具体如下：
{{
## 知识点范围

### 第 09 篇：网络配置与排查：网络命名空间基础/ip-netstat-ss-curl/iptables-firewalld/端口排查实战

**副标题**：Linux 网络栈的基本工具箱，排查"服务起了但连不上"问题的标准思路

#### 一、使用与实践

- `ip addr`/`ip route` 查看网络接口配置与路由表（`ifconfig`/`route` 是已过时的旧命令）
- `ss -tlnp`/`netstat -tlnp` 查看当前监听的端口与对应进程（`ss` 是 `netstat` 的现代替代实现，性能更好）
- `curl -v url`/`telnet host port`/`nc -zv host port` 测试到目标主机端口的连通性
- `iptables -L`/`firewalld-cmd --list-all` 查看当前防火墙规则
- 医院 HIS 系统排查"服务代码明明启动成功，但外部访问却连接超时"的完整排查链路：先看进程是否真的在监听目标端口，再看防火墙规则是否放通，最后看云主机安全组

#### 二、设计与原理

- **网络排查的分层思路**（重点）：网络问题的排查应该按 OSI/TCP-IP 分层从下往上或从上往下系统性排查，而不是随机尝试——典型链路：① 进程是否真的启动并监听了目标端口（`ss -tlnp` 确认）② 本机防火墙规则是否放通该端口（`iptables`/`firewalld`）③ 云主机安全组/云防火墙是否放通（很多"明明本机规则是对的却连不上"问题出在这一层，容易被忽略）④ DNS 解析是否正确指向了目标 IP ⑤ 中间网络路径是否可达（`traceroute`/`mtr`）——建立这套分层排查清单，能让"连不上"这类模糊问题快速定位到具体环节
- **`ss` 相比 `netstat` 的改进**：`netstat` 通过遍历 `/proc/net/*` 文件解析获取连接信息，在连接数很多的场景下性能较差；`ss` 直接通过内核的 netlink 接口获取信息，速度明显更快——这也是很多现代 Linux 工具"用更底层的内核接口替代解析文本文件"这一演进趋势的一个例子（类似 `ip` 命令替代 `ifconfig`/`route`）
- **iptables 与 firewalld 的关系**：两者都是配置 Linux 内核 netfilter 防火墙规则的用户空间工具，`iptables` 是更底层、更接近内核规则本身的命令式配置方式（规则是一条条链式表项，直接对应内核规则表）；`firewalld` 是更高层、面向"区域（zone）+服务"概念的声明式配置工具（内部最终仍会转换成 `iptables`/`nftables` 规则），使用上更贴近"允许 http 服务访问"这种业务语义而不是底层协议细节——RHEL 系发行版目前默认用 `firewalld`，Debian 系更常见直接用 `iptables`或`ufw`（`ufw` 是 `iptables` 的进一步简化封装）
- **端口监听状态的常见误区**：进程绑定监听地址时如果写的是 `127.0.0.1:3000` 而不是 `0.0.0.0:3000`，那么该端口只能被本机访问，外部请求无法连接——这是"本机 `curl localhost:3000` 能访问，但从其他机器访问却连接被拒绝"的一个高频原因，`ss -tlnp` 输出里的本地地址列能直接看出监听的是哪个网卡接口
- **网络命名空间基础**：Linux 网络命名空间（Network Namespace）能让每个命名空间拥有独立的网络接口、路由表、防火墙规则，彼此隔离——这是容器网络隔离能力的底层机制之一（详见 10 篇 Docker 部分），理解"一个物理网卡可以被划分成多个相互隔离的虚拟网络环境"这个基础概念，是理解容器网络模型的前提

#### 三、配置解析

1. `man 8 ss`/`man 8 ip`（Linux man-pages）— 命令选项与输出字段含义
2. `man 8 iptables`（Linux man-pages）— 规则链（chain）与表（table）的结构说明
3. firewalld 官方文档 *firewalld.org* — zone 与 service 概念说明

#### 四、实践演示与验证

在测试服务器上启动一个只监听 `127.0.0.1` 的简单 HTTP 服务，先验证本机 `curl localhost:port` 能访问，再从另一台机器 `curl` 目标 IP 验证连接被拒绝；把监听地址改成 `0.0.0.0` 重启后再次从外部验证可以访问；额外用 `iptables -A INPUT -p tcp --dport <port> -j DROP` 临时封禁该端口，观察即使监听地址正确，连接依然会被防火墙层拦截，直观体会排查链路里"进程监听"和"防火墙放通"是两个独立环节。

#### 五、参考
- https://man7.org/linux/man-pages/man8/ss.8.html
- https://man7.org/linux/man-pages/man8/iptables.8.html
- https://firewalld.org/documentation/

**面试核心问**：
- 排查"服务连不上"问题时，你会按什么顺序逐层排查？
- `ss` 相比 `netstat` 有什么改进，为什么更推荐用 `ss`？
- iptables 和 firewalld 是什么关系？
- 监听地址写 `127.0.0.1` 和 `0.0.0.0` 有什么区别？这个区别导致过什么实际问题？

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
