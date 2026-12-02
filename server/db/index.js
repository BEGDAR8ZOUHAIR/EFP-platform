import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import Database from 'better-sqlite3'
import pg from 'pg'
import { MongoClient } from 'mongodb'
import { DATABASE_URL, DB_DRIVER, MONGODB_URI, MONGO_DB } from '../config.js'

const { Pool } = pg

let sqlite = null
let pool = null
let mongoClient = null
let mongoDb = null

const now = () => new Date().toISOString()
const newId = () => crypto.randomUUID()

const PG_SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
  role TEXT NOT NULL, name TEXT NOT NULL, initials TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS records (
  kind TEXT NOT NULL, id TEXT NOT NULL, data JSONB NOT NULL,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, PRIMARY KEY (kind, id)
);
CREATE INDEX IF NOT EXISTS idx_records_kind ON records(kind);
`

export async function initDb() {
  if (DB_DRIVER === 'mongodb') {
    mongoClient = new MongoClient(MONGODB_URI)
    await mongoClient.connect()
    mongoDb = mongoClient.db(MONGO_DB)
    await mongoDb.collection('records').createIndex({ kind: 1, id: 1 }, { unique: true })
    await mongoDb.collection('users').createIndex({ email: 1 }, { unique: true })
    console.log(`[db] MongoDB connected (${MONGO_DB})`)
  } else if (DB_DRIVER === 'postgres') {
    pool = new Pool({ connectionString: DATABASE_URL, ssl: process.env.PG_SSL === 'true' ? { rejectUnauthorized: false } : undefined })
    await pool.query(PG_SCHEMA)
    console.log('[db] PostgreSQL connected')
  } else {
    const dir = path.resolve('data')
    fs.mkdirSync(dir, { recursive: true })
    sqlite = new Database(path.join(dir, 'ecole.db'))
    sqlite.pragma('journal_mode = WAL')
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
        role TEXT NOT NULL, name TEXT NOT NULL, initials TEXT NOT NULL DEFAULT '',
        color TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS records (
        kind TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL,
        created_at TEXT NOT NULL, updated_at TEXT NOT NULL, PRIMARY KEY (kind, id)
      );
      CREATE INDEX IF NOT EXISTS idx_records_kind ON records(kind);
    `)
    console.log('[db] SQLite ready at data/ecole.db')
  }
}

function parseRow(row) {
  if (!row) return null
  return { id: row.id, ...(typeof row.data === 'string' ? JSON.parse(row.data) : row.data), createdAt: row.created_at, updatedAt: row.updated_at }
}

function mongoRecord(doc) {
  if (!doc) return null
  return { id: doc.id, ...doc.data, createdAt: doc.created_at, updatedAt: doc.updated_at }
}

function mongoUser(doc) {
  if (!doc) return null
  const { _id, ...rest } = doc
  return rest
}

// ---- records ---------------------------------------------------------------

export async function list(kind) {
  if (DB_DRIVER === 'mongodb') {
    const docs = await mongoDb.collection('records').find({ kind }).sort({ created_at: 1 }).toArray()
    return docs.map(mongoRecord)
  }
  if (DB_DRIVER === 'postgres') {
    const { rows } = await pool.query('SELECT * FROM records WHERE kind = $1 ORDER BY created_at ASC', [kind])
    return rows.map(parseRow)
  }
  return sqlite.prepare('SELECT * FROM records WHERE kind = ? ORDER BY created_at ASC').all(kind).map(parseRow)
}

export async function get(kind, id) {
  if (DB_DRIVER === 'mongodb') return mongoRecord(await mongoDb.collection('records').findOne({ kind, id }))
  if (DB_DRIVER === 'postgres') {
    const { rows } = await pool.query('SELECT * FROM records WHERE kind = $1 AND id = $2', [kind, id])
    return parseRow(rows[0])
  }
  return parseRow(sqlite.prepare('SELECT * FROM records WHERE kind = ? AND id = ?').get(kind, id))
}

export async function create(kind, data, id) {
  const recordId = id || data.id || newId()
  const stamp = now()
  const payload = { ...data, id: recordId }
  if (DB_DRIVER === 'mongodb') {
    await mongoDb.collection('records').updateOne(
      { kind, id: recordId },
      { $set: { kind, id: recordId, data: payload, updated_at: stamp }, $setOnInsert: { created_at: stamp } },
      { upsert: true },
    )
  } else if (DB_DRIVER === 'postgres') {
    await pool.query(
      'INSERT INTO records (kind, id, data, created_at, updated_at) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (kind,id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at',
      [kind, recordId, JSON.stringify(payload), stamp, stamp],
    )
  } else {
    sqlite.prepare('INSERT INTO records (kind,id,data,created_at,updated_at) VALUES (?,?,?,?,?) ON CONFLICT(kind,id) DO UPDATE SET data=excluded.data, updated_at=excluded.updated_at')
      .run(kind, recordId, JSON.stringify(payload), stamp, stamp)
  }
  return { ...payload, createdAt: stamp, updatedAt: stamp }
}

export async function update(kind, id, patch) {
  const existing = await get(kind, id)
  if (!existing) return null
  const payload = { ...existing, ...patch, id }
  return create(kind, payload, id)
}

export async function remove(kind, id) {
  if (DB_DRIVER === 'mongodb') { await mongoDb.collection('records').deleteOne({ kind, id }); return true }
  if (DB_DRIVER === 'postgres') await pool.query('DELETE FROM records WHERE kind = $1 AND id = $2', [kind, id])
  else sqlite.prepare('DELETE FROM records WHERE kind = ? AND id = ?').run(kind, id)
  return true
}

export async function countRecords(kind) {
  if (DB_DRIVER === 'mongodb') return mongoDb.collection('records').countDocuments({ kind })
  if (DB_DRIVER === 'postgres') {
    const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM records WHERE kind = $1', [kind])
    return rows[0].n
  }
  return sqlite.prepare('SELECT COUNT(*) AS n FROM records WHERE kind = ?').get(kind).n
}

// ---- users -----------------------------------------------------------------

export async function findUserByEmail(email) {
  const normalized = String(email).toLowerCase()
  if (DB_DRIVER === 'mongodb') return mongoUser(await mongoDb.collection('users').findOne({ email: normalized }))
  if (DB_DRIVER === 'postgres') {
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [normalized])
    return rows[0] || null
  }
  return sqlite.prepare('SELECT * FROM users WHERE email = ?').get(normalized) || null
}

export async function findUserById(id) {
  if (DB_DRIVER === 'mongodb') return mongoUser(await mongoDb.collection('users').findOne({ id }))
  if (DB_DRIVER === 'postgres') {
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id])
    return rows[0] || null
  }
  return sqlite.prepare('SELECT * FROM users WHERE id = ?').get(id) || null
}

export async function listUsers() {
  if (DB_DRIVER === 'mongodb') {
    return (await mongoDb.collection('users').find({}, { projection: { password_hash: 0, _id: 0 } }).toArray()).map(mongoUser)
  }
  if (DB_DRIVER === 'postgres') {
    const { rows } = await pool.query('SELECT id,email,role,name,initials,color,created_at FROM users ORDER BY created_at')
    return rows
  }
  return sqlite.prepare('SELECT id,email,role,name,initials,color,created_at FROM users ORDER BY created_at').all()
}

export async function createUser({ id = newId(), email, password_hash, role, name, initials = '', color = '' }) {
  const record = { id, email: String(email).toLowerCase(), password_hash, role, name, initials, color, created_at: now() }
  if (DB_DRIVER === 'mongodb') {
    await mongoDb.collection('users').updateOne({ email: record.email }, { $setOnInsert: record }, { upsert: true })
  } else if (DB_DRIVER === 'postgres') {
    await pool.query(
      'INSERT INTO users (id,email,password_hash,role,name,initials,color,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (email) DO NOTHING',
      [record.id, record.email, record.password_hash, record.role, record.name, record.initials, record.color, record.created_at],
    )
  } else {
    sqlite.prepare('INSERT OR IGNORE INTO users (id,email,password_hash,role,name,initials,color,created_at) VALUES (?,?,?,?,?,?,?,?)')
      .run(record.id, record.email, record.password_hash, record.role, record.name, record.initials, record.color, record.created_at)
  }
  return findUserByEmail(record.email)
}

export async function updateUser(id, patch) {
  const fields = Object.keys(patch)
  if (!fields.length) return findUserById(id)
  if (DB_DRIVER === 'mongodb') {
    await mongoDb.collection('users').updateOne({ id }, { $set: patch })
  } else if (DB_DRIVER === 'postgres') {
    const sets = fields.map((f, i) => `${f} = $${i + 1}`).join(', ')
    await pool.query(`UPDATE users SET ${sets} WHERE id = $${fields.length + 1}`, [...fields.map((f) => patch[f]), id])
  } else {
    const sets = fields.map((f) => `${f} = ?`).join(', ')
    sqlite.prepare(`UPDATE users SET ${sets} WHERE id = ?`).run(...fields.map((f) => patch[f]), id)
  }
  return findUserById(id)
}

export async function deleteUser(id) {
  if (DB_DRIVER === 'mongodb') { await mongoDb.collection('users').deleteOne({ id }); return true }
  if (DB_DRIVER === 'postgres') await pool.query('DELETE FROM users WHERE id = $1', [id])
  else sqlite.prepare('DELETE FROM users WHERE id = ?').run(id)
  return true
}

export async function closeDb() {
  if (mongoClient) await mongoClient.close()
  if (pool) await pool.end()
  if (sqlite) sqlite.close()
}

export { DB_DRIVER }
