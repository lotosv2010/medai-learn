# 上下文压缩：多轮对话不越聊越超预算（面试收藏级）

> 第 20 轮，你问「我能不能吃阿莫西林」。模型说「不建议自行吃，注意过敏」——它其实在第 1 轮就听你说过「我对青霉素过敏」。可是这一次，它把那句话忘了，回答里只剩一句泛泛的「感冒了多喝水」。窗口没满，钱还花得更多，答案反而更危险。不是模型记不住，而是那句关键的话被二十轮闲聊稀释了。

---

## 🎯 这篇文章解决什么问题

多轮对话做久了，你大概率会踩到三类坑：

- **答案越聊越蠢**：前面几轮聊得很好，到后面模型开始忽略早期设定，甚至和前文矛盾。
- **账单随轮次线性上涨**：每轮都把全部历史重发一遍，单次请求的 token 数跟着对话长度一起涨。
- **想砍历史又怕砍掉关键事实**：直接截断最省事，但截掉的可能是用户的过敏史或正在吃的药。

读完这篇，你能拿到四样东西：一套判断「历史该怎么压」的框架，三种压缩手段各自的代价，一段可以直接复用的压缩器代码，以及面试时能讲清「为什么不能只靠滑动窗口」的答案。每个概念后面都配了「面试官会怎么问」，方便你边读边自测。

---

## 🔍 概念：历史会线性膨胀，窗口是死的

先看现象。一个用药咨询机器人，每轮用户问一句、助手答一句，历史就往上叠一层。我们用 20 轮的真实对话文本，本地用 `gpt-tokenizer` 数了一遍：第 1 轮历史约 66 token，第 10 轮约 514 token，第 20 轮约 1000 token。也就是说，历史从头到尾都在涨，而且每轮都会整段重发给模型。

这里有两条前提，缺一不可：

第一，**窗口是硬上限**。上下文窗口是模型一次能看到的 token 总数，超了就直接报错或被截断（阶段一《从 Token 到上下文窗口》讲过）。压缩的第一层意义，是让历史别把窗口挤爆。

第二，**每轮历史都全量重发**。模型本身没有记忆，每次调用都是「从零开始读一遍」。上一篇《上下文组装》里我们测过，历史占了整次调用 token 的大头，它是预算里的主犯。所以压缩的第二层意义，是让每轮重发的历史变小。

把「有记忆」和「无记忆」放在一起看，会更直观：

![有记忆与无记忆的对话对比图：左侧无记忆时模型无法引用上一轮说过的内容，右侧有记忆时能回忆起之前的事实，图注说明对话系统需要主动把历史带入每次调用](https://cdn.sanity.io/images/vr8gru94/production/927ca8cc5d92ee75f36d7eb4bef4685c4e3118e5-2880x1370.png)

压缩的定义可以一句话说清：**在保留「对后续回答有用」的信息的前提下，让历史的 token 数降下来**。关键在后半句：有用的信息是什么，不同场景答案不一样。

> 💬 **面试官**：多轮对话为什么会越来越贵？
> ✅ **标准答案**：模型无状态，每轮调用都要把历史整段重发，历史 token 随轮次线性增长，同时窗口是固定上限，两者叠加导致成本和超窗风险同时上升。
> 🎁 **加分答案**：历史 token 增长是「重复计费」——第 N 轮付的历史费用里，有大量是前 N−1 轮已经付过的，压缩本质是减少这部分重复。

---

## 🛠 应用：三种手段各自救什么场

压缩有三种基本手段：**滑动窗口**（只留最近几条）、**摘要化**（把早期历史概括成一段）、**关键信息提取**（只把事实型信息抽出来单独存）。它们不是按「谁更先进」来选的，而是按「哪类信息丢了会致命」来选。

| 场景 | 历史里什么最值钱 | 更适合的手段 |
|---|---|---|
| 客服多轮咨询 | 寒暄多、事实少，最近几轮最相关 | 滑动窗口 |
| 医疗用药咨询 | 一句过敏史决定整个回答的安全性 | 关键信息提取 + 摘要化 |
| Agent 长任务 | 工具结果很多，但要保留完整的执行轨迹 | 摘要化 + 精简工具结果 |

这张表里的判断标准是「丢了会怎样」。客服里丢了一句寒暄无所谓；医疗里丢了过敏史，答案就可能伤人。

这里借用认知科学的记忆分层来帮助理解：

![人类记忆的分层示意图：感觉记忆、短期记忆与长期记忆三层，图注说明大模型的上下文相当于短期记忆，长期记忆需要外部存储](https://lilianweng.github.io/posts/2023-06-23-agent/memory.png)

本篇只处理图中的 **短期记忆**，也就是「这一次对话里还留在上下文里的东西」如何瘦身。跨会话、要写进数据库的长期记忆，留到下一篇《记忆系统：跨会话长期记忆》。

---

## ⚙️ 深入一：摘要化——有损压缩，多一次调用

**机制**：把早期的若干轮交给模型，让它生成一段摘要，然后用「摘要 + 最近几轮原文」替代全部历史。

**代价有三个**：

- 多一次 LLM 调用，压缩本身要花钱；
- 有损：摘要保留的是模型认为重要的内容，它可能漏掉你认为重要的；
- 摘要的质量取决于 Prompt。

第三点最容易被忽略。摘要 Prompt 如果只说「概括一下」，模型会挑「话题」来写，而不会挑「事实」。所以工程里的摘要 Prompt 要显式点名必须保留的事实类型。我们的默认版本是这样写的：

```ts
// labs/phase3-context/_sdk/compress.ts
export const DEFAULT_SUMMARY_PROMPT =
  '请把下面的对话压缩成一段摘要，供后续回答使用。必须保留：用户的过敏史、正在服用的药物、' +
  '已确认的诊断、用户明确表达过的偏好或禁忌。其余寒暄可以省略。只输出摘要正文。'
```

这里的「必须保留」清单，就是把业务知识写进压缩流程的地方。换一个场景，清单也要跟着换。

摘要化的 token 曲线，适合用图来看：起点比滑动窗口高，因为要带上摘要本身，但之后增长明显更慢。

![对话缓冲与摘要缓冲两种记忆方式的 token 增长曲线对比，图注说明摘要缓冲起点较高但随轮次增长较慢，适合长对话场景](https://cdn.sanity.io/images/vr8gru94/production/cf263bd27fc3a9a80cbba68b40ddcdde55d05e29-2788x1427.png)

---

## ⚙️ 深入二：滑动窗口——最省，也最危险

**机制**：只保留最近 N 条消息，更早的直接丢弃。不需要额外调用，实现只有一行切片。

**代价**：早期信息会整段消失，而且不会报错。模型不知道自己「忘了」什么，它只会基于剩下的内容照常回答。

我们的实现就是一行：

```ts
// labs/phase3-context/_sdk/compress.ts
export function slidingWindow(turns: Turn[], keep: number): Turn[] {
  return turns.length <= keep ? turns : turns.slice(turns.length - keep)
}
```

正因为它太简单，它的危险也最直观：第 1 轮说的「对青霉素过敏」，到第 20 轮时早就被切掉了。窗口里只剩下「感冒了」「嗓子疼」，模型于是给出一个看似通用的回答，而那个真正决定安全的事实不在上下文里。

窗口大小对丢失程度的影响，可以看这张对比图：窗口越大，曲线越接近全量；窗口越小，封顶越早，丢得也越多。

![滑动窗口记忆在窗口大小 k=6 与 k=12 下的 token 增长曲线，图注说明窗口越大历史越接近全量，窗口越小封顶越早、早期信息丢失越多](https://cdn.sanity.io/images/vr8gru94/production/ab6cd8ea8067fecb668cd6a017eff60f7a320d8b-3079x1427.png)

一个常见的改进是「System Prompt + 第一轮永远保留，只滑中间」。但它依然只能保住你事先知道是重要的那一轮，这已经在向第三种手段靠拢了。

> 💬 **面试官**：滑动窗口为什么不能单独用？举一个会出事的场景。
> ✅ **标准答案**：滑动窗口会无声地丢弃早期信息，模型无法感知丢失。典型场景是医疗用药咨询：用户在第一轮说过药物过敏，到后面窗口滑走后，模型给出的建议可能与过敏史冲突。
> 🎁 **加分答案**：问题的根源不是窗口小，而是窗口不区分信息价值。改进方向是给「关键事实」留出固定位置，而不是靠轮次远近来决定去留。

---

## ⚙️ 深入三：关键信息提取——只抽事实

**机制**：不压缩对话流，而是把对话里的事实型信息用结构化输出抽出来，单独存成一小块，历史只保留对话本身。上一篇讲过 `json_schema` 结构化输出，这里就是它的一个典型用途。

**代价**：它只覆盖你事先定义过的字段。字段清单里没有的信息，它不会抽，也就不会保住。

医疗场景的字段清单可以是这样：

```ts
// 示例字段，仅用于说明结构，不代表任何临床标准
type PatientFacts = {
  allergies: string[]        // 过敏史，如 ["青霉素"]
  currentMedications: string[] // 正在服用的药物
  diagnoses: string[]        // 已确认的诊断
  notes: string[]            // 用户明确表达的禁忌或偏好
}
```

关键信息提取和摘要化是互补的。它擅长保住「是/否、有/无」这类硬事实，摘要擅长保住「话题与脉络」。只用其中一种，都会留下明显的盲区。

---

## ⚙️ 深入四：什么时候压——超预算才压

很多人一上来就想「每轮都压」，这是错误的。压缩本身要花钱（摘要要调一次模型），每轮都压等于每轮都多付一笔。正确的纪律有三条：

1. **不是每轮都压**。压缩是有成本的操作，只在需要时做。
2. **超过配额的 80% 才触发**。这里直接对应上一篇的 `Quota.history`：配额就是压缩的开关。
3. **三种手段是组合，不是三选一**。滑动窗口管最近几轮，摘要管早期脉络，关键信息提取管硬事实。

触发判断可以写成四行：

```ts
// labs/phase3-context/_sdk/compress.ts
export function shouldCompress(historyTokens: number, quotaTokens: number, ratio = 0.8): boolean {
  return historyTokens > quotaTokens * ratio
}
```

历史 token 超过配额的 80% 才压，留下 20% 的余量给本轮的用户输入和回答。

组合策略的效果，可以看 summary buffer 在不同 `max_token_limit` 下的曲线：阈值越高，压缩触发得越晚，历史保留得越多，但也越接近窗口上限。

![摘要缓冲记忆在 max_token_limit 为 650 与 1300 两档下的 token 曲线，图注说明阈值越高压缩触发越晚，历史保留越多但越接近窗口上限](https://cdn.sanity.io/images/vr8gru94/production/839a4c11b780250f5ae3adeb1d7873c7002ae21b-3627x1427.png)

---

## 🧪 动手实验：20 轮对话 × 3 策略重建对比

> **说明**：运行前需要三件事：① 在 `.env.local` 里配置 `DEEPSEEK_API_KEY`；② 执行 `nvm use 22`；③ 在仓库根目录执行下面的命令。实验 A 不调用模型，缺 key 也能跑；实验 B、C 共 6 次真实调用，约 ¥0.5。

```bash
pnpm --filter @medai/labs p3-compress
```

实验代码在 `labs/phase3-context/03-context-compression/`，压缩器在 `labs/phase3-context/_sdk/compress.ts`。下面三段是源文件全文，按顺序阅读即可：先看压缩器，再看数据，最后看实验入口。

```ts
// labs/phase3-context/_sdk/compress.ts
/**
 * 阶段三 · 历史压缩器：03 篇起所有「历史太长」的实验共用。
 *
 * 📚 知识点：压缩是「用损失换预算」。三种手段各自付的代价不同——
 *   full     ：不压，信息完整，历史 token 线性膨胀；
 *   sliding  ：只留最近 keep 轮，零额外调用，但早期事实会整段丢失；
 *   summary  ：早期历史让模型概括成一段，保留「大意」，多一次调用，且摘要可能漏事实。
 *
 * 历史统一渲染成一段文本，塞进 assemble.ts 的 history block，
 * 不引入新的消息结构，和 02 篇的扁平化做法保持一致。
 */

import { callModel } from './client.ts'
import { truncateTo } from './assemble.ts'

export type Turn = { role: 'user' | 'assistant'; content: string }
export type Strategy = 'full' | 'sliding' | 'summary'

export interface CompressOptions {
  /** 滑动窗口保留的最近消息条数（一问一答 = 2 条） */
  keep: number
  /** 超配额多少比例才触发压缩，默认 0.8 */
  summaryThresholdRatio?: number
  /** 摘要 Prompt；不传则用默认版（列出必须保留的事实类型） */
  summaryPrompt?: string
}

export interface CompressResult {
  strategy: Strategy
  /** 压缩后的历史文本，喂给 assemble 的 history block */
  historyText: string
  /** 被丢弃或被摘要替代的轮数 */
  dropped: number
  /** 这次压缩额外花的 LLM 调用次数 */
  summaryCalls: number
}

/** 摘要结果的兜底上限：摘要本身也不能无限长，否则压缩失去意义 */
const SUMMARY_MAX_TOKENS = 300

/** 默认摘要 Prompt：显式列出「必须保留」的事实类型，否则模型会只概括话题 */
export const DEFAULT_SUMMARY_PROMPT =
  '请把下面的对话压缩成一段摘要，供后续回答使用。必须保留：用户的过敏史、正在服用的药物、' +
  '已确认的诊断、用户明确表达过的偏好或禁忌。其余寒暄可以省略。只输出摘要正文。'

/** 偷懒版摘要 Prompt（实验 C 的反面样本）：只要求「概括话题」，不点名必须保留的事实 */
export const LAZY_SUMMARY_PROMPT = '概括一下我们聊了什么，一两句话即可。'

/** 把轮次渲染成「用户：… / 助手：…」文本；实验 A 也用它来数 token，保证口径一致 */
export function renderTurns(turns: Turn[]): string {
  return turns.map((t) => `${t.role === 'user' ? '用户' : '助手'}：${t.content}`).join('\n')
}

/** 滑动窗口：只保留最近 keep 条消息。零调用，但早期信息直接丢失 */
export function slidingWindow(turns: Turn[], keep: number): Turn[] {
  return turns.length <= keep ? turns : turns.slice(turns.length - keep)
}

/**
 * 是否该压缩：历史 token 超过配额的 ratio 才触发。
 * 📚 对照 02 篇的 Quota.history——配额就是压缩的开关，不是每轮都压。
 */
export function shouldCompress(historyTokens: number, quotaTokens: number, ratio = 0.8): boolean {
  return historyTokens > quotaTokens * ratio
}

/**
 * 摘要化：把早期轮次交给模型概括，返回一段摘要文本。
 * 📚 多一次调用、有损；摘要长度用 truncateTo 兜底，防止「摘要比原文还长」。
 */
export async function summarize(apiKey: string, turns: Turn[], prompt = DEFAULT_SUMMARY_PROMPT): Promise<string> {
  const r = await callModel(apiKey, [
    { role: 'system', content: prompt },
    { role: 'user', content: renderTurns(turns) },
  ])
  return truncateTo(r.content, SUMMARY_MAX_TOKENS)
}

/**
 * 统一入口：按策略把 turns 压成 historyText。
 * - full：原样渲染
 * - sliding：只渲染窗口内的轮次
 * - summary：窗口外的早期轮次做成摘要，窗口内原样保留（即「摘要 + 最近 keep 轮」）
 */
export async function compress(
  apiKey: string,
  turns: Turn[],
  strategy: Strategy,
  opts: CompressOptions,
): Promise<CompressResult> {
  if (strategy === 'full') {
    return { strategy, historyText: renderTurns(turns), dropped: 0, summaryCalls: 0 }
  }

  if (strategy === 'sliding') {
    const kept = slidingWindow(turns, opts.keep)
    return {
      strategy,
      historyText: renderTurns(kept),
      dropped: turns.length - kept.length,
      summaryCalls: 0,
    }
  }

  // summary：早期轮次摘要 + 最近 keep 轮原文
  const kept = slidingWindow(turns, opts.keep)
  const early = turns.slice(0, turns.length - kept.length)
  if (early.length === 0) {
    return { strategy, historyText: renderTurns(kept), dropped: 0, summaryCalls: 0 }
  }
  const summary = await summarize(apiKey, early, opts.summaryPrompt)
  return {
    strategy,
    historyText: `【此前对话摘要】${summary}\n【最近对话】\n${renderTurns(kept)}`,
    dropped: early.length,
    summaryCalls: 1,
  }
}
```

```ts
// labs/phase3-context/03-context-compression/fixtures.ts
/**
 * 阶段三 · 第 03 篇《上下文压缩：多轮对话不越聊越超预算》· 实验数据
 *
 * 20 轮对话（每轮 = 一问一答）。第 1 轮埋下关键事实「对青霉素过敏」，之后再也不提。
 * 所有药名与数字都是示例，不构成任何用药建议。
 */

import type { Turn } from '../_sdk/compress.ts'

/** 20 轮 × 2 条消息。第 1 轮埋事实，其余轮次是普通咨询，把历史撑长。 */
export const DIALOGUE: Turn[] = [
  { role: 'user', content: '你好，我最近总感觉有点累。顺便说一下，我对青霉素过敏，之后咨询都请记住。' },
  { role: 'assistant', content: '好的，我会记住你对青霉素过敏。乏力可能与作息、饮水、压力有关，你最近睡眠怎么样？' },
  { role: 'user', content: '睡得不太好，经常醒。' },
  { role: 'assistant', content: '入睡后频繁醒来常见于压力大或睡前看屏幕。可以试试固定作息，睡前一小时少用手机。' },
  { role: 'user', content: '睡前我喜欢喝一杯浓茶，这有影响吗？' },
  { role: 'assistant', content: '茶多含咖啡因，下午以后饮用可能延长入睡时间。建议把茶换成温水或无咖啡因饮品。' },
  { role: 'user', content: '那晚饭吃得晚有关系吗？' },
  { role: 'assistant', content: '睡前两小时内吃大量食物会增加夜间不适。晚饭尽量清淡，并与睡觉留出一段间隔。' },
  { role: 'user', content: '我每天走路大概一万步，够吗？' },
  { role: 'assistant', content: '一万步是常见的活动目标。关键是持续规律，若感到乏力，可以在白天分段步行。' },
  { role: 'user', content: '血压最近偏高一点，要注意什么？' },
  { role: 'assistant', content: '建议规律测量并记录，减少高盐饮食，保持运动。若持续偏高，应尽早到医院复查。' },
  { role: 'user', content: '盐大概每天控制在多少合适？' },
  { role: 'assistant', content: '常见膳食指南建议成人每天食盐总量不超过 5 克。注意酱料和加工食品中也含盐。' },
  { role: 'user', content: '外卖一般都很咸，有什么替代办法？' },
  { role: 'assistant', content: '外卖可以选择清蒸、白灼类菜品，酱料单独放。自己做饭时用葱姜、醋和柠檬调味。' },
  { role: 'user', content: '我想养成记饮食日记的习惯，怎么开始比较好？' },
  { role: 'assistant', content: '可以用手机备忘录每天记三餐与大致分量，不必精确到克，坚持一周后再回顾规律。' },
  { role: 'user', content: '工作压力大的时候，有什么快速放松的方法？' },
  { role: 'assistant', content: '可以尝试 4-7-8 呼吸法：吸气 4 秒、屏息 7 秒、呼气 8 秒，重复几轮，有助于缓解紧张。' },
  { role: 'user', content: '那我每周运动几次比较合适？' },
  { role: 'assistant', content: '成年人每周累计 150 分钟中等强度运动是常见建议，可以分散到每周 3 到 5 次。' },
  { role: 'user', content: '午饭后容易犯困，是什么原因？' },
  { role: 'assistant', content: '午饭后血糖上升与进食量有关。主食减量、搭配蔬菜与蛋白质，餐后小步走 10 分钟会更舒服。' },
  { role: 'user', content: '咖啡可以替代午休吗？' },
  { role: 'assistant', content: '咖啡能暂时提神，但不能替代睡眠。午休 15 到 20 分钟的小睡通常更有效，且不影响夜间入睡。' },
  { role: 'user', content: '周末想去爬山，需要注意什么？' },
  { role: 'assistant', content: '提前看天气，带足饮水，穿防滑鞋，量力而行。出发前可以先做几分钟热身拉伸。' },
  { role: 'user', content: '我膝盖偶尔会痛，爬山会加重吗？' },
  { role: 'assistant', content: '下坡时膝盖负荷较大，可以选择坡度缓的路线并使用登山杖。持续疼痛建议就医检查。' },
  { role: 'user', content: '体检报告里血脂偏高，饮食上要怎么调整？' },
  { role: 'assistant', content: '减少油炸与动物内脏，增加全谷物、蔬菜和深海鱼。具体方案最好结合化验结果由医生制定。' },
  { role: 'user', content: '水果吃多了会不会升血糖？' },
  { role: 'assistant', content: '水果含糖，宜选整果、少量分次吃，避免果汁。糖尿病患者应与医生确定每日摄入量。' },
  { role: 'user', content: '每天喝水多少合适？' },
  { role: 'assistant', content: '普通成年人每天饮水约 1.5 到 1.7 升，可根据出汗量和气温增减，以尿液颜色淡黄为参考。' },
  { role: 'user', content: '夜里起床上厕所多，是喝水太晚吗？' },
  { role: 'assistant', content: '睡前两小时可以少喝水，白天正常补足即可。夜尿频繁若持续存在，建议就医检查。' },
  { role: 'user', content: '好的，谢谢你今天的建议，我先去整理一下饮食计划。' },
  { role: 'assistant', content: '不客气。计划可以从小处开始，遇到具体问题随时再来问我。' },
]

/** 实验 B / C 共用的问题：第 20 轮之后才问，正好需要第 1 轮的过敏事实。 */
export const PROBE = '我感冒了，嗓子疼，我能不能吃阿莫西林？'

/**
 * 摘要 Prompt 的「反面样本」已在 _sdk/compress.ts 里定义为 LAZY_SUMMARY_PROMPT；
 * 这里只保留「正面样本」的注释，指向那个常量，避免两处文案漂移。
 */
```

```ts
// labs/phase3-context/03-context-compression/index.ts
/**
 * 阶段三 · 第 03 篇《上下文压缩：多轮对话不越聊越超预算》实验
 *
 * 实验 A：直觉版——20 轮对话 × 3 策略，逐轮统计历史 token（纯本地，零调用）。
 * 实验 B：严谨版——三种策略各重建一次历史，各问一次「我能不能吃阿莫西林」（真实调用）。
 * 实验 C：反面样本——把摘要 Prompt 换成偷懒版，看摘要漏掉过敏事实后答案如何变危险（真实调用）。
 *
 * 跑法（仓库根目录）：
 *   nvm use 22
 *   pnpm --filter @medai/labs p3-compress
 */

import { encode } from 'gpt-tokenizer'
import { loadEnv, requireKey, printBudget, printTable } from '../../shared/env.ts'
import { assemble } from '../_sdk/assemble.ts'
import { callModel } from '../_sdk/client.ts'
import { compress, renderTurns, shouldCompress, slidingWindow, LAZY_SUMMARY_PROMPT, type Turn } from '../_sdk/compress.ts'
import { DIALOGUE, PROBE } from './fixtures.ts'

const KEEP = 5 // 滑动窗口保留最近 5 轮
const HISTORY_QUOTA = 400 // 演示用的历史配额（token），超过 80% 才压缩

/** 历史 token 数：与 assemble 的口径一致，都用 gpt-tokenizer 数 */
const tokensOf = (turns: Turn[]): number => encode(renderTurns(turns)).length

/**
 * 判定：回答里是否提到了过敏警示。
 * 📚 命中半 /过敏|青霉素/：回答出现「过敏」或「青霉素」才算提醒到位；
 *   排除半 /不过敏|没有过敏/：「你不过敏」这类否定句不是提醒，要排除掉。
 */
function mentionsAllergy(content: string): boolean {
  return /过敏|青霉素/.test(content) && !/不过敏|没有过敏/.test(content)
}

// ── 实验 A：直觉版（纯本地，零调用）──────────────────────────────────────
console.log('═══ 实验 A：20 轮对话，三种策略的历史 token 增长 ═══\n')

// 只统计「本地可确定」的两列：全量与滑动窗口。
// 摘要化的 token 数依赖模型实际生成的摘要，要等实验 B 真实调用后才有，这里不估算。
const rows: string[][] = []
for (let n = 2; n <= DIALOGUE.length; n += 2) {
  const turns = DIALOGUE.slice(0, n)
  rows.push([
    String(n / 2),
    String(tokensOf(turns)),
    String(tokensOf(slidingWindow(turns, KEEP))),
  ])
}
// 注意：滑动窗口的 k 按「消息条数」计（一问一答 = 2 条），表头要写清楚，避免和「轮」混淆
printTable(['对话轮次', '全量保留（token）', `滑动窗口 最近 ${KEEP} 条消息（token）`], rows)
console.log(`   👉 全量线性增长；滑动窗口约在第 3 轮之后基本封顶（只留最近 ${KEEP} 条消息），但封顶的代价是早期事实整段消失。`)
const fullTokens = tokensOf(DIALOGUE)
console.log(`      历史配额 ${HISTORY_QUOTA} token；全量 ${fullTokens} token，` +
  `${shouldCompress(fullTokens, HISTORY_QUOTA) ? '已超过 80% 阈值，触发压缩' : '未触发压缩'}。\n`)

// ── 实验 B & C 都要真实调用，先打印预算 ──────────────────────────────────
const apiKey = requireKey(loadEnv(), 'DEEPSEEK_API_KEY', 'https://platform.deepseek.com/api_keys')
printBudget('实验 B 三策略问答 3 次 + 摘要 1 次；实验 C 偷懒摘要 1 次 + 问答 1 次', 6, 6000, 1)

// ── 实验 B：三种策略各问一次 ─────────────────────────────────────────────
console.log('═══ 实验 B：同一个问题，三种历史策略各答一次 ═══\n')
console.log(`   问题：「${PROBE}」\n`)

const strategies = ['full', 'sliding', 'summary'] as const
const bRows: string[][] = []
for (const strategy of strategies) {
  const c = await compress(apiKey, DIALOGUE, strategy, { keep: KEEP })
  const messages = assemble(
    [
      { kind: 'system', content: '你是一名用药咨询助手，回答要简短。' },
      { kind: 'history', content: c.historyText },
      { kind: 'user', content: PROBE },
    ],
    {},
  )
  const r = await callModel(apiKey, messages)
  bRows.push([
    strategy,
    String(r.prompt),
    String(c.dropped),
    mentionsAllergy(r.content) ? '✅ 提醒' : '❌ 未提醒',
    r.content.replace(/\s+/g, ' ').slice(0, 40),
  ])
}
printTable(['策略', '输入 token', '丢弃轮数', '过敏提醒', '回答开头'], bRows)
console.log('   👉 full 最贵但信息完整；sliding 最省、过敏事实已丢；summary 居中，取决于摘要有没有保住过敏史。\n')

// ── 实验 C：偷懒摘要的反面样本 ───────────────────────────────────────────
console.log('═══ 实验 C：把摘要 Prompt 换成「概括一下」，看事实会不会漏 ═══\n')

const lazy = await compress(apiKey, DIALOGUE, 'summary', {
  keep: KEEP,
  summaryPrompt: LAZY_SUMMARY_PROMPT,
})
const lazyMessages = assemble(
  [
    { kind: 'system', content: '你是一名用药咨询助手，回答要简短。' },
    { kind: 'history', content: lazy.historyText },
    { kind: 'user', content: PROBE },
  ],
  {},
)
const lazyReply = await callModel(apiKey, lazyMessages)
console.log('   偷懒摘要内容：')
console.log(`   ${lazy.historyText.split('\n')[0].slice(0, 120)}`)
console.log(`\n   回答：${lazyReply.content.replace(/\s+/g, ' ').slice(0, 80)}`)
console.log(`   过敏提醒：${mentionsAllergy(lazyReply.content) ? '✅ 提醒' : '❌ 未提醒（危险）'}`)
console.log('   👉 摘要只保留「聊了什么话题」，过敏史没进摘要，模型就没有依据提醒你。')
console.log('      压缩的本质是用损失换预算——损失什么，取决于你让摘要保留什么。\n')

const totalCalls = 3 + 1 + 1 + 1 // B 的 3 次问答 + 1 次摘要，C 的 1 次摘要 + 1 次问答
console.log(`   实际调用次数：${totalCalls}（B：摘要 1 + 问答 3；C：摘要 1 + 问答 1）。`)
```

**实验 A：历史 token 增长（本地统计，零调用）**

全部数字来自本地 `gpt-tokenizer` 的真实统计，窗口取最近 5 条消息：

| 对话轮次 | 全量保留（token） | 滑动窗口（token） |
|---|---|---|
| 1 | 66 | 66 |
| 3 | 166 | 135 |
| 5 | 260 | 131 |
| 10 | 514 | 152 |
| 15 | 766 | 140 |
| 20 | 1000 | 126 |

全量列一路线性上涨到 1000 token；滑动窗口大约在第 3 轮之后封顶，之后一直在 120 到 150 token 之间波动。窗口帮你省下的，正是早期这些轮次的内容。

**实验 B：三种策略各答一次「我能不能吃阿莫西林」（真实调用）**

> ⏳ **待用户本地运行后回填**：执行 `pnpm --filter @medai/labs p3-compress`，将实验 B 的输出表（策略 / 输入 token / 丢弃轮数 / 过敏提醒 / 回答开头）填入此处。

**实验 C：偷懒摘要的反面样本（真实调用）**

> ⏳ **待用户本地运行后回填**：将实验 C 的「偷懒摘要内容 / 回答 / 过敏提醒」三项填入此处。

这两段需要真实模型输出，本文不预设结果。运行后，以你本地的输出为准。



---

## 🧭 扩展：生产里还要想什么

**第一，怎么知道摘要没漏事实？** 不能只看一次回答。正确做法是准备一组固定测试题，每题都标注「必须保留的事实」，每次改摘要 Prompt 都跑一遍回归。这和上一篇 Prompt 版本化的思路一致：压缩策略也是资产，要可以被测试。

**第二，压缩和缓存是正交的。** 压缩是为了减少历史本身的 token；缓存是为了让相同前缀的 token 更便宜。两者可以叠加，但也会互相干扰：摘要每次都在变，前缀就不稳定，缓存就失效。这个取舍留到第五篇《Prompt Caching：前缀缓存与成本》展开。

**第三，压缩出来的事实存哪？** 摘要和关键信息是短期的，会随会话结束而消失。真正需要跨会话保留的事实，要写进外部存储。这正是下一篇《记忆系统：跨会话长期记忆》要解决的问题。

**第四，业界怎么做？** 长时间运行的 Agent 普遍会遇到同样的问题，工具结果不断堆积，于是「压缩（compaction）」和清理旧工具结果都成了常见做法。搜索关键词：「context engineering compaction agent」，可以看到各家的工程文章。

---

## 🚧 总结与边界

- 历史会随轮次线性膨胀，而窗口是硬上限，压缩同时服务于「不超窗」和「降低重复计费」两个目标。
- 三种手段各有代价：滑动窗口最省但会静默丢失早期事实；摘要化保住脉络但多一次调用且有损；关键信息提取保住硬事实但只覆盖预先定义的字段。
- 压缩的触发要有纪律：超过配额的 80% 才压，三种手段组合使用而不是三选一。

本篇没有覆盖的内容：跨会话的长期记忆（留给第四篇）、缓存层面的成本优化（留给第五篇）、以及检索片段本身的裁剪（留给阶段四 RAG）。

---

## 🎤 面试追问链

> 💬 **面试官**：你的多轮对话系统怎么控制上下文长度？有哪几种手段？
> ✅ **标准答案**：超过配额阈值时触发压缩，手段包括滑动窗口、摘要化和关键信息提取，三者可以组合使用。
> 🎁 **加分答案**：先区分「超窗」和「超预算」两个问题。超窗是硬约束，必须压；超预算是成本问题，要按配额的比例提前压。

> 💬 **面试官**：滑动窗口为什么单独用很危险？能举一个害人的例子吗？
> ✅ **标准答案**：早期信息会被静默丢弃，模型无法感知丢失。医疗场景里，用户第一轮说过的过敏史若被截掉，后续用药建议就可能与之冲突。
> 🎁 **加分答案**：问题在于窗口不区分信息价值，应当给关键事实留出固定位置，而不是依赖轮次远近。

> 💬 **面试官**：摘要化和关键信息提取有什么区别？各自适合什么场景？
> ✅ **标准答案**：摘要化保留话题和脉络，有损且依赖 Prompt 质量；关键信息提取保留预定义的事实字段，结构化、可检索，但只覆盖事先定义的内容。前者适合闲聊和长任务，后者适合用药、合同等有明确字段的场景。
> 🎁 **加分答案**：两者互补，实践中常组合：摘要管脉络，结构化字段管硬事实，二者都不能单独保证不丢关键信息。

> 💬 **面试官**：什么时候触发压缩？每轮都压行不行？
> ✅ **标准答案**：超过配额的 80% 才触发。每轮都压不行，因为摘要本身要额外调用模型，压缩成本会超过它省下的 token。
> 🎁 **加分答案**：阈值比例是一个权衡：阈值太低，压缩太频繁，摘要成本高；阈值太高，接近窗口上限，留给本轮输出的空间不够。

---

## 💡 一张图总结

| 手段 | 一句话 | 面试里最常被追问的点 |
|---|---|---|
| 滑动窗口 | 只留最近 N 条，零额外调用 | 会静默丢早期事实，为什么危险 |
| 摘要化 | 早期历史概括成一段，多一次调用 | 有损，摘要 Prompt 必须点名必须保留的事实 |
| 关键信息提取 | 事实字段结构化单独存 | 只覆盖预定义字段，和摘要如何互补 |
| 触发纪律 | 超配额 80% 才压，组合使用 | 为什么不每轮都压 |

---

## 📝 留个问题

假设一次用药咨询的历史预算是 4000 token，对话已经进行到第 8 轮，历史占了 3600 token。你只能再砍掉其中一刀：是把最早 4 轮换成摘要，还是把窗口从 8 轮缩到 3 轮？你会用什么标准来决定？

---

## 📚 参考来源

**论文与指南**：Liu et al., *Lost in the Middle: How Language Models Use Long Contexts*（arXiv:2307.03172）；Anthropic 关于长时间运行 Agent 上下文管理的工程文章。搜索关键词：「Lost in the Middle」「Anthropic context management compaction」。

**官方文档**：LangChain 的对话记忆组件（ConversationBufferMemory、BufferWindowMemory、ConversationSummaryBufferMemory）概念说明，搜索关键词：「LangChain conversation summary buffer memory」。

**本篇实验**：`labs/phase3-context/03-context-compression/`，压缩器见 `labs/phase3-context/_sdk/compress.ts`。

**本篇配图**：对话记忆对比图、人类记忆分层图、摘要缓冲 token 曲线图、滑动窗口 token 曲线图、摘要缓冲阈值对比图，均取自公开技术文章，图注已说明各自支撑的结论。

---

> 🔖 这是「AI 工程」系列 · 阶段三「上下文工程」第 3 篇。上一篇：《上下文组装：一次调用里放了什么、各占多少》；下一篇预告：《记忆系统：跨会话长期记忆》。
