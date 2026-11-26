import mongoose from 'mongoose'

mongoose.set('strictQuery', true)

const cache = globalThis as typeof globalThis & {
  __miniPmMongoose?: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null }
}

if (!cache.__miniPmMongoose) {
  cache.__miniPmMongoose = { conn: null, promise: null }
}

const store = cache.__miniPmMongoose

export function isDatabaseError(error: unknown): boolean {
  const name = String((error as { name?: string })?.name || '')
  const message = String((error as { message?: string })?.message || '')
  return (
    name.includes('MongooseServerSelection') ||
    name.includes('MongoServerSelection') ||
    name.includes('MongoNetworkError') ||
    message.includes('MONGODB_URI') ||
    message.includes('ECONNREFUSED')
  )
}

export async function connectDB(): Promise<typeof mongoose> {
  if (store.conn) return store.conn
  if (!process.env.MONGODB_URI) {
    const error = new Error('MONGODB_URI is not set')
    ;(error as Error & { status?: number }).status = 500
    throw error
  }
  if (!store.promise) {
    store.promise = mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  }
  try {
    store.conn = await store.promise
  } catch (error) {
    store.promise = null
    throw error
  }
  return store.conn
}
