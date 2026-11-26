import bcrypt from 'bcryptjs'
import mongoose, { type HydratedDocument, type Model } from 'mongoose'

export interface UserFields {
  name: string
  email: string
  password: string
  createdAt: Date
  updatedAt: Date
}

export interface UserMethods {
  comparePassword(plain: string): Promise<boolean>
}

export type UserDocument = HydratedDocument<UserFields, UserMethods>

const userSchema = new mongoose.Schema<UserFields, Model<UserFields, object, UserMethods>, UserMethods>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
  },
  { timestamps: true }
)

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, 10)
})

userSchema.methods.comparePassword = function comparePassword(plain: string) {
  return bcrypt.compare(plain, this.password)
}

export const User = (mongoose.models.User as Model<UserFields, object, UserMethods>) || mongoose.model<UserFields, Model<UserFields, object, UserMethods>>('User', userSchema)
