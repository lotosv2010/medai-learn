# 微信支付与开放能力：统一下单流程 / webview 跳转 / 订阅消息（面试收藏级）

> **副标题**：支付流程里前端只做"临门一脚"，真正的风险控制都在后端完成

面试官问：「你们小程序支付是怎么接的？」

你答得轻描淡写：「很简单，前端调一下 `wx.requestPayment` 就完事了。」

面试官往前倾了一下，顺着往下追问三句：

「那 `prepay_id` 是谁生成的？」

「支付结果的回调通知，你怎么知道它真的是微信发来的？」

「同一笔订单，微信重复回调了三次，你的后端会不会重复入账？」

三问三停。第一问卡在「以为 `requestPayment` 是个独立接口」，第二问卡在「从没想过回调还能被伪造」，第三问卡在「压根没考虑过幂等」。

这三问，就是本篇要一次讲透的地方。

---

## 🎯 这篇文章解决什么问题

小程序从「能看」走到「能收费」，只差最后三步，也是风险最高的三步：

- **支付**：下单、签名、回调校验的边界到底划在哪？为什么密钥和签名生成必须全在后端？
- **复用**：医院官网有一堆历史 H5 页面，怎么用 `web-view` 装进小程序，还不重写？
- **触达**：小程序没有 App 那种常驻推送，处方审核结果怎么及时通知用户？

读完这一篇，你能答清楚三件事：**统一下单的完整链路**、**回调通知为什么必须验签 + 幂等**、**订阅消息和传统 Push 的本质区别**。每一节都按同一个节奏走：先讲透机制，再跟上面试官视角，最后落到「处方助手」这个真实项目里。

> 说明：本篇只讲**小程序特有的支付与开放能力**。订单系统、账务对账等通用后端设计，见《09 Node.js 全栈》系列，这里只做一句话对照，不重复展开。

---

## 🏥 贯穿全篇的案例：处方助手小程序

全系列共用一个虚拟项目：「在线问诊 → 电子处方 → 购药支付」的医疗小程序。核心页面路径统一为 `/pages/xxx/index`。

前七篇已经建好 `Prescription`（处方）和 `DrugItem`（药品）两个模型，本篇落在业务链路的最后一环「购药支付」，新增四个类型：

```typescript
// types/domain.ts —— 前作已有，本篇复用
export interface DrugItem { id: string; name: string; spec: string; price: number; }
export interface Prescription {
  id: string; patientName: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
  drugList: DrugItem[];
}

// types/order.ts —— 本篇新增
export interface Order {
  id: string;                 // 商户订单号，业务侧生成
  prescriptionId: string;     // 关联处方
  amount: number;             // 金额，单位「分」，不用浮点数
  status: 'pending' | 'paid' | 'closed';   // 订单状态机，只进不退
  paidAt: number;             // 支付完成时间戳
  openid: string;             // 下单用户的 openid，回调核对用
}

// types/wxpay.ts —— 本篇新增
export interface WxPayParams {
  timeStamp: string;          // 当前时间戳（秒）
  nonceStr: string;           // 随机字符串
  package: string;            // 固定形如 'prepay_id=xxx'
  signType: 'RSA' | 'MD5';    // V3 用 RSA，V2 用 MD5
  paySign: string;            // 后端二次签名结果
}

export interface WxPayCallback {
  id: string;                 // 微信通知 ID，幂等去重用
  out_trade_no: string;       // 商户订单号
  transaction_id: string;     // 微信支付单号
  amount: { total: number };  // 订单金额（分），核对用
  trade_state: 'SUCCESS' | 'NOTPAY' | 'CLOSED' | string; // 交易状态
}

export interface SubscribeMessageRequest {
  touser: string;             // 接收者 openid
  template_id: string;        // 订阅消息模板 ID
  page?: string;              // 点击卡片跳转的小程序页面
  data: Record<string, { value: string }>;  // 模板字段，按模板 ID 配置
}
```

> 示例约定：本文所有代码只存在于文章示例中，仓库不落真实小程序工程。代码块都是完整可复制的，读者照抄到自己项目里即可运行，不要求跨文件真实编译。

四个类型对应四条主线：`Order` 是贯穿支付全链路的订单状态机，`WxPayParams` 是前端 `requestPayment` 拿到的五个参数，`WxPayCallback` 是后端回调通知的解密结果，`SubscribeMessageRequest` 是服务端推送订阅消息的请求体。

---

## 💳 微信支付统一下单：前端只做临门一脚

### 医疗场景为什么必须先理清边界

患者在线问诊后拿到电子处方，勾选处方上的药品，进入 `/pages/payment/index` 支付页，点「确认支付」——这是整个业务链路里，钱真正流动的一步。

但这一步有一个新手最容易踩的认知误区：**以为「支付」是前端调一个接口就能完成的。** 实际上，前端从头到尾只做一件事——把后端已经签好名的参数丢给 `wx.requestPayment`，唤起微信的支付面板。真正的下单、签名、密钥管理，全部在后端。

为什么？因为微信支付的**密钥（APIv3 私钥 / APIv2 商户密钥）绝不能出现在小程序包里**。小程序包可以被下载、反编译，代码里的任何字符串都能被提取出来。这和上一篇讲「AppSecret 只能放后端」是同一个原则。

### 七步时序

把整条链路摊开，一共七步：

- 前端调用后端「创建订单」接口，把 `prescriptionId` 等业务信息交给后端
- 后端生成商户订单号，携带订单金额、`openid`、回调地址 `notify_url`，调用微信支付**统一下单**接口（V2 `unifiedorder` / V3 `transactions/jsapi`）
- 微信返回**预支付会话标识 `prepay_id`**
- 后端拿 `prepay_id` 按微信签名算法**二次签名**，生成前端调起支付所需的五个参数
- 前端调用 `wx.requestPayment`，唤起支付面板
- 用户在面板里确认支付（输密码/指纹）
- 微信服务器**异步回调**后端配置的 `notify_url`，后端验签后更新订单状态

![微信支付统一下单全链路时序图：前端提交订单后，后端调用统一下单接口换取 prepay_id，二次签名后返回前端调起支付面板，支付成功后微信异步回调后端验签更新订单](https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797493887359_d9895szjac5.png)

▲ 图：统一下单七步链路——前端的职责只有「提交订单」和「调起支付面板」两件事，中间的统一下单、二次签名、回调验签全在后端完成。

### 四个必须讲清的关键点

**第一，`prepay_id` 是什么。** 它是后端调统一下单接口后，微信返回的**预支付会话标识**，代表「微信侧已经为你这笔订单预留了一个支付会话」。它的有效期约 **2 小时**，过期后不能再用于调起支付，需要重新下单。注意：拿到 `prepay_id` **不等于支付成功**，它只是「有资格发起支付」的凭证。

**第二，前端 `requestPayment` 的五个参数，`paySign` 是后端二次签名的结果。** 这是面试最容易答错的一题。五个参数分别是 `timeStamp`、`nonceStr`、`package`、`signType`、`paySign`。其中：

- `package` 的值固定形如 `prepay_id=wx2014...`，就是把上一步拿到的 `prepay_id` 拼进去
- `paySign` 是**后端用商户密钥对前面几个参数重新算出来的签名**，前端拿到手就是「不可改」的——改了任何一个字段，微信侧验签就会失败

为什么叫「二次签名」？因为统一下单时后端已经对「下单请求」签过一次名，拿到 `prepay_id` 后，还要对「调起支付的参数」再签一次，这是两套不同的签名串。

**第三，V2 与 V3 的差异。** 面试官常追问「V2 和 V3 有什么不一样」：

| 维度 | APIv2 | APIv3 |
|------|-------|-------|
| 统一下单接口 | `POST /pay/unifiedorder` | `POST /v3/pay/transactions/jsapi` |
| 请求签名 | MD5 / HMAC-SHA256，用商户密钥 | RSA 私钥签名 |
| 回调验签 | 重新计算 MD5/HMAC 比对 | 平台证书验签 + AES-256-GCM 解密 |
| 敏感信息 | 明文/简单加密 | 证书公钥加密 |

一句话：V3 用**非对称加密（RSA）**替代了 V2 的**对称密钥**，安全性和规范性都更高，现在新接入的商户一律用 V3。

**第四，金额以「分」为单位。** 微信支付接口里的 `amount` 字段，单位是**分**，不是元。12.5 元要写成 `1250`。为什么不用浮点：JS 的 `0.1 + 0.2 !== 0.3`，用浮点算钱，一分一厘的对账误差会被无限放大。**钱的运算，后端用整数（分），前端展示时再除以 100。**

### 前端代码：payOrder 的完整实现

用户给出的原始骨架是对的——**前端只做临门一脚**。补齐 `request` 和类型来源后，完整实现长这样：

```typescript
// pages/payment/index.ts —— 支付页
import { request } from '@/utils/request';
import { Order, WxPayParams } from '@/types';

interface PrepayResponse { order: Order; payParams: WxPayParams; }

// 前端：调起支付面板，签名和订单创建都在后端完成
async function payOrder(orderId: string): Promise<void> {
  // 后端已完成「创建订单 + 统一下单 + 二次签名」，一次性返回
  const res = await request<PrepayResponse>({
    url: '/orders/prepay',
    method: 'POST',
    data: { orderId },
  });

  // 前端只做临门一脚：把后端签好的参数原样交给微信支付面板
  await wx.requestPayment({
    timeStamp: res.payParams.timeStamp,
    nonceStr: res.payParams.nonceStr,
    package: res.payParams.package,
    signType: res.payParams.signType,
    paySign: res.payParams.paySign,
  });
}
```

这段代码有三个设计取舍值得说清。

**为什么 `payOrder` 里只有两次调用**：一次是打自己后端的 `/orders/prepay`，一次是调微信的 `wx.requestPayment`。前端不碰商户号、不碰密钥、不碰签名算法——它甚至不知道「统一下单」这个动作发生过。

**为什么 `requestPayment` 的参数原样透传**：`paySign` 是后端算好的签名，前端多一个空格、少一个字段，微信侧验签就失败。所以正确姿势是**不改、不拼、原样透传**。

**为什么支付结果不在这里处理**：`wx.requestPayment` 的 `success` 回调只代表「支付面板调起并返回了」，**不代表支付成功**。真正的支付结果要以微信的**回调通知**为准（下一章讲）。前端这里唯一能做的，是 `fail` 时提示用户，或跳转结果页去轮询。

### 后端代码：统一下单与二次签名

```typescript
// server/pay.ts —— 后端统一下单 + 二次签名（V3 示意）
import { Hono } from 'hono';
import { createSign, randomBytes } from 'node:crypto';

const MCH_ID = process.env.WX_MCH_ID!;        // 商户号
const API_PRIVATE_KEY = process.env.WX_API_KEY!; // APIv3 商户私钥，只在后端
const SERIAL_NO = process.env.WX_SERIAL_NO!;  // 商户证书序列号
const NOTIFY_URL = 'https://api.rx-assistant.com/pay/notify';

const rand = (len: number) => randomBytes(len).toString('hex').slice(0, len);

// 👈 签名：RSA-SHA256，对「方法\n路径\n时间戳\n随机串\n请求体」签名
function rsaSign(method: string, path: string, timestamp: string, nonce: string, body: string): string {
  const message = `${method}\n${path}\n${timestamp}\n${nonce}\n${body}\n`;
  return createSign('RSA-SHA256').update(message).sign(API_PRIVATE_KEY, 'base64');
}

async function unifiedOrder(order: Order, openid: string): Promise<string> {
  const path = '/v3/pay/transactions/jsapi';
  const timestamp = String(Math.floor(Date.now() / 1000));
  const nonce = rand(32);
  const body = JSON.stringify({
    appid: process.env.WX_APPID,
    mchid: MCH_ID,
    description: '处方购药',
    out_trade_no: order.id,
    notify_url: NOTIFY_URL,
    amount: { total: order.amount, currency: 'CNY' },  // 👈 金额单位是「分」
    payer: { openid },                                  // 下单用户的 openid
  });
  const authorization = rsaSign('POST', path, timestamp, nonce, body);

  const resp = await fetch(`https://api.mch.weixin.qq.com${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `WECHATPAY2-SHA256-RSA2048 mchid="${MCH_ID}",serial_no="${SERIAL_NO}",nonce_str="${nonce}",timestamp="${timestamp}",signature="${authorization}"`,
    },
    body,
  });
  const data = (await resp.json()) as { prepay_id?: string };
  if (!data.prepay_id) throw new Error('统一下单失败');
  return data.prepay_id;
}

// 👈 二次签名：拿 prepay_id 生成前端调起支付的五个参数
function buildPayParams(prepayId: string): WxPayParams {
  const timeStamp = String(Math.floor(Date.now() / 1000));
  const nonceStr = rand(32);
  const pkg = `prepay_id=${prepayId}`;
  // V3 调起支付的签名串：appId + timeStamp + nonceStr + package
  const message = `${process.env.WX_APPID}\n${timeStamp}\n${nonceStr}\n${pkg}\n`;
  const paySign = createSign('RSA-SHA256').update(message).sign(API_PRIVATE_KEY, 'base64');
  return { timeStamp, nonceStr, package: pkg, signType: 'RSA', paySign };
}

const app = new Hono();
app.post('/orders/prepay', requireAuth, async (c) => {
  const { orderId } = await c.req.json<{ orderId: string }>();
  const userId = c.get('userId') as string;
  const order = await db.orders.findOne({ id: orderId, userId }); // 👈 归属校验，防越权
  if (!order) return c.json({ code: 404, message: '订单不存在', data: null }, 404);

  const prepayId = await unifiedOrder(order, order.openid);
  const payParams = buildPayParams(prepayId);
  return c.json({ code: 0, message: 'ok', data: { order, payParams } });
});

export default app;
```

两个细节用作面试加分：

**为什么统一下单的签名串要按「换行拼接」**：V3 的签名串格式是固定四要素 + 请求体，用 `\n` 分隔。这个顺序和分隔符错了，微信验签就失败，是接入期最常见的报错来源。

**为什么 `order.openid` 在下单时就定了**：下单必须指定 `payer.openid`，也就是「谁在付这笔钱」。这个 openid 来自上一篇的登录链路，后端在创建订单时就已经把它绑在了订单上——回调核对时还会用到它。

> 💬 **面试官**：微信支付的完整下单流程是什么？前端和后端各自的职责边界在哪？
>
> ✅ 标准答案：前端调后端「创建订单」→ 后端携带订单信息调统一下单接口（V2 `unifiedorder` / V3 `transactions/jsapi`）→ 微信返回 `prepay_id` → 后端二次签名生成 `timeStamp`/`nonceStr`/`package`/`signType`/`paySign` 五个参数 → 前端 `wx.requestPayment` 唤起支付面板 → 用户确认 → 微信异步回调后端 `notify_url`。边界是：**前端只做「提交订单 + 调起支付面板」，下单、签名、密钥、回调校验全在后端**。
> 🎁 加分答案：补四点——`prepay_id` 是预支付会话标识，约 2 小时有效，拿到不等于支付成功；`paySign` 是后端二次签名，前端必须原样透传；金额以「分」为单位，避免浮点误差；V2 用商户密钥对称签名，V3 改用 RSA 非对称签名。

🔧 **真实场景**：处方助手里一次购药 = 一张处方上的多个药品。前端 `payOrder` 只传 `orderId`，后端按处方生成订单、算总价（分）、调统一下单、二次签名，一气呵成。前端拿到的 `payParams` 是「不可改」的——用户即使用抓包工具篡改金额，签名对不上，微信直接拒绝调起。这就是「临门一脚」的真正含义：**前端没有造假的余地。**

---

## 🛡️ 支付回调：验签 + 幂等，两件事一件都不能少

### 为什么回调必须验签

支付成功后，微信会往你下单时指定的 `notify_url` 发一个 POST 请求，告诉你「这笔订单支付成功了」。

关键问题来了：**这个 `notify_url` 是个公开的 HTTP 地址，任何人都可以往它发请求。** 一个攻击者只要知道你的回调地址和订单号，就能伪造一个「支付成功」的 POST 打过来。如果你的后端不校验、直接按请求内容把订单标记为已支付——**用户没付钱，订单变已支付，药照发**。这在医疗电商里，就是「白嫖处方药」的真实攻击面。

所以回调的第一道防线是**验签**：确认这个请求真的是微信服务器发来的，而不是别人伪造的。

### V2 验签 vs V3 验签

| 版本 | 验签方式 | 解密方式 |
|------|---------|---------|
| APIv2 | 拿回调参数重新算 MD5/HMAC-SHA256，与 `sign` 比对 | 无（明文 XML，但内容本身可能被加密） |
| APIv3 | 用微信平台证书/公钥对请求头验签 | 通知体用 AES-256-GCM 解密，密钥是下单时的 APIv3 密钥 |

V3 的通知体是**加密的**，验签通过后还要用 APIv3 密钥做 AES-256-GCM 解密，才能拿到 `out_trade_no`、`amount` 这些明文字段。这两步都过了，才能相信通知内容。

### 幂等：验签只解决了「真伪」，没解决「重复」

这是本篇第一个高价值「查漏补缺」。很多人验签写对了，却死在第二步。

微信的回调机制是：**如果你的回调地址没在限定时间内返回成功应答，微信会按一定频率重试**（例如 15 秒、15 秒、30 秒……最长持续重试一段时间）。也就是说，同一笔订单，微信可能因为「你响应慢了 0.1 秒」而重发三次。

如果后端每次回调都执行一遍「标记已支付 + 发货 + 发订阅消息」，后果是：**用户付了一次钱，收到三遍「处方已审核」通知，甚至重复发货。**

解法是**幂等**：以微信通知里的 `id`（通知 ID）或 `transaction_id`（微信支付单号）作为去重键，处理过一次的直接返回成功，不再重复执行。

### 回调处理的完整实现

```typescript
// server/pay-notify.ts —— 回调：验签 + 解密 + 幂等 + 状态机更新
import { Hono } from 'hono';
import { createVerify, createDecipheriv, createHash, timingSafeEqual } from 'node:crypto';

const API_V3_KEY = process.env.WX_API_V3_KEY!;        // APIv3 密钥（对称，用于解密）
const PLATFORM_CERT = process.env.WX_PLATFORM_CERT!;  // 微信平台证书公钥（验签用）

// ① 验签：用平台证书公钥验请求头签名
function verifySignature(headers: Record<string, string>, body: string): boolean {
  const timestamp = headers['wechatpay-timestamp'];
  const nonce = headers['wechatpay-nonce'];
  const serial = headers['wechatpay-serial'];
  const signature = headers['wechatpay-signature'];
  if (!timestamp || !nonce || !serial || !signature) return false;

  const message = `${timestamp}\n${nonce}\n${body}\n`;
  const v = createVerify('RSA-SHA256').update(message);
  return v.verify(PLATFORM_CERT, signature, 'base64');
}

// ② 解密：通知体是 AES-256-GCM 加密的
function decryptResource(resource: { ciphertext: string; nonce: string; associated_data: string }): string {
  const buf = Buffer.from(resource.ciphertext, 'base64');
  const authTag = buf.subarray(buf.length - 16);          // 最后 16 字节是 GCM 认证标签
  const data = buf.subarray(0, buf.length - 16);
  const decipher = createDecipheriv('aes-256-gcm', Buffer.from(API_V3_KEY, 'utf8'), Buffer.from(resource.nonce, 'utf8'));
  decipher.setAuthTag(authTag);
  decipher.setAAD(Buffer.from(resource.associated_data, 'utf8'));
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}

const app = new Hono();
app.post('/pay/notify', async (c) => {
  const body = await c.req.text();

  // ① 验签失败：返回非成功应答，微信会重试
  if (!verifySignature(c.req.raw.headers, body)) {
    return c.json({ code: 'FAIL', message: '签名校验失败' }, 401);
  }

  // ② 解密通知体
  const encrypted = JSON.parse(body) as { resource: { ciphertext: string; nonce: string; associated_data: string } };
  const callback = JSON.parse(decryptResource(encrypted.resource)) as WxPayCallback;

  // ③ 幂等：这个通知 ID 处理过吗？
  const processed = await db.payNotifications.findById(callback.id);
  if (processed) return c.json({ code: 'SUCCESS', message: '已处理' }); // 👈 重复通知直接成功返回

  // ④ 核对：金额、商户号、订单号必须一致，防「改单」
  const order = await db.orders.findById(callback.out_trade_no);
  if (!order) return c.json({ code: 'FAIL', message: '订单不存在' }, 404);
  if (callback.trade_state !== 'SUCCESS') return c.json({ code: 'SUCCESS', message: 'ok' }); // 非成功态不处理
  if (callback.amount.total !== order.amount) return c.json({ code: 'FAIL', message: '金额不符' }, 400);

  // ⑤ 状态机单向流转：只有 pending 才能变 paid，已 paid 直接返回
  const updated = await db.orders.updateStatus(order.id, 'pending', 'paid');
  if (updated) {
    await db.payNotifications.insert({ id: callback.id, orderId: order.id }); // 记录已处理
    await notifyPrescriptionPaid(order.prescriptionId); // 触发下游：发订阅消息
  }

  // ⑥ 只有这里返回成功，微信才会停止重试
  return c.json({ code: 'SUCCESS', message: 'ok' });
});

export default app;
```

五个动作，每一处都对应一个攻击面或坑：

**验签为什么放在第一步**：签名都过不了，后面的一切都别做——伪造请求根本走不到解密那一步。

**幂等为什么用通知 ID 做去重键**：`transaction_id`（微信支付单号）也能去重，但通知 `id` 是每次通知的唯一标识，用它最直接。`db.payNotifications.findById` 相当于一个「处理过没有」的登记表。

**为什么还要核对金额和商户号**：验签只证明「这是微信发的」，不证明「内容没被我在下单和回调之间搞错」。用回调里的金额和下单时存的金额比对，是防「改单」的最后一道闸。

**状态机为什么单向流转**：`pending → paid` 是单行道。`updateStatus(order.id, 'pending', 'paid')` 的意思是「只有当前是 pending 才更新成 paid」——如果订单已经是 `paid` 或 `closed`，这个更新影响 0 行，天然幂等。**状态只进不退，是订单系统最重要的不变量。**

**为什么只有返回成功微信才停止重试**：回调的「成功应答」是告诉微信「别重发了」的信号。返回 401/404/400，微信会认为你没处理成功，继续重试。这就是为什么验签失败也要明确返回非成功——让微信重试，而不是静默吞掉。

![支付回调验签与幂等处理流程：收到回调先验签，验签失败返回失败应答让微信重试；验签通过后做幂等检查，已处理直接成功返回，未处理才核对金额并单向更新订单状态](https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797493891646_8bwds6iwary.png)

▲ 图：回调处理的两道防线——验签解决「是不是微信发的」，幂等 + 状态机解决「会不会重复入账」，两件事缺一不可。

### 回调丢了怎么办：主动查单兜底

验签和幂等做对了，还有一个边界情况：**回调可能压根没发过来**（网络波动、微信侧延迟、你的服务器恰好重启）。

所以生产上除了被动等回调，还要有**主动查单**兜底：前端在 `requestPayment` 返回后跳结果页，结果页定时（比如每 3 秒）调后端「查订单状态」接口；后端如果发现订单在支付面板返回后一段时间内仍是 `pending`，就主动调微信的**订单查询接口**确认，而不是干等回调。这就是「回调为主、查单为辅」的双保险。

> 💬 **面试官**：为什么支付回调通知必须做签名校验？如果不校验会有什么风险？
>
> ✅ 标准答案：因为 `notify_url` 是公开的 HTTP 地址，任何人都能伪造「支付成功」的 POST 打过来。不验签，攻击者伪造一个回调就能把订单标记为已支付——用户没付钱，商品照发，直接造成资损。验签方式是：V2 重新计算 MD5/HMAC 比对，V3 用微信平台证书验签 + AES-256-GCM 解密。
> 🎁 加分答案：验签只解决「真伪」，还要补「幂等」——微信会重试回调直到收到成功应答，必须以通知 ID 做去重，避免重复入账。再加两道：核对回调金额与下单金额、订单状态机单向流转（只有 pending 能变 paid）。最后补一句「回调为主、主动查单为辅」，回调丢失时前端轮询 + 后端查单兜底。

🔧 **真实场景**：处方助手的支付回调地址 `https://api.rx-assistant.com/pay/notify` 是公网可达的。攻击者构造一个 `out_trade_no=P20260512001`、`trade_state=SUCCESS` 的伪造 POST 打过来——没有验签，这笔订单就「凭空支付成功」了。加上验签 + 幂等 + 金额核对三层后，伪造请求在第一步就被拦下，重复回调在第三步被幂等拦下。

---

## 🌐 web-view：把历史 H5 装进小程序

### 医疗场景为什么需要它

医疗集团早就有一个运行多年的 H5 官网，里面有一套做得非常完善的「药品说明书」页面——几万个药品的适应症、用法用量、禁忌、相互作用，是多年积累的内容资产。

现在要做小程序，这些说明书页面要不要在小程序里重写一遍？几万个页面，重写成本极高，而且 H5 端还要继续维护。

答案是不用重写——用 `web-view` 组件，把已有的 H5 页面直接装进小程序。

### web-view 的本质：一个受限的 WebView 容器

`web-view` 是承载网页的组件，但**它是一个受限的 WebView 容器**，和你在浏览器里打开一个网页有本质区别：

- **H5 页面运行在独立的浏览器环境里**，它不认识 `wx` 这套小程序 API，不能直接调 `wx.request`、`wx.navigateTo`
- H5 想和小程序交互，必须引入微信的 **JS-SDK**（`wx.miniProgram`），通过它桥接
- 小程序逻辑层想和 H5 通信，只能通过 `postMessage`，而且是**单向、有触发时机限制**的

用户给出的原始骨架是对的——用 `web-view` 的 `src` 承载 H5 说明书页面，用 `bindmessage` 接收 H5 发来的消息。补齐后长这样：

```xml
<!-- pages/drug-manual/index.wxml —— web-view 页 -->
<!-- web-view 嵌入已有 H5 说明书页面，与小程序逻辑层通过 message 通信 -->
<web-view src="https://his.example.com/drug-instruction?id={{drugId}}" bindmessage="onWebviewMessage" />
```

```typescript
// pages/drug-manual/index.ts —— 逻辑层
Page({
  data: { drugId: '' as string },

  onLoad(query: Record<string, string>) {
    this.setData({ drugId: query.id ?? '' });
  },

  // bindmessage 只在特定时机触发：分享、返回、组件销毁
  onWebviewMessage(e: { detail: { data: Array<unknown> } }) {
    // H5 通过 wx.miniProgram.postMessage 发来的数据，是数组结构
    const messages = e.detail.data;
    const last = messages[messages.length - 1] as { action: string; payload: unknown };
    if (last?.action === 'addToCart') {
      // 拿到 H5 里用户要加购的药品，交给小程序原生逻辑处理
      this.handleAddToCart(last.payload);
    }
  },
});
```

### postMessage 的触发时机，是最大的坑

这段代码里最容易被忽略的是**注释里那行「特定时机」**。

H5 侧调用 `wx.miniProgram.postMessage({...})` 之后，消息**不会立刻**到达小程序的 `bindmessage` 回调。它会在几个特定时机才一次性触发：

- 用户**分享**这个 web-view 页面时
- 用户**返回**（web-view 销毁）时
- 组件**销毁**时

也就是说，`postMessage` 是**「攒着，等时机到了再一次性交付」**的，不是实时双向通信。如果你指望「H5 里点一下，小程序立刻收到」，会失望——消息要等用户返回才会到。

所以真正的「实时」双向通信，`postMessage` 做不了。它的适用场景是：**用户在 H5 里做了一堆操作，返回小程序时，把这些操作结果一次性带回来。**

### H5 侧的 JSSDK 桥接

H5 页面要能发消息、能跳转小程序页面，必须引入微信的 JS-SDK：

```html
<!-- H5 页面：药品说明书 -->
<script src="https://res.wx.qq.com/open/js/jweixin-1.3.2.js"></script>
<script>
  // H5 侧通过 wx.miniProgram 桥接小程序能力
  function addToCart(drugId, drugName) {
    wx.miniProgram.postMessage({
      data: { action: 'addToCart', payload: { drugId, drugName } }
    });
  }

  // H5 侧还能主动跳回小程序的其他页面
  function goToCart() {
    wx.miniProgram.navigateTo({ url: '/pages/cart/index' });
  }
</script>
```

`wx.miniProgram` 是 JS-SDK 在小程序 `web-view` 环境里暴露的**桥接对象**，它提供的能力是有限的：`navigateTo`、`switchTab`、`navigateBack`、`redirectTo`、`postMessage` 等，就是「跳转」和「发消息」两类，**没有** `wx.request` 这类完整 API——因为 H5 自己就能用 `fetch`，不需要桥接。

### 三个必须记住的边界

**第一，业务域名必须配置。** `web-view` 的 `src` 只能加载「小程序后台配置过的业务域名」，没配置的域名加载不出来（白屏）。这是微信的域名白名单机制。

**第二，个人主体小程序不能用 web-view。** 这个能力对主体有要求，个人小程序开发者是拿不到的。面试时提到这个限制，是「真做过」的标志。

**第三，H5 不能直接调小程序原生 API。** 它只能通过 `wx.miniProgram` 桥接有限的能力。这是「受限 WebView」的核心含义——不是把你自己的浏览器整个搬进来。

> 💬 **面试官**：web-view 里 H5 和小程序怎么通信？postMessage 有什么限制？
>
> ✅ 标准答案：H5 通过引入 JS-SDK 后的 `wx.miniProgram.postMessage` 发消息，小程序逻辑层用 `web-view` 的 `bindmessage` 接收；小程序跳转 H5 则通过 `src` 传 URL 参数。`postMessage` 不是实时的，它在分享、返回、组件销毁这几个时机才一次性触发，适合「返回时带回操作结果」的场景。
> 🎁 加分答案：补三个边界——`src` 只能加载后台配置过的业务域名，否则白屏；个人主体小程序不能用 web-view；H5 运行在独立浏览器环境，不能直接调 `wx` 完整 API，只能通过 `wx.miniProgram` 桥接跳转和发消息两个能力。

🔧 **真实场景**：处方助手把「药品说明书」做成一个 `web-view` 页面，`src` 指向集团已有的 H5 说明书站。用户在小程序里看完说明书，在 H5 里点了「加入购药车」——这个操作结果通过 `postMessage` 攒起来，等用户返回小程序时，`bindmessage` 一次性收到 `{ action: 'addToCart', payload: {...} }`，再由小程序原生逻辑真正完成加购。H5 不用重写，购物流程又能衔接上。

---

## 🔔 订阅消息：一次授权，一次推送

### 医疗场景为什么绕不开它

处方审核是有时效的：患者提交处方后，医生审核通过/驳回，患者需要尽快知道结果，好决定下一步是购药还是修改。

App 可以直接用常驻 Push 推送「处方审核已通过」。但**小程序没有常驻后台推送能力**——用户切走小程序，小程序就「睡」了，你不能随时随地把消息推到用户手机上。

微信给出的替代方案是**订阅消息**：用户在某个场景下**主动授权**你给他发某一类通知，你就能在授权范围内、由**服务端**调用模板消息接口推送一次。

### 核心机制：一次性 vs 长期

订阅消息分两类，这是面试高频辨析点：

| 类型 | 授权一次能用几次 | 典型场景 |
|------|----------------|---------|
| 一次性订阅 | **用一次，需重新授权** | 处方审核结果、发货通知 |
| 长期订阅 | 长期有效，多次推送 | 仅限特定服务类目（如医疗提醒、政务服务） |

**一次性订阅消息是最常见的**：用户在支付成功、提交处方这类场景下，弹窗问「是否同意接收处方审核结果通知」，用户点「允许」，你就拿到**这一次**的推送资格。推完这一次，资格作废，下次还想推，得再让用户授权一次。

这就是它和 App Push 的本质区别——**App 是「一次性授权，永久推送」，小程序是「一次授权，一次推送」**。为什么小程序不能做常驻推送？因为微信的产品设计就是「用完即走」，不愿意让小程序像 App 一样常驻后台、频繁打扰用户，订阅消息是这种克制哲学下的折中方案。

### 从授权到推送的完整链路

![订阅消息从授权到推送流程：用户在触发场景点击后弹窗授权，前端把授权结果交给后端，后端获取带缓存的 access_token 后调用 subscribeMessage.send 推送服务通知](https://jianda-cmsstatic.oss-cn-shenzhen.aliyuncs.com/assets/charts/202612/1797493894427_e0ls00x05xw.png)

▲ 图：订阅消息六步——触发场景 → 前端弹窗授权 → 用户允许 → 前端转交后端 → 后端拿 access_token 调 send 接口 → 用户收到服务通知。

### 前端：requestSubscribeMessage 授权

```typescript
// pages/prescription/index.ts —— 提交处方时，先请求订阅「审核结果通知」
interface SubscribeResult { [templateId: string]: 'accept' | 'reject' | 'ban' | 'filter'; }

const REVIEW_TEMPLATE_ID = 'REVIEW_TEMPLATE_ID'; // 公众平台申请的模板 ID

Page({
  async onSubmitPrescription() {
    // 👈 必须由用户点击触发，不能在 onLoad 里自动弹
    const res = await wx.requestSubscribeMessage({
      tmplIds: [REVIEW_TEMPLATE_ID],
    });

    // 👈 判断用户是否真授权：success 只代表弹窗调起成功，要看具体 templateId 的结果
    const result = res[REVIEW_TEMPLATE_ID] as SubscribeResult[keyof SubscribeResult];
    if (result === 'accept') {
      // 用户授权了，通知后端「这次可以推送」
      await request({
        url: '/prescriptions/submit',
        method: 'POST',
        data: { templateId: REVIEW_TEMPLATE_ID, status: result },
      });
    }
    // reject / ban / filter：用户拒绝、被禁、被过滤，静默降级，不阻塞主流程
  },
});
```

两个细节：

**为什么 `requestSubscribeMessage` 必须由用户点击触发**：微信规定它**不能自动弹出**，必须绑定在 `bindtap`、支付回调这类用户主动操作之后。在 `onLoad` 里直接调，会直接失败。这是「不打扰用户」的另一种体现。

**为什么 `success` 回调不能判断是否真授权**：`requestSubscribeMessage` 的 `success` 只代表「弹窗成功调起了」，用户到底是点「允许」还是「拒绝」，要看返回对象里**每个 `templateId` 对应的值**——`accept` 才是真授权，`reject`/`ban`/`filter` 都不是。这是知乎上被反复总结的经典坑。

### 后端：获取 access_token 并发送

```typescript
// server/subscribe-message.ts —— 后端发送订阅消息
import { Hono } from 'hono';

const APP_ID = process.env.WX_APPID!;
const APP_SECRET = process.env.WX_SECRET!;

// 👈 access_token 要缓存：有效期约 2 小时，每次都重新拉会触发频控
let cachedToken = '';
let cachedExpireAt = 0;

async function getAccessToken(): Promise<string> {
  const now = Date.now();
  if (cachedToken && now < cachedExpireAt - 5 * 60 * 1000) return cachedToken; // 提前 5 分钟刷新

  const url = new URL('https://api.weixin.qq.com/cgi-bin/token');
  url.searchParams.set('grant_type', 'client_credential');
  url.searchParams.set('appid', APP_ID);
  url.searchParams.set('secret', APP_SECRET);
  const res = await fetch(url);
  const data = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) throw new Error('获取 access_token 失败');

  cachedToken = data.access_token;
  cachedExpireAt = now + (data.expires_in ?? 7200) * 1000;
  return cachedToken;
}

async function sendReviewResult(openid: string, drugName: string, status: string): Promise<void> {
  const token = await getAccessToken();
  const body: SubscribeMessageRequest = {
    touser: openid,
    template_id: 'REVIEW_TEMPLATE_ID',
    page: '/pages/prescription/index',       // 点击卡片跳转的页面
    data: {
      thing1: { value: drugName },           // 字段名 thing1 由模板决定
      phrase2: { value: status },            // 处方审核状态
    },
  };
  await fetch(`https://api.weixin.qq.com/cgi-bin/message/subscribe/send?access_token=${token}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}
```

两个设计点：

**为什么 access_token 要缓存**：微信的 `getAccessToken` 有**每日调用次数上限**（几千次），有效期约 2 小时。如果每次推送都重新拉一次 token，高频推送场景下很容易撞上频控。正确做法是**拉一次、缓存、提前 5 分钟刷新**。

**为什么模板字段名是 `thing1`、`phrase2` 这种**：订阅消息的模板字段不是随便起的，是你在公众平台**申请模板**时，模板 ID 对应的字段名就固定了（`thing`/`phrase`/`time`/`number` 等类型 + 序号）。发送时 `data` 里的 key 必须和模板的字段名**完全一致**，多了少了都不行。

> 💬 **面试官**：订阅消息和传统 App 推送有什么区别？为什么小程序不能做常驻推送？
>
> ✅ 标准答案：App 推送是「一次授权、常驻推送」，用户授权一次，App 就可以随时在后台推消息。订阅消息是「一次授权、一次推送」，用户要在触发场景下主动点击授权，授权一次只能推一次，用完了要重新授权。小程序不能做常驻推送，是因为微信的产品定位是「用完即走」，不愿意让小程序常驻后台、频繁打扰用户，订阅消息是这种克制哲学下的折中方案。
> 🎁 加分答案：补三个实现细节——一次性订阅和长期订阅的区别（长期订阅仅限特定服务类目）；`requestSubscribeMessage` 必须由用户点击触发，且 `success` 回调不能判断是否真授权，要看每个 templateId 返回的 `accept`/`reject`；服务端发送需要 `access_token`，要缓存并在过期前刷新，字段名必须和申请的模板严格一致。

🔧 **真实场景**：患者在处方助手里提交处方后，点「提交」的那一下，弹窗问「是否接收审核结果通知」。用户点「允许」，后端记下这次授权。医生审核通过后，后端调 `sendReviewResult` 推一条「您的处方审核已通过」。用户点卡片直接跳回 `/pages/prescription/index` 查看详情。下次再开新处方，还得再授权一次——这就是「一次授权一次推送」的真实体验。

---

## 🧩 开放能力速览：定位 / 卡券 / 客服 / 小程序码

除了支付、web-view、订阅消息这三条主线，微信还提供了大量开放能力。这一节是「广度」考点，不深挖，但要点到边界：

| 能力 | API / 入口 | 关键边界 | 医疗场景 |
|------|-----------|---------|---------|
| 地理位置 | `wx.getLocation` | 需在 `app.json` 声明 `permission`，且需用户授权；获取模糊位置可选 `getFuzzyLocation` | 附近药房、就近取药 |
| 卡包卡券 | `wx.addCard` | 需商户号申请卡券，先创建券再投放 | 复诊优惠券、满减券 |
| 客服消息 | `open-type="contact"` 按钮 | 需在小程序后台绑定客服人员 | 用药咨询入口 |
| 小程序码/太阳码 | `wx.getWXACodeUnlimit` / `getWXACode` | 服务端调用，需 access_token；数量有限制 | 医院线下诊室海报拉新 |

两个要点值得单独说：

**地理位置有「授权」和「声明」两层**。`wx.getLocation` 不仅要用户点授权，还要先在 `app.json` 里声明 `permission.scope.userLocation` 的用途说明，缺了声明，调用直接失败。而且现在获取**精确**定位需要用户授权，获取**模糊**位置（`getFuzzyLocation`）相对宽松——医疗场景里「附近药房」用模糊位置就够。

**小程序码是「拉新」的核心**。`wx.getWXACodeUnlimit` 可以携带 `scene` 参数（最多 32 个字符），生成一个带参数的小程序码。医院在诊室海报上印一个小程序码，用户扫进来，`onLoad` 里解析 `scene` 就知道「用户是从哪个诊室来的」，从而做渠道归因和定向内容。

> 💬 **面试官**：小程序有哪些开放能力？各需要注意什么？
>
> ✅ 标准答案：至少说四类——地理位置（`wx.getLocation`，需 app.json 声明 + 用户授权）、卡包卡券（商户号申请）、客服消息（`open-type="contact"`，后台绑定客服）、小程序码（`getWXACodeUnlimit` 带 scene 参数，用于线下拉新）。
> 🎁 加分答案：能说出边界细节——精确定位需授权、模糊定位相对宽松；小程序码的 `scene` 参数最多 32 字符，扫进来在 `onLoad` 解析做渠道归因。这比单纯罗列 API 名更显「真用过」。

---

## 🧪 动手验证：三个实验

### 实验一：支付沙箱走通完整链路

用微信支付的**沙箱环境**（或官方「仿真测试系统」）走一遍「创建订单 → 统一下单 → 前端调起支付 → 后端接收回调」。重点不是「支付成功」，而是**观察回调验签的实现**：

```bash
# 手动伪造一个回调 POST，验证验签能拦下来
curl -X POST https://api.rx-assistant.com/pay/notify \
  -H "Content-Type: application/json" \
  -d '{"id":"fake","out_trade_no":"P20260512001","trade_state":"SUCCESS","amount":{"total":100}}'
```

| 预期结果 |
|---------|
| 返回 401「签名校验失败」，订单状态**不变** |

再构造一个「重复回调」，验证幂等：同一个合法通知连续发两次，第二次直接返回「已处理」，不重复触发下游。

### 实验二：web-view 双向 postMessage

用 `web-view` 嵌入一个自己的 H5 页面，H5 里放一个按钮，点击后 `wx.miniProgram.postMessage` 发一条消息。观察：**消息不会立刻到**，等你返回（web-view 销毁）时，`bindmessage` 才一次性收到。

### 实验三：订阅消息从授权到推送

在开发者工具里模拟 `requestSubscribeMessage` 弹窗，分别选「允许」和「拒绝」，打印返回对象，验证 `success` 回调无法区分、只能看每个 templateId 的值。再走一遍后端 `sendReviewResult`，观察服务通知送达。

---

## 💡 一张图总结（面试速记）

| 知识点 | 一句话结论 | 高频问法 |
|--------|-----------|---------|
| 统一下单流程 | 前端提交订单 → 后端统一下单拿 prepay_id → 二次签名 → 前端 requestPayment → 回调 | 完整流程与前后端边界 |
| prepay_id | 预支付会话标识，约 2 小时有效，拿到 ≠ 支付成功 | prepay_id 是什么 |
| 二次签名 | paySign 是后端对调起参数重算的签名，前端原样透传 | 前端五个参数从哪来 |
| V2 vs V3 | V2 对称密钥 MD5/HMAC，V3 RSA 非对称 + AES-GCM | 两个版本什么区别 |
| 金额单位 | 以「分」为单位，避免浮点误差 | 金额为什么不用元 |
| 回调验签 | 回调地址公开，必须验签防伪造「支付成功」 | 为什么不验签会资损 |
| 回调幂等 | 微信会重试回调，用通知 ID 去重，状态机单向流转 | 重复回调怎么办 |
| web-view | 受限 WebView，H5 独立环境，JS-SDK 桥接 | H5 和小程序怎么通信 |
| postMessage | 单向，攒到分享/返回/销毁时一次性触发 | postMessage 为什么不是实时 |
| 订阅消息 | 一次授权一次推送，无常驻 Push | 和 App 推送什么区别 |
| access_token | 发送订阅消息需 access_token，缓存并提前刷新 | 为什么要缓存 token |
| 开放能力 | 定位/卡券/客服/小程序码，各有授权与声明边界 | 小程序有哪些开放能力 |

十二个知识点，十二个高频问法。真正拉开差距的，是能讲清中间那几处「为什么会踩坑」——比如 `paySign` 必须原样透传、回调验签和幂等是两件事、`postMessage` 的触发时机、`requestSubscribeMessage` 的 success 回调判断不了真授权。

---

## 📝 留个问题

微信回调在「网络抖动」下可能出现这种情况：**回调到达时，你的数据库正在重启，处理失败返回了非成功应答**，于是微信按 15 秒、15 秒、30 秒……一直重试，持续几分钟。

请你设计一套完整的幂等与兜底方案。可以考虑的方向：通知 ID 去重的登记表放哪（和订单同库还是独立的账务库，为什么）、数据库重启期间的回调怎么不丢、主动查单接口应该多久轮询一次、以及「回调成功但下游发订阅消息失败」时怎么保证最终一致。

评论区聊聊你的方案。

---

## 参考资料

- 微信支付官方文档《JSAPI 下单》：https://pay.weixin.qq.com/doc/v3/merchant/4012791554
- 微信支付官方文档《开发指引_小程序支付》：https://pay.weixin.qq.com/doc/v3/merchant/4012791911
- 微信支付官方文档《回调通知验签规则》：https://pay.weixin.qq.com/doc/v3/merchant/4013053249
- 微信官方文档《web-view》：https://developers.weixin.qq.com/miniprogram/dev/component/web-view.html
- 微信官方文档《订阅消息》：https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/subscribe-message.html
- 微信官方文档《wx.requestSubscribeMessage》：https://developers.weixin.qq.com/miniprogram/dev/api/open-api/subscribe-message/wx.requestSubscribeMessage.html
- 微信官方文档《小程序码》：https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/qr-code.html
- 跨系列指引：订单系统、账务对账等通用后端设计见《09 Node.js 全栈》系列

## 图片来源

- 图一：微信支付统一下单全链路时序图，本文原创绘制
- 图二：支付回调验签与幂等处理流程，本文原创绘制
- 图三：订阅消息从授权到推送流程，本文原创绘制
- 图四：web-view 小程序与 H5 通信示意，本文原创绘制

---

> 🔖 这是「泛客户端：微信小程序系列」的第 8 篇。上一篇：《登录鉴权与安全：wx.login 授权流程 / openid 与 unionid / 数据签名校验》；下一篇预告：《性能优化实战：分包加载 / 预下载 / 长列表虚拟化 / 首屏优化》
