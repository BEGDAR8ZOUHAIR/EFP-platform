import bcrypt from 'bcryptjs'
import { buildSeedCollections, seedUsers } from './seedData.js'
import { countRecords, create, createUser, findUserByEmail } from './db/index.js'

export async function seedIfEmpty() {
  let seeded = 0

  for (const user of seedUsers) {
    if (!(await findUserByEmail(user.email))) {
      await createUser({ ...user, password_hash: bcrypt.hashSync(user.password, 10) })
      seeded += 1
    }
  }

  for (const [kind, items] of Object.entries(buildSeedCollections())) {
    if ((await countRecords(kind)) === 0) {
      for (const item of items) await create(kind, item, item.id)
      seeded += items.length
    }
  }

  return seeded
}

if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('/server/seed.js')) {
  const { initDb } = await import('./db/index.js')
  await initDb()
  const count = await seedIfEmpty()
  console.log(`[seed] inserted ${count} records`)
  process.exit(0)
}
