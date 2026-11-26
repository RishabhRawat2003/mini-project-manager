import mongoose, { type HydratedDocument, type Model, type Types } from 'mongoose'

export interface ProjectFields {
  title: string
  description: string
  owner: Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

export type ProjectDocument = HydratedDocument<ProjectFields>

const projectSchema = new mongoose.Schema<ProjectFields>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 2000 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
)

projectSchema.index({ owner: 1, updatedAt: -1 })

export const Project = (mongoose.models.Project as Model<ProjectFields>) || mongoose.model<ProjectFields>('Project', projectSchema)
