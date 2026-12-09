# 小程序生命周期与路由栈：App/Page/Component 三级生命周期 + 页面栈管理（面试收藏级）

> **副标题**：三级生命周期不是要死记的 API 列表，而是"应用-页面-组件"三个粒度各自的生存周期

> 面试官把问题递过来：「onLoad 和 onShow 有什么区别？」你心里有底——这两个东西你天天写，闭着眼都能背出定义。于是你开始背：「onLoad 是页面加载时触发，onShow 是页面显示时触发，onReady 是首次渲染完成……」背到一半，面试官打断你：「别背了。我问你，一个用户从列表页点进详情页，看完又返回，这中间 onLoad 和 onShow 各自触发了几次？把刷新逻辑放在哪个里面才不会重复请求？」你卡住了。

这就是这一章最要命的误区：**生命周期函数不是拿来背的 API 清单，而是「应用-页面-组件」三个粒度的生存周期**。背得再熟，一旦被追问「什么时候触发、触发几次、放错会怎样」，立刻露馅。

---

## 🎯 这篇文章解决什么问题

从写小程序第一天起，你八成踩过这三个坑：

- 处方详情页从列表页跳进去又返回，以为数据会自动刷新，结果页面还是老数据——因为刷新逻辑被你放在了只执行一次的 `onLoad` 里。
- 医疗问诊流程「问诊 → 开方 → 支付 → 结果」四步，一路 `wx.navigateTo` 往里 push，用户多来几轮就报「页面栈溢出」——因为你不清楚页面栈只有 10 层。
- 想在用户「切后台再切回来」时刷新登录态，却发现 `onLaunch` 只跑了一次，后面再也不触发——因为冷启动和热启动根本不是一回事。

这三个坑，分别对应本文要讲清的三件事：

- **三级生命周期各自管什么**：App 管「应用」、Page 管「页面」、Component 管「组件」，三套钩子，各司其职。
- **什么时候触发、触发几次**：尤其要分清 `onLoad`（一次性）和 `onShow`（每次可见）的本质区别。
- **四种路由 API 对页面栈的影响**：`navigateTo` / `redirectTo` / `reLaunch` / `switchTab` 各自的栈操作，以及 10 层天花板从哪来。

读完后你应该能答：三级生命周期的完整触发顺序、onLoad 和 onShow 到底该放什么逻辑、一次页面跳转时新旧两个页面的生命周期怎么走、以及怎么用路由 API 给一个多步骤流程设计「不堆积」的页面栈。既讲原理，也讲面试怎么答。

---

## 🧭 先建立坐标系：三个粒度、两套钩子、一条顺序链

在逐个拆解之前，先给「三级生命周期」一个全局图景。很多人背了一堆函数名，却从没想过一个问题：**为什么要有「三级」？**

答案很简单——因为小程序里有三个不同粒度的「东西」在各自经历生老病死：

- **应用（App）**：整个小程序从启动到被销毁，这是最大的粒度。它只活一次。
- **页面（Page）**：从被创建、被看见、被盖住、到被销毁，这是中等粒度。它会经历多次。
- **组件（Component）**：从实例创建、挂进节点树、到被移除，这是最细的粒度。它可能频繁地生生死死。

这三个粒度各有**一套独立的生命周期钩子**，互不相干。下面这张图画出了 App 与 Page 之间的「嵌套」关系——应用生命周期是外壳，里面包裹着一个个页面的生命周期。

![小程序应用生命周期与页面生命周期的嵌套关系：外层是 App 的 onLaunch/onShow/onHide，内层依次是多个页面的 onLoad/onShow/onReady/onHide/onUnload，页面生命周期被包含在应用生命周期之中](https://www.arryblog.com/assets/img/image-20230410013732508.56c5a357.png)

▲ 图：应用生命周期与页面生命周期的嵌套关系——App 是外壳，多个页面在它内部依次经历各自的 onLoad 到 onUnload。

看这张图时记住一个词：**嵌套**。App 的钩子包着 Page 的钩子，Page 的钩子又「嵌」着 Component 的钩子。这个嵌套关系，直接决定了下面这条面试高频的触发顺序。

### 一条必须背下来的触发顺序链

小程序**冷启动**（从没打开过，从桌面点开）时，三级生命周期按这个顺序依次触发：

```
App.onLaunch → App.onShow → Page.onLoad → Component.created → Component.attached → Page.onShow → Component.ready → Page.onReady
```

先别急着背。把它拆开，能看出两个关键规律：

- **App 最先「出生」，Page 最后「ready」**：应用先 onLaunch/onShow，页面再 onLoad，页面里的组件在页面实例创建之后才开始 created → attached，最后组件先 ready、页面才 onReady。粒度从大到小、依次准备完毕。
- **组件的钩子「嵌」在页面的钩子之间**：`created`/`attached` 嵌在「页面 onLoad 与 onShow 之间」，`ready` 嵌在「页面 onShow 与 onReady 之间」。组件是页面身体里更细的零件——页面的每一步都要等组件把属于它的那一部分做完。

理解了「嵌套」，这条顺序链就不是死记硬背，而是顺着「谁先出生、谁先准备完毕」的自然逻辑推出来的。

> 💬 **面试官**：小程序冷启动时，App/Page/Component 三级生命周期的触发顺序是什么？
>
> ✅ **标准答案**：`App.onLaunch → App.onShow → Page.onLoad → Component.created → Component.attached → Page.onShow → Component.ready → Page.onReady`。应用先启动，页面实例随后创建，页面里的组件在页面可见前完成挂载，最后组件完成布局、页面完成首次渲染。
> 🎁 **加分答案**：不要只背顺序，补一句「**三者的关系是嵌套的**——App 的钩子包着 Page 的钩子，组件的 created/attached 嵌在页面 onLoad 与 onShow 之间、ready 嵌在 onShow 与 onReady 之间。所以顺序的本质是『粒度从大到小依次出生、依次准备完毕』，理解了嵌套关系，顺序自然就记住了」。这说明你不是死记结论，是理解运行时的。

下面把三级逐个拆开，看每一级内部到底发生了什么。

---

## 📱 App 生命周期：一个「应用」的生老病死

App 是小程序最大的粒度，它的生命周期回答了「这个小程序整体处于什么状态」。核心回调只有四个：

- **`onLaunch`**：小程序初始化时触发，**全局只触发一次**。适合做登录态检查、拉取全局配置这类「整个应用只需要做一次」的事。
- **`onShow`**：小程序切到前台时触发。注意——**冷启动和热启动都会触发它**。
- **`onHide`**：小程序切到后台时触发，和 `onShow` 成对出现。
- **`onError`**：小程序发生脚本错误或 API 调用失败时触发，是全局异常捕获的兜底口。

这里最容易搞混的，是 `onLaunch` 和 `onShow` 在「冷启动 / 热启动 / 切后台切前台」三种场景下的表现差异。先厘清三个概念：

- **冷启动**：用户第一次打开小程序，或小程序被微信回收后再打开。此时 `onLaunch` 和 `onShow` **都会**触发。
- **热启动**：小程序已经被打开过、退到了后台（没被回收），用户从最近使用列表里把它切回来。此时**只有 `onShow` 触发，`onLaunch` 不会再触发**。
- **切后台 / 切前台**：小程序运行中，用户切到微信聊天再切回来。切后台触发 `onHide`，切回来触发 `onShow`。

这里要补一个官方口径的量化边界，否则「冷/热」的区分还是模糊的：小程序退到后台后，**约 5 秒后挂起逻辑层、约 5 分钟没回前台就会被微信回收**。所以「冷启动 vs 热启动」的本质分界，就是「小程序有没有被回收」——**没被回收，切回来就是热启动（只有 onShow）；被回收了，再打开就是冷启动（onLaunch + onShow 都来）**。

看出规律了吗？**`onShow` 是三种场景的「交集」**——无论冷启动、热启动还是切前台，只要「小程序重新可见」，`onShow` 必触发。而 `onLaunch` 是「一次性」的，只在冷启动时来一次。

再补一个 `onShow` 常被忽略的细节：**它带一个 `options` 参数，其中 `scene` 是「场景值」**，标记用户这次是从哪进来的——从微信聊天下拉、从扫二维码、从小程序码、还是从别人的分享卡片。医疗场景里「扫医院海报上的处方二维码」进入的就是 `scene: 1011`。判断入口来源、做不同的初始化，都该放在 `onShow` 里读 `scene`，而不是 `onLaunch`——因为 `onLaunch` 只在冷启动跑一次，用户扫不同二维码进来时不会再触发。

下面这张图就是 App 生命周期在前台/后台之间流转的状态图：

![小程序 App 生命周期的状态流转图：从冷启动经 onLaunch 进入前台触发 onShow，切后台触发 onHide，再切回前台又触发 onShow，如此循环，onLaunch 只在最开始的冷启动时出现一次](https://p3-juejin.byteimg.com/tos-cn-i-k3u1fbpfcp/a4a9464c7ee34c28b91a4635d03364db~tplv-k3u1fbpfcp-jj-mark:3024:0:0:0:q75.awebp)

▲ 图：App 生命周期状态流转——onLaunch 只在冷启动出现一次，onShow/onHide 则在前台与后台之间反复成对触发。

这里还要接上一篇《双线程模型》埋下的一个伏笔：**小程序切后台约 5 秒后，微信会挂起逻辑层的 JS 线程**。所以 `onHide` 里要做的是「清理」——停掉正在跑的倒计时、取消没完成的定时器，别让它们在挂起前的这段时间里抢占前台资源。

🔧 **医疗场景落地**：在 `onLaunch` 里做两件事——检查本地登录态是否过期，以及拉取一份全局配置（比如处方审核状态、药品目录版本号）。这两件事都是「整个应用只需要一次」的，放 `onLaunch` 正合适；而如果用户切后台太久、登录态可能被服务端失效，那就在 `onShow` 里再补一次轻量的登录态校验——因为 `onShow` 是「每次回前台都会跑」的，正好覆盖「切回来」这个时机。

> 💬 **面试官**：onLaunch 和 onShow 有什么区别？各自适合放什么逻辑？
>
> ✅ **标准答案**：`onLaunch` 全局只触发一次，只在冷启动时执行，适合放一次性初始化——登录态检查、全局配置拉取；`onShow` 每次小程序切到前台都会触发（冷启动、热启动、切前台都算），适合放「每次回前台都需要刷新」的逻辑。
> 🎁 **加分答案**：补一句「**onShow 是三种场景的交集**，所以凡是『切回来要重新校验』的逻辑——比如登录态过期校验、版本升级提示——都该放 onShow 而不是 onLaunch。放错到 onLaunch 的典型后果是：用户切后台再切回来，你期待的校验根本没执行」。

---

## 📄 Page 生命周期：onLoad 和 onShow 的「一次性 vs 每次」之争

Page 是全文的重头戏。页面生命周期的完整链路是：

```
onLoad → onShow → onReady → onHide → onUnload
```

五个回调，逐个讲清「什么时候触发、触发几次、适合做什么」：

- **`onLoad`**：页面加载时触发，**一个页面只触发一次**。在这里可以拿到路由参数 `query`，适合做一次性初始化（解析参数、发首屏请求）。
- **`onShow`**：页面每次**重新可见**时触发，**会触发多次**。适合刷新「可能已经过期」的状态。
- **`onReady`**：页面**首次渲染完成**时触发，一个页面只触发一次。此时页面节点已就绪，可以安全地做节点测量、动画初始化。
- **`onHide`**：页面被覆盖或切后台时触发。页面没销毁，只是「看不见了」。
- **`onUnload`**：页面销毁时触发，一个页面只触发一次。适合清理定时器、取消未完成请求，防止内存泄漏。

除了这 5 个「生命周期」回调，Page 还有一组**页面级事件回调**，它们同样挂在 Page 构造器里、面试也常被顺带问一句，这里一并列全（都属于「事件」而非「生命周期」，别混为一谈）：

- **`onPullDownRefresh`**：用户下拉刷新时触发，需在 json 里开启 `enablePullDownRefresh`，刷新完记得 `wx.stopPullDownRefresh()`。
- **`onReachBottom`**：页面滚动到底部时触发，长列表「触底加载更多」就放这里。
- **`onPageScroll`**：页面滚动时触发，高频回调，别在这里做重逻辑（这点第 03 篇讲 setData 性能时会再展开）。
- **`onShareAppMessage`**：用户点右上角「转发」时触发，必须返回 `{ title, path }` 才能自定义分享卡片。医疗场景里「分享处方详情给家人」就靠它。
- **`onTabItemTap`**：tabBar 页被点击时触发（仅 tabBar 页有效），想拦截「用户重复点当前 tab 刷新」时用。

下面这张流程图把这五个回调的触发关系画得很清楚：

![小程序页面生命周期流程图：页面从 onLoad 开始，经 onShow、onReady 进入可交互状态，切后台或被覆盖时触发 onHide，返回时再次 onShow，最终销毁时触发 onUnload，其中 onShow 与 onHide 会随可见状态反复成对触发](https://p3-juejin.byteimg.com/tos-cn-i-k3u1fbpfcp/f09759206f754c898cfebb14a56ecaac~tplv-k3u1fbpfcp-jj-mark:3024:0:0:0:q75.awebp)

▲ 图：页面生命周期流程——onLoad、onReady、onUnload 各只执行一次，onShow 与 onHide 随页面可见状态反复成对触发。

### onLoad vs onShow：这一章的「题眼」

五个回调里，`onLoad` 和 `onShow` 的区别是**面试必考、实战必踩**的题眼。一句话概括：

- **`onLoad` = 一次性初始化**：只跑一次，能拿路由参数。
- **`onShow` = 每次刷新**：每次页面重新可见都跑，适合刷新可能过期的状态。

搞混这两个，会写出两种经典 bug。回到开头那个处方详情页的场景：

- **把刷新逻辑放 `onLoad`**：用户从详情页跳去「支付页」付款，付完 `navigateBack` 返回详情页——此时详情页还活在页面栈里，返回走的是 `onShow` 而不是 `onLoad`。如果你把「重新拉支付状态」的逻辑放在 `onLoad`，返回时它根本不会执行，页面上还是旧的「待支付」状态，**不刷新**。
- **把一次性初始化也塞进 `onShow`**：反过来，`onShow` 每次可见都跑，如果你把「发首屏请求」也放这里，用户每次从详情页切去别处再回来，都会**重复发一次请求**，既浪费流量又可能闪屏。

正确的写法，是各归其位。下面这段代码就是标准姿势（注意 `onLoad`、`onShow`、`onUnload` 三个钩子各司其职）：

```typescript
Page({
  data: { prescriptionId: '', payStatus: '待支付' as string },

  // 自定义实例字段：页面销毁时用来清理的定时器句柄
  pollingTimer: null as ReturnType<typeof setInterval> | null,

  onLoad(query: Record<string, string>) {
    // 仅执行一次：解析路由参数，做一次性初始化
    this.setData({ prescriptionId: query.id });
  },

  onShow() {
    // 每次页面重新可见都执行：适合刷新可能已过期的状态（如支付后返回、切后台再切回）
    this.refreshPayStatus();
  },

  onReady() {
    // 首次渲染完成，节点已就绪：可以安全地做节点测量
    this.pollingTimer = setInterval(() => this.refreshPayStatus(), 3000);
  },

  onUnload() {
    // 页面销毁：清理定时器/取消未完成请求，避免内存泄漏
    if (this.pollingTimer) clearInterval(this.pollingTimer);
  },

  // 页面级事件回调：长列表触底加载更多
  onReachBottom() {
    this.loadMore();
  },

  // 页面级事件回调：自定义分享卡片（分享处方详情给家人）
  onShareAppMessage() {
    return { title: '我的处方详情', path: `/pages/prescription/index?id=${this.data.prescriptionId}` };
  },

  refreshPayStatus() {
    // 拉取最新支付状态并回填（真实项目里这里是一段网络请求）
    // this.setData({ payStatus: await fetchPayStatus(this.data.prescriptionId) });
  },

  loadMore() {
    // 加载下一页数据
  },
});
```

这里补一个很多教程漏掉的点：`onReady` 和 `onShow` 的区别。`onShow` 在「可见」时触发，此时**节点还没渲染完**；`onReady` 在「首次渲染完成」时触发，此时节点已经就绪。所以凡是「要量节点尺寸、要初始化动画」的操作，放 `onReady` 而不是 `onShow`——放 `onShow` 里查节点，可能拿到的是还没渲染好的尺寸。

> 💬 **面试官**：onLoad 和 onShow 的区别是什么？各自适合放什么逻辑？
>
> ✅ **标准答案**：`onLoad` 一个页面只触发一次，能拿到路由参数，适合放一次性初始化；`onShow` 每次页面重新可见都触发，适合放「刷新可能过期的状态」。一句话：**onLoad 管「一次」，onShow 管「每次」**。
> 🎁 **加分答案**：主动把 bug 场景讲出来——「把刷新逻辑放 onLoad，会导致返回后数据不刷新；把一次性初始化放 onShow，会导致每次可见都重复请求。判断标准就一条：**这个逻辑是不是『每次回来看都得是最新的』？是就放 onShow，不是就放 onLoad**」。能说出「怎么放、放错会怎样」，比背定义值钱得多。

---

## 🧩 Component 生命周期：为什么组件不自动响应页面的 onShow

组件是比页面更细的粒度，它的生命周期自然也更细。五个钩子：

- **`created`**：组件实例刚刚创建，但还没挂进页面节点树。此时还不能用 `setData`——因为实例的 `data` 还没完成初始化、组件也还没挂载，这时候调 `setData` 既没有意义、也拿不到正确的状态。
- **`attached`**：组件实例被加入页面节点树，组件「上场」了。可以做依赖节点树的操作。
- **`ready`**：组件首次布局完成，可以测量组件自身的节点尺寸。
- **`moved`**：组件在节点树里的位置发生改变时触发（比如列表里被移动了位置）。
- **`detached`**：组件实例从节点树移除，组件「退场」了。适合清理资源。

如果你有 Web 或 Vue 经验，可以做一个粗略对照来帮助理解：`created` 类似「实例刚 new 出来」、`attached` 类似「挂载到 DOM」、`ready` 类似「首次渲染完成」、`detached` 类似「从 DOM 卸载」。但别强行一一对应——小程序的组件生命周期是独立的一套，语义和触发时机有自己的规矩。

### 关键辨析：组件不会自动响应页面的 onShow

这是组件生命周期里最反直觉、也最常被考的一点：

**组件的生命周期和页面的生命周期，是两套完全独立的钩子。** 页面触发 `onShow`/`onHide` 时，页面里的组件**不会**自动收到任何通知。组件的 `attached`/`detached` 关心的是「自己有没有被挂进节点树」，而页面的 `onShow`/`onHide` 关心的是「页面本身可见不可见」——这两件事不是一回事。

那如果组件确实需要「页面显示时做点什么」（比如页面每次出现，组件里的轮播图都要重新开始轮播），怎么办？答案是用 **`pageLifetimes`** 显式监听：

```typescript
Component({
  data: { bannerIndex: 0 },

  lifetimes: {
    // 组件自身生命周期：关心自己有没有被挂载
    attached() {
      // 组件第一次挂进节点树：此时可以安全地读取 properties、初始化内部状态
      this.initBanner();
    },
    detached() {
      // 组件从节点树移除：清理内部定时器
      this.stopBanner();
    },
  },

  pageLifetimes: {
    // 显式监听所在页面的生命周期：页面每次 show 时才触发，组件生命周期不会自动替你响应
    show() {
      // 页面每次重新可见，重启轮播：用户切走又切回，轮播图重新开始滚
      this.startBanner();
    },
    hide() {
      // 页面被盖住或切后台：暂停轮播，省掉无意义的动画
      this.stopBanner();
    },
  },

  methods: {
    initBanner() { /* 初始化轮播数据 */ },
    startBanner() { /* 开始轮播定时器 */ },
    stopBanner() { /* 停止轮播定时器 */ },
  },
});
```

这里再补一个实战经验：**组件生命周期有两种写法**。老写法是直接把 `attached`、`detached` 写在构造器顶层（和 `data`、`methods` 平级），新写法是收进 `lifetimes` 字段里。老写法现在仍兼容，但和 `pageLifetimes` 并排时容易让人分不清「哪些是组件自己的、哪些是页面的」——**统一收进 `lifetimes` 和 `pageLifetimes` 两个字段，可读性更好**，这也是官方推荐的方向。另外要注意：**如果同一个钩子两种写法都写了，`lifetimes` 里的新写法优先级更高**，顶层的老写法会被忽略，别以为会执行两次。

`pageLifetimes` 里有三个回调：`show`（页面显示）、`hide`（页面隐藏）、`resize`（页面尺寸变化）。最常用的是 `show`——它解决的就是「组件想在页面每次出现时干活」这个需求。

🔧 **实践验证**：自己建一个自定义组件，同时打印 `lifetimes.attached` 和 `pageLifetimes.show`。你会观察到：页面第一次进来，两个都会触发；但用户切去别的页面再切回来，**只有 `pageLifetimes.show` 触发，`attached` 不再触发**——因为组件始终挂在节点树上没被移除，只是所在页面「重新可见」了。这个实验一次就能让你彻底分清「组件自己的生命周期」和「页面生命周期」两套东西。

> 💬 **面试官**：组件的生命周期和页面的生命周期是什么关系？组件会自动响应页面的 onShow 吗？
>
> ✅ **标准答案**：不会。组件生命周期（created/attached/ready/moved/detached）和页面生命周期（onLoad/onShow 等）是**两套独立的钩子**，组件关心的是「自己有没有挂进节点树」，页面关心的是「页面本身可见不可见」。组件要响应页面的显示/隐藏，必须通过 `pageLifetimes` 里的 `show`/`hide` 显式监听。
> 🎁 **加分答案**：补一个辨析——「`attached` 只在组件第一次挂载时触发一次，`pageLifetimes.show` 在页面每次重新显示时都触发。所以**『页面切走再切回来』这种场景，只有 pageLifetimes.show 会再次触发，attached 不会**。能分清楚这个，就说明你真的理解了这两套钩子各自的触发时机」。

---

## 🗺️ 页面栈：四种路由 API 的栈操作与 10 层天花板

讲完「生命周期」，转到本文的另一半主题——「路由栈」。这两者其实是一体两面：页面栈管理「哪些页面活着」，生命周期决定「活着的页面处于什么状态」。

小程序维护一个类似浏览器 history 的**页面栈**：你每跳转一个页面，它就像压栈一样「push」进去；返回时「pop」出来。栈底是首页，栈顶是当前页。

但它和浏览器 history 有一个关键区别：**小程序页面栈有硬上限——最多 10 层**。为什么是 10 层？上一篇《双线程模型》讲过：**每个页面对应一个独立的 WebView 实例，而 WebView 是出了名的内存大户**。栈越深，存活的 WebView 越多，内存开销越大。10 层这个数字，本质是微信在「多页面体验」和「内存占用」之间划的一条安全线。

下面这张图画的正是页面栈的「分层」结构——每一层就是一个页面，栈顶是用户当前看到的页面：

![小程序页面栈分层示意：从栈底的首页到栈顶的当前页，每一层对应一个页面实例，navigateTo 会把新页面压到栈顶，navigateBack 则把栈顶页面弹出](https://github-imglib-1255459943.cos.ap-chengdu.myqcloud.com/wxapp-navigate-1.png)

▲ 图：小程序页面栈分层示意——每个页面实例占一层，栈顶是当前可见页，路由跳转本质是对这个栈做 push 或 pop 操作。

理解了「页面栈是一个栈」，四种路由 API 的区别就一目了然了——它们的区别，全在于**对这个栈做了什么操作**：

- **`wx.navigateTo`**：**push 入栈**。保留当前页，把新页面压到栈顶。栈深度 +1。这是唯一会让栈「越叠越高」的 API，也是撞上 10 层天花板的元凶。
- **`wx.redirectTo`**：**替换当前页**。当前页出栈，新页面入栈，栈深度**不变**。相当于「原地换人」，不让中间步骤堆积。
- **`wx.reLaunch`**：**清空整个栈**，只留新页面一个。栈被重置成「只有一层」。适合流程走完后的收尾。
- **`wx.switchTab`**：**切换 tabBar 页面**。tabBar 页同样位于页面栈中，但切换时会**关闭所有非 tabBar 页面**——页面栈被重置成只剩 tabBar 页，所以切 tab 不会像 navigateTo 那样一层层堆栈。

用栈的视角看，四种 API 可以这样记：`navigateTo` 是「往上加一层」，`redirectTo` 是「换掉最上面那层」，`reLaunch` 是「把整摞书推倒只留一本」，`switchTab` 是「跳到书架上另一本常驻的书」。

### tabBar 页面：栈里「切不走」的常驻页

前面讲 `switchTab` 时留了个引子——它会「关闭所有**非 tabBar** 页面」。为什么偏偏是「非 tabBar」？因为 **tabBar 页和普通页面在页面栈里的「地位」根本不同：tabBar 页一旦创建，就一直常驻在栈里，不会因切走而被销毁**。这体现在两个行为上：

- **切走不销毁**：从 tabBar 页 `navigateTo` 到普通页，tabBar 页只是被盖住（触发 onHide），实例还在；`switchTab` 切到另一个 tab，被切走的那个 tab 页同样只是 onHide，不会被 onUnload。
- **切回走 onShow 不走 onLoad**：只要这个 tabBar 页没被销毁过，无论切走、切回多少次，它走的都是 `onShow`。它的 `data`、滚动位置、已输入的表单内容全都还保留着——很多人发现「切了个 tab 再切回来，页面状态还在」，根因就在这。

这两点合起来，就是「常驻」的完整含义：**tabBar 页从第一次创建起就一直在栈里，直到小程序退出或被人为销毁**。也正是这个「常驻」地位，让 `switchTab` 的清栈结果和 `reLaunch` 变得不一样——具体不一样在哪，留给文末「留个问题」让你自己想。

### 医疗问诊流程的页面栈规划

理解了栈操作，就能设计出「不堆积」的多步骤流程。医疗问诊「问诊 → 开方 → 支付 → 结果」四步，如果每一步都用 `navigateTo` 一路 push，栈会堆成：首页 → 问诊 → 开方 → 支付 → 结果，用户回退时还得一层层退回去，体验混乱，多来几轮还容易撞 10 层上限。

正确做法是「中间步骤替换、收尾清空链路」：

```typescript
// 问诊流程页面栈规划：用 redirectTo 避免中间步骤堆积
// 初始栈：[首页]（深度 1）
wx.navigateTo({ url: '/pages/consult/index' });       // 问诊页 push 入栈：栈 = [首页, 问诊]（深度 2）
wx.redirectTo({ url: '/pages/prescription/index' });  // 开方页替换问诊页：栈 = [首页, 开方]（深度仍 2，问诊页已被 onUnload 销毁）
wx.redirectTo({ url: '/pages/payment/index' });       // 支付页替换开方页：栈 = [首页, 支付]（深度仍 2，开方页已被 onUnload 销毁）
wx.reLaunch({ url: '/pages/result/index' });          // 结果页清空整个栈：栈 = [结果]（深度 1，首页也被销毁，只剩结果页一个）
```

这段代码的精髓在中间两行的 `redirectTo` 和最后一行 `reLaunch`。中间用 `redirectTo`，让「问诊 → 开方 → 支付」三个步骤始终只占「首页之上的一层」——用户走完一步，上一步就被替换掉了，栈永远不会因为流程变长而越堆越高。最后用 `reLaunch`，支付完成进入结果页时，把整条「问诊 → 开方 → 支付」链路连同首页一起清空。这样用户点返回，不会再回到已经「走完了」的开方页或支付页——**已完成的历史步骤不应该还留在栈里等着用户回退**。

再补三个容易被忽略的细节：

- **`wx.navigateBack(delta)`**：返回上一页或上 N 页（`delta` 指定回退层数）。它是 `navigateTo` 的逆操作，把栈顶弹出。
- **`navigateTo` 不能跳 tabBar 页面**：想切 tabBar 页，必须用 `switchTab`。反过来，从 tabBar 页跳到普通页，用 `navigateTo` 或 `reLaunch` 都行。
- **`switchTab` 不能带参数**：它不接受 `url` 里拼 query 参数。tabBar 页之间的数据传递，得靠全局数据或 Storage。

> 💬 **面试官**：navigateTo / redirectTo / reLaunch / switchTab 对页面栈的影响分别是什么？页面栈最大深度是多少，超出会怎样？
>
> ✅ **标准答案**：`navigateTo` 保留当前页、新页入栈，深度 +1；`redirectTo` 替换当前页，深度不变；`reLaunch` 清空整个栈只留新页；`switchTab` 切换 tabBar 页，会清空当前非 tabBar 页面。页面栈最大深度 10 层，超出后 `navigateTo` 会走 fail 回调并报错（新页面跳不进去）。
> 🎁 **加分答案**：把「为什么是 10 层」讲出来——「**每个页面是一个独立的 WebView 实例，栈越深 WebView 越多、内存越大，10 层是微信在体验和内存之间划的线**。所以在多步骤流程里，中间步骤要用 redirectTo 替换、流程收尾要用 reLaunch 清链路，避免一路 navigateTo 把栈堆满」。

---

## 🔬 页面栈与生命周期的联动：跳转时到底发生了什么

生命周期和页面栈这两条线，最后要在「跳转」这个动作上汇合。这是本文主题的收束，也是面试官最爱追问的一层：**跳转一个页面，新旧两个页面的生命周期分别怎么走？**

把前面学到的「栈操作」和「生命周期」拼起来，一次 `navigateTo` 会依次触发：

- 当前页（栈顶下面的那一层）触发 `onHide`——它没被销毁，只是被新页面盖住了。
- 新页面触发 `onLoad` → `onShow` → `onReady`——它被创建、可见、渲染完成。

一次 `navigateBack` 返回时，方向反过来：

- 当前页触发 `onUnload`——它被弹出栈，销毁了。
- 前一页触发 `onShow`——它重新露出来，可见了。

注意这个对应关系里藏着一个重要结论：**「返回」时，前一个页面走的是 `onShow`，不是 `onLoad`**。因为前一个页面一直活在栈里（只是之前被 `onHide` 了），返回时它「复活」，触发的是「每次可见」的 `onShow`。

这正是第 3 章反复强调「把刷新逻辑放 onShow」的深层原因——**只有放 onShow，才能在「返回」这个动作发生时重新刷数据**。放 onLoad 的话，返回时它根本不会执行。

### getCurrentPages：直接拿到页面栈

小程序提供了一个 API `wx.getCurrentPages()`，返回当前页面栈的数组，栈底在下标 0，栈顶在最后。它在两个场景里特别有用：

- **跨页传值**：下一页想「回传」数据给上一页，可以在跳转前用 `getCurrentPages()` 拿到上一页实例，调用它的方法或直接改它的 data。
- **返回刷新**：返回前标记「需要刷新」，上一页在 `onShow` 里读这个标记，决定要不要重新拉数据。

```typescript
// 在支付结果页确认后，通知上一页「需要刷新」
const pages = getCurrentPages();               // 页面栈数组
const prevPage = pages[pages.length - 2];      // 栈顶前一层，即上一页
prevPage.setData({ needRefresh: true });       // 标记需要刷新
wx.navigateBack();                             // 返回，上一页 onShow 里读标记刷新
```

```typescript
// 上一页（处方列表页）在 onShow 里消费这个标记
Page({
  data: { needRefresh: false },

  onShow() {
    if (this.data.needRefresh) {
      this.setData({ needRefresh: false });   // 消费标记，防止下次 onShow 又重复刷新
      this.fetchList();                        // 重新拉列表
    }
  },
});
```

不过这里要点破一个**工程上的灰区**：`getCurrentPages()` 直接改上一页的 `data`，本质是「跨页直接操作别的页面实例」——上一页的内部结构一变（字段改名、逻辑重构），这一页就静默失效，而且这种耦合很难被静态检查发现。**官方更推荐的方式是 `EventChannel`**：`navigateTo` 时通过 `events` 参数建立一个专属通道，下一页通过 `getOpenerEventChannel()` 主动向上一页派发事件，上一页注册监听——数据流是显式的、单向的，不碰对方的 `data`：

```typescript
// 上一页（处方列表页）：跳转时建通道，监听下一页派发的事件
wx.navigateTo({
  url: '/pages/payment/result',
  events: {
    // 下一页派发 'paid' 事件时触发：拿到回传数据并刷新
    paid(data: { orderId: string }) {
      this.fetchList();
    },
  },
});

// 下一页（支付结果页）：通过 EventChannel 向上页派发事件，而不是直接改上页 data
const eventChannel = this.getOpenerEventChannel();
eventChannel.emit('paid', { orderId: this.data.orderId });
wx.navigateBack();
```

两种方式各有用武之地：**`getCurrentPages()` 直接改 data 胜在快、随手就能写**，但耦合脆、易埋坑；**`EventChannel` 胜在数据流显式、单向、不侵入对方实例**，是跨页「回传结果」场景的正规解法。面试里能主动点出「getCurrentPages 直接改别的页实例是反模式、官方推荐 EventChannel」，是明显的加分项。

🔧 **医疗场景落地**：处方支付结果页，用户支付成功返回「处方列表页」时，列表里的支付状态应该从「待支付」变成「已支付」。实现就是上一页在 `onShow` 里重新拉一遍列表状态——因为返回触发的是 onShow，数据自然就刷成了最新。这个「返回时靠 onShow 刷新」的模式，是医疗电商里「状态流转页面」最常见的写法，也是你在面试里能讲出来的「实际影响」。

> 💬 **面试官**（追问链）：用户从页面 A 点进页面 B，再从 B 返回 A，A 和 B 的生命周期分别怎么走？
>
> ✅ **标准答案**：进入 B 时，A 触发 `onHide`（被覆盖不销毁），B 依次触发 `onLoad → onShow → onReady`。从 B 返回时，B 触发 `onUnload`（弹出栈销毁），A 触发 `onShow`（重新可见）。
> 🎁 **加分答案**：点出关键推论——「**返回时 A 走的是 onShow 不是 onLoad，所以『返回要刷新数据』的逻辑必须放 onShow**。这也是 onLoad 和 onShow 那套『一次性 vs 每次』区别在真实跳转场景里的具体体现。还能补一句 `getCurrentPages()` 能直接拿到页面栈，用它实现跨页传值或返回刷新标记」。

---

## 💡 一张图总结（面试速记表）

三级生命周期各回调，一张表收好：

| 回调 | 所属 | 触发时机 / 次数 | 适合放什么 |
|------|------|----------------|-----------|
| onLaunch | App | 冷启动，仅一次 | 登录态检查、全局配置 |
| onShow（App） | App | 切前台，冷/热启动都触发 | 回前台时的校验 |
| onHide（App） | App | 切后台 | 停定时器、清理 |
| onLoad | Page | 页面创建，仅一次，可取参数 | 一次性初始化 |
| onShow（Page） | Page | 每次可见 | 刷新可能过期的状态 |
| onReady | Page | 首次渲染完成，仅一次 | 节点测量、动画 |
| onUnload | Page | 页面销毁，仅一次 | 清定时器、取消请求 |
| attached / pageLifetimes.show | Component | 挂载一次 / 页面每次显示 | 组件初始化 / 随页面刷新 |

四种路由 API 对页面栈的操作：

| API | 栈操作 | 栈深度 | 适用场景 |
|-----|--------|--------|---------|
| navigateTo | push 入栈 | +1 | 需要保留返回路径的跳转 |
| redirectTo | 替换当前页 | 不变 | 中间步骤，不留历史 |
| reLaunch | 清空栈留新页 | 重置为 1 | 流程收尾，防回退 |
| switchTab | 切 tabBar 页 | 清空非 tabBar | 底部导航切换 |

---

## 📝 留个问题

留一道开放题，欢迎在评论区写下你的答案：

> `wx.switchTab` 切换 tabBar 页时，为什么会「清空所有非 tabBar 页面」？同样是「重置页面栈」，它和 `reLaunch` 的「清空整个栈」在结果上有什么不同？—— 提示：想想 tabBar 页面的「常驻」属性（切走不销毁、切回走 onShow 不走 onLoad），以及 tabBar 页在页面栈里始终占着的那几层。

---

## 参考资料

- 微信官方文档《小程序 App 生命周期》，https://developers.weixin.qq.com/miniprogram/dev/reference/api/App.html
- 微信官方文档《小程序 Page 生命周期》，https://developers.weixin.qq.com/miniprogram/dev/reference/api/Page.html
- 微信官方文档《页面路由》，https://developers.weixin.qq.com/miniprogram/dev/framework/app-service/route.html
- 微信官方文档《自定义组件：lifetimes / pageLifetimes》，https://developers.weixin.qq.com/miniprogram/dev/framework/custom-component/lifetimes.html
- 微信官方文档《运行机制》，https://developers.weixin.qq.com/miniprogram/dev/framework/runtime/operating-mechanism.html
- 艾编程《微信小程序的生命周期、生命周期函数与实践应用》，https://www.arryblog.com/vip/applet/life-cycle-function.html
- godbasin《小程序奇技淫巧之页面跳转管理》，https://godbasin.github.io/front-end-playground/wxapp/wxapp-technique/wxapp-navigate.html
- 掘金《原生小程序开发-生命周期与路由》，https://juejin.cn/post/7376172288977928243
- 图片来源：App 与 Page 生命周期嵌套关系图，https://www.arryblog.com/assets/img/image-20230410013732508.56c5a357.png
- 图片来源：App 生命周期状态流转图、页面生命周期流程图，https://juejin.cn/post/7376172288977928243
- 图片来源：页面栈分层示意图，https://godbasin.github.io/front-end-playground/wxapp/wxapp-technique/wxapp-navigate.html

---

> 🔖 这是「泛客户端：微信小程序系列」的第 2 篇。上一篇：《小程序架构解密：双线程模型与渲染层-逻辑层通信机制》；下一篇预告：《数据绑定与更新原理：setData 序列化开销与渲染性能陷阱》
