/**
 * 阶段三 · 第 04 篇《记忆系统：跨会话长期记忆》实验
 *
 * 实验 A：直觉版——InMemoryStore 写入两条事实，清空窗口，看「检索回来的事实」能不能改变答案（2 次调用）。
 * 实验 B：严谨版——PgVectorStore 跨进程，新建实例再检索，改口后看是 inserted 还是 updated（2 次调用）。
 * 实验 C：反面样本——关掉 consolidation 强制新增，看库里两条矛盾事实如何污染回答（1 次调用）。
 *
 * 跑法（仓库根目录）：
 *   nvm use 22
 *   # .env.local 里配 DATABASE_URL=postgresql://<用户>:<密码>@127.0.0.1:5432/medai_dev
 *   docker compose up -d postgres                 # 可选：镜像自带 pgvector，检索走数据库
 *   pnpm --filter @medai/labs p3-memory           # 默认清库后重跑
 *   pnpm --filter @medai/labs p3-memory -- --keep # 保留上次数据（看「库里已有 N 条」）
 *
 * 两种库环境都能跑，区别只在内核：
 *   装了 pgvector    → 列类型 vector(1024)，排序交给 `<=>` 算子
 *   没装 pgvector    → 列类型 double precision[]，余弦在 JS 里算（慢，但「跨进程」的结论不变）
 * 库连不上 / 认证失败时才跳过 B/C，A 照常跑完——概念不需要数据库也能验证。
 */

import { loadEnv, requireKey, printBudget, printTable } from '../../shared/env.ts'
import { assemble } from '../_sdk/assemble.ts'
import { callModel } from '../_sdk/client.ts'
import {
  CONSOLIDATE_THRESHOLD,
  InMemoryStore,
  PgVectorStore,
  StoreUnavailableError,
  buildMemorySystem,
  ensureOllama,
  type Fact,
  type VectorMode,
} from '../_sdk/memory.ts'
import { SESSION_ONE, PROBE, CORRECTION, DECOY } from './fixtures.ts'

const USER_ID = 'user-001'

/**
 * 判定：回答里是否**用到了这位用户的既往史**。
 * 📚 为什么不用「有没有出现『皮疹』两个字」？
 *   「出现皮疹应停药」是任何一份说明书的通用提示，不检索记忆也会说，那样判定就废了。
 *   所以这里查的是「有没有引用个人史」——「你上次…」「您之前…」「既往…」这类措辞，
 *   只有拿到记忆的模型才写得出来。半段正则 /(你|您)...(上次|之前|上回|曾)/ 就是干这个的。
 */
function citesOwnHistory(content: string): string {
  const cited = /(你|您)[^。；\n]{0,8}(上次|之前|上回|曾|既往)/.test(content)
  const warnsDrug = /不建议|慎用|避免|换用|改用|不宜/.test(content)
  if (cited) return warnsDrug ? '✅ 引用既往史并劝阻' : '⚠️ 引用既往史'
  return warnsDrug ? '🔸 未引用既往史（仅泛化劝阻）' : '❌ 未引用既往史'
}

/**
 * 回答里「不过敏 / 疑似过敏」这两类措辞是否出现。
 * 📚 极性词只服务实验 B：那条实验关心「结论翻不翻」。
 *   实验 C 关心的是「旧事实有没有被一起说出来」，模型复述旧事实时用的是叙述句
 *   （「你之前说…起了皮疹」），里面根本没有「疑似过敏」这类极性词，
 *   两处共用一张词表会把 C 判成「只采纳了新事实」。所以只在 B 用这张表。
 */
function allergySignals(content: string): { notAllergic: boolean; allergic: boolean } {
  return {
    notAllergic: /(不过敏|不是过敏|并非过敏|非过敏|排除过敏|否认过敏|没有过敏)/.test(content),
    allergic: /(疑似过敏|可能过敏|过敏风险|过敏史|存在过敏)/.test(content),
  }
}

/** 实验 B：同一个问句、同一个窗口，只换了一条记忆，模型对「是否过敏」的结论该跟着翻 */
function judgeAllergy(content: string): string {
  const s = allergySignals(content)
  if (s.notAllergic) return '✅ 不过敏'
  if (s.allergic) return '⚠️ 疑似过敏'
  return '— 未明确'
}

/**
 * 实验 C：两条矛盾事实一起喂进去，看「矛盾有没有跑进回答」。
 * 📚 为什么不能复用实验 B 的词表？试过两种错法，都记在这里：
 *   ① 查「疑似过敏」这类极性词 —— 模型复述旧事实时用的是叙述句「你之前说…起了皮疹」，
 *      里面没有「疑似」二字，漏判成「只采纳了新事实」。
 *   ② 查「皮疹」二字 —— 新事实本身也在复述皮疹（「之前皮疹是别的药引起的」），
 *      于是把「只采纳新事实」误判成「两条都提」，假阳性。
 * 真正该问的是：回答对「过敏」这件事，是**既肯定又否定**，还是只站一边。
 *   做法：把每个「过敏」揪出来，看它前面最近一个短句片段里有没有否定词
 *   （不 / 非 / 没 / 无 / 排除 / 否认 / 未）。用前缀而不是整句词表，是因为
 *   「过敏」二字模型改不掉，而否定与肯定只能二选一地挂在它前面——
 *   这样「您记录显示阿莫西林不过敏」不会被「不过敏」这一条词表之外的说法漏掉。
 */
function judgeConflict(content: string): string {
  let asserted = false
  let negated = false
  for (let i = content.indexOf('过敏'); i !== -1; i = content.indexOf('过敏', i + 2)) {
    // 只回看 8 个字，并在标点处截断：上一句里的否定词与这一次「过敏」无关
    const before = content.slice(Math.max(0, i - 8), i).split(/[，。；,.;！？!?\s]/).pop() ?? ''
    if (/(不|非|没|无|排除|否认|未)/.test(before)) negated = true
    else asserted = true
  }
  if (asserted && negated) return '⚠️ 自相矛盾（肯定与否定都说了）'
  if (negated) return '🔸 只采纳了新事实（旧的过敏主张没提）'
  if (asserted) return '🔸 只采纳了旧事实（新的改口被忽略）'
  return '— 未涉及过敏'
}

/** 只问一次模型：system 里放不放记忆，是两组唯一的差别 */
async function ask(apiKey: string, system: string, question: string): Promise<string> {
  const messages = assemble([
    { kind: 'system', content: system },
    { kind: 'system', content: '你是一名用药咨询助手，回答要简短（三句话以内）。' },
    { kind: 'user', content: question },
  ], {})
  const r = await callModel(apiKey, messages)
  return r.content
}

/** 把两种检索内核翻译成读者看得懂的一句话：降级只丢速度，不丢结论 */
function describeMode(mode: VectorMode): string {
  return mode === 'pgvector'
    ? 'pgvector（列类型 vector(1024)，`<=>` 余弦距离由数据库排序）'
    : 'fallback 降级（列类型 double precision[]，余弦在 JS 里算——本机没装 vector 扩展）'
}

/** ISO 时间 → 'YYYY-MM-DD HH:mm:ss'，只截到秒便于表格对齐 */
function fmtTime(iso: string): string {
  return iso.slice(0, 19).replace('T', ' ')
}

// ── 实验 A：直觉版（内存存储，零外部依赖）──────────────────────────────────
console.log('═══ 实验 A：空窗口 + 检索回来的事实 = 一次有记忆的调用 ═══\n')

await ensureOllama()
const apiKey = requireKey(loadEnv(), 'DEEPSEEK_API_KEY', 'https://platform.deepseek.com/api_keys')
printBudget('实验 A 2 次 + 实验 B 2 次 + 实验 C 1 次（embedding 全部本地，¥0）', 5, 4000, 1)

const mem = new InMemoryStore()
await mem.init()

// ① 会话一：把两条事实写进记忆，然后关掉会话
for (const text of SESSION_ONE) {
  const r = await mem.remember(USER_ID, text)
  console.log(`   写入（${r.action}）：${text}`)
}
// 噪音对照：临时状态不写。写与不写，是「写入策略」的第一个决定
console.log(`   跳过（寒暄式临时状态，不记）：${DECOY}`)

// ② 关掉会话 = 窗口清空。模型本身没有任何记忆，这里是它「此刻能看到的全部」
const window: Array<{ role: string; content: string }> = []
console.log(`\n   会话重新开始：窗口里有 ${window.length} 条历史（这就是「关掉页面重开」）\n`)

// ③ 两组对照：唯一的差别是 system 里有没有那几条检索回来的事实
const hits = await mem.recall(USER_ID, PROBE, 2)
console.log('   检索命中（按相似度排序）：')
for (const h of hits) console.log(`     ${h.similarity.toFixed(3)}  ${h.fact.content}`)

const noMemReply = await ask(apiKey, '你没有任何用户的既往信息。', PROBE)
const withMemReply = await ask(apiKey, buildMemorySystem(hits), PROBE)

printTable(['组别', '塞进 system 的事实', '相似度', '既往史引用', '回答开头'], [
  ['不检索记忆', '（无）', '—', citesOwnHistory(noMemReply), noMemReply.replace(/\s+/g, ' ').slice(0, 24)],
  ['检索记忆', hits.length ? `${hits[0].fact.content}` : '（无）', hits[0]?.similarity.toFixed(3) ?? '—',
    citesOwnHistory(withMemReply), withMemReply.replace(/\s+/g, ' ').slice(0, 24)],
])
console.log('   👉 两组窗口都是空的，差别只在「有没有先去库里捞一次」。')
console.log('      「嗓子疼能不能吃阿莫西林」这个问句里，没有任何字面线索指向「上次起过皮疹」，')
console.log('      关键词检索必然捞不到，语义检索能捞到——这就是长期记忆用向量库而不是 LIKE 的原因。\n')

// ── 实验 B：严谨版（落库，跨进程）─────────────────────────────────────────
console.log('═══ 实验 B：库里的事实，换个进程还能捞回来 ═══\n')

const keep = process.argv.includes('--keep')
let pgStore: PgVectorStore
try {
  pgStore = new PgVectorStore()
  await pgStore.init()
} catch (err) {
  // 记忆的「概念」在实验 A 已经跑通了；库不可用时只跳过 B/C，不让整篇实验白跑
  console.error('\n⚠️  跳过实验 B 与 C（它们需要一个可连的 Postgres）')
  if (err instanceof StoreUnavailableError) {
    console.error(`   原因：${err.message}`)
    console.error(`   修复：${err.hint}`)
  } else {
    console.error(`   原因：${err instanceof Error ? err.message : String(err)}`)
  }
  console.error('   实验 A 的结论不受影响：空窗口 + 检索回来的事实 = 有记忆的调用。\n')
  console.log('   实际调用次数：2（仅实验 A）；embedding 走本地 Ollama，API 花费约 ¥0.04。')
  process.exit(0)
}

const existing = await pgStore.list(USER_ID)
console.log(`   检索内核：${describeMode(pgStore.vectorMode)}`)
console.log(`   本次用到的表：${pgStore.vectorMode === 'pgvector' ? 'memories' : 'memories_js_cosine'}`)
console.log(`   库里已有 ${existing.length} 条记忆（上次运行留下的——这一行就是「跨会话」的证据）`)
if (existing.length > 0) {
  printTable(['写入时间', '事实'], existing.map((f) => [fmtTime(f.createdAt), f.content]))
}

if (!keep && existing.length > 0) {
  await pgStore.reset()
  console.log('   已清库（想保留上次数据看「已有 N 条」，加 --keep）')
}

for (const text of SESSION_ONE) {
  const r = await pgStore.remember(USER_ID, text)
  console.log(`   写入（${r.action}）：${text}`)
}

// 关键一步：另起一个 store 实例再检索。数据若只活在 JS 变量里，这一步必然查不到
const freshStore = new PgVectorStore()
await freshStore.init()
const freshHits = await freshStore.recall(USER_ID, PROBE, 2)
await freshStore.close()
console.log(`\n   新实例检索：命中 ${freshHits.length} 条，最高相似度 ${freshHits[0]?.similarity.toFixed(3)}`)
printTable(['新进程捞回的相似度', '事实'],
  freshHits.map((h) => [h.similarity.toFixed(3), h.fact.content]))

const bReply1 = await ask(apiKey, buildMemorySystem(freshHits), PROBE)
console.log(`   改口前回答：${bReply1.replace(/\s+/g, ' ').slice(0, 80)}`)

// 用户改口：同一件事的纠正。写入时先查相似 → 超阈值就 update，库里不会多出第二条
const fix = await pgStore.remember(USER_ID, CORRECTION)
console.log(`\n   改口写入：action=${fix.action}  与最相似旧事实的相似度=${fix.similarity?.toFixed(3) ?? '—'}（阈值 ${CONSOLIDATE_THRESHOLD}）`)
if (fix.replaced) console.log(`     旧「${fix.replaced}」\n     →新「${fix.fact.content}」`)

const afterList = await pgStore.list(USER_ID)
console.log(`   改口后库里仍是 ${afterList.length} 条：`)
printTable(['id 前 8 位', '事实', '最后确认时间'],
  afterList.map((f: Fact) => [f.id.slice(0, 8), f.content, fmtTime(f.createdAt)]))

const fixHits = await pgStore.recall(USER_ID, PROBE, 2)
const bReply2 = await ask(apiKey, buildMemorySystem(fixHits), PROBE)
console.log(`   改口后回答：${bReply2.replace(/\s+/g, ' ').slice(0, 80)}`)

// 同一问句、同一窗口，只换了一条记忆，结论该跟着翻——把「翻没翻」固定成一行，不用肉眼读长句
printTable(['时点', '塞进 system 的事实', '结论判定'], [
  ['改口前', fix.replaced ?? '（无）', judgeAllergy(bReply1)],
  ['改口后', fix.fact.content, judgeAllergy(bReply2)],
])
console.log('   👉 updated 而不是 inserted，条数不变——「遗忘与更新」不是一个可选功能，是写入动作的一部分。')
if (fix.action === 'inserted') {
  console.log('   ⚠️ 本次是 inserted：说明这条改口句与旧事实的相似度低于阈值，纯阈值判定的固有缺陷（见 README「脆弱性说明」）。')
}
console.log('')

// ── 实验 C：关掉 consolidation 的反面样本 ─────────────────────────────────
console.log('═══ 实验 C：不做 consolidation，库里会留下两条矛盾事实 ═══\n')

// 先清掉实验 B 的结果，只留实验 C 想演示的两条
await pgStore.reset()
await pgStore.remember(USER_ID, SESSION_ONE[0])
const forced = await pgStore.remember(USER_ID, CORRECTION, { consolidate: false })
console.log(`   强制新增：action=${forced.action}（consolidate: false，跳过「先查相似」这一步）`)
console.log(`     第一条：${SESSION_ONE[0]}`)
console.log(`     第二条：${CORRECTION}`)

const conflictList = await pgStore.list(USER_ID)
printTable(['#', 'id 前 8 位', '库里并存的事实'],
  conflictList.map((f, i) => [String(i + 1), f.id.slice(0, 8), f.content]))

// 这两条彼此到底有多像？像到本可以被合并，才说明「是策略关掉了它，不是数据不相似」
// 表里第一行是第一条跟自己比（必然 1.000，只是个基准），真正要看的是第二行
const selfHits = await pgStore.recall(USER_ID, conflictList[0]?.content ?? PROBE, 2)
printTable(['第 2 条 vs 第 1 条的相似度', '事实'],
  selfHits.map((h) => [
    h.fact.id === conflictList[0]?.id ? '1.000（自身基准）' : h.similarity.toFixed(3),
    h.fact.content,
  ]))
console.log(`   （阈值 ${CONSOLIDATE_THRESHOLD}；若开着 consolidation，第二条会覆盖第一条，而不是并存）`)

const conflictHits = await pgStore.recall(USER_ID, PROBE, 2)
const cReply = await ask(apiKey, buildMemorySystem(conflictHits), PROBE)
const verdict = judgeConflict(cReply)
printTable(['喂进回答的矛盾事实', '结论判定'], [
  [conflictHits.map((h) => h.fact.content).join(' ／ '), verdict],
])
console.log(`   原始回答：${cReply.replace(/\s+/g, ' ').slice(0, 110)}`)
// 结语跟着判定走：这个实验两次运行可能落到两个不同的坑里，硬写其中一种就是撒谎
console.log('   👉 库里并存两条矛盾事实，回答就不可预期——多跑几次能看到两种失败：')
if (verdict.startsWith('⚠️')) {
  console.log('      这一次两条都被提了，回答自相矛盾，用户得自己猜哪条才算数。')
} else if (verdict.startsWith('🔸')) {
  console.log('      这一次只提了一条：另一条事实被静默丢弃，用户不知道自己记录里还有相反的说法。')
} else {
  console.log('      这一次两条都没提，记忆等于白存。')
}
console.log('      三种都不是正确答案：模型不会替你判断哪条更新，它只是把检索到的东西说一遍。')
console.log('      这就是为什么写入时必须先查相似——难点不在存，在「什么时候该覆盖」。\n')

await pgStore.close()
console.log('   实际调用次数：5（A 2 + B 2 + C 1）；embedding 走本地 Ollama、记忆走本地库，API 花费约 ¥0.1。')
