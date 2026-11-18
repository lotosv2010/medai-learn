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
