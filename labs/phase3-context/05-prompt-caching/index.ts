/**
 * 阶段三 · 第 05 篇《Prompt Caching：前缀缓存与成本》实验
 *
 * 版本 A：缓存友好——冻结前缀（system + 工具 schema + 说明书片段 + 两条 few-shot）钉在最前，
 *         历史逐轮追加在后（默认 10 次调用）。
 * 版本 B：前缀破坏——每轮在最前面塞一行「当前时间 + 请求 ID」，其余与 A 完全一致（默认 10 次调用）。
 *
 * 跑法（仓库根目录）：
 *   nvm use 22
 *   pnpm --filter @medai/labs p3-cache                 # 默认 10 轮
 *   pnpm --filter @medai/labs p3-cache -- --rounds 3   # 想省钱就少跑几轮
 *
 * 需要 .env.local 里的 DEEPSEEK_API_KEY。DeepSeek 的「上下文硬盘缓存」默认生效，
 * 不需要任何开关、不需要任何参数——这正是这一篇最反直觉的地方：成本降下来，代码一个字没改。
 */

import { randomUUID } from 'node:crypto'
import { loadEnv, requireKey, printBudget, printTable } from '../../shared/env.ts'
import { DEEPSEEK_PRICE, callWithCache, estimateCost, type CacheUsage } from '../_sdk/cost.ts'
import type { Message } from '../_sdk/prompts.ts'
import { FROZEN_PREFIX } from './frozen-prefix.ts'

/**
 * 📚 为什么冻结前缀要单独放 frozen-prefix.ts？
 *   这一篇的自变量就是「前缀稳不稳」，所以前缀必须能被眼睛核对：
 *   第 1 轮和第 10 轮完全一致，一个字都不能变。单独一个文件，
 *   读者一眼就能确认「这里没有任何时间戳、随机数、随请求变化的东西」。
 *   顺序也写在那个文件里：system → 工具定义 → 说明书 → few-shot，全是不变内容。
 */

/** 10 轮对话要问的问题。都是「示例性」用药咨询，不写真实药品的精确剂量。 */
const QUESTIONS = [
  '阿莫西林和头孢能一起吃吗？',
  '吃了感冒药还能喝酒吗？',
  '孕妇可以用布洛芬吗？',
  '例假期间能吃止痛药吗？',
  '这药饭前吃还是饭后吃？',
  '长期吃胃药会不会伤肝？',
  '儿童退烧药和成人退烧药能混用吗？',
  '抗生素吃三天就停可以吗？',
  '两种降压药能同时吃吗？',
  '中药和西药能隔开多久吃？',
]

/** 一次实验里每一轮要打印的一行。列数控制在 4 以内，手机上才不至于横向滚动。 */
interface RoundRow {
  round: number
  hit: number
  miss: number
  cumulativeHitRate: number
  head: string
}

interface VersionResult {
  rows: CacheUsage[]
  table: RoundRow[]
}

/**
 * 跑一个版本，返回逐轮用量。
 *
 * 📚 为什么这里不直接调 _sdk/assemble.ts 的 assemble()？
 *   assemble() 会把同一类内容合并成**一条** message（历史全部拼成一段），
 *   而这一篇要的恰恰是「真实的多轮交替」——user / assistant 一问一答地累积，
 *   token 数才随轮次自然增长（第 5 轮的 prefix 比第 2 轮长）。
 *   排序规则本身没变：稳定在前、易变在尾，只是这里手写更直白。
 */
async function runVersion(
  apiKey: string,
  rounds: number,
  breakPrefix: boolean,
): Promise<VersionResult> {
  const history: Message[] = []
  const rows: CacheUsage[] = []
  const table: RoundRow[] = []
  let hitSum = 0
  let tokenSum = 0

  for (let i = 0; i < rounds; i++) {
    const question = QUESTIONS[i % QUESTIONS.length] as string

    // 两版唯一的差别就在这个 head：A 是稳定前缀，B 在最前面插了一行每轮都不同的内容
    const head: Message[] = breakPrefix
      ? [{ role: 'system', content: `当前时间：${new Date().toISOString()}，请求 ID：${randomUUID()}` }]
      : []

    const r = await callWithCache(apiKey, [...head, ...FROZEN_PREFIX, ...history, { role: 'user', content: question }])
    rows.push(r)

    // 历史只追加、不修改——第 i 轮的 prefix，在 i+1 轮里仍然原样存在
    history.push({ role: 'user', content: question }, { role: 'assistant', content: r.content })

    hitSum += r.hit
    tokenSum += r.hit + r.miss
    const cumulativeHitRate = tokenSum === 0 ? 0 : hitSum / tokenSum
    table.push({
      round: i + 1,
      hit: r.hit,
      miss: r.miss,
      cumulativeHitRate,
      head: r.content.replace(/\s+/g, ' ').slice(0, 20),
    })
    console.log(
      `   第 ${String(i + 1).padStart(2)} 轮：命中 ${String(r.hit).padStart(5)} / 未命中 ${String(r.miss).padStart(4)}` +
        `   累计命中率 ${(cumulativeHitRate * 100).toFixed(1)}%`,
    )
  }
  return { rows, table }
}

/** 逐轮表：把所有轮次摊开，看命中是「从第几轮开始涨起来的」 */
function printRoundTable(label: string, table: RoundRow[]): void {
  console.log(`\n   ${label} 逐轮用量：`)
  printTable(
    ['轮次', '命中 / 未命中', '累计命中率', '回答开头'],
    table.map((r) => [
      String(r.round),
      `${r.hit} / ${r.miss}`,
      `${(r.cumulativeHitRate * 100).toFixed(1)}%`,
      r.head,
    ]),
  )
}

// ── 主流程 ────────────────────────────────────────────────────────────────
const roundsArg = process.argv.indexOf('--rounds')
const rounds = roundsArg === -1 ? 10 : Math.max(1, Number(process.argv[roundsArg + 1]) || 10)

const apiKey = requireKey(loadEnv(), 'DEEPSEEK_API_KEY', 'https://platform.deepseek.com/api_keys')

/**
 * 📚 知识点：为什么估 300,000 token？
 *   大纲给这一篇的预算是「20 次调用约 ¥0.3」，所以这里按 300,000 token × ¥1/百万 反推。
 *   这是**偏保守的上限**——中文短对话每轮只有几百 token，真实账单通常只有几分钱。
 *   留余量是因为预估算错方向很危险：宁可报高，不可报低。
 */
printBudget(`版本 A ${rounds} 轮 + 版本 B ${rounds} 轮 = ${rounds * 2} 次调用`, rounds * 2, rounds * 2 * 15_000, DEEPSEEK_PRICE.miss)

console.log('═══ 版本 A：稳定前缀（system + few-shot 钉死，历史只往后追加）═══\n')
const versionA = await runVersion(apiKey, rounds, false)
printRoundTable('版本 A', versionA.table)

console.log('\n═══ 版本 B：前缀破坏（每轮最前面多一行「时间戳 + 请求 ID」）═══\n')
const versionB = await runVersion(apiKey, rounds, true)
printRoundTable('版本 B', versionB.table)

// ── 成本对比 ──────────────────────────────────────────────────────────────
const estA = estimateCost(versionA.rows, DEEPSEEK_PRICE)
const estB = estimateCost(versionB.rows, DEEPSEEK_PRICE)

console.log('\n═══ 两版本成本对比（单价：命中 ¥0.1 / 未命中 ¥1 / 输出 ¥2，每百万 token）═══\n')
printTable(
  ['版本', '累计命中', '累计未命中', '输入成本 / 全 miss 基线'],
  [
    ['A 稳定前缀', estA.hitTokens.toLocaleString(), estA.missTokens.toLocaleString(),
      `¥${estA.inputActualYuan.toFixed(4)} / ¥${estA.inputAllMissYuan.toFixed(4)}（${(estA.ratio * 100).toFixed(1)}%）`],
    ['B 破坏前缀', estB.hitTokens.toLocaleString(), estB.missTokens.toLocaleString(),
      `¥${estB.inputActualYuan.toFixed(4)} / ¥${estB.inputAllMissYuan.toFixed(4)}（${(estB.ratio * 100).toFixed(1)}%）`],
  ],
)

const savedYuan = estA.inputAllMissYuan - estA.inputActualYuan
console.log(`   👉 同样的输入 token，版本 A 只花了全 miss 基线的 ${(estA.ratio * 100).toFixed(1)}%，省下 ¥${savedYuan.toFixed(4)}。`)
console.log(`      版本 B 是 ${(estB.ratio * 100).toFixed(1)}%——它一分钱没省，因为最前面那行时间戳每轮都在变。`)
console.log('      两版代码只差一行：一行每轮都变的内容，出现在最前面，就把后面几千 token 的缓存全废了。')
console.log('      缓存不是「配置」出来的，是「排」出来的。')
console.log(`\n   实际调用次数：${rounds * 2}（A ${rounds} + B ${rounds}）；按示例单价粗估总花费 ¥${(estA.totalActualYuan + estB.totalActualYuan).toFixed(4)}。`)
