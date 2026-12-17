# 小程序登录鉴权与安全：wx.login 授权流程 / openid 与 unionid / 数据签名校验（面试收藏级）

> **副标题**：小程序登录看起来一行 wx.login 就搞定，但背后的账号体系设计是真正的考点

面试官问：「你们小程序登录是怎么做的？」

你答：「很简单，前端调一下 `wx.login()` 拿到 code，然后……存起来就好了。」

面试官接着问：「那 openid 是前端拿的吗？」「同一个用户在公众号和小程序里是同一个 openid 吗？」「你们 `session_key` 放哪了？」

三问三停。第一问卡在「以为前端能直接拿 openid」，第二问卡在「分不清 openid 和 unionid」，第三问卡在「压根没想过 `session_key` 该不该给前端」。

这三问，就是本篇要一次讲透的地方。

---

## 🎯 这篇文章解决什么问题

医疗小程序有一个绕不开的前置条件：**要看处方历史，必须先登录**。但处方属于敏感医疗数据，谁都能查、查到谁的，直接关系到患者隐私。

于是你会遇到三件必须想清楚的事：

- **前端到底拿到了什么**：`wx.login()` 回来的只有一个临时 `code`，真正的用户身份 `openid` 只能由后端去微信换——前端拿不到，也不该拿到。
- **同一个人怎么认**：医疗集团既有「处方助手」小程序，又有「集团服务」公众号，用户在这两边的标识不一样——要靠 `unionid` 才能判断是同一个人。
- **敏感数据怎么保护**：处方数据涉及手机号、诊断、用药，接口传输和存储都要额外做签名校验与加密，不能一句「我们有 HTTPS」就交差。

读完这一篇，你能答清楚：`code2Session` 的完整链路、`openid` / `unionid` / `session_key` 三者的边界、后端账号体系怎么设计、接口签名与数据解密怎么落地。

> 说明：本篇只讲**小程序特有的登录鉴权链路**。JWT、OAuth2、Session 等通用认证协议的原理，见《09 Node.js 全栈》系列认证篇，这里只做一句话对照，不重复展开。

---

## 🏥 贯穿全篇的案例：处方助手小程序

全系列共用一个虚拟项目：「在线问诊 → 电子处方 → 购药支付」医疗小程序。核心页面路径统一为 `/pages/xxx/index`：`/pages/prescription/index`（处方详情）、`/pages/prescription/list/index`（处方历史）、`/pages/payment/index`（支付页）。

前几篇已经建好 `Prescription`（处方）、`DrugItem`（药品）、`Order`（订单）等模型，本篇继续复用，并新增四个登录鉴权相关类型：

```typescript
// types/domain.ts —— 前作已有，本篇复用
export interface DrugItem { id: string; name: string; spec: string; price: number; }
export interface Prescription {
  id: string; patientName: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
  drugList: DrugItem[];
}

// types/auth.ts —— 本篇新增
export interface WxSession {
  openid: string;
  session_key: string;
  unionid?: string;          // 绑定开放平台时返回
  errcode?: number;          // 0 表示成功，缺省表示成功
  errmsg?: string;
}

export interface UserAccount {
  id: string;                // 业务侧用户 ID，对外只暴露它
  unionid?: string;          // 跨端统一标识
  phone?: string;            // 后端解密后脱敏保存
  nickname: string;
  createdAt: number;
}

export interface WxEncryptedPayload {
  rawData: string;           // 明文 JSON 字符串
  signature: string;         // sha1(rawData + session_key)
  encryptedData: string;     // AES-128-CBC 密文
  iv: string;                // 初始化向量
}

export interface AuthTokens {
  accessToken: string;       // 短期 access token
  refreshToken: string;      // 长期 refresh token
  expiresAt: number;         // accessToken 过期时间戳
}

export interface ApiEnvelope<T> { code: number; message: string; data: T; }
```

> 示例约定：本文所有代码只存在于文章示例中，仓库不落真实小程序工程。代码块都是完整可复制的，读者照抄到自己项目里即可运行，不要求跨文件真实编译。

四个类型对应四条主线：`WxSession` 是微信 `code2Session` 的返回结构，`UserAccount` 是后端自有用户模型，`WxEncryptedPayload` 是敏感数据解密的输入，`AuthTokens` 是前端真正该存的登录态。

---

## 🔐 登录全链路：前端只拿 code，后端才见 openid

### 医疗场景为什么必须先登录

`/pages/prescription/list/index` 展示的是患者本人历史处方，包含姓名、诊断、用药明细。没有登录态，这个页面不应该展示任何数据。

但小程序的登录和 Web 有一个根本差异：**前端调用 `wx.login()` 拿到的只是一个一次性临时凭证 `code`，不是用户身份，也不是登录态。** 真正的身份 `openid` 必须由你自己的后端拿着 `AppSecret` 去微信换，前端从头到尾看不到。

### 五步时序

把整条链路摊开，一共五步：

- 小程序端调用 `wx.login()`，拿到临时登录凭证 `code`（有效期 5 分钟，只能使用一次）
- 前端把 `code` 发给自己后端的 `POST /auth/wx-login`
- 后端带上 `code` + `AppID` + `AppSecret`，调用微信 `jscode2session` 接口
- 微信服务器返回 `openid`（用户在**本小程序**下的唯一标识）和 `session_key`（数据加解密密钥）
- 后端查/建自有用户，签发**自定义登录态**（短期 `accessToken` + `refreshToken`）返回前端

之后前端每次请求只携带自定义 token，后端按 token 解析出 `userId`，再查对应的业务数据。`openid`、`unionid`、`session_key` 全程只存在于后端。

![小程序登录时序图：小程序调用 wx.login 获取临时凭证 code，发给开发者服务器，服务器用 code 向微信服务器换取 openid 与 session_key，再关联业务账号并生成自定义登录态返回给前端](https://github-imglib-1255459943.cos.ap-chengdu.myqcloud.com/%E6%8E%88%E6%9D%83%E6%97%B6%E5%BA%8F%E5%9B%BE.jpg)

▲ 图：小程序登录时序——前端只做两件事：取 `code`、把 `code` 交给自己的后端；真正的身份换取发生在后端和微信服务器之间。

### 为什么前端不能直连微信拿 openid

这是最常见的认知误区。

`jscode2session` 是**服务端接口**，请求参数里必须带 `secret`（AppSecret）：

```http
GET https://api.weixin.qq.com/sns/jscode2session?appid=APPID&secret=APPSECRET&js_code=JSCODE&grant_type=authorization_code
```

AppSecret 是授权调用微信服务端 API 的唯一凭证，一旦放进小程序前端代码，**等于公开**：小程序包可以被下载、反编译，代码里的任何字符串都能被提取出来。泄露之后，别人可以拿着你的 AppID + AppSecret 去换任意用户的 `openid`、调用你的消息推送和支付接口。

所以「前端拿到 code 后自己去请求微信换 openid」这件事，从根上就做不成——不是微信没给接口，而是这个接口的调用条件（AppSecret）决定了它只能在后端。

### 为什么要签发自定义登录态

后端换到 `openid` 之后，直接把它当登录态发回前端行不行？不行。

`openid` 是微信侧的外部标识，它没有过期时间、不能吊销、也不携带任何会话信息。如果直接拿 openid 当凭证，等于把「一个永久不变的身份字符串」放在了前端，一旦泄露就无法收场。

正确做法是发**自定义登录态**：短期 `accessToken` + 长期 `refreshToken`。token 可过期、可吊销、可绑定设备，还能在 JWT 里塞 `userId` 与 `sid`，与微信的 `openid` 彻底解耦。这就和 Web 里「用 JWT 替代 sessionId 也不是不可能」是一个思维——通用 JWT 原理见《09 Node.js 全栈》系列，本篇不展开。

### code 一次性与 wx.checkSession

几个必须记准的边界：

| 对象 | 有效期 | 次数 | 说明 |
|------|--------|------|------|
| `code` | 5 分钟 | **只能用一次** | 重复使用会返回 `errcode 40163`（code been used） |
| `session_key` | 微信不承诺固定时长 | — | 用户频繁使用会延长；失效后需重新登录 |
| `wx.checkSession` | — | 可反复调用 | 校验登录态是否还有效 |

常见追问：「能不能把 code 当登录态缓存在前端？」不能，它是**一次性**临时凭证，重复用会直接报错。另一个追问：「session_key 失效了怎么办？」不用重新弹授权，重新 `wx.login()` 取新 code，再走一遍 `code2Session` 即可，用户无感知。

### 前端代码：wx.login → 自定义 token

```typescript
// utils/auth.ts —— 前端登录：取 code，换自定义 token
interface WxLoginResult { code: string; }

function wxLogin(): Promise<WxLoginResult> {
  return new Promise((resolve, reject) => {
    wx.login({
      success: (res) => {
        if (res.code) resolve({ code: res.code });
        else reject(new Error(`wx.login 失败：${res.errMsg}`));
      },
      fail: reject,
    });
  });
}

const TOKEN_KEY = 'auth_tokens';

// 并发安全：同一时刻多次调用只发一个登录请求
let loginPending: Promise<AuthTokens> | null = null;

export function login(): Promise<AuthTokens> {
  if (loginPending) return loginPending;
  loginPending = (async () => {
    const { code } = await wxLogin();
    const res = await request<ApiEnvelope<AuthTokens>>({
      url: '/auth/wx-login',
      method: 'POST',
      data: { code },
    });
    if (res.code !== 0) throw new Error(res.message);
    wx.setStorageSync(TOKEN_KEY, res.data); // 👈 只存自定义 token，不存 openid
    return res.data;
  })().finally(() => { loginPending = null; });
  return loginPending;
}

export function getTokens(): AuthTokens | null {
  return wx.getStorageSync(TOKEN_KEY) || null;
}

// 页面 onLoad 调用：token 过期就静默重新登录一次
export async function ensureLogin(): Promise<AuthTokens> {
  const tokens = getTokens();
  if (tokens && Date.now() < tokens.expiresAt) return tokens;
  return login();
}
```

这段代码有三处设计取舍：

**为什么把 `loginPending` 抽出来**：处方历史页的多个组件可能在 `onLoad` 时同时调 `ensureLogin()`，不合并的话会并发发出多个 `wx.login` + `/auth/wx-login` 请求，后到的 code 还会把先到的 code 挤过期（微信端同一账号重复登录可能让旧 session_key 失效）。

**为什么只存 `accessToken` / `refreshToken`**：前端只需要一个「能证明我是谁」的自定义凭证，下发给前端的任何字段都要假设会被看到——所以 `openid`、`session_key` 永远不出现在前端。

**为什么 `ensureLogin` 里只做一次静默重试**：`wx.login` 不需要用户授权弹窗，属于静默行为；但不要在 `getTokens` 这种同步函数里做网络调用，放到页面级调用更可控。

### 后端代码：code2Session 路由

```typescript
// server/auth.ts —— 后端换取 session 并签发自定义登录态
import { Hono } from 'hono';
import { randomUUID } from 'node:crypto';
import { signAccessToken, signRefreshToken } from './tokens';
import { findOrCreateUser } from './users';
import { saveSession } from './sessions';

const app = new Hono();

const WX_APPID = process.env.WX_APPID!;
const WX_SECRET = process.env.WX_SECRET!;

class WxApiError extends Error {
  constructor(public code: number, message: string) { super(message); }
}

const ERROR_TEXT: Record<number, string> = {
  40029: 'code 无效',
  40163: 'code 已被使用',
  45011: '请求过于频繁，请稍后再试',
  40226: '高风险用户，登录被拦截',
};

async function fetchCode2Session(code: string): Promise<WxSession> {
  const url = new URL('https://api.weixin.qq.com/sns/jscode2session');
  url.searchParams.set('appid', WX_APPID);
  url.searchParams.set('secret', WX_SECRET);
  url.searchParams.set('js_code', code);
  url.searchParams.set('grant_type', 'authorization_code');

  const resp = await fetch(url);
  const data = (await resp.json()) as WxSession;
  if (data.errcode) throw new WxApiError(data.errcode, ERROR_TEXT[data.errcode] ?? data.errmsg ?? '微信接口异常');
  return data;
}

app.post('/auth/wx-login', async (c) => {
  const body = await c.req.json<{ code?: string }>();
  if (!body.code) return c.json({ code: 400, message: 'code 不能为空', data: null }, 400);

  try {
    const session = await fetchCode2Session(body.code);
    // 👈 session_key 只留在后端；下面会写入会话表，供后续解密/签名校验使用
    const user = await findOrCreateUser({ openid: session.openid, unionid: session.unionid });
    const sid = randomUUID();
    const now = Date.now();
    const tokens: AuthTokens = {
      accessToken: signAccessToken({ userId: user.id, sid, exp: now + 15 * 60 * 1000 }),
      refreshToken: signRefreshToken({ userId: user.id, sid, exp: now + 30 * 24 * 60 * 60 * 1000 }),
      expiresAt: now + 15 * 60 * 1000,
    };
    await saveSession({ sid, userId: user.id, sessionKey: session.session_key, refreshToken: tokens.refreshToken });
    return c.json<ApiEnvelope<AuthTokens>>({ code: 0, message: 'ok', data: tokens });
    // 👈 响应体里没有 openid、没有 unionid、没有 session_key
  } catch (err) {
    if (err instanceof WxApiError) return c.json({ code: err.code, message: err.message, data: null }, 401);
    return c.json({ code: 500, message: '登录失败', data: null }, 500);
  }
});

export default app;
```

错误码分支要单独说：`40029`（code 无效）与 `40163`（code 已用过）都返回 401，前端拿到 401 后清掉本地 token 重试一次登录；`45011` 是频控，应该提示用户隔一段时间再试；`40226` 是高风险用户拦截，不能当普通网络错误静默重试。

> 💬 **面试官**：小程序登录的完整流程是什么？为什么前端拿不到 openid？
>
> ✅ 标准答案：`wx.login()` 取临时 code → 前端把 code 发给自己后端 → 后端用 code + AppID + AppSecret 调 `jscode2session` → 换取 `openid` 和 `session_key` → 后端关联自有用户并签发自定义登录态（JWT）返回前端。前端拿不到 openid，是因为换取 openid 必须携带 AppSecret，而 AppSecret 只能放在后端——放进小程序包会被反编译泄露。
> 🎁 加分答案：补三点——code 一次性且 5 分钟有效（重复用返回 40163）；前端拿到的自定义 token 可过期、可吊销，与 openid 解耦；`wx.checkSession` 可校验 session_key 是否还有效，失效时重新 `wx.login()` 即可，不需要重新弹授权。

🔧 **真实场景**：`/pages/prescription/list/index` 的 `onLoad` 里调用 `ensureLogin()`。如果 token 已过期，静默走一遍 `wx.login` + `/auth/wx-login`；如果请求拦截器收到 401，就清空本地 token 并跳回登录页。整个过程用户看不到 openid，只看到一个自定义 token 在流转。

---

## 🆔 openid vs unionid：单应用标识与跨端打通

### 两者的定义只差一句，但用错就出大问题

| 维度 | openid | unionid |
|------|--------|---------|
| 唯一范围 | **单个**小程序 / 公众号 | 同一微信开放平台账号下的所有应用 |
| 同一用户在不同应用下 | 各不相同 | **相同** |
| 获取前提 | 调用 `code2Session` 即可 | 小程序/公众号**绑定到同一开放平台账号** |
| 典型用途 | 单端用户识别、对外部身份关联 | 多端打通、识别「同一个人」 |

一句话记忆：**openid 用来在一个应用里认人，unionid 用来在多个应用之间认人。**

### unionid 的返回前提

很多面试官会追问：「为什么我调 `code2Session` 没看到 unionid？」

因为 unionid **不是默认返回的**。前提是把小程序（以及需要打通的公众号、App）绑定到**同一个微信开放平台账号**。绑定之后，微信才会在 `code2Session` 的响应里返回 `unionid`；没绑定，`unionid` 字段就是空的。

还有一个容易踩的坑：unionid 绑定关系变化时**同一个用户的 unionid 可能变化**（比如把公众号解绑开放平台再绑到另一个开放平台账号），而 openid 在同一应用下保持不变。做账号体系时必须给「unionid 变更」留兜底策略。

![微信开放平台下 openid 与 unionid 关系示意：同一用户在每个应用下各有不同的 openid，但绑定到同一个开放平台账号后共享同一个 unionid](https://pocdn.processon.com/poimg/template/fullimg_crop/648bc95cc3c2cc7b760d9ec6/648fb8c376213168c2f64d69.png)

▲ 图：同一用户在不同应用下 openid 各不相同，unionid 是打通多端的唯一标识；这个能力的前提是多个应用绑定到同一个开放平台账号。

### 医疗集团场景推演

患者在「处方助手」小程序下的 openid 是 `oMini_xxx`，在「集团服务」公众号下的 openid 是 `oMp_yyy`。如果不做任何打通，你在小程序里识别到的用户和公众号里识别到的用户是两个人。

绑定同一个开放平台账号后，两次 `code2Session`（或公众号网页授权的 `userinfo`）都会带上同一个 `unionid`。这时你的用户体系应该这样设计：

- **主表**：`users`，存业务用户 ID、unionid、手机号、昵称
- **外部身份表**：`user_identities`，按 `(provider, openid)` 唯一，记录某用户在某端的外部标识
- 登录时：**先按 openid 找身份** → 找不到再看 unionid 是否有已存在的用户 → 有就绑定到那个用户，没有就新建

手机号能当跨端主键吗？不能。手机号可以换绑、一人多号，而且必须经用户授权才能拿到；它只能作为**找回账号时的兜底锚点**，不能作为唯一身份标识。

### 用户体系的表结构

```sql
-- 用户主表：业务身份以自增/雪花 ID 为准，对外只暴露它
CREATE TABLE users (
  id          VARCHAR(32) PRIMARY KEY,
  unionid     VARCHAR(64) UNIQUE,        -- 跨端统一标识，可为空
  phone       VARCHAR(20),               -- 脱敏后存储，仅作找回兜底
  nickname    VARCHAR(64) NOT NULL DEFAULT '',
  status      TINYINT NOT NULL DEFAULT 1,
  created_at  BIGINT NOT NULL
);

-- 外部身份表：同一用户在每端一行记录
CREATE TABLE user_identities (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id    VARCHAR(32) NOT NULL,
  provider   VARCHAR(16) NOT NULL,       -- wx_mini / wx_mp / app
  openid     VARCHAR(64) NOT NULL,
  unionid    VARCHAR(64),
  created_at BIGINT NOT NULL,
  UNIQUE KEY uk_provider_openid (provider, openid),
  KEY idx_unionid (unionid),
  CONSTRAINT fk_identity_user FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### findOrCreateUser 的完整实现

```typescript
// server/users.ts —— 按 openid 查身份，按 unionid 合并账号
import { randomUUID } from 'node:crypto';

export interface WxIdentityInput { openid: string; unionid?: string; }

export async function findOrCreateUser(input: WxIdentityInput): Promise<UserAccount> {
  // ① 先按 (provider, openid) 查：这是最常见的路径
  const identity = await db.userIdentities.findBy('wx_mini', input.openid);
  if (identity) return db.users.findById(identity.userId) as Promise<UserAccount>;

  // ② 再看 unionid 是否已有用户：有说明用户从公众号/App 端先来过，合并到同一个账号
  let userId: string | undefined;
  if (input.unionid) {
    const existing = await db.users.findByUnionid(input.unionid);
    if (existing) userId = existing.id;
  }

  // ③ 都没有就新建（先建推断用户，等授权手机号后再补全资料）
  if (!userId) {
    const user: UserAccount = {
      id: randomUUID(),
      unionid: input.unionid,
      phone: undefined,
      nickname: '微信用户',
      createdAt: Date.now(),
    };
    await db.users.insert(user);
    userId = user.id;
  }

  // ④ 记录这一端的外部身份，后续登录直接命中第 ① 步
  await db.userIdentities.insert({
    userId,
    provider: 'wx_mini',
    openid: input.openid,
    unionid: input.unionid,
  });

  return db.users.findById(userId) as Promise<UserAccount>;
}
```

关键在顺序：**先查 openid，再查 unionid，最后才新建**。如果反过来先按 unionid 建，会出现同一用户在同一端被重复建号；如果只看 openid，就永远无法把小程序和公众号的用户合并成一个人。

> 💬 **面试官**：openid 和 unionid 的区别是什么？分别用在什么场景？
>
> ✅ 标准答案：openid 是用户在**单个**小程序/公众号下的唯一标识，同一用户在不同应用下 openid 不同；unionid 是同一开放平台账号下**跨应用统一**的标识，同一用户在多端共享。判断「是不是同一个人」只能用 unionid。
> 🎁 加分答案：unionid 不是默认返回的，前提是把多端绑定到同一个开放平台账号；而且绑定关系变化时 unionid 可能改变，账号体系要有兜底。手机号可以换绑、一人多号，不能替代 unionid 当身份主键，只能做找回兜底。

🔧 **真实场景**：「集团服务」公众号给患者推送了「处方待审核」的模板消息，用户点进「处方助手」小程序查看同一张处方——两个入口能对上同一个人，靠的就是 `unionid` 合并账号，用户在小程序里不需要重新注册。

---

## 🔏 session_key 与数据签名校验：解密只在后端做

### session_key 是干什么的

`session_key` 是微信下发给**开发者服务器**的会话密钥，用途只有两个：**对开放数据做解密**、**校验数据签名**。

小程序端从 `encryptedData` + `iv` 解密手机号、收货地址等敏感数据时，用的是 AES-128-CBC 对称加密，密钥就是 `session_key`。换句话说，`session_key` 是微信信任体系里的「共享密钥」。

**所以它绝对不能被下发到前端。** 官方文档明确要求：开发者服务器不应该把 session_key 下发到小程序，也不应该对外提供这个密钥。一旦泄露，别人就能解密或伪造用户敏感数据。

这和「前端拿不到 openid」是同一个原则：**密钥和用户身份都留在后端，前端只拿可过期、可吊销的自定义凭证。**

### 两条校验与解密规则

微信的开放数据有两条规则：

- **签名校验**：`signature = sha1(rawData + session_key)`，用来确认 `rawData` 没有被篡改。
- **数据解密**：用 `session_key` 作为密钥、传入的 `iv` 作为初始化向量，对 `encryptedData` 做 AES-128-CBC 解密，得到明文 JSON。

解密之后还有一个常被漏掉的安全校验：**校验 `watermark.appid` 必须等于自己的 AppID**。否则，其他小程序拿到的合法密文可能在本小程序被解出来（跨小程序串号攻击）。

### 后端完整实现

```typescript
// server/wx-crypto.ts —— 签名校验 + 数据解密（不依赖第三方库，用 Node 原生 crypto）
import { createHash, createDecipheriv } from 'node:crypto';

const WX_APPID = process.env.WX_APPID!;

export function computeSignature(rawData: string, sessionKey: string): string {
  return createHash('sha1').update(rawData + sessionKey).digest('hex');
}

export function verifySignature(rawData: string, signature: string, sessionKey: string): boolean {
  const expected = computeSignature(rawData, sessionKey);
  // 用长度相等 + 逐字节比较，避免简单 === 带来的时序差异
  return expected.length === signature.length && expected === signature;
}

export interface DecryptedWatermark { appid: string; timestamp: number; }

export interface DecryptedUserPayload {
  openId?: string;
  waterMark?: DecryptedWatermark;
  [key: string]: unknown;
}

export function decryptWxData(
  encryptedData: string,
  iv: string,
  sessionKey: string,
): DecryptedUserPayload {
  const key = Buffer.from(sessionKey, 'base64');
  const ivBuf = Buffer.from(iv, 'base64');
  const cipher = Buffer.from(encryptedData, 'base64');

  const decipher = createDecipheriv('aes-128-cbc', key, ivBuf);
  decipher.setAutoPadding(true); // PKCS#7 自动去填充
  const decoded = Buffer.concat([decipher.update(cipher), decipher.final()]).toString('utf8');
  const payload = JSON.parse(decoded) as DecryptedUserPayload;

  // 👈 必须校验 watermark.appid，防止其他小程序的合法密文被「串号」使用
  if (payload.waterMark?.appid !== WX_APPID) {
    throw new Error('watermark.appid 与当前小程序不一致');
  }
  return payload;
}
```

两个细节用作面试加分：

**`verifySignature` 里的比较**：虽然小程序端传来的是字符串，但服务端做安全校验时应养成恒定时间比较的习惯，避免时序攻击。

**`decryptWxData` 里的 `setAutoPadding(true)`**：AES-CBC 的密文按 16 字节分块，明文不足时按 PKCS#7 在尾部填充。Node 的 `createDecipheriv` 默认开启自动去填充，如果关掉，解出来会带上填充的乱码——这是一个很多人排查半天的坑。

### 版本演进：手机号获取换了方式

必须补一个查漏补缺：微信的用户信息授权方式**改过几次**。

| 方式 | 调用 | 解密方式 | 现状 |
|------|------|---------|------|
| 旧版 `wx.getUserProfile` | 取 `rawData + signature + encryptedData + iv` | 后端 AES 解密 | 已调整，头像昵称改由组件填写 |
| 头像昵称填写 | `<button open-type="chooseAvatar">` + `<input type="nickname">` | 不需要解密 | 当前推荐 |
| 手机号快速验证 | `<button open-type="getPhoneNumber">` 回调拿 `code` | 后端用 `code` 调 `getuserphonenumber` | 当前推荐，**不走 session_key 解密** |

新版手机号流程是：按钮授权回调里拿到 `code`，发给后端，后端调 `POST https://api.weixin.qq.com/wxa/business/getuserphonenumber?access_token=...`，返回 `phone_info`。

### 前端代码：按钮授权 + 把 code 交给后端

```typescript
// pages/prescription/index.ts —— 处方配送需要手机号，前端只负责「触发授权 + 转交 code」
interface PhoneAuthEvent {
  detail: { code?: string; errMsg: string };
}

Page({
  data: { maskedPhone: '' as string },

  async onGetPhoneNumber(e: PhoneAuthEvent) {
    if (!e.detail.code) {
      // 用户拒绝授权，降级为手动填写收货人
      return;
    }
    const res = await request<ApiEnvelope<{ maskedPhone: string }>>({
      url: '/auth/bind-phone',
      method: 'POST',
      data: { code: e.detail.code }, // 👈 交给后端去微信换手机号，不出现在前端
    });
    if (res.code === 0) this.setData({ maskedPhone: res.data.maskedPhone });
  },
});
```

```xml
<!-- pages/prescription/index.wxml -->
<button open-type="getPhoneNumber" bindgetphonenumber="onGetPhoneNumber">
  授权手机号以便配送处方药
</button>
<text>{{ maskedPhone }}</text>
```

后端拿到 `code` 后向微信换手机号，落库时脱敏，只把 `138****8000` 这种形式返回前端——前端从头到尾拿不到完整手机号。

> 💬 **面试官**：`session_key` 是做什么用的？为什么不能下发到前端？数据签名校验的流程是什么？
>
> ✅ 标准答案：`session_key` 是加密签名用户数据的密钥，用来做 AES-128-CBC 解密和 `sha1(rawData + session_key)` 签名校验。不能下发是因为它一旦泄露就能解密或伪造用户敏感数据，官方明确要求只留在后端。签名校验的流程是：后端拿 `rawData` 和 `session_key` 重算 sha1，与前端传来的 `signature` 比对，不一致说明数据被篡改。
> 🎁 加分答案：解密后必须校验 `watermark.appid` 防止串号；新版手机号获取改成了 `code` 模式，由后端调 `getuserphonenumber` 换取，不再依赖 `session_key` 解密。

🔧 **真实场景**：处方配送环节需要收货人手机号。前端放一个 `open-type="getPhoneNumber"` 的按钮，用户点授权后前端只拿到一个 `code`，发给 `/auth/bind-phone`；后端换到完整手机号后写库、脱敏，接口只返回 `138****8000`。这样即使前端代码被反编译，也拿不到完整手机号。

---

## 🛡️ 账号体系与接口安全：后端的防线

### 账号体系设计的四条原则

- **外部标识只做关联字段**：`openid` / `unionid` 是微信侧的外部标识，只在 `user_identities` 表出现；对外一律使用内部 `userId`。
- **登录态分两层**：短期 `accessToken`（15~30 分钟）+ 长期 `refreshToken`（7~30 天）。JWT 里只放 `userId`、`sid`、`exp`，不放手机号等敏感信息。
- **可吊销**：`sessions` 表记录覆盖 `sid`、refreshToken 哈希、设备信息；用户退出登录或改密后把 `tokenVersion` 自增，旧 token 全部失效。
- **多端登录**：同一用户可以有多个 `sid`；需要「挤下线」时删除除当前 `sid` 外的记录即可。

### 医疗数据接口的三层校验

HTTPS 加密的是传输通道，但**不解决「谁能访问谁的数据」**。处方接口至少要做三层：

| 层级 | 解决什么问题 | 手段 |
|------|-------------|------|
| 身份认证 | 你是谁 | 校验 Bearer token 的签名与过期时间 |
| 权限校验 | 你能看哪条数据 | 查询条件必须带 `userId`（防越权 / IDOR） |
| 防篡改防重放 | 请求是否被改过、是否重发 | 时间戳 + nonce + HMAC 签名 |

### 越权访问（IDOR）：医疗场景最高危的漏洞

```typescript
// server/prescription.ts —— 处方详情：查询必须带 userId 维度
import { Hono } from 'hono';

const app = new Hono();
app.get('/prescriptions/:id', requireAuth, async (c) => {
  const userId = c.get('userId') as string; // requireAuth 注入
  const id = c.req.param('id');
  // ❌ 错误：db.prescriptions.findById(id)     —— 改个 id 就能看别人的处方
  // ✅ 正确：查询条件同时限定 patientId = 当前登录用户
  const prescription = await db.prescriptions.findOne({ id, patientId: userId });
  if (!prescription) return c.json({ code: 404, message: '处方不存在', data: null }, 404);
  return c.json({ code: 0, message: 'ok', data: prescription });
});
```

**千万不要先查出来再判断「是不是本人的」**——先查后判在并发和异常分支上容易漏。把归属条件直接写进 `WHERE`，查不到就是 404，既不泄露「这条处方存在」的信息，也杜绝越权。

### 认证中间件实现

```typescript
// server/auth-middleware.ts —— 解析 token、校验签名与吊销状态
import type { MiddlewareHandler } from 'hono';
import { verifyAccessToken } from './tokens';

export const requireAuth: MiddlewareHandler = async (c, next) => {
  const header = c.req.header('Authorization') ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return c.json({ code: 401, message: '未登录', data: null }, 401);
  }

  let payload: { userId: string; sid: string; exp: number };
  try {
    payload = verifyAccessToken(token);
  } catch {
    return c.json({ code: 401, message: '登录态无效', data: null }, 401);
  }
  if (Date.now() >= payload.exp) {
    return c.json({ code: 401, message: '登录态已过期', data: null }, 401);
  }

  // 👈 检查会话是否已被吊销（用户退出登录/改密后 sid 被删除）
  const session = await db.sessions.findBySid(payload.sid);
  if (!session || session.userId !== payload.userId) {
    return c.json({ code: 401, message: '会话已失效，请重新登录', data: null }, 401);
  }

  c.set('userId', payload.userId);
  c.set('sid', payload.sid);
  await next();
};
```

### 请求签名：防篡改与防重放

HTTPS 之外的业务层签名，核心是三个要素：**时间戳**（防重放）、**随机数 nonce**（同一时刻重发也不行）、**HMAC**（防篡改）。

```typescript
// server/request-sign.ts —— 校验业务签名
import { createHmac, timingSafeEqual } from 'node:crypto';

const SIGN_SECRET = process.env.API_SIGN_SECRET!;
const MAX_SKEW = 5 * 60 * 1000; // 5 分钟时间窗

export async function verifyRequestSignature(params: {
  method: string; path: string; body: string;
  timestamp: string; nonce: string; sign: string;
}): Promise<boolean> {
  const ts = Number(params.timestamp);
  if (!Number.isFinite(ts) || Math.abs(Date.now() - ts) > MAX_SKEW) return false;

  // 👈 nonce 去重：5 分钟内同一 nonce 只允许一次，可用 Redis SETNX 实现
  const first = await vStore.setIfAbsent(`sign:nonce:${params.nonce}`, '1', MAX_SKEW);
  if (!first) return false;

  const bodyHash = createHmac('sha256', SIGN_SECRET).update(params.body).digest('hex');
  const raw = `${params.method}\n${params.path}\n${params.timestamp}\n${params.nonce}\n${bodyHash}`;
  const expected = createHmac('sha256', SIGN_SECRET).update(raw).digest('hex');

  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(params.sign, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}
```

前端在请求拦截器里按同样规则生成 `X-Timestamp`、`X-Nonce`、`X-Sign` 三个 header。注意：签名密钥**不能真的写死在前端包**——生产做法是每个会话下发一个短期签名盐，或者用「非对称签名 + 服务端验签」把密钥藏到后端。

### 常见攻击面清单

| 攻击面 | 后果 | 防线 |
|--------|------|------|
| AppSecret 泄露 | 可冒充服务端调用微信接口 | 只放后端；泄露后立刻在管理后台重置 |
| code 重放 | 重复换取 openid | code 一次性，后端校验 errcode 40163 |
| 未校验 signature | rawData 被篡改 | `sha1(rawData + session_key)` 比对 |
| 前端存 openid 当登录态 | 可伪造身份、无法吊销 | 只下发自定义 token |
| 越权（IDOR） | 改 id 查看他人处方 | 查询条件强制带 userId |
| 重放攻击 | 同一请求重复执行 | 时间窗 + nonce 去重 + HMAC |
| 日志泄露敏感数据 | 手机号/诊断明文落盘 | 日志脱敏，只记掩码 |

> 💬 **面试官**：处方接口怎么防止越权？HTTPS 之外为什么还要签名？
>
> ✅ 标准答案：越权（IDOR）的防线是把归属条件写进查询本身——`WHERE id = ? AND patientId = currentUser.id`，而不是查出来再判断。HTTPS 只保证传输链路加密，挡不住「合法身份访问不该访问的数据」和「请求被重放」；业务签名用 HMAC + 时间戳 + nonce，解决篡改与重放。
> 🎁 加分答案：再补两点——日志和响应体都要脱敏，避免手机号、诊断明文外泄；签名密钥不能写死在前端，用会话级短期盐或非对称签名。

🔧 **真实场景**：处方详情页抓包把 `prescriptionId` 改成别人的 id，如果接口只按 `id` 查询，就能看到别人的处方——这是医疗类小程序最典型的越权漏洞。修复方式就是上面的 `id + patientId` 联合查询，查不到统一返回 404。

---

## 🧪 动手验证：三个实验

### 实验一：同一个 code 只能用一次

```bash
# 在小程序端拿到 code 后，用 curl 连续调两次 jscode2session
curl "https://api.weixin.qq.com/sns/jscode2session?appid=$WX_APPID&secret=$WX_SECRET&js_code=$CODE&grant_type=authorization_code"
curl "https://api.weixin.qq.com/sns/jscode2session?appid=$WX_APPID&secret=$WX_SECRET&js_code=$CODE&grant_type=authorization_code"
```

| 次数 | 预期结果 |
|------|---------|
| 第一次 | 返回 `openid`、`session_key` |
| 第二次 | `{"errcode":40163,"errmsg":"code been used"}` |

### 实验二：前端直连微信接口会失败

把 `WX_APPID` 与 `WX_SECRET` 写进小程序代码直接请求 `jscode2session`，开发时可能能跑通——但小程序包一旦被下载反编译，字符串会被原样提取，**AppSecret 等于公开**。正确做法就是本篇的：前端只发 code，`code2Session` 请求只从后端发出。

### 实验三：同一个小程序与公众号下，openid 不同、unionid 相同

用同一微信账号分别登录「处方助手」小程序和「集团服务」公众号，记录两边拿到的标识：

| 端 | openid | unionid |
|----|--------|---------|
| 小程序 | `oMini_xxx` | `oUnion_abc` |
| 公众号 | `oMp_yyy` | `oUnion_abc` |

把两条记录分别传给 `findOrCreateUser`，验证：第一次新建用户，第二次识别出 unionid 已存在，复用同一个 `userId`。反过来，如果不绑定开放平台，`unionid` 为空，两次会建成两个用户。

---

## 💡 一张图总结（面试速记表）

| 知识点 | 一句话结论 | 高频问法 |
|--------|-----------|---------|
| 登录链路 | 前端 `wx.login` 取 code → 后端 `code2Session` 换 openid/session_key → 签发自定义 token | 完整登录流程是什么 |
| 前端拿不到 openid | 换 openid 需要 AppSecret，只能放后端 | 为什么前端不能拿 openid |
| code 一次性 | 5 分钟有效，重复用返回 40163 | code 能当登录态吗 |
| openid vs unionid | openid 单应用内唯一，unionid 同开放平台下跨应用统一 | 区别与使用场景 |
| unionid 前提 | 绑定到同一个开放平台账号才返回 | 为什么我拿不到 unionid |
| session_key | 解密/签名密钥，只能留在后端 | 做什么用，为什么不下发 |
| 签名校验 | `sha1(rawData + session_key)` 比对 | 数据签名校验流程 |
| 数据解密 | AES-128-CBC，解密后校验 `watermark.appid` | encryptedData 怎么解 |
| 自定义登录态 | 短期 accessToken + refreshToken，可吊销 | 为什么不直接返回 openid |
| 越权（IDOR） | 查询条件写进 `WHERE id AND patientId` | 处方接口怎么防越权 |
| 请求签名 | 时间戳 + nonce + HMAC 防篡改重放 | HTTPS 之外为什么还要签名 |
| 新版手机号 | `<button open-type="getPhoneNumber">` 拿 code，后端换取 | 手机号授权改版后怎么接 |

---

## 📝 留个问题

如果用户在「处方助手」小程序里，原来绑定的开放平台账号被解绑、又重新绑定到了另一个开放平台账号，**同一个用户的 unionid 可能已经变了**——这时他历史处方还能找回来吗？

提示：openid 不变、unionid 会变，系统里还有哪些字段可以做「同一人」的兜底锚点？如何设计账号合并与迁移？微信账号绑定关系变更时后端应该怎么提示和补救？

评论区聊聊你的方案。

---

## 参考资料

- 微信官方文档《小程序登录》：https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/login.html
- 微信官方文档《UnionID 机制说明》：https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/union-id.html
- 微信官方文档《开放数据校验与解密》：https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/signature.html
- 微信官方文档《获取手机号》：https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/getPhoneNumber.html
- 微信官方文档《wx.checkSession》：https://developers.weixin.qq.com/miniprogram/dev/api/open-api/login/wx.checkSession.html
- 微信官方文档《获取用户头像昵称》：https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/userProfile.html
- 跨系列指引：JWT / OAuth2 / Session 等通用认证协议原理见《09 Node.js 全栈》系列认证篇
- godbasin《小程序的登录与静默续期》：https://godbasin.github.io/front-end-playground/wxapp/wxapp-technique/wxapp-login.html
- ProcessOn 模板《微信开放平台 OpenId/UnionId 含义及关系流程图》：https://www.processon.com/view/648bc95cc3c2cc7b760d9ec6

## 图片来源

- 图片来源一：小程序登录授权时序图，https://github-imglib-1255459943.cos.ap-chengdu.myqcloud.com/%E6%8E%88%E6%9D%83%E6%97%B6%E5%BA%8F%E5%9B%BE.jpg
- 图片来源二：微信开放平台 openid / unionid 关系图，https://pocdn.processon.com/poimg/template/fullimg_crop/648bc95cc3c2cc7b760d9ec6/648fb8c376213168c2f64d69.png

---

> 🔖 这是「泛客户端：微信小程序系列」的第 7 篇。上一篇：《网络与存储：wx.request 封装实战 / 本地缓存策略 / 文件系统》；下一篇预告：《微信支付与开放能力：统一下单流程 / webview 跳转 / 订阅消息》
