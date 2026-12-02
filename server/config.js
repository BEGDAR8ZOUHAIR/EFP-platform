import dotenv from 'dotenv'

dotenv.config()

export const PORT = Number(process.env.PORT || 4000)
export const JWT_SECRET = process.env.JWT_SECRET || 'ecole-private-dev-secret-change-me'
export const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d'
export const DATABASE_URL = process.env.DATABASE_URL || ''
export const MONGODB_URI = process.env.MONGODB_URI || ''
export const MONGO_DB = process.env.MONGO_DB || 'ecole_platform'
export const DB_DRIVER = MONGODB_URI ? 'mongodb' : DATABASE_URL ? 'postgres' : 'sqlite'
export const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads'
export const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'demo1234'
