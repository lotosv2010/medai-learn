# Nginx 生产实战：SPA history 路由、gzip 与缓存头、HTTPS 证书配置与性能调优（面试收藏级）

> **副标题**：把一个前端项目真正稳定跑在生产环境需要配置的那些细节

> 面试官把代码提交记录往前翻了几页，突然问：「你们这个 SPA，用户直接刷新 `/detail/1` 会不会 404？」你下意识答：「不会，我配了 `try_files`。」他接着问：「那 `index.html` 和 `app.abc123.js` 的缓存策略为什么不一样？」你又答：「一个不缓存，一个永久缓存。」他最后补一刀：「为什么？说不出原因，就说明你只是把别人配置抄过来了。」这三问，问的是同一件事——**你配过 Nginx 生产配置，但未必讲得清每一条背后的「为什么」。**

---

## 这篇文章解决什么问题

上一篇文章《Nginx 核心与反向代理全解》把 Nginx 的「骨架」搭起来了：进程模型、配置文件结构、location 匹配、反向代理、负载均衡。但那些只回答「Nginx 是什么、怎么转发」，离「一个前端项目真正稳定跑在生产」还差最后一公里。

这一公里里，全是细节，也全是坑：

- SPA 项目本地 `npm run dev` 好好的，部署上去一刷新子路由就 404
- 静态资源要么不缓存、要么缓存错，用户永远拿到旧版本入口页
- HTTPS 证书配了，桌面浏览器正常，移动端却提示「证书不可信」
- 日志不切割，某天磁盘被 `access.log` 写爆，服务静默挂掉
- 压测一上来，明明配置里写了很大的连接数，QPS 还是上不去

这些问题看起来散，其实只有一条主线——**一个前端项目从「能跑」到「稳定跑」，要按顺序补上哪几类配置**：

> **先让刷新不 404（try_files）→ 让资源加载快（gzip + 缓存头）→ 让传输安全（HTTPS）→ 让服务可控（日志切割 + 性能调优 + 限流）→ 让边界加固（跨域 / 防盗链 / 访问控制）→ 让能力补齐（代理缓存 / rewrite / 核心模块）→ 最后串成一份医院 HIS 前端的完整生产配置**

全篇按这条线展开。每讲透一个配置，立刻跟上「面试官会怎么考、标准答案是什么」。读完之后，你得到的不只是一份能直接抄的配置，而是每条指令背后的原理——那是面试官真正想听的东西。

---

## 🚪 SPA history 路由：为什么刷新就 404

这是全篇第一个要解决的事，也是「前端部署」和「后端部署」最不一样的地方。

### hash 模式和 history 模式差在哪

前端路由有两种模式，区别藏在 URL 的写法里：

| 模式 | URL 长什么样 | 本质 |
| --- | --- | --- |
| hash 模式 | `https://his.example.com/#/detail/1` | 路径变化只发生在 `#` 之后，`#` 后面的内容**不会**被发送到服务端 |
| history 模式 | `https://his.example.com/detail/1` | 路径是真实的 URL 路径，刷新时会**原样**发送给服务端 |

hash 模式下，`#/detail/1` 这个片段是浏览器的「客户端锚点」，服务端永远只看到 `https://his.example.com/`，所以不管怎么刷新，服务端返回的都是同一个 `index.html`，前端路由脚本再根据 `#` 后面的片段渲染对应页面——**hash 模式天然不会 404**。

history 模式就没这么省心了。它看起来干净、像传统多页站，但代价是：**URL 里的每一段路径都是「真实」的，刷新时会被浏览器原样发给服务端**。

### pushState 只改地址栏，不发请求

history 模式的原理，靠的是 HTML5 的 `history.pushState` / `replaceState` API。当你在前端点一个链接跳到 `/detail/1`，路由库（React Router、Vue Router）做的是：

```javascript
// 📚 知识点：pushState 只改浏览器地址栏，不触发页面刷新，也不会发网络请求
history.pushState({}, '', '/detail/1');
```

注意这一行的两个关键点：

- **它只改浏览器地址栏的显示**，不会让浏览器发起任何 HTTP 请求
- **它只是改 URL，不重新加载页面**，页面还是同一个页面，路由库在 JS 里自己切换视图

所以用户在应用内部「点来点去」时，服务端完全无感——你从 `/list` 点进 `/detail/1`，全程没有第二个页面请求发出去。这也是 SPA 体验顺滑的原因。

### 但刷新和直达，是真的会发请求

问题出在「刷新」和「直达」这两种动作上。它们的共同点是：**浏览器会拿着当前地址栏里的完整 URL，向服务端发起一次真实的 GET 请求**：

- 用户在 `/detail/1` 页面按 F5 刷新 → 浏览器请求 `/detail/1`
- 用户把 `/detail/1` 这个链接发给同事，同事直接打开 → 浏览器请求 `/detail/1`
- 用户收藏了 `/detail/1`，下次从收藏夹打开 → 浏览器请求 `/detail/1`

而服务端（Nginx）的静态文件目录里，**根本没有 `/detail/1` 这个物理文件**——真实存在的是 `index.html`、`app.abc123.js` 这些构建产物。于是服务端找不到对应文件，直接返回 404。这就是「SPA 部署上去，刷新子路由就 404」的完整因果链。

一句话总结：**SPA 应用内跳转不发请求，刷新和直达发请求；而 history 模式下发的那个请求路径，在服务端根本不存在。**

### try_files：找不到就统一回退到 index.html

解法是 `try_files` 指令。它按顺序尝试一组「文件候选」，命中第一个存在的就返回，全都不存在就落到最后一个「兜底项」：

```nginx
location / {
  root /usr/share/nginx/html;
  try_files $uri $uri/ /index.html;
}
```

逐段拆开这三个候选：

- `$uri`：先把请求的路径当作**一个文件**去找。请求 `/detail/1`，就先找 `$root/detail/1` 这个文件——找不到
- `$uri/`：再把它当作**一个目录**去找。找 `$root/detail/1/` 这个目录——也找不到
- `/index.html`：前两个都找不到，就**内部重定向到 `/index.html`**，把入口页返回给浏览器

浏览器拿到 `index.html` 后，加载里面的 JS，前端路由脚本读到当前 URL 是 `/detail/1`，自己渲染出对应的页面。**服务端只负责「兜底返回入口页」，具体渲染哪一页由前端路由决定**——这就是「服务端配合前端路由」的完整分工。

> 💬 **面试官**：SPA 项目为什么需要 `try_files` 这类配置才能让前端路由刷新不 404？原理是什么？
>
> ✅ 标准答案：history 路由模式下，URL 路径是真实的，用户刷新或直达 `/detail/1` 时浏览器会向服务端发起真实请求，但服务端静态目录里没有这个物理文件，就会返回 404。`try_files $uri $uri/ /index.html;` 的作用是先按请求路径找文件、再找目录，都找不到就统一回退返回 `index.html`，让前端路由脚本加载后根据当前 URL 自己渲染对应页面。
>
> 🎁 加分答案：补一句「应用内跳转用的是 `history.pushState`，只改地址栏、不发请求，所以不需要服务端配合；只有刷新和直达才会发真实请求」。再补一句「hash 模式天然不 404，因为 `#` 后面的内容根本不会发给服务端」——这能体现你理解的是机制差异，不是背的配置。

🔧 **真实场景**：医院 HIS 前端上了 history 路由后，测试反馈「挂号详情页一刷新就白屏」。排查发现服务器 access 日志里 `/detail/1` 的请求返回了 404，Nginx 没配 `try_files`。加上一行配置 reload 后，刷新任意子路由都正常——前后只改了一行，但这一行决定了整个前端路由体系在刷新场景下能不能站住。

---

## 📦 压缩与缓存头：gzip 与「入口不缓存、产物永久缓存」

路由的问题解决了，下一个问题是「资源怎么又快又不旧」。这里有两件事：**压缩让传输变小，缓存头让二次加载变快**，但两者都得配得「恰到好处」。

### gzip：把文本压小再发

HTTP 传输的是文本，而文本的冗余很高——一个 `app.js` 里大量重复的变量名、空格、换行，压缩后能轻松省下 60%～80% 的体积。gzip 就是干这个的，核心指令：

```nginx
gzip on;                      # 开启压缩
gzip_min_length 1k;           # 只压缩超过 1K 的文件，小文件压缩收益抵不上开销
gzip_http_version 1.1;        # 启用 gzip 所需的最低 HTTP 版本
gzip_comp_level 9;            # 压缩级别 1-9，越高压缩率越好但 CPU 开销越大
gzip_types text/css application/javascript;  # 只压缩这些 MIME 类型
```

`gzip_comp_level` 是这里最值得讲透的权衡：**级别在 1 到 9 之间，越高压缩率越好，但 CPU 开销也越大**。级别 9 比级别 1 多榨出来的那点体积，往往要用成倍的 CPU 时间去换。生产上一般取 4～6 的中间值，在「省带宽」和「省 CPU」之间找一个平衡。

`gzip_types` 则划定了「哪些类型才值得压」。笔记里的配置其实藏着一个关键判断：**图片、视频、字体这些已经是二进制压缩格式的资源，gzip 二次压缩收益极低，甚至可能因为加上压缩头而让体积反而变大**。所以 `gzip_types` 只列文本类 MIME（`text/css`、`application/javascript`、`application/json` 等），图片视频一律不压。

### gzip_static：把压缩「提前到构建期」

实时压缩有一个隐藏成本：**每个请求过来，Nginx 都要现场压一次，消耗 CPU**。请求一多，CPU 压力就上来了。

更好的做法是「预压缩」：构建时就把 `.gz` 文件生成好，Nginx 直接吐现成的压缩文件：

```nginx
location / {
  gzip_static on;   # 先找磁盘上有没有同名的 .gz 文件，有就直接返回，不再实时压缩
}
```

这是 `http_gzip_static_module` 模块的能力。构建产物 `app.abc123.js` 旁边放一个 `app.abc123.js.gz`，请求 `app.abc123.js` 时 Nginx 发现有现成的 `.gz`，直接读文件返回，**省掉了每次请求都实时压缩的 CPU 消耗**。这与网络原理系列里「离线压缩 vs 实时压缩」的权衡是同一个原理在 Nginx 配置层的落地：**能用离线（构建期）解决的，就不放到在线（请求期）解决**。

同理还有更现代的 `brotli`（`.br`），压缩率比 gzip 更高，机制完全一样，只是模块换成 `ngx_http_brotli_module`。

> 💬 **面试官**：为什么生产环境通常建议预生成压缩文件，而不是让 Nginx 实时压缩？
>
> ✅ 标准答案：实时压缩每次请求都要现场压一遍，消耗 CPU，高并发时压力明显。预生成是在构建阶段就产出 `.gz` 或 `.br` 文件，配合 `gzip_static on` 让 Nginx 直接返回现成压缩文件，把压缩成本从「每个请求」降为「每次构建一次」。本质是「离线压缩」替代「实时压缩」的权衡。
>
> 🎁 加分答案：补一句「gzip_static 是 `http_gzip_static_module` 模块的能力，编译时没带上这个模块就用不了」；再补一句「图片视频这类已经是压缩格式的资源不参与压缩，`gzip_types` 只列文本类 MIME」。

### 缓存头：先看懂强缓存和协商缓存

压缩解决「第一次加载慢」，缓存解决「第二次加载快」。要配好缓存头，得先分清两种缓存：

- **强缓存**：浏览器直接用自己的缓存，**连请求都不发**。由 `Cache-Control: max-age` 和 `Expires` 控制
- **协商缓存**：浏览器发请求，服务端判断资源没变就返回 **304 Not Modified**，浏览器继续用本地缓存。由 `Etag` 和 `Last-Modified` 控制

下面这张图把协商缓存的完整流程画得很清楚：浏览器带 `If-None-Match`（对应 Etag）或 `If-Modified-Since`（对应 Last-Modified）去问服务端，服务端决策返回 200 还是 304。

![浏览器缓存协商流程：浏览器先校验本地缓存是否过期，带 Etag/Last-Modified 向服务端请求，服务端返回 200 或 304，304 时浏览器从缓存读取](https://cdn.nlark.com/yuque/0/2021/png/738210/1634478979532-3285bab7-8e4c-46d0-a256-3d8509d3fcf0.png)

在 Nginx 里，最常用的缓存头指令是 `expires`，它会自动帮你同时加上 `Cache-Control` 和 `Expires` 两个头：

```nginx
location ~ .*\.(jpg|png|gif)$ {
  expires 24h;   # 24 小时强缓存
}
```

### 入口不缓存、哈希资源永久缓存

这是全篇最精华的一组策略，也是面试最爱追问的。SPA 的构建产物有一个关键特性：**文件名带内容哈希**。`app.abc123.js` 里的 `abc123` 就是这次构建内容的哈希值——内容一变，哈希就变，文件名就变。

基于这个特性，两类资源的缓存策略应该**完全相反**：

**带内容哈希的 JS/CSS，永久强缓存：**

```nginx
location ~* \.(js|css)$ {
  add_header Cache-Control "public, max-age=31536000, immutable";
}
```

注意这里只用 `add_header` 这一条，不再同时写 `expires 1y;`——`expires` 本身也会生成一条 `Cache-Control: max-age=...`，两者一起用会发出**两条** Cache-Control 头，反而制造歧义。需要带 `public`、`immutable` 这些补充指令时，用 `add_header` 更灵活，二选一即可。

为什么敢缓存一年？因为**内容变了文件名必然变**，用户拿到的一定是新的 URL，不存在「缓存过期后还拿到旧内容」的风险。`immutable` 更是告诉浏览器：这个资源在缓存有效期内永远不会变，连协商缓存的请求都可以省掉。

**`index.html` 入口文件，不缓存（每次协商）：**

```nginx
location = /index.html {
  add_header Cache-Control "no-cache";
}
```

为什么入口要反过来？因为 `index.html` 里**引用的资源文件名每次构建都会变**——这次构建引用 `app.abc123.js`，下次就引用 `app.def456.js`。如果 `index.html` 被强缓存了，用户会长期停留在旧入口页，**加载的还是旧的 `app.abc123.js`**，新版本永远上不了线。`no-cache` 不是「不缓存」，而是「每次用之前先向服务端验证一下」——服务端返回 304 就继续用本地，返回 200 就拿到新的入口页。

> 💬 **面试官**：SPA 生产部署里，`index.html` 和带内容哈希的静态资源，缓存策略分别该怎么配？为什么？
>
> ✅ 标准答案：带内容哈希的 JS/CSS 配永久强缓存（`max-age=31536000, immutable`），因为内容变文件名必然变，不存在拿到旧内容的风险；`index.html` 配 `no-cache`，每次向服务端验证，因为它引用的资源文件名随构建变化，一旦入口页被强缓存，用户会长期加载旧版本的资源。
>
> 🎁 加分答案：能说清「内容哈希是这套策略成立的前提」——正因为「内容 → 哈希 → 文件名」三者绑定，才敢对哈希资源做永久缓存；再补一句 `immutable` 的作用是连协商缓存请求都省掉。

🔧 **真实场景**：HIS 前端上线新版本后，一批用户反馈「页面还是老样子」。排查发现是 Nginx 给所有静态资源配了统一的 `expires 7d`，`index.html` 也被强缓存了 7 天——旧入口页引用的旧 JS 还在用户缓存里。改成「入口 `no-cache`、哈希资源一年」后，新版本发布当天用户就能刷新到。

---

## 🔒 HTTPS：证书链、TLS 版本与全站跳转

传输安全是生产配置的底线。这一块笔记里没有展开，但它是「前端项目真正稳定跑在生产」绕不开的一环，按官方配置规范补上。

### 开启 HTTPS 的三件事

最小可用的 HTTPS 配置是三行：

```nginx
server {
  listen 443 ssl http2;
  server_name his.example.com;

  ssl_certificate     /etc/nginx/ssl/his.example.com.pem;   # 证书（含完整证书链）
  ssl_certificate_key /etc/nginx/ssl/his.example.com.key;   # 私钥
}
```

- `listen 443 ssl http2;`：监听 443 端口，启用 TLS 并同时开启 HTTP/2
- `ssl_certificate`：证书文件
- `ssl_certificate_key`：私钥文件

`http2` 参数是生产里最该顺手加上的一个：SPA 的构建产物是**一大堆小文件**，HTTP/1.1 下每个请求要独立占一条连接、串行排队；HTTP/2 在一条连接上多路复用，这些小资源可以并发下载，首屏明显变快——这也和第一篇讲的「一条连接复用的思路」一脉相承。注意版本差异：nginx 1.25.1 起语法改成了 `http2 on;`，旧版本（本文涉及的 CentOS/RHEL 常见 1.14~1.20）仍用 `listen ... http2` 的写法，按你装的版本对号入座即可。

### 为什么「证书链」是高频踩坑点

`ssl_certificate` 这条指令最容易踩的坑，是**证书文件里到底要包含什么**。

一张完整的证书链通常是：**服务器证书 → 中间 CA 证书 → 根 CA 证书**。浏览器本地只预置了根 CA 证书，它验证一个网站时，需要从服务器证书一路往上，通过中间 CA 把信任链接回根 CA。**如果服务器只发了自己的证书、没带中间 CA 证书，浏览器就「接不上」这条链。**

那为什么很多人的第一反应是「配得没错」？因为**桌面浏览器会尝试自动补全缺失的中间证书**（通过 AIA 扩展去下载），所以 Chrome、Firefox 里访问正常；但**很多移动端浏览器和旧版本客户端不会自动补全，信任链验证就失败了**，报「证书不可信」。这就是「桌面正常、移动端报错」这类诡异问题的根因。

正确的做法是：`ssl_certificate` 指定的文件里，把服务器证书和中间 CA 证书**按顺序拼接**在一起（服务器证书在上，中间 CA 在下），让客户端一次就能拿到完整链。

### TLS 版本与加密套件

另外两个合规检查的常考点：

```nginx
ssl_protocols TLSv1.2 TLSv1.3;    # 只允许 TLS 1.2/1.3，禁用过时的 1.0/1.1
ssl_ciphers   HIGH:!aNULL:!MD5;   # 指定允许的加密套件，剔除不安全项
```

TLS 1.0 和 1.1 早已被各大浏览器和标准组织宣布废弃，保留它们既不符合安全合规要求，也拖累性能（TLS 1.3 的握手从两个 RTT 降到接近一个 RTT）。生产环境的标准做法就是只留 TLS 1.2/1.3。

### HTTP 自动跳转 HTTPS

最后一步是把 80 端口的明文请求全部导到 443：

```nginx
server {
  listen 80;
  server_name his.example.com;
  return 301 https://$host$request_uri;
}
```

`return 301` 是永久重定向，浏览器会记住「以后直接走 HTTPS」。这和 rewrite 里的 `permanent` 是同一件事，下一章讲 rewrite 时会再回到这里。

### 两个顺手加上的加固项

HTTPS 之外，还有两个「一行配置、收益明显」的加固项：

```nginx
server_tokens off;   # 不在响应头和错误页里暴露 Nginx 版本号
add_header Strict-Transport-Security "max-age=31536000" always;   # HSTS：强制浏览器走 HTTPS
```

`server_tokens off` 隐藏版本号，减少被针对性攻击的信息泄露。HSTS（`Strict-Transport-Security`）告诉浏览器「这个域名以后只能用 HTTPS 访问，max-age 期内不许再走 HTTP」，防止中间人把 HTTPS 降级成 HTTP。

> ⚠️ 这里要提前埋一个「文末留个问题会正面考」的坑：`add_header` 有**继承规则**——只要当前 `server` 或 `location` 里出现过 `add_header`，上一级定义的所有 `add_header` 就会被**覆盖丢弃**。比如你在 `server` 层写了 HSTS，但某个 `location` 里又写了 `add_header Cache-Control ...`，那么这个 location 的响应里 HSTS 就丢了。要让它对所有响应都生效，要么加 `always` 参数，要么在每个有 add_header 的 location 里重复声明——这正是本文结尾「留个问题」的伏笔。

> 💬 **面试官**：HTTPS 配置里只提供服务器证书、不提供中间 CA 证书链，会导致什么问题？
>
> ✅ 标准答案：浏览器验证信任链时，需要从服务器证书通过中间 CA 证书一路接回根 CA。只发服务器证书、不带中间 CA，桌面浏览器可能因为会自动补全而正常，但很多移动端和旧客户端不会补全，导致信任链验证失败、报「证书不可信」。
>
> 🎁 加分答案：补一句「正确做法是把服务器证书和中间 CA 证书按顺序拼在同一个文件里」；再补一句「`ssl_protocols` 只留 TLS 1.2/1.3 是安全合规的常见要求」。

---

## 📊 日志与可观测：自定义格式与 logrotate 切割

日志这部分，`log_format` 的定义和内置变量（`$remote_addr`、`$status`、`$body_bytes_sent` 等）在上一篇「一份完整的 nginx.conf」里已经讲过了，这里不再铺开。本篇聚焦生产上真正容易出事的一个增量：**日志不切割，磁盘会爆**。

### 日志为什么必须切割

Nginx 的 `access.log` 会一直追加，如果不处理，几个月的流量就能把整块盘写满。写满之后服务不会优雅地告诉你，而是写日志失败、然后卡住或降级，监控上只看到接口超时——这和第 1 篇 Linux 文章里「`/var/log` 写满服务静默挂掉」是同一个事故。

解决方式是 **logrotate**，Linux 自带的日志轮转工具。Nginx 安装时自带一份配置：

```text
/etc/logrotate.d/nginx
```

```nginx
/var/log/nginx/*.log {
    daily          # 每天切割一次
    rotate 14      # 保留最近 14 份，更早的删除
    compress       # 切割后压缩归档
    delaycompress  # 延迟一轮再压缩，避免影响正在写入的日志
    missingok      # 日志文件不存在也不报错
    notifempty     # 空日志不切割
    postrotate
        kill -USR1 $(cat /var/run/nginx.pid)   # 发信号让 Nginx 重新打开日志文件
    endscript
}
```

### 切割后为什么要给 Nginx 发信号

这是整个配置里最容易被忽略、也最值得讲透的一行：`kill -USR1`。

logrotate 的切割动作是「把 `access.log` 重命名成 `access.log.1`，再创建一个新的空 `access.log`」。但**Nginx 的进程还拿着旧文件的文件描述符**，它不知道文件被改名了，会继续往那个已经改名成 `access.log.1` 的老文件里写——切割等于白切。

所以要给 Nginx 的 master 进程发 `USR1` 信号，让 Nginx **关闭旧日志文件、重新打开新日志文件**。这正是 Linux 篇「已删除文件仍被进程占用」机制的正面应用：进程持有的是文件描述符，只有让它主动重开，写入才会切到新文件。

> 💬 **面试官**：Nginx 日志怎么自动切割？为什么切割后要发信号给 Nginx？
>
> ✅ 标准答案：用 logrotate，配合 `/etc/logrotate.d/nginx` 里的 `daily`/`rotate`/`compress` 等配置定时切割归档。切割动作只是重命名旧文件、新建空文件，Nginx 进程仍持有旧文件的文件描述符、继续往里面写，所以要 `kill -USR1` 发信号让 Nginx 关闭旧文件、重新打开新日志文件。
>
> 🎁 加分答案：能说出「这正是『进程持有文件描述符』机制的体现」——理解了这一点，也就能反过来解释为什么 `rm` 掉日志文件后空间不释放。

---

## ⚡ 性能调优：sendfile、keepalive 与 worker_connections

上一篇把 `sendfile` 零拷贝的**原理**讲过了（数据从内核页缓存直接送 socket，不经过用户空间），这一篇补上它和另外几个调优项的**配置落地**，以及一个容易被系统层面卡住的坑。

### sendfile 与 tcp_nopush

静态文件服务的标配：

```nginx
sendfile on;      # 启用内核级零拷贝
tcp_nopush on;    # 配合 sendfile，攒多个数据包一起发，提高网络传输效率
```

`sendfile on` 让数据少一次「内核 → 用户空间 → 内核」的拷贝，直接走内核；`tcp_nopush` 在 sendfile 开启时生效，把多个小包合并成一个较大的包再发，减少网络包数量。这两个是静态资源吞吐优化的基础组合。

### tcp_nodelay 与 keepalive_timeout

另一对容易和 `tcp_nopush` 搞混的配置：

```nginx
tcp_nodelay on;      # keepalive 连接下，提高网络包的传输实时性，不攒包
keepalive_timeout 65;  # 客户端连接的持久连接保持时长（秒）
```

`tcp_nopush` 和 `tcp_nodelay` 名字像、作用相反：`nopush` 是「攒一波再发」追求吞吐，`nodelay` 是「来了就发」追求实时。**nopush 搭配 sendfile（大文件传输），nodelay 搭配 keepalive（小请求的实时响应）**，各管一段。

`keepalive_timeout` 控制浏览器和 Nginx 之间的持久连接保持多久。设短了，浏览器频繁重连；设长了，连接占用资源。65 秒是个常见的中间值。

### worker_connections 和 ulimit 的联动

上一篇讲过「最大连接数 ≈ worker_processes × worker_connections」。这里补一个实操里的高频坑：**配置里把 `worker_connections` 调得很大，压测 QPS 还是上不去**——因为被操作系统层面的文件描述符上限卡住了。

每个连接都占用一个文件描述符，Nginx 想开 10000 个连接，操作系统却只允许这个进程最多打开 1024 个 fd，那配置再大也没用。所以要一起调：

```shell
ulimit -n 65535   # 提高当前进程的文件描述符上限
```

生产上更持久化的做法是改 `/etc/security/limits.conf` 里 `nginx` 用户的 `nofile` 限制，重启后依然生效。**`worker_connections` 的上限是「配置值」和「系统 fd 上限」两者取小**，这是「压测 QPS 和理论值差一截」的另一个常见原因。

> 💬 **面试官**：`worker_connections` 调大为什么还要一起调 `ulimit -n`？
>
> ✅ 标准答案：每个连接占一个文件描述符，Nginx 能开的连接数受「配置的 worker_connections」和「操作系统允许该进程打开的文件描述符上限」双重限制，两者取小。只调 worker_connections 不改 ulimit，配置值会被系统 fd 上限卡住，压测 QPS 上不去。
>
> 🎁 加分答案：补一句「生产上要改 `/etc/security/limits.conf` 持久化，而不是只在当前 shell 里 ulimit」；再补一句 `tcp_nopush` 搭配 sendfile、`tcp_nodelay` 搭配 keepalive 的分工。

---

## 🛡️ 生产加固：跨域、防盗链与访问控制

前面几章都在让服务「更快更稳」，这一章是让服务「守好边界」——决定「谁、从哪、能不能访问」。

### 跨域：给接口放行

前后端分离后，前端域名和后端域名不同，浏览器会拦跨域请求。后端接口可以在 Nginx 层统一加 CORS 头：

```nginx
location ~ .*\.json$ {
  add_header Access-Control-Allow-Origin http://localhost:3000;
  add_header Access-Control-Allow-Methods GET,POST,PUT,DELETE,OPTIONS;
  root /data/json;
}
```

`add_header` 的语法是 `add_header name value`，作用范围是 `http`、`server`、`location`。跨域的本质是浏览器基于响应头做的安全决策，Nginx 在这里只是把允许的头加上去。

### 防盗链：别让别的网站白嫖你的资源

防盗链要解决的是「别的网站直接把你的图片、文件 URL 嵌到它们页面上，白白消耗你的带宽」。判断依据是 HTTP 的 `Referer` 头——它记录「这个请求是从哪个页面发起的」。

```nginx
location ~ .*\.(jpg|png|gif)$ {
    valid_referers none blocked 47.104.184.134;
    if ($invalid_referer) {
        return 403;
    }
    root /data/images;
}
```

`valid_referers` 列出「合法的 Referer 来源」，`$invalid_referer` 是 Nginx 计算出的结果变量：**请求的 Referer 在合法列表里则为 0（通过），否则为 1（拦截）**。这里有两个关键字要讲清：

- `none`：请求**没有** Referer 头（比如直接在地址栏输入图片 URL、或某些客户端）——列为合法
- `blocked`：Referer 头存在但**不是标准 HTTP/HTTPS 开头**（比如从本地文件打开）——列为合法

不把 `none`、`blocked` 列为合法，会导致「用户直接把图片链接发给别人打开却 403」，体验很差。所以生产上这两项通常都带上。

### 访问控制：基于 IP 和基于密码

基于 IP 的访问控制用 `allow` / `deny`：

```nginx
location ~ ^/admin.html {
    deny 192.171.207.100;   # 拒绝这个 IP
    allow all;              # 其他都放行
}
```

基于用户名密码的基础认证用 `auth_basic`：

```nginx
htpasswd -c /etc/nginx/users.conf zhangsan   # 生成密码文件

location / {
    auth_basic '请登录';
    auth_basic_user_file /etc/nginx/users.conf;
}
```

`auth_basic` 是一种很老但简单的 HTTP 基础认证，适合内部后台、监控页面这类「不接公司 SSO 又需要一个访问门槛」的场景。

> 💬 **面试官**：防盗链靠什么实现？`valid_referers none blocked` 分别指什么？
>
> ✅ 标准答案：靠 HTTP 的 Referer 头判断请求来源。`valid_referers` 列出合法来源，Nginx 据此算 `$invalid_referer`，非法的直接 `return 403`。`none` 指请求没有 Referer 头（如直接输入 URL），`blocked` 指 Referer 存在但不是标准 HTTP/HTTPS 开头（如本地文件打开），这两项通常都列为合法，否则正常用户直链会误伤。
>
> 🎁 加分答案：补一句「防盗链只能挡住『借用』，挡不住真下决心抓取的人，因为 Referer 可以被伪造」——能体现你理解它的防护边界。

---

## 🚦 流量保护：请求限流与连接限制

防住了「不该访问的」，还要防「来得太猛的」——限流是保护后端不被突发流量打垮的关键手段。

### 请求限流：limit_req

请求频率限制用 `limit_req_zone`（定义规则）+ `limit_req`（应用规则）两条指令配合：

```nginx
limit_req_zone $binary_remote_addr zone=req_zone:10m rate=1r/s;

server {
    location / {
        limit_req zone=req_zone burst=3 nodelay;
    }
}
```

逐个字段拆开：

- `$binary_remote_addr`：以客户端 IP 为 key（`binary_remote_addr` 是 `remote_addr` 的二进制压缩形式，省内存）
- `zone=req_zone:10m`：申请一块 10M 的共享内存，命名为 `req_zone`，用来存各 IP 的计数
- `rate=1r/s`：每秒放行 1 个请求
- `burst=3`：允许 3 个请求的「突发队列」，超过 rate 的部分先排队
- `nodelay`：队列里的突发请求**不延迟**，立即处理（`rate` 个 + `burst` 个一起放行）；不加 nodelay 则按 rate 的节奏慢慢放

`rate` 和 `burst` 的区别是限流最常被问的点：**rate 是「稳态速率」（每秒稳定放几个），burst 是「突发容忍」（瞬间能额外容纳几个排队）**。`nodelay` 决定突发队列是「立即放」还是「按 rate 慢慢放」。

### 连接限制：limit_conn

连接频率限制是另一个维度——限制同一个 IP 同时能维持多少个连接：

```nginx
limit_conn_zone $binary_remote_addr zone=conn_zone:10m;

server {
    location / {
        limit_conn conn_zone 1;   # 每个 IP 最多同时 1 个连接
    }
}
```

「请求限流」和「连接限制」的区别：一次 TCP 连接至少产生一个 HTTP 请求，但 keepalive 下一条连接上会有多个请求。所以 **limit_req 限的是「单位时间多少个请求」，limit_conn 限的是「同时多少个连接」**，两个维度，防的是不同的滥用方式。

> 💬 **面试官**：`rate` 和 `burst` 的区别？`nodelay` 起了什么作用？
>
> ✅ 标准答案：rate 是稳态速率，每秒稳定放行多少个请求；burst 是突发容忍，允许瞬间额外几个请求进入排队。nodelay 决定突发队列怎么放——加 nodelay 则 rate + burst 一起立即处理，不加则超出 rate 的请求按 rate 节奏延迟放行。
>
> 🎁 加分答案：能说清「limit_req 限单位时间请求数、limit_conn 限同时连接数，是两个维度」，再补一句 keepalive 下一条连接会有多个请求，所以两者不能互相替代。

---

## 🔀 边界能力：代理缓存、rewrite 与三个核心模块

这一章把笔记里剩下几个「进阶能力」收齐。它们不是每个项目都用，但面试问到时答不上来，会很减分。

### 代理缓存：把后端的响应也缓存起来

前面的缓存头管的是「浏览器缓存」，代理缓存管的是「Nginx 自己缓存后端响应」，后端不用每次都重新算一遍：

```nginx
http {
    proxy_cache_path /data/nginx/cache levels=1:2 keys_zone=cache:100m inactive=60m max_size=10g;

    server {
        location ~ ^/cache/ {
            proxy_cache cache;
            proxy_cache_valid 200 206 304 301 302 60m;   # 这些状态码缓存 60 分钟
            proxy_cache_key $uri;                        # 以 URI 作为缓存的唯一 key
            proxy_pass http://127.0.0.1:6000;
        }
    }
}
```

几个关键字段：

| 键值 | 含义 |
| --- | --- |
| `proxy_cache_path` | 缓存的磁盘路径 |
| `levels=1:2` | 缓存文件目录分两级，避免单目录文件过多 |
| `keys_zone` | 缓存名字和共享内存大小（内存里存 key 索引） |
| `inactive` | 指定时间内没人访问的缓存项被删除 |
| `max_size` | 最大缓存空间，满了覆盖最久未用的 |
| `proxy_cache_key` | 决定「同一份缓存」的判定维度，默认是 `$scheme$proxy_host$request_uri` |

`proxy_cache_key` 是这里最容易考的点：**它决定了两个请求算不算「同一个缓存」**。key 一样就复用缓存，key 不同就各存一份。

### rewrite：URL 重写与四种 flag

rewrite 用于 URL 重写和重定向，语法是 `rewrite regex replacement [flag]`：

```nginx
location ~ ^/break {
    rewrite ^/break /test break;
    proxy_pass http://127.0.0.1:3000;
}

location ~ ^/last {
    rewrite ^/last /test last;
}
```

四种 flag 是高频考点：

| flag | 含义 |
| --- | --- |
| `last` | 改写后**重新发起一轮内部请求**，重新走 location 匹配 |
| `break` | 改写后**在当前位置结束**，不再做后续匹配 |
| `redirect` | 返回 **302 临时重定向**，浏览器会再请求一次 |
| `permanent` | 返回 **301 永久重定向**，浏览器会记住目标地址 |

`last` 和 `break` 的区别是重灾区：**`last` 是「从头再来一次匹配」，`break` 是「就地终止、不再匹配」**。所以 `last` 之后通常还会有一个真正处理 `/test` 的 location，而 `break` 之后 rewrite 的结果直接交给当前 location 的后续指令（比如 `proxy_pass`）处理。

顺带一提，前面 HTTPS 章节里 `return 301 https://$host$request_uri;` 的效果，等价于 `rewrite ^ https://$host$request_uri permanent;`——`permanent` 就是 301。

### 三个核心模块：状态、随机首页、内容替换

最后是三个 `--with-http_*_module` 编译模块的实战用法：

**stub_status：监控 Nginx 运行状态**

```nginx
location /status {
    stub_status on;
}
```

访问 `/status` 会返回 `Active connections`、`accepts`、`handled`、`requests`、`Reading`/`Writing`/`Waiting` 等指标。其中 `Waiting` 指开启 keep-alive 后「空闲等待的连接数」，等于 `active - (reading + writing)`。

**random_index：随机首页**

```nginx
location / {
    root /usr/share/nginx/html/randomapp;
    random_index on;
}
```

在目录里放多个 `index1.html`、`index2.html`……访问根路径时随机选一个返回，用于灰度测试、A/B 实验这类场景。

**sub_filter：内容替换**

```nginx
location / {
    root /usr/share/nginx/html;
    index index.html index.htm;
    sub_filter 'world' 'james';
    sub_filter_once off;   # 关闭「只替换第一次」，替换所有出现
}
```

在 Nginx 层对返回的 HTML 内容做字符串替换，`sub_filter_once off` 表示替换全部出现而非只替换第一次。

> 💬 **面试官**：rewrite 的 `last` 和 `break` 区别？`proxy_cache_key` 决定什么？
>
> ✅ 标准答案：`last` 是改写后重新发起内部请求、重新走一遍 location 匹配；`break` 是改写后在当前位置结束、不再做后续匹配，结果交给当前 location 的后续指令。`proxy_cache_key` 决定缓存的分片维度，key 相同则复用同一份缓存。
>
> 🎁 加分答案：补一句 `redirect` 是 302、`permanent` 是 301，且 `return 301` 和 rewrite 的 `permanent` 等价；再补一句 `levels=1:2` 做目录分级的目的是避免单个目录文件数量过多导致查找变慢。

---

## 🏥 HIS 完整生产配置：把前面全部串起来

前面每一章是「一个点」，这一章把它们拼成「一份能直接上生产的配置」。场景是：**医院 HIS 系统前端**，静态资源走 CDN，API 请求反代到后端 Node 服务，全站 HTTPS，刷新不 404，资源有缓存，日志有切割。

```nginx
# ── 全局：性能调优（对应「性能调优」章节）──
worker_processes auto;
events {
    worker_connections 4096;   # 注意配合 ulimit -n 一起调
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    # gzip 压缩（对应「压缩与缓存头」章节）
    gzip on;
    gzip_min_length 1k;
    gzip_comp_level 5;
    gzip_types text/plain text/css application/javascript application/json;

    # 日志格式与切割由 /etc/logrotate.d/nginx 负责（对应「日志」章节）
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';
    access_log /var/log/nginx/access.log main;

    # 请求限流规则：limit_req_zone 必须定义在 http 层（对应「流量保护」章节）
    limit_req_zone $binary_remote_addr zone=api_zone:10m rate=10r/s;

    # HTTP 80：全部 301 跳转到 HTTPS（对应「HTTPS」章节）
    server {
        listen 80;
        server_name his.example.com;
        return 301 https://$host$request_uri;
    }

    # HTTPS 443：主站
    server {
        listen 443 ssl http2;
        server_name his.example.com;
        root /usr/share/nginx/html;   # server 级 root，所有 location 统一继承

        # 证书（含完整证书链）+ TLS 版本（对应「HTTPS」章节）
        ssl_certificate     /etc/nginx/ssl/his.example.com.pem;  # 服务器证书 + 中间 CA
        ssl_certificate_key /etc/nginx/ssl/his.example.com.key;
        ssl_protocols TLSv1.2 TLSv1.3;
        server_tokens off;   # 隐藏版本号（对应「HTTPS 加固」章节）

        # 入口页：不缓存，每次协商（对应「入口不缓存」）
        location = /index.html {
            add_header Cache-Control "no-cache";
        }

        # 带哈希的静态资源：永久强缓存（对应「哈希资源永久缓存」）
        location ~* \.(js|css|woff2?)$ {
            add_header Cache-Control "public, max-age=31536000, immutable";
        }

        # 图片类：限时强缓存 + 防盗链（对应「缓存头 + 防盗链」）
        location ~* \.(jpg|png|gif|svg)$ {
            expires 7d;
            valid_referers none blocked his.example.com;
            if ($invalid_referer) { return 403; }
        }

        # 前端路由：刷新不 404（对应「SPA history 路由」）
        location / {
            try_files $uri $uri/ /index.html;   # root 已在 server 级声明，此处无需重复
        }

        # API 反代 + 请求限流（对应「反向代理 + 限流」）
        location /api/ {
            limit_req zone=api_zone burst=20 nodelay;
            proxy_pass http://his-api;   # upstream 定义见第 12 篇
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header Host $http_host;
        }

        # 状态监控：只允许内网访问（对应「核心模块 + 访问控制」）
        location /status {
            stub_status on;
            allow 10.0.0.0/8;
            deny all;
        }
    }
}
```

每一段的注释都标了「对应哪一章」——这是这份配置最想传递的东西：**它不是一坨要背的指令，而是前面每个原理的落点**。

静态资源 CDN 化的完整链路，笔记里的 CDN 框架图说得很清楚：源站只在 CDN 节点缓存未命中时才被访问，用户就近命中边缘节点。下面这张图就是 CDN 的架构：各运营商的用户被导向离自己最近的 CDN 节点，节点没缓存时才回源。

![CDN 技术框架：联通/移动/电信/教育网等各运营商用户被导向最近的 CDN 节点，节点缓存未命中时才回源到源站](https://cdn.nlark.com/yuque/0/2021/png/738210/1634478062084-f11b860b-d2b6-4a22-8ec5-bf4edb502132.png)

🔧 **真实场景**：HIS 前端最初上线时，配置只有 `location / { root html; }` 加一个 `/api` 反代。结果问题接踵而至：刷新子路由 404、新版本上线用户拿不到新页面、压测 QPS 上不去、某天 access.log 把盘写满。上面的配置就是把这些坑一个个填上后的最终形态——每填一个坑，都对应着一个能讲给面试官听的「为什么」。

---

## 🔬 动手验证：404、304 与强缓存

光看配置记不住，这一章用最少的手动操作，把「try_files 生效」和「缓存策略生效」两件事验证一遍。环境要求：一台装了 Nginx 的机器，一个 Vite/React 构建的 SPA 项目产物。

### 验证 try_files：从 404 到正常

先把构建产物（`dist/`）放到 `/usr/share/nginx/html/`，但**先不配 try_files**，用最基础的配置：

```nginx
location / {
    root /usr/share/nginx/html;
    index index.html;
}
```

访问子路由：

```shell
curl -I http://127.0.0.1/detail/1
```

```text
HTTP/1.1 404 Not Found
```

服务端没有 `/detail/1` 这个物理文件，返回 404。加上 try_files 后 reload：

```nginx
location / {
    root /usr/share/nginx/html;
    try_files $uri $uri/ /index.html;
}
```

```shell
nginx -t && nginx -s reload
curl -I http://127.0.0.1/detail/1
```

```text
HTTP/1.1 200 OK
```

兜底返回了 `index.html`，前端路由脚本加载后自己渲染 `/detail/1`。刷新任意子路由都正常。

### 验证缓存策略：304 与 200 from disk cache

再用浏览器 DevTools 的 Network 面板验证两类资源的缓存差异：

- 第一次访问：所有资源都是 `200`
- **刷新页面**：`index.html` 的请求会带 `If-None-Match`/`If-Modified-Since` 头，服务端返回 **304 Not Modified**——这是协商缓存生效
- **再访问一次哈希资源**：`app.abc123.js`、`app.abc123.css` 显示 **200 (from disk cache)**，且没有发起网络请求——这是 `max-age=31536000, immutable` 的强缓存生效，浏览器连请求都不发

两个现象对照着看，正好是「入口不缓存、哈希资源永久缓存」这套策略的直接证据：**入口每次协商，哈希资源一次都不用再问。**

---

## 一张图总结（面试速记表）

| 知识点 | 一句话说清 | 考察频率 |
| --- | --- | --- |
| try_files | 找文件 → 找目录 → 兜底返回 index.html，让前端路由渲染 | 高 |
| hash vs history | hash 不 404 因为 `#` 后不发给服务端，history 刷新会发真实请求 | 高 |
| gzip_static | 构建期预压缩 `.gz`，避免每次请求实时压缩耗 CPU | 中 |
| 哈希资源永久缓存 | 内容变文件名必变，敢配 `immutable` | 高 |
| index.html 不缓存 | 它引用的资源文件名随构建变，强缓存会锁死旧版本 | 高 |
| 证书链 | 缺中间 CA，桌面可能自动补全、移动端验证失败 | 高 |
| HTTP/2 | 一条连接多路复用，SPA 大量小资源并发下载 | 中 |
| server_tokens / HSTS | 隐藏版本号；强制浏览器只走 HTTPS | 中 |
| logrotate + USR1 | 切割后要发信号让 Nginx 重开日志文件 | 中 |
| worker_connections 与 ulimit | 连接数受配置值和系统 fd 上限两者取小 | 中 |
| tcp_nopush vs nodelay | nopush 配 sendfile 攒包，nodelay 配 keepalive 实时 | 中 |
| 防盗链 | valid_referers + $invalid_referer，none/blocked 都要放行 | 中 |
| limit_req 三件套 | rate 稳态速率、burst 突发队列、nodelay 立即放 | 高 |
| rewrite 四 flag | last 重新匹配、break 就地终止、redirect 302、permanent 301 | 高 |
| proxy_cache_key | 决定「同一份缓存」的判定维度 | 中 |

---

## 留个问题

某个 SPA 项目上线后，运维反馈「浏览器刷新页面，`index.html` 一直返回 200，而不是预期的 304」。你排查发现 Nginx 配置里 `index.html` 的缓存头是 `add_header Cache-Control "no-cache";`，看起来是对的。

想一想：为什么配了 `no-cache` 却没有走协商缓存返回 304？`no-cache` 的准确含义到底是什么？如果它和 `no-store` 搞混了，分别会带来什么后果？再想一层：`add_header` 这条指令的位置（写在 `location` 里还是 `server` 里），会不会影响它最终有没有被发出去？

---

## 参考资料

- Nginx 官方文档 ngx_http_gzip_module（gzip 压缩指令），https://nginx.org/en/docs/http/ngx_http_gzip_module.html
- Nginx 官方文档 ngx_http_ssl_module（HTTPS/TLS 指令），https://nginx.org/en/docs/http/ngx_http_ssl_module.html
- Nginx 官方文档 ngx_http_core_module（try_files/location 匹配），https://nginx.org/en/docs/http/ngx_http_core_module.html
- Nginx 官方文档 Tuning Nginx for Performance（worker_connections/sendfile/keepalive 调优），https://nginx.org/en/docs/tuning.html
- MDN Cache-Control 文档，https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Headers/Cache-Control
- Nginx 中文官方文档，https://wizardforcel.gitbooks.io/nginx-doc/content/index.html

---

> 🔖 这是「前端运维深度拆解」系列的第 13 篇。上一篇：《Nginx 核心与反向代理全解：进程模型、配置结构与负载均衡》；下一篇预告：《Jenkins 核心概念：CI-CD 理念、Master-Agent 架构、插件体系与自由风格任务》。
