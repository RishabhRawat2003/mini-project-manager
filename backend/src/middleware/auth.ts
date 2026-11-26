import type { NextFunction, Request, Response } from 'express'
import { isValidObjectId } from 'mongoose'
import { AppError } from '../lib/serialize'
import { verifyToken, TOKEN_COOKIE } from '../lib/jwt'
import { User, type UserDocument } from '../models/User'
import { Project, type ProjectDocument } from '../models/Project'
import { Task, type TaskDocument } from '../models/Task'

export type AuthedRequest = Request & { user: UserDocument }

export function currentUser(req: Request): UserDocument {
  const user = (req as unknown as AuthedRequest).user
  if (!user) throw new AppError('Please sign in to continue.', 401, true)
  return user
}

function bearer(header: string | undefined): string {
  return /^Bearer\s+(.+)$/i.exec(header || '')?.[1]?.trim() || ''
}

export async function requireUser(req: Request, _res: Response, next: NextFunction) {
  try {
    const cookieToken = req.cookies?.[TOKEN_COOKIE] || ''
    const headerToken = bearer(req.header('authorization'))
    const tokens = [...new Set([cookieToken, headerToken].filter(Boolean))]
    if (!tokens.length) throw new AppError('Please sign in to continue.', 401, true)

    for (const token of tokens) {
      try {
        const payload = verifyToken(token)
        if (!payload.sub) continue
        const user = await User.findById(payload.sub).select('_id name email')
        if (user) {
          ;(req as unknown as AuthedRequest).user = user
          return next()
        }
      } catch (error) {
        if (String((error as Error).message || '').includes('JWT_SECRET')) throw error
      }
    }

    throw new AppError('Please sign in to continue.', 401, true)
  } catch (error) {
    next(error)
  }
}

export async function findOwnedProject(id: string, ownerId: unknown): Promise<ProjectDocument> {
  if (!isValidObjectId(id)) throw new AppError('Project not found.', 404)
  const project = await Project.findOne({ _id: id, owner: ownerId })
  if (!project) throw new AppError('Project not found.', 404)
  return project
}

export async function findOwnedTask(id: string, ownerId: unknown): Promise<TaskDocument> {
  if (!isValidObjectId(id)) throw new AppError('Task not found.', 404)
  const task = await Task.findOne({ _id: id, owner: ownerId })
  if (!task) throw new AppError('Task not found.', 404)
  return task
}

export function touchProject(projectId: unknown, ownerId: unknown) {
  return Project.updateOne({ _id: projectId, owner: ownerId }, { $currentDate: { updatedAt: true } })
}
