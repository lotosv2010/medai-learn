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
