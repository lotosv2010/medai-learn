# 小程序云开发：云函数 / 云数据库 / 云调用与自建后端对比（面试收藏级）

> **副标题**：云开发不是要取代后端工程师，而是给"没有后端团队"的场景提供另一个选择

面试官问：「你们小程序后端是自建还是用云开发？为什么？」

你脱口而出：「云开发方便，不用自己搭服务器。」

面试官没停，继续追：「方便在哪里？如果现在从云开发迁到自建后端，要动多少东西？什么场景你绝对不会用云开发？」

三个追问，把「云开发方便」这个安全答案拆得七零八落。这恰恰是本篇要一次讲透的三件事：**云开发的能力边界**（云函数 / 云数据库 / 云调用）、**云开发与自建后端的代价对比**、**选型决策依据**。

---

## 🎯 这篇文章解决什么问题

云开发是微信小程序生态里一个「用得好很爽、答不好暴露深度」的话题。三个痛点绕不开：

- **没有后端团队，前端怎么独立交付**——医疗集团内部一个小型用药登记表，后端排期排不上，前端能不能自己把「存数据 + 发通知」这条链路跑通？
- **已有成熟后端，要不要再引入云开发**——核心业务已经跑在 `apps/his-api`（Node.js / Hono）上，新的营销活动页是复用现有接口，还是另起一套云开发？
- **云开发会不会被供应商锁死**——「方便」是真的，但数据、函数、云调用都长在腾讯云上，迁移成本到底有多高？

读完这一篇，你能答清三件事：**云函数 / 云数据库 / 云调用各自是什么、云开发相比自建后端的优势与代价、什么场景选云开发什么场景选自建后端**。每一节都按同一个节奏走：先讲透机制，再跟上面试官视角，最后落到「处方助手」这个真实项目里。

> 说明：本篇讲「云开发的能力边界与选型判断」，也就是为什么这样选、代价是什么；自建 Node.js 后端（Hono 路由、分层、鉴权、数据库设计）的具体架构设计见《09 Node.js 全栈》系列，本篇不重复讲解 Node.js 后端工程细节，只拿它和云开发做对照。

---

## 贯穿全篇的案例：处方助手小程序

全系列共用一个虚拟项目：「在线问诊 → 电子处方 → 购药支付」的医疗小程序。核心页面路径统一为 `/pages/xxx/index`，核心数据模型复用同一套 TypeScript 类型。

前几篇已经建好 `DrugItem`（药品）、`Prescription`（处方）、`Order`（订单），本篇直接复用；另外补上用药登记这个「云开发独立交付」场景需要的 `MedicationRecord`，以及云函数的入参 / 出参约定类型：

```typescript
// types/domain.ts —— 处方助手核心领域模型，全篇示例复用同一套命名
export interface DrugItem {
  id: string;
  name: string;           // 药品名
  spec: string;           // 规格
  price: number;          // 单价（单位：分）
  stock: number;          // 库存
  indication: string;     // 主治功能
  usage: string;          // 用法用量
  taboo: string;          // 禁忌
  status: 'inStock' | 'outOfStock'; // 库存状态
}

export interface Prescription {
  id: string;
  patientName: string;    // 患者姓名
  diagnosis: string;      // 诊断
  drugList: DrugItem[];   // 用药明细
  status: 'pending' | 'approved' | 'rejected'; // 审核状态
  createdAt: number;      // 开方时间戳
}

export interface Order {
  orderId: string;
  prescriptionId: string;           // 关联的处方 id
  amount: number;                   // 支付金额（单位：分）
  status: 'pending' | 'paid' | 'cancelled';
  payMethod: 'weapp' | 'h5';        // 下单渠道
  createdAt: number;
}

// 本篇新增：内部用药登记记录（「没有后端团队」场景的云开发 demo 用它）
export interface MedicationRecord {
  id: string;
  patientName: string;      // 患者姓名
  drugName: string;         // 药品名
  dosage: string;           // 用法用量
  operatorOpenid: string;   // 登记人 openid，由云函数 getWXContext 取，不信前端传值
  status: 'submitted' | 'confirmed'; // 登记状态
  createdAt: number;        // 登记时间戳（毫秒）
}

// 云函数入参 / 出参约定：所有云函数统一成这一个形状，小程序端好判断
export interface CloudFunctionEvent<T = Record<string, unknown>> {
  action?: string;          // 一个云函数承载多个动作时用，如 'submit' | 'list'
  payload: T;               // 业务参数
}

export interface CloudFunctionResult<T = unknown> {
  code: number;             // 0 表示成功，非 0 表示失败
  message: string;
  data: T | null;
}
```

> 示例约定：云函数用 `wx-server-sdk`，小程序端用 `wx.cloud.callFunction` 调用，环境 ID 统一写作 `CLOUD_ENV_ID` 占位；`apps/his-api` 指本项目自建的 Node.js / Hono 后端；本文所有代码只存在于文章示例中，仓库不落真实小程序工程，代码块完整、可复制、类型正确，不要求跨文件编译。

---

## ☁️ 云函数：其实就是 Serverless / FaaS

先破一个常见的误解：很多人以为云函数是微信发明的一种特殊能力。不是。它就是 **Serverless / FaaS（Function as a Service，函数即服务）** 在小程序生态里的一次托管落地——你把一段函数代码传上去，平台负责跑、负责扩缩容、按调用次数与资源消耗计费，你不碰服务器。

微信的特别之处只在于入口：小程序端不用自己发 HTTP 请求、不用配域名、不用处理路由，直接 `wx.cloud.callFunction({ name, data })` 就能调。调用链路上多了一层微信的私有调用通道，顺带把调用者身份（OPENID）带进了云函数。

![小程序端通过 wx.cloud.callFunction 调用云函数，云函数内操作云数据库并云调用发送订阅消息的完整链路](https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797567066327_4a09tbh3bt5.png)

▲ 图：云函数调用链——小程序端 → 微信私有调用通道 → 云函数 → 云数据库 / 云调用 → 用户微信收到订阅消息

### 和 Serverless / FaaS 的关系

一句话记法：**云函数是 FaaS 的一件产品，云开发是 Serverless 的打包套件**。对应关系是这样的：

| 概念 | 云开发里对应谁 | 对比其他云厂商 |
|------|---------------|--------------|
| FaaS（函数计算） | 云函数（腾讯云 Node.js 运行时） | AWS Lambda、阿里云函数计算 |
| BaaS（后端即服务） | 云数据库 / 云存储 / CDN | Firebase、Supabase |
| 微信开放接口免鉴权 | 云调用 | 无对应，微信生态独有 |

云开发的完整形态 = 云函数 + 云数据库 + 云存储 + CDN + 云调用，打包成一套「开箱即用」的 Serverless 套件。官方对云开发优势的总结是「**开发效率高、运维成本低、与微信生态无缝集成**」——这三条背后对应的正是这三件能力。

### 云函数的三个工程细节

**入口与调用**：每个云函数是一个独立目录，导出一个 `exports.main = async (event, context) => ...`。`event` 就是小程序端 `data` 传进来的值，**它不是可信的**——任何前端都能伪造。所以服务端身份信息绝对不能从 `event` 里取。

**可信身份从哪来**：`cloud.getWXContext()` 返回 `OPENID`、`APPID`、`UNIONID` 等，由微信在调用通道里注入，**前端改不了**。这是云函数能「免登录鉴权」的根基，也是面试最常考的一个点。

**冷启动 / 超时 / 并发**：函数实例空闲一段时间会被回收，下次调用要重新拉起，这就是冷启动；云函数有默认超时（几秒到几十秒级，可配），跑长任务要留意；并发高时平台自动扩展实例，但函数实例之间不共享内存，**不能拿函数进程里的全局变量做缓存**，要缓存就得上数据库或 Redis。

### 一个完整的云函数

下面这个 `reviewPrescription` 云函数同时演示三件事：用可信 openid、操作云数据库、云调用发订阅消息。注意它完整校验了入参，并且返回结构统一：

```javascript
// cloudfunctions/reviewPrescription/index.js
const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV }); // 动态取当前环境 ID

const TEMPLATE_ID = 'YOUR_SUBSCRIBE_TEMPLATE_ID'; // 订阅消息模板 ID

exports.main = async (event) => {
  // 1. 校验入参：event 来自前端，一律不可信，先做形状校验
  if (!event || typeof event.id !== 'string' || event.id.length === 0) {
    return { code: 400, message: '缺少处方 id', data: null };
  }

  // 2. 取可信身份：OPENID 由微信注入，不信任前端传的任何 openid
  const { OPENID } = cloud.getWXContext();

  const db = cloud.database();

  // 3. 先确认处方存在，再更新状态；云函数内是管理员权限，绕过安全规则
  const target = await db.collection('prescriptions').doc(event.id).get();
  if (!target.data) {
    return { code: 404, message: '处方不存在', data: null };
  }

  // 4. 更新处方状态为已审核通过
  await db.collection('prescriptions').doc(event.id).update({
    data: { status: 'approved' }, // 👈 注意这里：云函数内管理员权限可直接改
  });

  // 5. 云调用：免 access_token 直接调微信开放接口，发订阅消息
  await cloud.openapi.subscribeMessage.send({
    touser: OPENID,
    templateId: TEMPLATE_ID,
    data: { thing1: { value: '处方审核已通过' } },
  });

  // 6. 统一返回结构，前端好判断成功失败
  return { code: 0, message: 'ok', data: { id: event.id, status: 'approved' } };
};
```

小程序端调用它只有一行——不需要域名、不需要 `request`、不需要处理跨域：

```typescript
// pages/prescription/index.ts —— 处方详情页触发审核通过
const prescriptionId = 'rx_20261221_001';

// 调用云函数：name 是云函数目录名，data 会原样作为 event 传入
const res = await wx.cloud.callFunction({
  name: 'reviewPrescription',
  data: { id: prescriptionId }, // 👈 注意这里：不传 openid，云函数自己从 getWXContext 取
});

const result = res.result as { code: number; message: string; data: unknown };
if (result.code !== 0) {
  wx.showToast({ title: result.message, icon: 'none' });
}
```

> 💬 **面试官**：云开发和 Serverless / FaaS 架构是什么关系？
>
> ✅ 标准答案：云函数本身就是 FaaS，云开发是微信把 FaaS（云函数）+ BaaS（云数据库、云存储、CDN）+ 微信开放接口免鉴权（云调用）打包成的一整套 Serverless 套件。底层和 AWS Lambda、阿里云函数计算同源，按调用次数与资源消耗计费，用户不用管服务器。
> 🎁 加分答案：区别于通用 FaaS 的地方是「入口」和「身份」——小程序端通过微信私有调用通道调用，`cloud.getWXContext()` 能拿到微信注入的可信 OPENID，省掉了登录态校验；代价是入口绑定微信，迁到其他云厂商要改调用方式和鉴权。

🔧 **真实场景**：医疗集团内部一个「用药登记表」小程序，没有独立后端团队。前端同学用云开发把云函数 + 云数据库 + 订阅消息一路写通，两小时上线。不用等后端排期，也不用申请服务器——这就是副标题里说的「给没有后端团队的场景提供另一个选择」。

---

## ☁️ 云数据库：文档型 MongoDB + 安全规则

云数据库是云开发的 BaaS 部分。它**不是 MySQL**，底层是接近 MongoDB 的文档型数据库：数据存在集合（collection）里，每条记录是一份 JSON 文档，字段可以嵌套、可以数组。

它最大的卖点是「**小程序端可以直接读写**」——但这句话必须带一个前提：**安全规则**。没有安全规则就直接暴露数据库给前端，等于把整个库的读写权限给了每一个打开小程序的用户。

![微信云开发能力概览中的储存数据与文件：云数据库、云存储与 CDN](https://res8.wxqcloud.qq.com.cn/wxdoc/9f63665c-8579-432f-8d63-670f7202b4ac.png)

▲ 图：微信云开发能力概览——储存数据与文件（云数据库 / 云存储 / CDN）

### 两条访问路径：安全规则 vs 管理员权限

理解云数据库，核心是分清两条访问路径：

| 访问路径 | 调用方式 | 权限模型 | 能做什么 |
|---------|---------|---------|---------|
| 小程序端 | `wx.cloud.database()` | 受安全规则约束 | 只能读自己 `_openid` 匹配的文档，按规则放行 |
| 云函数内 | `cloud.database()` | 管理员权限 | 绕过安全规则，读写任意集合 |

**安全规则**是写在集合上的 JSON 表达式，最常用的就是按 `_openid` 隔离。比如用药登记集合只允许本人读写、以及「创建后可读不可改」：

```json
// 集合 medication_records 的安全规则
// 写法：doc 表示目标文档，auth.openid 是当前用户 openid
{
  "read": "auth.openid == doc._openid",
  "write": "auth.openid == doc._openid && doc._openid != null"
}
```

> ⚠️ 安全规则写错是云开发项目最常见的信息泄露原因：`"read": true` 意味着任何人都能读整张表；`"write": true` 更是灾难。**小程序端的权限边界全靠这段 JSON，不写就等于没有。**

云函数内的 `cloud.database()` 因为带管理员权限，**不经过安全规则**。所以「写操作统一放云函数里」也是常见写法：小程序端只读自己的数据，写入走云函数做校验。两条路径的区别，一句话：**前端权限靠规则，服务端权限靠能力**。

### 和 MySQL / PostgreSQL 的差异

文档型数据库省了建表、迁移、运维，但代价在复杂查询这边，面试时这句要能主动说出来：

| 能力 | 云数据库（文档型） | MySQL / PostgreSQL |
|------|------------------|-------------------|
| 复杂关联查询 | 弱，join 基本靠手动拼 | 强，多表 join、子查询 |
| 跨集合事务 | 仅单文档原子；跨集合事务能力有限 | 强，标准 ACID 事务 |
| 索引 | 需单独在控制台建 | 建表时声明，优化器成熟 |
| 运维成本 | 零运维 | 自己搭 / 买实例、备份、调优 |

实务里还有两个坑：**一个是分页**，云数据库小程序端默认一次最多取 20 条、云函数最多 100 条，翻页要自己写 `.skip().limit()`；**另一个是索引**，不建索引的 `.where()` 在大集合上会明显变慢。

### 小程序端读写用药登记

小程序端可以直接 `add` 一条用药登记，`_openid` 由微信自动写入，**不需要你手动传**：

```typescript
// pages/medication/index.ts —— 小程序端写入一条用药登记
const db = wx.cloud.database(); // 👈 注意这里：小程序端的 db 受安全规则约束

const record: Omit<MedicationRecord, 'id' | 'operatorOpenid'> = {
  patientName: '张三',
  drugName: '阿莫西林胶囊',
  dosage: '口服，一次 2 粒，一日 3 次',
  status: 'submitted',
  createdAt: Date.now(),
};

// add 会自动写入 _openid 字段（当前用户的 openid），安全规则靠它做隔离
const addRes = await db.collection('medication_records').add({ data: record });
console.log('新记录 id：', addRes._id);

// 查询：只能查到 _openid 匹配自己的记录（安全规则在服务端拦截）
const { data } = await db.collection('medication_records')
  .where({ status: 'submitted' })
  .orderBy('createdAt', 'desc')
  .limit(20) // 小程序端默认 20 条，显式写出来
  .get();

console.log('我的登记记录：', data as MedicationRecord[]);
```

> 💬 **面试官**：云数据库的安全规则为什么不能省？小程序端拿到的 openid 和云函数里的 openid 有什么区别？
>
> ✅ 标准答案：小程序端 `wx.cloud.database()` 直接暴露给前端，没有安全规则等于整个集合对所有用户可读写；安全规则是服务端执行的权限边界。openid 的区别在于**可信度**：小程序端通过登录流程拿到的 openid 只是客户端请求时自己带的标识，可以被伪造；云函数内 `cloud.getWXContext()` 返回的 OPENID 由微信调用通道注入，不可伪造。
> 🎁 加分答案：所以敏感写操作一律放云函数，用 `getWXContext` 的 OPENID 做归属校验，不信任前端传的 `_openid`；安全规则只管「小程序端直连」这条路径的权限。

🔧 **真实场景**：处方数据放云数据库还是自建 PG？在「处方助手」里要存处方、药品、订单，且要按患者、状态、时间做多条件筛选，还要和 HIS 系统对账——这种复杂关联 + 强事务需求的，走 `apps/his-api` + PostgreSQL。云数据库只用来存「用药登记」这类结构简单、单集合、无关联的辅助数据。

---

## ☁️ 云调用：免 access_token，直接调微信开放接口

订阅消息、客服消息、获取手机号、生成小程序码……这些微信开放接口有一个共同前提：**调用方必须证明自己是这个小程序**，凭证就是 `access_token`。

自建后端要自己把 access_token 管起来；云调用则把这层鉴权**由微信代劳**——云函数里直接 `cloud.openapi.xxx.yyy(...)`，不需要你先去换 token。

![微信云开发免登录免鉴权调用微信开放服务](https://res8.wxqcloud.qq.com.cn/wxdoc/1bc2b976-5935-48b5-8a85-29bf5b35d4f8.png)

▲ 图：云开发免登录、免鉴权调用微信开放服务——云函数内直接调用微信开放接口

### 传统自建后端怎么维护 access_token

不用云调用时，自建后端要自己走一遍这个流程，每一步都有坑：

- `GET https://api.weixin.qq.com/cgi-bin/token` 换取 access_token，**有效期 7200 秒**
- 必须缓存，且提前刷新（比如提前 5 分钟），否则到期那天调用全挂
- 并发场景要加锁，**不能让 100 个请求同时去换 token**（微信有频率限制，且换新的会让旧的在短时间内失效）
- 遇到 `40001`（token 失效）要重刷并重试一次

放到 `apps/his-api` 里，Node.js 侧大概是这么一段：

```typescript
// apps/his-api/src/services/wechat-token.ts —— 自建后端的 access_token 缓存
interface TokenState {
  token: string;
  expiresAt: number; // 毫秒时间戳
}

let state: TokenState | null = null;
let refreshing: Promise<TokenState> | null = null; // 并发刷新只放一个请求进去

const WX_TOKEN_URL = 'https://api.weixin.qq.com/cgi-bin/token';

export async function getAccessToken(): Promise<string> {
  const now = Date.now();
  // 提前 5 分钟过期，避免临界点用过期 token
  if (state && state.expiresAt - 5 * 60 * 1000 > now) {
    return state.token; // 👈 注意这里：命中缓存直接返回
  }

  // 并发加锁：已有刷新在跑就等它，别重复请求微信
  if (refreshing) return (await refreshing).token;

  refreshing = (async () => {
    const res = await fetch(
      `${WX_TOKEN_URL}?grant_type=client_credential&appid=${process.env.WX_APPID}&secret=${process.env.WX_SECRET}`,
    );
    const json = (await res.json()) as { access_token?: string; expires_in?: number; errcode?: number };
    if (!json.access_token) throw new Error(`换取 access_token 失败：${JSON.stringify(json)}`);
    return { token: json.access_token, expiresAt: now + (json.expires_in ?? 7200) * 1000 };
  })();

  try {
    state = await refreshing;
    return state.token;
  } finally {
    refreshing = null;
  }
}
```

### 云调用怎么用

云调用把上面那一整套换成了：**微信自动鉴权，你只管传业务参数**。但要先做两个前置配置。

**声明接口权限**：云函数目录下建 `config.json`，用 `permissions.openapi` 声明要调用的接口名（`类别.方法`）。没声明，调用会被拒绝：

```json
{
  "permissions": {
    "openapi": [
      "subscribeMessage.send"   // 类别.方法：声明本云函数要调 subscribeMessage.send
    ]
  }
}
```

> 注意：`config.json` 在上传云函数时生效，控制台有约 10 分钟缓存，刚改完可能报 `-604101`，等一会儿重试即可。

**确认 SDK 版本**：`wx-server-sdk` 需要较新版本（官方要求 ≥ 0.4.0，实际建议 `package.json` 里写 `latest`），接口挂载在 `cloud.openapi` 下，按「类别.方法」命名。

其余就是代码里那一句（本章开头 `reviewPrescription` 里的第 5 步）：`cloud.openapi.subscribeMessage.send({ touser, templateId, data })`。**`touser` 来自 `getWXContext()` 的可信 OPENID**；订阅消息的 `templateId` 要匹配真实模板，字段名按模板审核结果来。

效率之外还有两个数字要记住：服务端调用微信开放接口有 **10 万次/分钟** 的频率限制，批量推送要自己限流；另外云调用**不限于云函数**——微信还支持「云调用直接获取开放数据」（如 cloudID 解密）和消息推送接收，但「在云函数内免鉴权调接口」是最核心的用法。

> 💬 **面试官**：云调用和「自建 access_token 中控」有什么区别？云调用只限于云函数内吗？
>
> ✅ 标准答案：区别在于**鉴权由谁维护**。自建要自己换 token、缓存、提前刷新、并发加锁、失效重试，还要处理多环境多实例共享；云调用由微信在调用通道里自动鉴权，函数里直接写业务参数，少了一整类线上问题。云调用的主战场是云函数内，但微信也提供了云调用获取开放数据和消息推送的能力，并不是只有「函数里调接口」一种形态。
> 🎁 加分答案：自建 token 中控一旦做错（没缓存、没加锁、刷新太晚），表现是**全站业务同时 40001**；云调用把这一层风险转移给了平台，但你也付出了「必须在云开发环境里」的绑定代价。

🔧 **真实场景**：处方审核通过后给患者发一条「您的处方已审核通过」订阅消息。在 `reviewPrescription` 云函数里就是更新数据库后紧跟一句 `cloud.openapi.subscribeMessage.send`；如果用 `apps/his-api`，则要先取 access_token（上一段那套缓存）再 POST 到 `cgi-bin/message/subscribe/send`。业务效果一样，代码量和出错面差了一截。

---

## ⚖️ 云开发 vs 自建后端：优势与代价

到这里三件能力都讲完了，把它们和自建后端（`apps/his-api`）放在一起对比，才是面试真正想听的部分。先看图：雷达里云开发在**开发效率、运维成本、微信生态集成**上拉满，自建后端在**多端复用、复杂查询事务、合规可控、可迁移性**上拉满。

![云开发与自建后端在七个维度上的对比雷达图](https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797567100692_hajxfqjrbs.png)

▲ 图：云开发 vs 自建后端七维度对比——没有全赢的一方，只有权重不同的取舍

官方对云开发优势的总结，核心三条（开发快、运维省、生态近）对应的是同一张图的左半边：

![微信云开发优势：开发效率高、运维成本低、与微信生态无缝集成](https://res8.wxqcloud.qq.com.cn/wxdoc/fcccf6bb-85a1-4e8a-af45-8c805341488b.png)

▲ 图：微信云开发优势——开发效率高、运维成本低、与微信生态无缝集成

### 逐维度对比

| 维度 | 云开发 | 自建后端（`apps/his-api`） | 面试要点 |
|------|--------|--------------------------|---------|
| 开发效率 | 高，函数即写即传，免服务器/域名/路由 | 中，要搭服务、配路由、部署 | 小工具场景云开发快几倍 |
| 运维成本 | 平台代管，按量计费 | 自己承担实例、备份、监控、扩容 | 成本从「人力」换成「账单」 |
| 微信生态集成 | 强，云调用免鉴权、getWXContext 拿身份 | 要自己维护 access_token / 登录态 | 生态内云开发省一整层 |
| 多端复用 | 弱，入口绑定微信生态 | 强，H5 / App / 小程序 / 后台共用一套 API | 要出 App 就别全押云开发 |
| 复杂查询事务 | 弱，文档模型、跨集合事务能力有限 | 强，SQL 关联 + ACID 事务 | 处方/订单/库存的强一致需求 |
| 合规可控性 | 数据在平台托管环境 | 数据在自有数据库，审计链路清晰 | 医疗核心数据合规优先自建 |
| 供应商锁定 | 高，迁移成本大 | 低，可迁云/自托管 | 面试最容易被追问的一点 |
| 成本模型 | 按调用次数与资源消耗 | 按实例/带宽固定成本 | 量小云开发便宜，量大自建更可控 |

### 供应商锁定到底锁在哪

这是「云开发方便」背后最容易被忽略的代价，具体锁在三个地方：

- **数据**：云数据库的集合要导出成 JSON 再导进 MySQL/PG，字段结构要重新映射（`_openid`、`_id` 这些平台字段怎么处理都要定）
- **函数**：云函数目录里的 `exports.main` 要改写成普通 HTTP 服务（Hono 路由），`wx.cloud.callFunction` 的调用方全部要改成 `wx.request`
- **云调用**：`cloud.openapi.xxx` 全部换成「取 access_token → 调微信 HTTP 接口」，还要在自建后端里补一套 token 中控

现在把「审核处方」这件事在 `apps/his-api` 里的等价实现写出来对照——不是展开 Node 架构，而是看同一件事在自建后端的入口长什么样：

```typescript
// apps/his-api/src/routes/prescription.ts —— 等价实现：审核处方 + 发订阅消息
import { Hono } from 'hono';
import { eq } from 'drizzle-orm';
import { getAccessToken } from '../services/wechat-token';
import { db } from '../db';               // 见《09 Node.js 全栈》系列
import { prescriptions } from '../db/schema';

const route = new Hono();

route.post('/prescription/:id/approve', async (c) => {
  const id = c.req.param('id');
  // 自建后端要自己解析登录态、拿用户身份（小程序端传 token，后端校验）
  const userId = c.get('userId');
  if (!userId) return c.json({ code: 401, message: '未登录', data: null }, 401);

  const [updated] = await db
    .update(prescriptions)
    .set({ status: 'approved' })
    .where(eq(prescriptions.id, id))
    .returning(); // 👈 注意这里：SQL 的 returning 直接带回更新后的行
  if (!updated) return c.json({ code: 404, message: '处方不存在', data: null }, 404);

  // 发订阅消息：要先取 access_token，再 POST 微信接口（云调用里这一步是一行）
  const token = await getAccessToken();
  await fetch(
    `https://api.weixin.qq.com/cgi-bin/message/subscribe/send?access_token=${token}`,
    {
      method: 'POST',
      body: JSON.stringify({
        touser: updated.patientOpenid,
        template_id: 'YOUR_SUBSCRIBE_TEMPLATE_ID',
        data: { thing1: { value: '处方审核已通过' } },
      }),
    },
  );

  return c.json({ code: 0, message: 'ok', data: updated });
});

export default route;
```

对比一下代码量就能看出来：云函数版本 30 行左右把「校验 + 身份 + 写库 + 通知」做完了；自建版本要多引入鉴权上下文、SQL 更新、token 服务。但反过来，**自建版本能被 App、H5、后台管理系统同时调用，也能放进标准 PostgreSQL 事务里**——这两点恰好是云开发的短板。

> 💬 **面试官**：云开发相比自建后端的优势和代价分别是什么？
>
> ✅ 标准答案：优势是**开发效率高**（云函数写即传、免服务器、免路由）、**无需运维**（平台代管扩缩容、按量计费）、**与微信生态无缝集成**（云调用免 access_token、云函数内直接拿可信 OPENID）。代价是**供应商锁定**（数据、函数、云调用迁移都要改）、**复杂业务逻辑与多端复用能力弱**（文档模型、跨集合事务有限、入口绑定微信生态）、**合规可控性弱于自有数据库**。
> 🎁 加分答案：可以补一句「成本模型也要算」——调用量小、生命周期短的工具，云开发的按量计费很划算；但高并发核心业务按调用计费长期看往往不如自建后端可控，这就需要按业务体量做取舍。

🔧 **真实场景**：已有 `apps/his-api` 承载核心业务，新的营销活动小程序页要不要再引入云开发？判断很具体：活动页**不需要读核心业务数据**、**不需要事务**、生命周期就几周——纯活动的报名、抽奖、下单记录，云开发独立跑起来很划算；但只要它**要查处方、查订单、要退款**，就必须复用 `apps/his-api`，否则数据要跨两套系统同步，活动结束还要做一次数据迁移。

---

## 🧭 什么场景用云开发，什么场景用自建后端

把前面的维度落到判断上，就是一条**决策树**。它的顺序很重要：先问**数据要不要和核心业务打通**，再问**多端复用**，再问**事务**，最后问**合规**。

![云开发与自建后端选型决策树](https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797567104280_69qi0rfy72h.png)

▲ 图：选型决策树——从「是否与核心业务数据打通」出发，四步落到明确结论

### 两边的适用边界

| 选云开发 | 选自建后端（`apps/his-api`） |
|---------|---------------------------|
| 功能独立的小工具、活动页、登记表 | 核心业务：处方审核、订单、支付退款 |
| 生命周期短（几周到几个月） | 长期演进的业务，需要持续扩展 |
| 不需要与现有后端数据打通 | 要与 HIS、药品库、订单系统对账 |
| 单集合、无复杂关联与事务 | 多表关联、需要强事务保证 |
| 没有独立后端团队支持 | 有后端团队、要支撑多端复用 |

**医疗行业的特殊提醒**：处方、病历属于敏感医疗数据，合规上要求**可审计、可控制、可追溯**。这类核心数据更适合放在**自有数据库 + 自建后端**里，浏览器/小程序只作为接入端；云开发最多承担「非核心辅助工具」的角色，比如内部登记、活动页、配置下发——**不要把核心处方数据放进云开发**。

### 给「处方助手」的落地结论

- **核心链路**：在线问诊、处方审核、订单支付——走 `apps/his-api` + PostgreSQL，需要事务、需要和 HIS 打通、需要合规审计
- **辅助工具**：内部用药登记表、运营活动页——走云开发，前端独立交付、用完即弃
- **边界要写进文档**：哪些集合在云开发、哪些表在自建库，以及「云开发数据不准反向流入核心库」的红线，避免两套体系互相污染

> 💬 **面试官**：什么场景应该用云开发，什么场景应该用自建后端？结合业务复杂度和多端复用需求说明。
>
> ✅ 标准答案：**看三点**——业务复杂度（是否需要复杂查询与跨表事务）、多端复用（是否要支持 App / H5 / 后台）、数据合规（是否核心业务、敏感数据）。功能独立、生命周期短、无复杂关联、只需小程序端使用的工具/活动页，用云开发效率最高；核心业务、多端共享、复杂关系与事务、高合规要求的，用自建后端。
> 🎁 加分答案：补上「医疗行业」这条——核心处方/病历数据涉及隐私与合规，优先自建后端 + 自有数据库，保证审计与可控；云开发只做非核心辅助。再补一句落地方式：**不是二选一，而是分层**——核心业务自建、辅助工具云开发，用清晰的边界和文档管住两套体系。

🔧 **真实场景**：医疗集团的内部用药登记表，选云开发——它和核心业务零耦合、就一个集合、前端两天交付。同一个集团的处方审核，走 `apps/his-api`——它要扣库存、要写审核日志、要和 HIS 对账，任何一项云数据库都撑不住。**同一个项目里，两套并存、各管一摊**，这才是真实团队最常见的答案。

---

## 🧪 实践演示与验证：用药登记 demo 与选型清单

理论讲完，动手验证三件事：一个能跑的最小云开发 demo、同一功能用自建后端的代价对比、一份可直接拿去用的选型清单。

### 实验一：最小云开发 demo（云函数 + 云数据库 + 订阅消息）

目标：验证「小程序端提交 → 云函数写云数据库 + 发订阅消息 → 用户微信收到消息」的完整链路。

**准备工作**：在微信开发者工具里开通云开发并创建环境，记下环境 ID；在云开发控制台新建集合 `medication_records`，按前面那段安全规则配置权限；在微信公众平台申请一个订阅消息模板，拿到模板 ID。

**第一步：云函数 `submitMedicationRecord`**。它接收登记信息、用可信 OPENID 补全归属字段、写库，再云调用发一条确认消息：

```javascript
// cloudfunctions/submitMedicationRecord/index.js
const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const TEMPLATE_ID = 'YOUR_SUBSCRIBE_TEMPLATE_ID';

exports.main = async (event) => {
  const { patientName, drugName, dosage } = event || {};
  // 校验：三个必填字段都要有值
  if (!patientName || !drugName || !dosage) {
    return { code: 400, message: '缺少必填字段', data: null };
  }

  const { OPENID } = cloud.getWXContext(); // 可信身份，不信任前端传的 openid
  const db = cloud.database();

  // 写入云数据库：云函数内管理员权限，不受安全规则限制
  const addRes = await db.collection('medication_records').add({
    data: {
      patientName,
      drugName,
      dosage,
      operatorOpenid: OPENID, // 👈 注意这里：归属人由服务端补，前端传的无效
      status: 'submitted',
      createdAt: Date.now(),
    },
  });

  // 云调用发送订阅消息（需在 config.json 声明 subscribeMessage.send）
  await cloud.openapi.subscribeMessage.send({
    touser: OPENID,
    templateId: TEMPLATE_ID,
    data: { thing1: { value: '用药登记已提交' } },
  });

  return { code: 0, message: 'ok', data: { id: addRes._id } };
};
```

**第二步：云函数的权限声明**。没有这行配置，订阅消息发送会失败：

```json
{
  "permissions": {
    "openapi": ["subscribeMessage.send"]
  }
}
```

**第三步：小程序端调用**。页面里点「提交」后触发，用 `wx.cloud.callFunction` 把表单数据交给云函数：

```typescript
// pages/medication/index.ts —— 提交用药登记
async function submitRecord(form: { patientName: string; drugName: string; dosage: string }) {
  const res = await wx.cloud.callFunction({
    name: 'submitMedicationRecord',
    data: form, // 直接作为云函数的 event 传入
  });
  const result = res.result as { code: number; message: string; data: { id: string } | null };
  if (result.code !== 0) {
    wx.showToast({ title: result.message, icon: 'none' });
    return;
  }
  wx.showToast({ title: '登记成功', icon: 'success' });
}
```

**验证点**：提交后到云开发控制台的 `medication_records` 集合刷新，能看到一条带 `_openid` 和 `operatorOpenid` 的记录；同时微信里收到「用药登记已提交」订阅消息。记录在、消息到，链路就通了。

### 实验二：同一功能用 apps/his-api 实现

把「提交用药登记 + 发确认通知」搬到 `apps/his-api`，要补多少活？按步骤对比：

| 步骤 | 云开发 | `apps/his-api` 自建 |
|------|--------|---------------------|
| 数据表 | 控制台建集合，改安全规则，约 5 分钟 | 写 migration 建表、建索引，跑迁移 |
| 接口 | 写云函数 + config.json，约 15 分钟 | 写 Hono 路由 + 校验 + 分层，约 1 小时 |
| 鉴权 | `getWXContext()` 一行拿 OPENID | 解析登录态、查 session、写鉴权中间件 |
| 通知 | `cloud.openapi` 一行 | 先维护 access_token 中控，再 POST 微信接口 |
| 部署 | 上传云函数即生效 | 构建、部署、配域名 / HTTPS、监控 |

**结论**：云开发这条链路**半小时量级**就能跑通；自建后端要多处理鉴权、access_token 中控、部署运维，**要几小时到一天**。但可扩展性反过来——自建版本能被 App / H5 / 后台复用，能进标准 SQL 事务、能接 HIS 对账；云开发版本换端要重写、跨集合事务能力有限。

### 实验三：选型决策清单

面试和项目评审都能直接用的 checklist，逐项打勾：

- [ ] 这份数据**要不要**和现有核心业务（HIS / 订单 / 药品库）打通？要 → 自建后端
- [ ] 未来**会不会**需要 App / H5 / 后台共用这套接口？会 → 自建后端
- [ ] 业务是否涉及**多表关联或强事务**（扣库存、写审核日志）？是 → 自建后端
- [ ] 数据是否属于**敏感医疗数据**（处方、病历、诊断）？是 → 自建后端
- [ ] 这个功能是**独立小工具 / 活动页**、生命周期短？是 → 云开发
- [ ] 是否**没有独立后端团队**、需要前端独立交付？是 → 云开发
- [ ] 是否需要**频繁调用微信开放接口**（订阅消息 / 小程序码）且不想维护 token？是 → 云开发
- [ ] 当前调用量**是否小**、按量计费比自建更划算？是 → 云开发
- [ ] 如果**未来要迁出云开发**，数据、函数、云调用三块迁移成本评估过吗？
- [ ] 两套体系并存时，**禁止云开发数据反向流入核心库**这条红线写进文档了吗？

---

## 💡 一张图总结（面试速记）

| 知识点 | 一句话结论 | 高频问法 |
|--------|-----------|---------|
| 云函数本质 | FaaS 托管实现，`wx.cloud.callFunction` 调用，免服务器免路由 | 云函数是什么 |
| 云开发 vs Serverless | 云开发 = FaaS + BaaS + 云调用 的 Serverless 套件 | 和 Serverless 什么关系 |
| 可信身份 | `getWXContext()` 的 OPENID 由微信注入，前端传的不可信 | openid 从哪来 |
| 云数据库模型 | 文档型 MongoDB，collection + JSON 文档 | 云数据库是什么 |
| 安全规则 | 小程序端直连的权限边界，不写等于全库裸奔 | 为什么不能省 |
| 两条访问路径 | 前端 `wx.cloud.database()` 受规则约束，云函数 `cloud.database()` 管理员权限 | 权限怎么区分 |
| 云调用 | 云函数内免 access_token 调微信接口，需 `config.json` 声明 | 云调用是什么 |
| 自建 token | 7200 秒有效、缓存 + 提前刷新 + 并发锁 + 401 重刷 | token 怎么维护 |
| 云开发代价 | 供应商锁定、复杂事务弱、多端复用弱、合规可控性弱 | 有什么代价 |
| 选型决策 | 核心业务/多端/事务/合规 → 自建；独立小工具/短周期/无后端团队 → 云开发 | 怎么选 |

十个知识点，十个高频问法。真正拉开差距的，是把它们串回一条主线——**云开发的甜头在「快」，云开发的代价在「锁」，选型就是用业务复杂度、多端复用与合规要求去称这三件能力的重量**。

---

## 留个问题

「处方助手」现在有一套跑在云开发上的用药登记工具，如果它越做越大、要用到核心处方数据了，你打算怎么规划这次「从云开发迁到自建后端」的演进？

- 数据怎么迁：云数据库集合导出 JSON 后怎么映射成 MySQL/PG 表结构，`_openid` 字段怎么处理
- 云函数怎么迁：`exports.main` 改写成 Hono 路由时，鉴权从 `getWXContext` 换成什么
- 云调用怎么迁：`cloud.openapi` 换成自建 token 中控，token 刷新和限流怎么保证
- 迁移期间怎么双写或灰度，避免新旧数据不一致

评论区聊聊你的方案。

---

## 参考资料

- 微信官方文档《云开发》（搜索关键词：微信小程序 云开发）
- 微信官方文档《云调用》（搜索关键词：微信小程序 云调用）
- 微信官方文档《云数据库安全规则》（搜索关键词：微信云开发 数据库安全规则）
- 腾讯云开发官方文档《云函数》（搜索关键词：腾讯云开发 云函数）
- 腾讯云开发官方文档《云数据库》（搜索关键词：腾讯云开发 云数据库）
- 跨系列指引：Node.js 后端架构与分层、数据库事务设计见《09 Node.js 全栈》系列；小程序登录态与订阅消息见本系列第 7、8 篇

## 图片来源

- 图一：云函数调用链示意图，本文原创绘制（RenderEchart）（https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797567066327_4a09tbh3bt5.png ）
- 图二：微信云开发能力概览——储存数据与文件，取自微信官方文档《云开发》页面原图（https://res8.wxqcloud.qq.com.cn/wxdoc/9f63665c-8579-432f-8d63-670f7202b4ac.png ）
- 图三：微信云开发免登录免鉴权调用微信开放服务，取自微信官方文档《云开发》页面原图（https://res8.wxqcloud.qq.com.cn/wxdoc/1bc2b976-5935-48b5-8a85-29bf5b35d4f8.png ）
- 图四：云开发 vs 自建后端七维度对比雷达图，本文原创绘制（RenderEchart）（https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797567100692_hajxfqjrbs.png ）
- 图五：微信云开发优势，取自微信官方文档《云开发》页面原图（https://res8.wxqcloud.qq.com.cn/wxdoc/fcccf6bb-85a1-4e8a-af45-8c805341488b.png ）
- 图六：云开发与自建后端选型决策树，本文原创绘制（RenderEchart）（https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797567104280_69qi0rfy72h.png ）

---

> 🔖 这是「泛客户端：微信小程序系列」的第 12 篇（全系列完结）。上一篇：《Taro / uni-app 跨端方案：编译时 vs 运行时架构对比、条件编译与选型决策》；下一篇：暂无，系列已完结
>
> 📚 十二篇回顾：双线程架构 → 生命周期 → setData → 组件 → WXML/WXSS → 网络与缓存 → 登录鉴权 → 支付与订阅消息 → 性能优化 → 工程化与发布 → 跨端方案 → 云开发。整套系列串起了一条从「小程序怎么跑」到「怎么让上线跑得稳」的主线——**先懂内核，再懂性能，最后懂选型**。感谢一路跟读，下次系列见。
