import mongoose, { type HydratedDocument, type Model, type Types } from 'mongoose'

export interface TaskFields {
  title: string
  description: string
  status: 'todo' | 'in-progress' | 'done'
  dueDate: string | null
  project: Types.ObjectId
  owner: Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

export type TaskDocument = HydratedDocument<TaskFields>

const taskSchema = new mongoose.Schema<TaskFields>(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, default: '', maxlength: 2000 },
    status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo', required: true },
    dueDate: { type: String, default: null },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
)

taskSchema.index({ project: 1, owner: 1, status: 1 })
taskSchema.index({ owner: 1, dueDate: 1 })

export const Task = (mongoose.models.Task as Model<TaskFields>) || mongoose.model<TaskFields>('Task', taskSchema)
