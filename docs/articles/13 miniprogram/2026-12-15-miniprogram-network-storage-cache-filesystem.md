# 小程序网络与存储全解：请求层封装 / 三级缓存 / 文件系统（面试收藏级）

> **副标题**：把 wx.request 封装成 axios 的手感，是小程序工程化的第一道门槛

候选人简历上写着「主导小程序请求层封装」。面试官往前倾了一下，顺着往下问三句：

「拦截器怎么做的？为什么要倒序执行？」

「Storage 单个 key 上限多少？超了怎么办？」

「你们缓存处方 PDF 用什么？文件系统跟 Node 的 fs 什么关系？」

三问三卡。前两问卡在「用过但没想过」，第三问卡在「知道有这个 API，但说不清它和 Node 的关系」。

这三个坑，就是本篇要一次填平的地方。

---

## 🎯 这篇文章解决什么问题

小程序开发到第三个页面，你就会遇到三件很烦的事。

**请求层散落**：每个页面裸调 `wx.request`，header、超时、`statusCode` 判断各写一遍。后来要加一个「登录过期统一跳登录页」，你要改二十个文件，还得担心漏了哪个。

**流量浪费**：药品说明书的 PDF 有 3MB，处方图片有 800KB。用户每打开一次处方详情就重新下一遍，一个月下来流量账单和用户投诉一起来。

**存储失控**：病历、处方历史、搜索记录全都 `setStorageSync` 无脑塞进去。某天用户反馈「页面白屏」，日志里只有一行 `setStorageSync:fail exceed storage max size`。

这三件事看起来是三个问题，本质上是一个问题：**你没有在业务和小程序原生能力之间，搭一层自己的抽象**。

本篇既讲原理，也讲面试怎么答。每一节都按同一个节奏推进：先讲透机制，再跟上面试官视角，最后落到「处方助手」这个真实项目里。

---

## 🏥 贯穿全篇的案例：处方助手小程序

全系列共用一个虚拟项目：一个「在线问诊 → 电子处方 → 购药支付」的医疗小程序。核心页面路径统一为 `/pages/xxx/index`。

前五篇已经建好了 `Prescription`（处方）和 `DrugItem`（药品）两个模型，本篇继续复用，并新增四个类型。

```typescript
// 前作已有，本篇复用
export interface DrugItem { id: string; name: string; spec: string; price: number; }
export interface Prescription {
  id: string; patientName: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
  drugList: DrugItem[];
}

// 本篇新增
export interface DrugDetail extends DrugItem {
  indication: string;    // 适应症
  usage: string;         // 用法用量
  taboo: string;         // 禁忌
  stock: number;
  manualUrl: string;     // 说明书 PDF 的远程地址
}
export interface PrescriptionFile {
  prescriptionId: string;
  localPath: string;     // 本地永久文件路径
  size: number;
  savedAt: number;
}
export interface ApiResponse<T> { code: number; message: string; data: T; }
export interface CacheEntry<T> { value: T; time: number; hit: number; }
```

> 示例约定：本文所有代码只存在于文章示例中，仓库不落真实小程序工程。代码块都是完整可复制的，读者照抄到自己项目里即可运行，不要求跨文件真实编译。

四个新类型分别对应本篇文章的四条主线：`DrugDetail` 是缓存的对象，`PrescriptionFile` 是文件缓存记录，`ApiResponse` 是请求层的返回信封，`CacheEntry` 是 Storage 里存的缓存条目。

---

## 🔌 统一请求层：把 wx.request 封装成 axios 的手感

### 裸调到底重复了什么

先看反面教材。三个页面各写一遍，每遍十行：

```typescript
// pages/drug/index.ts —— 药品详情页
wx.request({
  url: 'https://api.rx-assistant.com/api/drugs/D001',
  header: { Authorization: `Bearer ${wx.getStorageSync('token')}` },
  timeout: 8000,
  success: (res) => {
    if (res.statusCode === 200) this.setData({ detail: res.data });
    else wx.showToast({ title: '加载失败', icon: 'none' });
  },
  fail: () => wx.showToast({ title: '网络异常', icon: 'none' }),
});

// pages/prescription/index.ts —— 处方详情页，同样十行再来一遍
// pages/order/index.ts       —— 订单页，再来一遍
```

四十行重复代码背后，藏着六件本该统一的事：**baseURL、token header、超时时间、错误码映射、拦截器、并发上限**。

只改 `BASE_URL` 就得动二十个文件，这是工程债；而「登录过期该跳登录页」这种横切逻辑，在裸调模式下根本没有落点。

### 第一版封装：先把重复的六件事收口

用户最初给出的封装思路是对的——**对齐 axios 拦截器的语义，先把 token 和超时收口**。补齐依赖符号后，第一版长这样。

```typescript
// utils/request.ts —— 常量与错误类型先行
const BASE_URL = 'https://api.rx-assistant.com';
const TIMEOUT = 8000;

interface RequestConfig { url: string; method?: 'GET' | 'POST'; data?: unknown; }

export class ApiError extends Error {
  constructor(public code: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

function getToken(): string {
  return wx.getStorageSync('token') ?? '';
}

// 👈 错误码映射：HTTP 状态码 → 业务可读文案
function mapErrorCode(statusCode: number): ApiError {
  const table: Record<number, string> = {
    400: '请求参数有误',
    401: '登录已过期，请重新登录',
    403: '无访问权限',
    404: '数据不存在',
    500: '服务开小差了',
  };
  return new ApiError(statusCode, table[statusCode] ?? `请求失败(${statusCode})`);
}
```

有了这些，用户原始的实现就能一字不改地跑起来：

```typescript
// 统一请求层：思路对齐 axios 拦截器
function request<T>(config: RequestConfig): Promise<T> {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${BASE_URL}${config.url}`,
      method: config.method ?? 'GET',
      data: config.data,
      header: { Authorization: `Bearer ${getToken()}` }, // 统一注入 token
      timeout: 8000,
      success: (res) => {
        if (res.statusCode === 200) resolve(res.data as T);
        else reject(mapErrorCode(res.statusCode)); // 统一错误码映射
      },
      fail: reject,
    });
  });
}
```

这段代码有四个设计取舍值得说清。

**为什么用 Promise 包一层**：`wx.request` 是回调式的，而拦截器链要能 `await`。没有 Promise，后面所有能力都无从谈起。

**为什么 8000ms 而不是默认 60s**：微信默认超时是 60 秒。用户在处方详情页盯着转圈 60 秒，早就退出了。医疗类接口正常响应在 500ms 内，8 秒已经是很宽松的兜底。

**为什么 `fail: reject` 不够**：`fail` 只会给你网络层错误（断网、超时、DNS 失败），拿不到业务语义。而 `success` 里 `statusCode !== 200` 也要 reject，两路都 reject 后，调用方就无法区分「网络断了，可以重试」和「参数错了，重试没用」。

**为什么 `res.data as T` 要拆一层**：这个 `as` 是类型断言，不是类型检查。真实业务里服务端大概率返回 `{ code, message, data }` 这样的信封，HTTP 200 只代表「通信成功」，`code` 才代表「业务成功」。所以正确姿势是断言成 `ApiResponse<T>`，再判业务码。

```typescript
// 👈 更贴近生产的写法：HTTP 状态码和业务码分开判
const raw = await request<ApiResponse<T>>(cfg);
if (raw.code !== 0) throw new ApiError(raw.code, raw.message);
return raw.data;
```

### 拦截器：axios 的洋葱模型怎么在 60 行里实现

axios 的核心设计是把「请求前」和「响应后」拆成两个函数数组，业务只关心自己的那一段。

但它有一个很多人记错的细节：**请求拦截器是后注册的先执行，响应拦截器是先注册的先执行**。源码里的原因很简单——请求管道的注册用的是 `unshift`（插到数组头部），响应管道用的是 `push`（追加到尾部）。

所以「洋葱模型」这个词，只在响应侧成立；请求侧其实是**倒序入栈**，像一层层套娃从外往里走。

![axios 拦截器执行顺序示意图](https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797298429353_67ufs7g4l8g.png)

▲ 图：请求拦截器以倒序执行（后注册先执行），响应拦截器以正序执行（先注册先执行），业务代码夹在中间只看到最终 config 和最终 data。

小程序的实现要点只有一句：`wx.request` 的 `success` / `fail` 必须先用 Promise 包成 `async` 可等待的东西，拦截器链才能 `await` 串起来。

```typescript
// utils/request-factory.ts —— 拦截器工厂
type InternalConfig = RequestConfig & { header: Record<string, string> };
type ReqInterceptor = (cfg: InternalConfig) => InternalConfig | Promise<InternalConfig>;
type ResInterceptor = <T>(data: T, cfg: InternalConfig) => T | Promise<T>;

export function createRequest() {
  const reqList: ReqInterceptor[] = [];
  const resList: ResInterceptor[] = [];

  return {
    useReq(fn: ReqInterceptor) { reqList.unshift(fn); },  // 👈 后注册先执行，对齐 axios
    useRes(fn: ResInterceptor) { resList.push(fn); },     // 👈 先注册先执行，对齐 axios

    async send<T>(config: RequestConfig): Promise<T> {
      let cfg: InternalConfig = {
        ...config,
        header: { Authorization: `Bearer ${getToken()}` },
      };
      for (const fn of reqList) cfg = await fn(cfg);       // 请求链：遍历已倒序的数组

      const raw = await request<ApiResponse<T>>(cfg);
      let data: T = raw.data;
      for (const fn of resList) data = await fn(data, cfg); // 响应链：正序
      return data;
    },
  };
}
```

用法就变成了声明式：注册一个「注入 token」、一个「统一 loading」、一个「401 跳登录」，业务层写 `api.get('/drugs/D001')` 就够了。

**为什么请求侧要倒序**：让后注册的拦截器有机会**先**改写 config。比如基础拦截器注入 token，后注册的「灰度 header 拦截器」能先动手；等它改完，token 才被统一盖上——顺序反了，两者就会互相覆盖。

### 并发上限：原生有天花板，超出会静默排队

这是本篇第一个高价值「查漏补缺」。

很多人背下来的结论是「`wx.request` 同时最多 10 个」。这个说法不完整。微信官方文档写的是：**`wx.request`、`wx.uploadFile`、`wx.downloadFile` 三者合计**最大并发数是 10 个。不是各自 10 个，是加在一起 10 个。

而且这个上限的行为随基础库版本变过：**1.4.0 起**，超出的请求会进入队列排队等待；**1.4.0 之前**是直接丢弃。今天基本不会遇到旧版本，但你得知道先进队列这个行为意味着什么。

![并发上限与等待队列示意图](https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797298431744_lwitehhaoag.png)

▲ 图：业务层同时发 30 个请求时，10 个立即执行，20 个进入等待队列，任一请求结束后自动出队补位。

**这里有个非常隐蔽的坑**：进入队列等待的请求，**不走 timeout 计时**。也就是说你设了 8 秒超时，但如果这个请求在队列里排了 20 秒，它压根还没开始计时。用户看到的是「页面一直转圈」，而你的超时兜底逻辑一次都没触发。

所以生产环境里，正确姿势是在原生队列**之外**再加一层自己的闸门：

```typescript
// utils/concurrency.ts —— 撑在 wx.request 之外的一层闸门
const MAX = 10;   // 👈 request + uploadFile + downloadFile 三者合计 10
let running = 0;
const queue: Array<() => void> = [];

function acquire(): Promise<void> {
  if (running < MAX) { running++; return Promise.resolve(); }
  return new Promise<void>((resolve) => queue.push(resolve));
}

function release(): void {
  running--;
  const next = queue.shift();
  if (next) { running++; next(); }
}

export async function withSlot<T>(task: () => Promise<T>): Promise<T> {
  await acquire();
  try { return await task(); }
  finally { release(); }   // 👈 finally 保证失败也能让出名额
}
```

自己管队列的好处是：**你在真正发请求之前就持有了排队信息**，可以做「排队超时直接失败」「高优先级请求插队」「队列长度超过 20 就降级」这些原生给不了的控制。

🔧 **真实场景**：处方详情页同时拉「处方主体 + 药品详情 + 物流状态 + 优惠券」，四个请求加起来，原生完全扛得住。但首页那个「猜你需要」瀑布流，一次发 30 个药品卡片请求，就必然撞上这道墙。加一层 `withSlot` 之后，配合骨架屏，首屏观感反而更稳。

### 面试官视角：统一请求层要考虑哪些方面

> 💬 **面试官**：wx.request 封装成统一请求层，需要考虑哪些方面？
>
> ✅ 标准答案：六个维度——统一 baseURL（环境切换）、统一 header（注入 token 和公共 header）、统一超时（8 秒级别，不用默认 60 秒）、统一错误码映射（HTTP 状态码 + 业务码双层判断）、请求/响应拦截器（横切逻辑有落点）、并发控制（原生三接口合计上限 10，超出排队且不计超时）。
> 🎁 加分答案：再加三层。一是取消能力，`wx.request` 返回的 task 对象有 `abort()`，页面 `onUnload` 时要主动断掉，否则回调回来往已销毁的页面上 `setData` 会报警告；二是重试与幂等，指数退避只套在幂等请求上；三是埋点，在拦截器里统一采集耗时和失败率，比事后加监控成本低得多。

---

## ⏹ 取消与重试：task.abort() 与指数退避

### task 对象是取消的唯一入口

小程序**没有** `AbortController`。你能拿到的只有 `wx.request` 的返回值——一个 `RequestTask`，它身上有两个方法：`abort()` 和事件监听。

这是「句柄式取消」，对应的是 axios 老版本的 `CancelToken`，而不是新版的 `AbortController`。三者关系可以这样理解：

`abort()` 是「把手上这张票撕了」；`CancelToken` 是「一个共享的取消凭证」，谁拿到谁都能撕；`AbortController` 是标准化的信号机制，`signal` 可以被多个请求共享，且是 Web 平台通用能力。

小程序只到第一层。所以要支持取消，你得把 task 暴露出去：

```typescript
// utils/request-abort.ts —— 让 request 返回一个可取消的句柄
interface CancelablePromise<T> extends Promise<T> { abort(): void; }

export function requestWithAbort<T>(config: RequestConfig): CancelablePromise<T> {
  let task: WechatMiniprogram.RequestTask | undefined;
  let aborted = false;

  const p = new Promise<T>((resolve, reject) => {
    task = wx.request({
      url: `${BASE_URL}${config.url}`,
      method: config.method ?? 'GET',
      data: config.data,
      header: { Authorization: `Bearer ${getToken()}` },
      timeout: TIMEOUT,
      success: (res) => {
        if (aborted) return;   // 👈 已取消就丢弃结果，避免往销毁的页面写数据
        if (res.statusCode === 200) resolve(res.data as T);
        else reject(mapErrorCode(res.statusCode));
      },
      fail: (err) => { if (!aborted) reject(err); },
    });
  }) as CancelablePromise<T>;

  p.abort = () => { aborted = true; task?.abort(); };
  return p;
}
```

注意 `aborted` 这个标志位。`abort()` 之后 `fail` 回调仍然会触发（错误信息是 `request:fail abort`），如果不拦一道，Promise 会被 reject，调用方又要多做一层错误判断。

🔧 **真实场景**：支付页的「提交订单」请求，如果用户在响应回来之前按了返回，`onUnload` 里必须 `abort()` 掉。否则订单在服务端照样创建了，回到列表页再点一次，就是两个订单——这是医疗电商里真实发生过的客诉。

### 重试必须自己写，而且要指数退避

原生没有重试。业务层自己实现时，有两个硬约束。

**约束一：只对幂等请求重试。** GET 查询、文件下载可以重试；POST 创建订单、POST 支付回调绝对不能。支付单重试不是「多请求一次」，是「多买一盒药」。

**约束二：4xx 不重试。** 400 参数错了、401 没登录、403 没权限，重试 100 次结果一样，只会把用户等待时间放大三倍。

```typescript
// utils/retry.ts —— 只套在幂等请求上，POST 支付单不要用
interface RetryOptions { retries?: number; baseDelay?: number; maxDelay?: number; }

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// 是否值得重试：5xx 和网络错重试，4xx 属于业务错，直接抛
function shouldRetry(err: unknown): boolean {
  if (err instanceof ApiError) return err.code >= 500;
  return true;   // 非 ApiError：一般是断网、超时、DNS 失败
}

export async function withRetry<T>(task: () => Promise<T>, opt: RetryOptions = {}): Promise<T> {
  const { retries = 3, baseDelay = 300, maxDelay = 4000 } = opt;
  let lastErr: unknown;
  for (let i = 0; i <= retries; i++) {
    try { return await task(); } catch (err) {
      lastErr = err;
      if (i === retries || !shouldRetry(err)) throw err;
      // 👈 2^n 退避 + 随机抖动。抖动是为了避免同一时刻失败的一批请求同时重试
      await sleep(Math.min(baseDelay * 2 ** i + Math.random() * 100, maxDelay));
    }
  }
  throw lastErr;
}
```

为什么要加**随机抖动**：假设服务端重启的瞬间，1 万个客户端同时失败，如果它们都等 300ms 后重试，那就是 300ms 后又来 1 万个并发——这叫重试风暴。加 `0~100ms` 的随机量，把这批请求打散，服务端才有喘息空间。

**约束三容易被忽略**：重试必须和超时联调。8 秒超时 × 3 次重试 = 24 秒，用户早就走了。所以要么把单次超时缩短（比如重试场景下 3 秒），要么把重试次数压到 1~2 次。

> 💬 **面试官**：task 的 abort 和 AbortController 是一回事吗？实现重试要注意什么？
>
> ✅ 标准答案：不是一回事。`abort()` 是小程序请求句柄级别的取消，只能取消这一个请求，且拿不到「取消原因」这类元信息；`AbortController` 是 Web 标准 API，`signal` 可以共享给多个请求、多个资源。小程序原生没有 `AbortController`，只能拿到 `RequestTask`。
> 🎁 加分答案：重试三个注意点——只重试幂等请求，4xx 不重试，退避必须加随机抖动防雪崩，同时重试次数要和超时联调，不要让总耗时超过用户耐心阈值（我一般卡在 10 秒以内）。

---

## 💾 本地存储：KV 的边界在哪里

### 同步与异步，差的不只是一个回调

`wx.setStorageSync` 和 `wx.setStorage` 的区别，很多人只知道「一个同步一个异步」。

真正的差别是：**sync 版本阻塞的是逻辑层 JS 线程**。写一条 1MB 的数据，序列化和落盘都在这一个线程上完成，期间你的页面滚动、点击全部卡住。这就是很多小程序「列表滑动时突然掉帧」的隐形来源——它不在渲染层，在逻辑层。

| 维度 | `setStorageSync` | `setStorage` |
|------|------------------|--------------|
| 阻塞 | 阻塞逻辑层 JS 线程 | 不阻塞 |
| 报错方式 | throw，需 try/catch | fail 回调 |
| 适合 | 小配置、token | 大对象、批量写 |

建议很直接：token、用户 id 这类几百字节的东西随便用 sync；超过几十 KB 的对象，尤其是列表数据，用异步版。

### 容量上限：单 key 1MB，总量 10MB

这是本篇第二个高价值「查漏补缺」，也是面试里错得最多的一题。

网上流传的说法是「单个 key 上限 10MB」。**这是错的**。微信官方文档的口径是：

- **单个 key 允许存储的最大数据长度为 1MB**
- **所有数据存储上限为 10MB**（因设备而异，不同手机可能不一样）

绝大多数人答错，是因为把「总量 10MB」记成了「单 key 10MB」。这个误答在实际项目里非常危险——你以为一个 key 能塞 10MB，结果塞到 1MB 就抛错了。

先看清自己现在用了多少：

```typescript
// 三个字段：当前占用（KB）、上限（KB）、所有 key 列表
const info = wx.getStorageInfoSync();
console.log(info.currentSize, info.limitSize, info.keys);
```

`limitSize` 通常就是 10240（KB，即 10MB），`currentSize` 是你当前的占用。**这个值不是常量**，官方明确写了「因设备而异」，所以业务代码里不要硬编码 10MB 做判断，要用 `limitSize`。

### 存的是字符串，序列化是有成本的

`setStorageSync('key', someObject)` 时，框架内部会 `JSON.stringify`；`getStorageSync('key')` 时再 `JSON.parse`。这两次转换都在逻辑层同步执行。

所以一个 500KB 的对象，读写各一次，就是一秒钟里两次几百 KB 的序列化。用户感受是「点进页面卡了一下」。优化方向有两个：**只存必要的字段**（列表只存 id、名称、状态，详情另行拉取），或者**存在内存里，把它当一次性数据**。

### 超限了怎么办：三种淘汰策略

| 策略 | 依据 | 适合场景 | 缺点 |
|------|------|---------|------|
| LRU | 最近访问时间 | 详情类缓存 | 需自维护索引 |
| TTL | 过期时间 | 价格、库存 | 不感知容量 |
| 分片 | 业务域前缀 | 多业务共存 | 不解决单业务膨胀 |

生产里通常是**三者组合**：按业务域分 key 前缀，每个域内部用 LRU，同时给每条加 TTL 兜底。

### LRU 淘汰的完整实现

这里有个前提必须先讲清：**Storage 没有「列出最近访问」的能力**。`getStorageInfoSync` 只给你 key 列表，不给你访问时间。

所以索引必须自己维护——用一个专门约定的 key 存一份索引表。

![Storage 索引表与 LRU 淘汰示意图](https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797298433734_ns0uwcfk28s.png)

▲ 图：写入前先查容量，超限时按索引表中的时间升序删除最旧条目，腾出空间后再写入并更新索引。

先看写入侧，重点是「写之前先腾地方」：

```typescript
// utils/storage-lru.ts —— 索引表维护
interface IndexItem { key: string; time: number; size: number; }
const INDEX_KEY = '__cache_index__';

const readIndex = (): IndexItem[] => wx.getStorageSync(INDEX_KEY) || [];
const writeIndex = (list: IndexItem[]): void => { wx.setStorageSync(INDEX_KEY, list); };

export function storageSet<T>(key: string, value: T): void {
  const size = JSON.stringify(value).length;   // 粗略按字符数估算，1 字符 ≈ 1 字节
  const index = readIndex().filter((it) => it.key !== key);   // 覆盖写要去掉旧记录

  // 👈 写之前先腾地方：总量超限就按 time 升序删最旧的
  let total = index.reduce((sum, it) => sum + it.size, 0) + size;
  while (total > 10 * 1024 * 1024 && index.length > 0) {
    const oldest = index.shift()!;
    wx.removeStorageSync(oldest.key);
    total -= oldest.size;
  }

  try {
    wx.setStorageSync(key, value);
    index.push({ key, time: Date.now(), size });   // 索引按 time 升序维护
    writeIndex(index);
  } catch (err) {
    console.error('[storage] 写入失败，检查单 key 是否超过 1MB', err);
  }
}
```

读取侧的关键动作是「命中即刷新时间」——这就是 LRU 里的「最近使用」：

```typescript
export function storageGet<T>(key: string): T | null {
  try {
    const value = wx.getStorageSync(key);
    if (value === '' || value === null || value === undefined) return null;
    const index = readIndex();
    const item = index.find((it) => it.key === key);
    if (item) { item.time = Date.now(); writeIndex(index); }   // 👈 命中就打点
    return value as T;
  } catch {
    return null;
  }
}

export function storageRemove(key: string): void {
  wx.removeStorageSync(key);
  writeIndex(readIndex().filter((it) => it.key !== key));
}
```

> 💬 **面试官**：Storage 的容量限制是多少？超限了怎么处理？
>
> ✅ 标准答案：单 key 上限 1MB，全部数据合计上限 10MB，且这个总量因设备而异，要读 `getStorageInfoSync().limitSize` 而不是硬编码。超限时同步版抛异常、异步版走 fail 回调，不处理就是白屏。
> 🎁 加分答案：处理分两层。预防层是业务上不存大对象，只存 id 和摘要，把体积压下来；兜底层是写之前先腾空间，用自己维护的索引表做 LRU 淘汰。再进一层可以补 TTL 兜底过期、按业务域分 key 前缀隔离，避免一个业务把整个配额吃光。

---

## 📁 文件系统：临时文件、缓存文件与 FileSystemManager

### 小程序里的三类文件

这个分类必须背准，因为面试常考，而网上的表述经常混。

| 类型 | 来源 | 能否跨启动 | 能否写 |
|------|------|-----------|--------|
| 本地临时文件 | `downloadFile` / `chooseImage` | 不保证 | 只读 |
| 本地缓存文件 | `saveFile` 转存临时文件 | 能 | 只读 |
| 本地用户文件 | `FileSystemManager` 在指定目录写 | 能 | 可读可写 |

三个结论要记住：

**第一，`downloadFile` 给你的只是临时路径。** 它只在当前小程序生命周期内有效，重启后不保证还能访问。想持久化必须 `saveFile` 转存。

**第二，临时文件和缓存文件都是只读的。** 想自己改内容，只能用 `FileSystemManager` 写「本地用户文件」。

**第三，容量口径是 200MB。** 官方规定「本地用户文件 + 本地缓存文件」合计最多 200MB。旧文档里的「普通小程序 10MB / 游戏 50MB」是历史数据，已经被取代，别再背那个。

![三类文件的生命周期示意图](https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797298446384_dxxiy8t51ia.png)

▲ 图：downloadFile 产生临时文件，经 saveFile 转存为可跨启动的本地缓存文件；本地用户文件由 FileSystemManager 直接写入指定目录，可读可写。

### 处方 PDF 的缓存复用

用户点名要验证的场景：**二次访问不再重新下载**。核心是三件事——Storage 存记录、文件落盘、命中前校验文件还在不在。

```typescript
// utils/prescription-file.ts
const fs = wx.getFileSystemManager();
const FILE_KEY = (id: string) => `rx_file_${id}`;

// 👈 脏命中校验：Storage 有记录不代表文件还在，用户清理/系统回收都可能删掉它
function isFileAlive(path: string): boolean {
  try { fs.accessSync(path); return true; } catch { return false; }
}

export async function getPrescriptionPdf(id: string, url: string): Promise<string> {
  const record = wx.getStorageSync(FILE_KEY(id)) as PrescriptionFile | '';
  if (record && isFileAlive(record.localPath)) return record.localPath;   // 二次访问：零请求

  wx.showLoading({ title: '加载处方', mask: true });
  try {
    const { tempFilePath } = await wx.downloadFile({ url });        // 拿到的是临时文件
    const { savedFilePath } = await wx.saveFile({ tempFilePath });  // 转存为缓存文件，跨启动可用
    const info = fs.statSync(savedFilePath);
    const file: PrescriptionFile = {
      prescriptionId: id, localPath: savedFilePath,
      size: info.size, savedAt: Date.now(),
    };
    wx.setStorageSync(FILE_KEY(id), file);
    return savedFilePath;
  } finally {
    wx.hideLoading();
  }
}
```

**`isFileAlive` 那一行是这段代码的灵魂。** 少了它，你会遇到一个极难复现的 bug：用户手机存储告急，系统清理工具删了小程序的文件，但 Storage 里的记录还在。下次打开处方，代码认为「命中缓存」直接返回路径，PDF 组件加载失败，用户看到空白页。

这个现象可以叫「脏命中」——元数据和实体不同步。解决方式只能是在用之前校验，没有更聪明的办法。

### FileSystemManager：Node fs 的能力子集

`wx.getFileSystemManager()` 返回的对象，Alpha 命名和语义都刻意向 Node 的 `fs` 对齐。所以「它和 Node fs 什么关系」这个问题，答案是：**API 层面是子集，运行时层面毫无关系**。

小程序运行在 JSCore / V8 沙箱里，没有真正的操作系统文件系统访问权。它能操作的只是 `wx.env.USER_DATA_PATH` 这个沙箱目录。

| Node fs | FileSystemManager | 差异 |
|---------|-------------------|------|
| `readFile` / `writeFile` | 同名 sync 与异步版 | 编码只支持 utf8 等文本或 binary |
| `unlink` / `stat` / `readdir` / `mkdir` | 同名 | 语义一致 |
| `createReadStream` | 无 | 没有流式 API |
| `chmod` / `chown` / 软链 | 无 | 沙箱内无权限概念 |
| 任意绝对路径 | `USER_DATA_PATH` 前缀 | 路径被锁死 |

```typescript
// utils/fs-demo.ts —— 读写与主动清理
const fs = wx.getFileSystemManager();
const DIR = `${wx.env.USER_DATA_PATH}/rx`;   // 👈 唯一可写目录前缀

try { fs.mkdirSync(DIR, true); } catch { /* 已存在，忽略 */ }

// 写：路径必须落在 USER_DATA_PATH 下
fs.writeFileSync(`${DIR}/last_view.json`, JSON.stringify({ id: 'P20260512001' }), 'utf8');

// 读：不传 encoding 会拿到 ArrayBuffer，传 'utf8' 才是字符串
const text = fs.readFileSync(`${DIR}/last_view.json`, 'utf8') as string;

// 主动清理：本地用户文件 + 缓存文件合计上限 200MB，超了就整体清空
function clearIfOversize(): void {
  const { size } = fs.statSync(DIR, true) as { size: number };
  if (size > 50 * 1024 * 1024) {
    fs.readdirSync(DIR).forEach((name) => {
      try { fs.unlinkSync(`${DIR}/${name}`); } catch { /* 单个失败不影响整体 */ }
    });
  }
}
```

注意 `readFileSync` 不传第二个参数时返回的是 `ArrayBuffer`，不是字符串。这一点和 Node 是一致的，但很多人第一次踩。

> 💬 **面试官**：小程序的文件系统和 Node.js 的 fs 模块有什么关系和区别？
>
> ✅ 标准答案：API 设计上是 Node fs 的能力子集，方法名和语义高度对齐（readFile / writeFile / unlink / stat / readdir / mkdir）；但运行时毫无关系——小程序没有操作系统文件系统权限，只能操作 `wx.env.USER_DATA_PATH` 这个沙箱目录。
> ✅ 区别：没有流式 API（无 createReadStream）、没有权限与所有者概念（chmod / chown）、没有文件描述符，路径必须沙箱前缀，同步版本可用但同样阻塞逻辑层。
> 🎁 加分答案：把「临时文件 → saveFile → 缓存文件」这条生命周期讲清，再补一句「Storage 有记录但文件已被清理」的脏命中必须 `accessSync` 校验，这是区分「用过」和「踩过坑」的分水岭。

---

## 🧱 三级缓存：内存 → Storage → 网络

### 三级各自的定位

| 层级 | 生命周期 | 速度 | 容量 | 失效 |
|------|---------|------|------|------|
| 内存 Map | 本次运行 | 纳秒级 | JS 堆 | 刷新即清 |
| Storage | 跨次运行 | 毫秒级 | 10MB | TTL + LRU |
| 网络 | — | 百毫秒～秒 | 无限 | 服务端 |

这个结构和浏览器 HTTP 缓存的思路是平行的：浏览器是 Memory Cache → Disk Cache → 网络，小程序把「Disk」换成了 Storage 和文件系统两层。

### 先看用户给的原始版本

用户给出的三级缓存骨架是对的，补上常量与内存层定义后即可运行：

```typescript
// utils/drug-cache.ts —— 常量与内存层
const TTL = 5 * 60 * 1000;          // 药品详情 5 分钟过期
const memoryCache = new Map<string, DrugDetail>();
```

```typescript
// 多级缓存：内存 -> Storage -> 网络
async function getDrugDetail(id: string): Promise<DrugDetail> {
  if (memoryCache.has(id)) return memoryCache.get(id)!;
  const cached = wx.getStorageSync(`drug_${id}`);
  if (cached && Date.now() - cached.time < TTL) return cached.value;
  const detail = await request<DrugDetail>({ url: `/drugs/${id}` });
  wx.setStorageSync(`drug_${id}`, { value: detail, time: Date.now() });
  memoryCache.set(id, detail);
  return detail;
}
```

![三级缓存读路径示意图](https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797298448542_sz5ttm6wky.png)

▲ 图：读请求先查内存，未命中下沉到 Storage 并校验 TTL，仍未命中才发起网络请求，回填时按 Storage 与内存逐级写入。

骨架没问题，但要上生产，有三处必须加固。

**加固一：内存层要设上限。** 一个 `Map` 只增不删，用户逛了两百个药品，这一层就把内存吃出几十 MB。加一个简单的容量上限：

```typescript
const MEMORY_MAX = 50;
function putMemory(id: string, detail: DrugDetail): void {
  if (memoryCache.size >= MEMORY_MAX) {
    const oldest = memoryCache.keys().next().value;   // Map 迭代顺序 = 插入顺序
    if (oldest) memoryCache.delete(oldest);
  }
  memoryCache.set(id, detail);
}
```

**加固二：写回顺序。** 原代码是「先 `setStorageSync` 再 `memoryCache.set`」。如果 Storage 因为超限抛了异常，后面的内存写入根本不会执行——一次缓存失败把整条链路打断了。生产写法应该把 Storage 包进 try/catch，或者反过来先写内存。

**加固三：TTL 判断要防空值。** `getStorageSync` 在没有这个 key 时返回空字符串 `''`，不是 `undefined`。`cached && Date.now() - cached.time < TTL` 里，`''` 会走到 falsy 分支，恰好没出事；但如果某天服务端返回了 `{ value: null }` 这样的结构，`cached.value` 就可能是 `null`。加一层类型守卫更稳。

### 缓存穿透：同一个 key 并发请求要合并

这是三级缓存里最容易被忽略、但在真实项目里必然遇到的问题。

处方详情页有三个组件——处方主体、药品清单、服药提醒——都在 `onLoad` 里调 `getDrugDetail('D001')`。三份缓存同时 miss，于是**同一个接口发了三次请求**。

解决方案是在途请求合并：用一个 `Map` 记住「这个 key 已经有一个 Promise 在飞了」，后来的调用者直接复用它。

```typescript
// 并发去重：同一 key 的在途请求只发一次
const inFlight = new Map<string, Promise<DrugDetail>>();

export function getDrugDetailSafe(id: string): Promise<DrugDetail> {
  const hit = memoryCache.get(id);
  if (hit) return Promise.resolve(hit);
  const pending = inFlight.get(id);
  if (pending) return pending;   // 👈 第二个调用者直接复用第一个的 Promise

  const task = getDrugDetail(id).finally(() => inFlight.delete(id));  // 无论成败都清理
  inFlight.set(id, task);
  return task;
}
```

`.finally()` 那一行不能省。如果只 `.then` 不清理失败路径，一次网络错误会让这个 key 永远「在途」，后续所有请求都拿到那个已经 reject 的旧 Promise。

### 主动失效：什么时候必须清缓存

TTL 只能解决「数据变旧」，解决不了「数据变错」。所以写操作之后必须主动清。

```typescript
// 主动失效：写操作之后，把受影响的三层一起清掉
function invalidateDrug(id: string): void {
  memoryCache.delete(id);          // 内存层
  wx.removeStorageSync(`drug_${id}`);  // Storage 层
  inFlight.delete(id);             // 在途请求的结果也不能再回填
}
```

三个必须触发的场景：

- **下单成功**：该药品的库存和处方状态都变了，`invalidateDrug` 必须清
- **退出登录**：所有用户维度的 key（统一 `user_` 前缀）全清，否则换账号登录会看到上一个人的数据
- **版本升级**：小程序发版后数据结构可能变了，旧缓存反序列化会出错

第三个场景的解法叫**缓存代际**——在 key 里加版本前缀：

```typescript
const CACHE_VERSION = 'v3';   // 每次发版改这里
const key = `${CACHE_VERSION}_drug_${id}`;
```

版本号一变，所有旧 key 自动失效，新的 key 空间从零开始。代价是旧数据残留占着配额，所以要配一个启动时的清理逻辑。

> 💬 **面试官**：三级缓存怎么设计？失效策略怎么定？
>
> ✅ 标准答案：读路径是内存 → Storage（校验 TTL）→ 网络，回填时逐级写回；写路径是主动删所有层，以服务端数据为准。内存层管本次运行，Storage 管跨次运行，网络层保证最终一致。
> 🎁 加分答案：四个补充。一是在途请求合并，避免同一个 key 并发穿透到网络；二是在 TTL 上加随机抖动，避免大批缓存同时过期造成瞬时高峰；三是用版本前缀做缓存代际，解决发版后结构不兼容；四是文件类缓存要加 `accessSync` 脏命中校验，因为 Storage 和文件系统是两套独立的存储。

---

## 💡 一张图总结（面试速记）

| 知识点 | 一句话结论 | 高频问法 |
|--------|-----------|---------|
| 请求层封装 | baseURL / header / 超时 / 错误码 / 拦截器 / 并发，六件套缺一不可 | 封装要考虑哪些方面 |
| 拦截器顺序 | 请求侧 unshift 倒序，响应侧 push 正序 | 为什么是洋葱模型 |
| 并发上限 | request + uploadFile + downloadFile **合计 10**，1.4.0 起排队 | 超出会怎样 |
| 取消与重试 | 只有 task.abort()，无 AbortController；退避要加抖动 | abort 和 AbortController 的区别 |
| Storage 容量 | 单 key **1MB**，总量 **10MB** 因设备而异 | 容量多少，超了怎么办 |
| 文件三类 | 临时（只读、不保证跨启动）/ 缓存（saveFile）/ 用户文件 | 下载后为什么重启就没了 |
| 三级缓存 | 内存 → Storage → 网络，回填逐级写 | 怎么设计，何时失效 |

七个知识点，七个高频问法。真正拉开差距的不是背下这些结论，而是能讲清中间那几处「为什么会踩坑」——比如队列里的请求不计超时、TTL 判断遇上空字符串、Storage 记录和文件实体不同步。

---

## 📝 留个问题

处方 PDF 已经缓存到本地了，二次打开是秒开。但某天药企更新了说明书，禁忌一栏加了新内容——**用户手机上那份旧的 PDF，怎么才能拿到新版？**

难点在于：重新下载就丢掉了秒开的体验；不下载就可能给用户看到过期的用药禁忌，这在医疗场景里是安全问题。

请你设计一套方案。可以考虑的方向：HTTP 的 `ETag` / `Last-Modified`、接口返回一个 `manualVersion` 字段做轻量校验、打开时先展示旧版再静默刷新、或者按「上次访问距今多久」分级处理。

评论区聊聊你的方案。

---

## 参考

- 微信官方文档《网络》：https://developers.weixin.qq.com/miniprogram/dev/api/network/request/wx.request.html
- 微信官方文档《本地存储》：https://developers.weixin.qq.com/miniprogram/dev/api/storage/wx.setStorageSync.html
- 微信官方文档《文件系统》：https://developers.weixin.qq.com/miniprogram/dev/framework/ability/file-system.html
- axios 拦截器设计，可搜索关键词：axios interceptors 源码解析
- 跨系列指引：《02 TypeScript》系列 axios 封装篇

## 图片来源

- 图一：axios 拦截器执行顺序（请求倒序、响应正序），本文原创绘制
- 图二：并发上限 10 与等待队列，本文原创绘制
- 图三：Storage 索引表与 LRU 淘汰流程，本文原创绘制
- 图四：三类文件的生命周期与可写性，本文原创绘制
- 图五：三级缓存读路径（内存 → Storage → 网络），本文原创绘制

---

> 🔖 这是「泛客户端：微信小程序系列」的第 6 篇。上一篇：《WXML/WXSS 底层机制：模板编译 / rpx 单位 / 条件与列表渲染性能》；下一篇预告：《登录鉴权与安全：wx.login 授权流程 / openid 与 unionid / 数据签名校验》
