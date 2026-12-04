# prompt

```text
/publish 下面我们规划端运维系列的第13篇文章，具体如下：
{{
## 知识点范围

### 第 13 篇：Nginx 生产实战：SPA history 路由/gzip 与缓存头/HTTPS 证书配置/常见性能调优

**副标题**：把一个前端项目真正稳定跑在生产环境需要配置的那些细节

#### 一、使用与实践

- 配置 SPA 项目的 `try_files $uri $uri/ /index.html;` 支持前端路由 history 模式
- `gzip on;`/`gzip_types` 开启响应压缩，配置静态资源的 `Cache-Control`/`expires` 缓存头
- `ssl_certificate`/`ssl_certificate_key` 配置 HTTPS，`listen 443 ssl;` 与 HTTP 自动跳转 HTTPS 的 `return 301` 配置
- `access_log`/`error_log` 日志格式自定义与日志切割（配合 `logrotate`）
- 医院 HIS 系统前端项目部署实战：静态资源 CDN 化、API 请求反代、HTTPS 全站启用的完整生产配置

#### 二、设计与原理

- **SPA history 路由为什么需要服务端配合**（重点）：前端路由的 history 模式下，URL 路径变化（如从 `/list` 跳到 `/detail/1`）是前端 JS 通过 `history.pushState` 修改浏览器地址栏实现的，不会向服务端发起真实的页面请求——但用户直接在地址栏输入或刷新 `/detail/1` 这个 URL 时，浏览器会发起一次真实的 HTTP 请求，如果服务端没有对应的 `/detail/1` 这个物理路径就会返回 404——`try_files $uri $uri/ /index.html;` 的作用是：先尝试按请求路径找真实文件，找不到就统一回退返回 `index.html`，让前端路由脚本加载后自己根据当前 URL 渲染正确的页面，这是所有 SPA 生产部署都需要配置的关键一步
- **gzip 压缩的配置权衡**：`gzip_comp_level` 压缩级别在 1-9 之间，级别越高压缩率越好但 CPU 开销越大——对于已经是二进制压缩格式的资源（如图片、视频），gzip 二次压缩效果有限甚至可能增大体积，应该只对文本类资源（`gzip_types text/plain text/css application/javascript application/json` 等）启用；生产环境通常直接在构建阶段预生成 `.gz` 或 `.br` 压缩文件（配合 `gzip_static on;`），避免每次请求都实时压缩消耗 CPU（这与网络原理系列 05 篇讲的"离线压缩 vs 实时压缩"的权衡是同一个原理在 Nginx 配置层的具体落地）
- **静态资源缓存头策略**：对于文件名带内容哈希的构建产物（如 `app.a1b2c3.js`），可以配置超长的 `Cache-Control: max-age=31536000, immutable`，因为内容变化必然对应新的文件名，不存在缓存过期后拿到旧内容的风险；对于 `index.html` 这个入口文件本身，则应该配置 `Cache-Control: no-cache`（每次都向服务端验证），因为它引用的资源文件名会随着每次构建变化，如果 `index.html` 本身被强缓存，用户可能长期加载到引用旧资源文件名的旧版本入口页——这组"入口文件不缓存、内容哈希资源永久缓存"的策略组合是 SPA 生产部署的标准实践
- **HTTPS 配置与证书链**：`ssl_certificate` 指令需要提供包含完整证书链（服务器证书 + 中间 CA 证书）的文件，只提供服务器证书本身会导致部分客户端（尤其是移动端浏览器和一些旧版本客户端）验证信任链失败——这是"证书配置正确、桌面浏览器访问正常，但某些移动端提示证书不可信"这类问题的常见原因；`ssl_protocols`/`ssl_ciphers` 配置项用于禁用过时不安全的 TLS 版本和加密套件（如禁用 TLS 1.0/1.1，只保留 TLS 1.2/1.3），是安全合规检查的常见要求项
- **常见性能调优项**：`worker_connections` 决定单个 worker 能同时处理的最大连接数（需要配合操作系统层面的文件描述符上限 `ulimit -n` 一起调整，否则配置了很大的 `worker_connections` 也会被系统限制卡住）；`keepalive_timeout` 控制客户端连接的持久连接保持时长；`sendfile on;` 启用内核级别的文件发送优化（数据直接从内核缓冲区发送到网络接口，不需要先拷贝到用户空间再发送，减少一次数据拷贝），是静态文件服务性能优化的基础配置项

#### 三、配置解析

1. Nginx 官方文档 `ngx_http_gzip_module` — gzip 压缩相关配置指令
2. Nginx 官方文档 `ngx_http_ssl_module` — HTTPS/TLS 相关配置指令
3. Nginx 官方文档 *Tuning Nginx for Performance* — `worker_connections`/`sendfile`/`keepalive_timeout` 等性能相关配置说明

#### 四、实践演示与验证

部署一个简单的 SPA 前端项目（如 Vite 构建的 React 应用），先不配置 `try_files`，验证直接访问 `/detail/1` 返回 404；加上正确配置后验证刷新任意子路由都能正常加载；再配置构建产物的缓存头策略，用浏览器 DevTools Network 面板验证 `index.html` 请求走协商缓存（304），带内容哈希的 JS/CSS 文件走强缓存（200 from disk cache）。

#### 五、参考
- https://nginx.org/en/docs/http/ngx_http_gzip_module.html
- https://nginx.org/en/docs/http/ngx_http_ssl_module.html
- https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Headers/Cache-Control

**面试核心问**：
- SPA 项目为什么需要 `try_files` 这类配置才能支持前端路由刷新不 404？原理是什么？
- 为什么生产环境通常建议预生成压缩文件而不是让 Nginx 实时压缩？
- SPA 生产部署里 `index.html` 和带内容哈希的静态资源，缓存策略应该分别怎么配置，为什么？
- HTTPS 配置里只提供服务器证书、不提供中间 CA 证书链会导致什么问题？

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
