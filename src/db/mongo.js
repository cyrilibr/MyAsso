import mongoose from 'mongoose'
import { models } from '../models/index.js'
export async function connectToDb (uri = process.env.MONGO_URI) {
  if (!uri) throw new Error('MONGO_URI required')
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 })
  const hello = await mongoose.connection.db.admin().command({ hello: 1 })
  if (!hello.setName && hello.msg !== 'isdbgrid') {
    await mongoose.disconnect()
    throw new Error('MongoDB replica set or Atlas required')
  }
  await Promise.all(models.map(model => model.init()))
  console.log('Connected to MongoDB : ' + mongoose.connection.name)
}
export const disconnectDb = () => mongoose.disconnect()
export const ready = () => mongoose.connection.readyState === 1
export const transaction = work => mongoose.connection.transaction(work)
