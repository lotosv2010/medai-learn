/**
 * 阶段三 · 第 05 篇《Prompt Caching：前缀缓存与成本》——缓存计量与成本估算
 *
 * 📚 为什么不复用 _sdk/client.ts？
 *   client.ts 的 CallResult 只有 { content, prompt, completion }，它把 usage 只 cast 成
 *   prompt_tokens / completion_tokens，于是 prompt_cache_hit_tokens 与
 *   prompt_cache_miss_tokens 这两个字段在解析时就被**丢掉**了——05 篇要读的恰恰是它们。
 *   改 client.ts 会动到 02~04 篇共用的入口（那三篇已发布，保持零回归），
 *   所以这里自带一个极简调用函数。代价是两处 fetch 重复；实验代码不追求生产质量，可接受。
 *
 * 📚 为什么这里不传 temperature？
 *   与 client.ts 保持同一策略：不传 = 用模型默认采样。缓存命中数只看前缀是否逐 token 一致，
 *   与采样无关；反过来，若在这里偷偷传一个 temperature=0，05 篇输出的成本就与
 *   02~04 篇的口径不同了，读者对照时会被这个隐藏变量绊住。
 */

import type { Message } from './prompts.ts'

const BASE_URL = 'https://api.deepseek.com'
const MODEL = 'deepseek-chat'

/** 一次调用的用量。比 client.ts 的 CallResult 多两个缓存字段。 */
export interface CacheUsage {
  content: string
  /** prompt_tokens：本次输入的 token 总数 */
  prompt: number
  /** completion_tokens：本次输出的 token 数 */
  completion: number
  /** prompt_cache_hit_tokens：命中缓存、按折扣价计费的输入 token 数 */
  hit: number
  /** prompt_cache_miss_tokens：未命中、按原价计费的输入 token 数 */
  miss: number
}

/**
 * 三档单价（元 / 百万 token）。
 *
 * 📚 知识点：这些是「示例性单价」，取自 DeepSeek 上下文硬盘缓存刚上线时的公开价目——
 *   命中价 ≈ 未命中价的 1/10，输出价 ≈ 未命中价的 2 倍。
 *   官方价目调整过几次（折扣比例本身也会变），**实际以控制台账单为准**。
 *   本实验关心的是比例而不是绝对金额，所以三档写成常量，改价时只改这一处。
 */
export interface PriceTable {
  /** 缓存命中时的输入价 */
  hit: number
  /** 未命中（正常）的输入价 */
  miss: number
  /** 输出价 */
  output: number
}

export const DEEPSEEK_PRICE: PriceTable = {
  hit: 0.1,
  miss: 1,
  output: 2,
}

/**
 * 一次真实调用，返回文本 + 四类 token 用量。
 *
 * 📚 知识点：miss 字段用「总数 - 命中」兜底。
 *   DeepSeek 目前两个字段都会返回，但若读者把 MODEL 换成某个不返回
 *   prompt_cache_miss_tokens 的型号，硬取 0 会让「未命中」凭空消失、成本算成 0。
 *   用 prompt - hit 兜底至少让 miss 在语义上仍然成立（0 命中 = 全部未命中）。
 */
export async function callWithCache(apiKey: string, messages: Message[]): Promise<CacheUsage> {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: MODEL, messages }),
  })
  if (!res.ok) throw new Error(`上游 ${res.status}：${await res.text()}`)

  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>
    usage?: {
      prompt_tokens?: number
      completion_tokens?: number
      prompt_cache_hit_tokens?: number
      prompt_cache_miss_tokens?: number
    }
  }

  const prompt = json.usage?.prompt_tokens ?? 0
  const hit = json.usage?.prompt_cache_hit_tokens ?? 0
  return {
    content: json.choices?.[0]?.message?.content ?? '',
    prompt,
    completion: json.usage?.completion_tokens ?? 0,
    hit,
    miss: json.usage?.prompt_cache_miss_tokens ?? Math.max(0, prompt - hit),
  }
}

export interface CostEstimate {
  hitTokens: number
  missTokens: number
  outputTokens: number
  /** 实际输入花费：命中按折扣价 + 未命中按原价 */
  inputActualYuan: number
  /** 基线：同样的输入 token，全部按未命中价算（=「缓存一点没命中」的世界） */
  inputAllMissYuan: number
  /** 相对基线的比例：0.1 表示只花了原来的 1/10 */
  ratio: number
  /** 含输出的总花费，给读者一个「整单要花多少钱」的量级 */
  totalActualYuan: number
}

/**
 * 把若干次调用汇总成成本估算。
 *
 * 📚 知识点：为什么 contrast 只比「输入成本」，不把输出算进 ratio？
 *   缓存省的**只**是输入里的重复前缀；两版本输出长度差不多，输出开销两边一样多。
 *   若把输出也算进分子分母，一个固定不动的大头会把比例稀释成 0.5 左右，
 *   读者就会误以为「缓存只省一半」——那不是缓存的功劳，是分母被灌了水。
 *   所以 ratio 的口径锁定为「输入成本」，输出单独给一行 totalActualYuan。
 */
export function estimateCost(rows: CacheUsage[], price: PriceTable = DEEPSEEK_PRICE): CostEstimate {
  let hitTokens = 0
  let missTokens = 0
  let outputTokens = 0
  for (const r of rows) {
    hitTokens += r.hit
    missTokens += r.miss
    outputTokens += r.completion
  }
  const per = (tokens: number, unitPrice: number) => (tokens / 1_000_000) * unitPrice

  const inputActualYuan = per(hitTokens, price.hit) + per(missTokens, price.miss)
  const inputAllMissYuan = per(hitTokens + missTokens, price.miss)
  return {
    hitTokens,
    missTokens,
    outputTokens,
    inputActualYuan,
    inputAllMissYuan,
    ratio: inputAllMissYuan === 0 ? 1 : inputActualYuan / inputAllMissYuan,
    totalActualYuan: inputActualYuan + per(outputTokens, price.output),
  }
}
