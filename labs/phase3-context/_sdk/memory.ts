/**
 * 阶段三 · 记忆系统：04 篇起所有「跨会话记住事实」的实验共用。
 *
 * 📚 知识点：记忆系统真正的抽象不是「存哪里」，而是这三个动作——
 *   写入 remember：先判断「这条事实是新的，还是在改旧的」，再决定 insert 还是 update
 *   检索 recall  ：「这次提问」和哪几条旧事实有关，取 Top-K
 *   遗忘         ：过期 / 冲突 / 纠错，三种处置都落在「写入时先查相似」这一个动作上
 * 所以这里先定义 MemoryStore 接口，再给两个实现：
 *   InMemoryStore —— 数组 + 余弦，零外部依赖，用来把概念跑通（直觉版）
 *   PgVectorStore —— Postgres + pgvector，进程重启后数据还在（严谨版）
 *                    没装 vector 扩展时自动降级：列类型改 double precision[]，余弦在 JS 里算，
 *                    只丢检索速度、不丢跨进程持久化——本机原生 PG 也能把实验 B/C 跑完
 * 换存储不用改调用方，这正是「记忆是能力、向量库只是存储层」的代码表达。
 *
 * 与阶段二 06 篇的分工：embedding 的实现照抄 06 篇（本地 Ollama，零成本），
 * 但 06 篇的 cosine 是模块私有没导出，这里重写一份并 export。
 */

import { randomUUID } from 'node:crypto'
import pg from 'pg'
import { loadEnv } from '../../shared/env.ts'

const OLLAMA_HOST = loadEnv().OLLAMA_HOST ?? 'http://127.0.0.1:11434'
const EMBED_MODEL = 'qwen3-embedding:0.6b'

/** qwen3-embedding:0.6b 输出 1024 维；换模型必须同步改这个常数和建表语句 */
export const EMBED_DIM = 1024

/** 默认连接串：与 docker-compose.yml 的 pgvector 服务一致 */
export const DEFAULT_DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/medai_dev'

// ── 一、Embedding：与阶段二 06 篇同一套调用 ────────────────────────────────

/** 检查 Ollama 与模型是否就绪；缺了给中文提示并退出，不抛栈 */
export async function ensureOllama(): Promise<void> {
  let res: Response
  try {
    res = await fetch(`${OLLAMA_HOST}/api/tags`)
  } catch {
    console.error(`\n❌ 连不上 Ollama（${OLLAMA_HOST}）`)
    console.error('   请确认已启动：ollama serve\n')
    process.exit(1)
  }
  if (!res.ok) {
    console.error(`\n❌ Ollama 返回 ${res.status}（${OLLAMA_HOST}）`)
    console.error('   请确认已启动：ollama serve\n')
    process.exit(1)
  }
  const { models } = (await res.json()) as { models: Array<{ name: string }> }
  if (!models.some((m) => m.name === `${EMBED_MODEL}:latest` || m.name === EMBED_MODEL)) {
    console.error(`\n❌ 本地还没有模型 ${EMBED_MODEL}`)
    console.error(`   先执行：ollama pull ${EMBED_MODEL}\n`)
    process.exit(1)
  }
}

/** 一段或多段文本 → 定长向量。本地推理，零 API 费用 */
export async function embed(texts: string[]): Promise<number[][]> {
  const res = await fetch(`${OLLAMA_HOST}/api/embed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: EMBED_MODEL, input: texts }),
  })
  if (!res.ok) throw new Error(`Ollama ${res.status}：${await res.text()}`)
  const json = (await res.json()) as { embeddings: number[][] }
  return json.embeddings
}

/** 余弦相似度：1 最像、0 无关、-1 相反。InMemoryStore 的排序全靠它 */
export function cosine(a: number[], b: number[]): number {
  let dot = 0
  let na = 0
  let nb = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    na += a[i] * a[i]
    nb += b[i] * b[i]
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb))
}

// ── 二、接口：记忆的三个动作，与「存在哪」无关 ─────────────────────────────

/** 一条事实：关于用户的一句可检索陈述 */
export interface Fact {
  id: string
  /** 「我对青霉素过敏」——存原句，不存摘要：事实要能原样回灌给模型 */
  content: string
  /** 1024 维向量。存下来的目的只有一个：让「换个说法提问」也能检索到 */
  embedding: number[]
  /** 记忆必须按用户隔离：A 的过敏史不能出现在 B 的对话里 */
  userId: string
  /** ISO 时间戳。过期判断与「新鲜度加权」都靠它 */
  createdAt: string
}

export interface RememberResult {
  /** inserted = 新事实；updated = 覆盖了旧事实 */
  action: 'inserted' | 'updated'
  fact: Fact
  /** updated 时被覆盖的旧事实原文，用来打印「旧 → 新」 */
  replaced?: string
  /** 与最相似旧事实的相似度，用来对照阈值是否合理 */
  similarity?: number
}

export interface MemoryStore {
  /** 建表 / 建索引；内存实现是空操作，保留是为了让调用方代码完全一致 */
  init(): Promise<void>
  remember(userId: string, content: string, opts?: { consolidate?: boolean }): Promise<RememberResult>
  recall(userId: string, query: string, k?: number): Promise<Array<{ fact: Fact; similarity: number }>>
  list(userId: string): Promise<Fact[]>
  reset(): Promise<void>
}

/** 存储不可用（连不上库 / 没装 pgvector）：让调用方决定是退出还是跳过这一段实验 */
export class StoreUnavailableError extends Error {
  /** 给读者看的可执行修复步骤（命令级） */
  readonly hint: string

  constructor(message: string, hint: string) {
    super(message)
    this.name = 'StoreUnavailableError'
    this.hint = hint
  }
}

/**
 * 📚 知识点：consolidation 阈值——「多相似才算同一条事实」。
 * 实测（本地 qwen3-embedding:0.6b，与「我上次吃阿莫西林后起了皮疹。」比对）：
 *   「我上次吃阿莫西林后起了皮疹，后来好了。」 0.988  ← 同一条，应该 update
 *   「更正一下：那次皮疹其实是别的药引起的…」   0.894  ← 改口，应该 update
 *   「我去年吃头孢也起过疹子。」                0.832  ← **不该合并**，却也很像（阈值的坑）
 *   「我嗓子疼，能吃阿莫西林吗？」              0.499  ← 提问不是事实，不该写入
 *   「我今天有点咳嗽。」                        0.420  ← 临时状态
 *   「我今年 35 岁。」                          0.251  ← 无关事实
 * 0.75 这个数的意义：把「改口」这类目标命中，把「无关事实」挡在外面。
 * 但它很脆弱——0.832 的「头孢也起疹子」会被误判成同一条而被覆盖，
 * 说明「相似 ≠ 同一事实」。生产里要靠 LLM 判定 add/update/delete，纯阈值只是学习脚手架的近似。
 */
export const CONSOLIDATE_THRESHOLD = 0.75

/**
 * 检索结果怎么回到上下文：拼成 system 段。
 * 📚 知识点：这一步才是「长期记忆」与「RAG」的共同本质——
 * 存在库里的东西不会自动被模型看到，必须在每次调用前「检索 → 拼进窗口」。
 */
export function buildMemorySystem(facts: Array<{ fact: Fact; similarity: number }>): string {
  if (facts.length === 0) return '【关于这位用户，暂无可用的已知事实】'
  const lines = facts.map((f) => `- ${f.fact.content}`)
  return ['【关于这位用户已知的事实】', ...lines, '回答涉及用药时，必须优先遵循以上事实；若与用户本次说法冲突，先提醒复查。'].join('\n')
}

// ── 三、实现一：内存版（直觉版，零外部依赖）────────────────────────────────

/** 数组 + 余弦。进程一退出就没了——正好用来对照「长期记忆该存在哪」 */
export class InMemoryStore implements MemoryStore {
  private rows: Fact[] = []

  async init(): Promise<void> {
    // 内存实现没有表也没有索引，留空方法只为让调用方两种存储写法一致
  }

  async remember(userId: string, content: string, opts?: { consolidate?: boolean }): Promise<RememberResult> {
    const [vec] = await embed([content])
    // 先查「有没有长得像的旧事实」——这一个动作同时承担了「去重」和「纠错」两件事
    if (opts?.consolidate !== false) {
      const [best] = await this.search(userId, vec, 1)
      if (best && best.similarity >= CONSOLIDATE_THRESHOLD) {
        const updated: Fact = { ...best.fact, content, embedding: vec }
        this.rows = this.rows.map((r) => (r.id === updated.id ? updated : r))
        return { action: 'updated', fact: updated, replaced: best.fact.content, similarity: best.similarity }
      }
    }
    const fact: Fact = { id: randomUUID(), content, embedding: vec, userId, createdAt: new Date().toISOString() }
    this.rows.push(fact)
    return { action: 'inserted', fact }
  }

  async recall(userId: string, query: string, k = 3): Promise<Array<{ fact: Fact; similarity: number }>> {
    const [vec] = await embed([query])
    return this.search(userId, vec, k)
  }

  async list(userId: string): Promise<Fact[]> {
    return this.rows.filter((r) => r.userId === userId)
  }

  async reset(): Promise<void> {
    this.rows = []
  }

  /** 内部检索：拿向量比余弦，不走 embedding（remember 已经算过一次了，不重复花钱） */
  private async search(userId: string, vec: number[], k: number): Promise<Array<{ fact: Fact; similarity: number }>> {
    return this.rows
      .filter((r) => r.userId === userId)
      .map((fact) => ({ fact, similarity: cosine(vec, fact.embedding) }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, k)
  }
}

// ── 四、实现二：pgvector 版（严谨版，跨进程）───────────────────────────────

/**
 * 向量列的两种存法：
 *   pgvector —— 列类型 vector(1024)，检索交给数据库的 `<=>` 余弦距离算子（生产做法）
 *   fallback —— 列类型 double precision[]，把向量当普通数组存，余弦在 JS 里算（本机没装扩展时的降级）
 * 📚 知识点：降级模式牺牲的**只有检索速度**，不牺牲「跨进程持久化」这个核心结论——
 * 数据仍然在 PG 里，新进程仍然读得到。没装 pgvector 不该让整段实验跑不起来。
 */
export type VectorMode = 'pgvector' | 'fallback'

/**
 * 数据库原始行：字段是 snake_case，且 pgvector 的 vector 列在驱动里表现为字符串 `'[0.1,...]'`。
 * 它和 Fact 长得像但不是同一个东西，所以必须过一层 rowToFact，不能靠 `query<Fact>` 蒙混。
 */
interface MemoryRow {
  id: string
  user_id: string
  content: string
  embedding: number[] | string
  created_at: Date | string
}

/**
 * Postgres + pgvector。与内存版的差别只有一处：相似度不再由 JS 算，交给数据库的 `<=>` 算子。
 * 📚 知识点：为什么长期记忆必须落库？因为「跨会话」的前提是「跨进程」——
 * 进程内存里的数组随 node 退出一起消失，而库里的行还在。
 */
export class PgVectorStore implements MemoryStore {
  private pool: pg.Pool
  private mode: VectorMode = 'fallback'
  /** 两种模式的列类型不兼容，用两张表：切换环境时不用先删表 */
  private table = 'memories'

  constructor(connectionString = loadEnv().DATABASE_URL || DEFAULT_DATABASE_URL) {
    this.pool = new pg.Pool({ connectionString })
  }

  /** 实际走的是哪条路径，给实验脚本打印用 */
  get vectorMode(): VectorMode {
    return this.mode
  }

  /**
   * 连通性 → 探测 pgvector → 建表建索引。
   * 连不上库 / 认证失败时抛 StoreUnavailableError，由调用方决定「整段退出」还是「跳过需要库的实验」。
   * 只差 pgvector 扩展**不算**不可用：降级到 JS 余弦继续跑。
   */
  async init(): Promise<void> {
    await this.assertReachable()
    this.mode = (await this.enableVectorExtension()) ? 'pgvector' : 'fallback'
    this.table = this.mode === 'pgvector' ? 'memories' : 'memories_js_cosine'
    await this.createSchema()
  }

  async remember(userId: string, content: string, opts?: { consolidate?: boolean }): Promise<RememberResult> {
    const [vec] = await embed([content])
    // 先查「有没有长得像的旧事实」——这一个动作同时承担了「去重」和「纠错」两件事
    if (opts?.consolidate !== false) {
      const [best] = await this.search(userId, vec, 1)
      if (best && best.similarity >= CONSOLIDATE_THRESHOLD) {
        const fact = await this.updateRow(best.fact.id, content, vec)
        return { action: 'updated', fact, replaced: best.fact.content, similarity: best.similarity }
      }
    }
    return { action: 'inserted', fact: await this.insertRow(userId, content, vec) }
  }

  async recall(userId: string, query: string, k = 3): Promise<Array<{ fact: Fact; similarity: number }>> {
    const [vec] = await embed([query])
    return this.search(userId, vec, k)
  }

  async list(userId: string): Promise<Fact[]> {
    const rows = await this.pool.query<MemoryRow>(
      `SELECT * FROM ${this.table} WHERE user_id = $1 ORDER BY created_at`,
      [userId],
    )
    return rows.rows.map(rowToFact)
  }

  async reset(): Promise<void> {
    await this.pool.query(`TRUNCATE ${this.table}`)
  }

  async close(): Promise<void> {
    await this.pool.end()
  }

  // ── 内部：初始化 ────────────────────────────────────────────────────────

  /** 连不上就给出「该改哪一行」级别的中文提示，而不是丢一串 English stack */
  private async assertReachable(): Promise<void> {
    try {
      await this.pool.query('SELECT 1')
    } catch (err) {
      const code = (err as { code?: string }).code ?? 'ERR'
      const msg = err instanceof Error ? err.message : String(err)
      throw new StoreUnavailableError(`Postgres 不可用（${code}）：${msg}`, connectHint(code))
    }
  }

  /** 有 vector 扩展文件就装；没有 / 没权限就返回 false 走降级，不把它当成致命错误 */
  private async enableVectorExtension(): Promise<boolean> {
    const probe = await this.pool.query<{ available: boolean }>(
      "SELECT EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'vector') AS available",
    )
    if (!probe.rows[0]?.available) return false
    try {
      await this.pool.query('CREATE EXTENSION IF NOT EXISTS vector')
      return true
    } catch {
      // 扩展文件在、但当前用户没 CREATE EXTENSION 权限：同样降级
      return false
    }
  }

  private async createSchema(): Promise<void> {
    const column = this.mode === 'pgvector' ? `vector(${EMBED_DIM})` : 'double precision[]'
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS ${this.table} (
        id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id    text NOT NULL,
        content    text NOT NULL,
        embedding  ${column} NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `)
    // 记忆量小，先建普通 B-tree 做 user_id 过滤；向量索引（hnsw）等条数上来再加
    await this.pool.query(`CREATE INDEX IF NOT EXISTS ${this.table}_user_idx ON ${this.table} (user_id)`)
  }

  // ── 内部：写入 ──────────────────────────────────────────────────────────

  /** 改口时 created_at 一起刷新：这条事实「最后一次被确认」的时间才是新的 */
  private async updateRow(id: string, content: string, vec: number[]): Promise<Fact> {
    const rows = await this.pool.query<MemoryRow>(
      `UPDATE ${this.table}
          SET content = $1, embedding = ${this.embedSlot(2)}, created_at = now()
        WHERE id = $3
        RETURNING *`,
      [content, this.embedValue(vec), id],
    )
    return rowToFact(rows.rows[0])
  }

  private async insertRow(userId: string, content: string, vec: number[]): Promise<Fact> {
    const rows = await this.pool.query<MemoryRow>(
      `INSERT INTO ${this.table} (user_id, content, embedding)
       VALUES ($1, $2, ${this.embedSlot(3)})
       RETURNING *`,
      [userId, content, this.embedValue(vec)],
    )
    return rowToFact(rows.rows[0])
  }

  // ── 内部：检索 ──────────────────────────────────────────────────────────

  /**
   * `<=>` 是**余弦距离**（1 - 余弦相似度），越小越近。
   * 📚 知识点：这里要把距离换回相似度再返回，才能和内存版、和阶段二 06 篇的口径对上——
   * 否则同一个 0.75 阈值，在两个实现里含义相反，那是 bug 温床。
   */
  private async search(userId: string, vec: number[], k: number): Promise<Array<{ fact: Fact; similarity: number }>> {
    if (this.mode === 'fallback') return this.searchInJs(userId, vec, k)
    const rows = await this.pool.query<MemoryRow & { distance: number }>(
      `SELECT *, embedding <=> $1::vector AS distance
         FROM ${this.table}
        WHERE user_id = $2
        ORDER BY distance
        LIMIT $3`,
      [toVectorLiteral(vec), userId, k],
    )
    return rows.rows.map((row) => ({ fact: rowToFact(row), similarity: 1 - Number(row.distance) }))
  }

  /**
   * 降级检索：把该用户的向量全捞回来在 JS 里算余弦。
   * 📚 这就是「没有向量索引」的真实代价——O(n) 全表扫描，和 InMemoryStore 一个复杂度，
   * 只是数据活在了库里所以跨进程还在。几千条以上就该装 pgvector 建 HNSW 索引。
   */
  private async searchInJs(userId: string, vec: number[], k: number): Promise<Array<{ fact: Fact; similarity: number }>> {
    const rows = await this.pool.query<MemoryRow>(`SELECT * FROM ${this.table} WHERE user_id = $1`, [userId])
    return rows.rows
      .map((row) => {
        const fact = rowToFact(row)
        return { fact, similarity: cosine(vec, fact.embedding) }
      })
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, k)
  }

  // ── 内部：两种模式下的参数写法 ──────────────────────────────────────────

  /** 返回 `$2::vector` 或 `$2::double precision[]` 这样的占位符 */
  private embedSlot(index: number): string {
    return this.mode === 'pgvector' ? `$${index}::vector` : `$${index}::double precision[]`
  }

  /** pgvector 只认 '[0.1,0.2]' 字符串；float8[] 直接给 number[] 让驱动序列化 */
  private embedValue(vec: number[]): string | number[] {
    return this.mode === 'pgvector' ? toVectorLiteral(vec) : vec
  }
}

/** pg 驱动不认 number[]，要写成 '[0.1,0.2,...]' 这样的字符串字面量 */
function toVectorLiteral(vec: number[]): string {
  return `[${vec.join(',')}]`
}

/** pgvector 读回来的 '[0.1,0.2]' → number[] */
function parseVectorLiteral(text: string): number[] {
  return text
    .slice(1, -1)
    .split(',')
    .filter(Boolean)
    .map(Number)
}

/**
 * 📚 知识点：为什么必须有这一层映射？
 * 表里是 snake_case（user_id / created_at），接口是 camelCase（userId / createdAt）。
 * 写 `pool.query<Fact>('SELECT *')` 只是「让编译器闭嘴」——泛型参数不做任何运行时转换，
 * 拿到手的对象上 userId 依然是 undefined，一取属性就 TypeError。类型断言不能代替字段映射。
 */
function rowToFact(row: MemoryRow): Fact {
  return {
    id: row.id,
    content: row.content,
    embedding: typeof row.embedding === 'string' ? parseVectorLiteral(row.embedding) : row.embedding.map(Number),
    userId: row.user_id,
    createdAt: new Date(row.created_at).toISOString(),
  }
}

/** 按错误码给出「改哪个文件、哪个值」级别的修复步骤 */
function connectHint(code: string): string {
  if (code === '28P01' || code === '28000') {
    return '用户名或密码不对。把 .env.local 的 DATABASE_URL 改成 postgresql://<用户名>:<密码>@127.0.0.1:5432/medai_dev'
  }
  if (code === '3D000') {
    return '库不存在。先建库：psql -U postgres -c "CREATE DATABASE medai_dev"'
  }
  if (code === 'ECONNREFUSED') {
    return '连不上库。启动本机 Postgres 服务（services.msc 里找 postgresql-x64-18），或 docker compose up -d postgres'
  }
  return '检查 .env.local 的 DATABASE_URL 与 Postgres 服务状态'
}
