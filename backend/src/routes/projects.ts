import { Router } from 'express'
import { currentUser, findOwnedProject, requireUser } from '../middleware/auth'
import { AppError, serializeProject } from '../lib/serialize'
import { validateProject } from '../lib/validators'
import { Project } from '../models/Project'
import { Task } from '../models/Task'
import { taskRouter } from './tasks'

export const projectRouter = Router()

projectRouter.use(requireUser)

projectRouter.get('/', async (req, res, next) => {
  try {
    const user = currentUser(req)
    const projects = await Project.find({ owner: user._id }).sort({ updatedAt: -1 })
    const ids = projects.map((project) => project._id)
    const grouped = ids.length
      ? await Task.aggregate<{ _id: unknown; taskCount: number; doneCount: number }>([
          { $match: { owner: user._id, project: { $in: ids } } },
          {
            $group: {
              _id: '$project',
              taskCount: { $sum: 1 },
              doneCount: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
            },
          },
        ])
      : []
    const counts = new Map(grouped.map((row) => [String(row._id), row]))

    res.json({
      projects: projects.map((project) => {
        const count = counts.get(String(project._id))
        return {
          ...serializeProject(project),
          taskCount: count?.taskCount || 0,
          doneCount: count?.doneCount || 0,
        }
      }),
    })
  } catch (error) {
    next(error)
  }
})

projectRouter.post('/', async (req, res, next) => {
  try {
    const user = currentUser(req)
    const { errors, value } = validateProject(req.body)
    if (errors.length) throw new AppError(errors[0], 400)
    const project = await Project.create({ ...value, owner: user._id })
    res.status(201).json({ project: { ...serializeProject(project), taskCount: 0, doneCount: 0 } })
  } catch (error) {
    next(error)
  }
})

projectRouter.get('/:id', async (req, res, next) => {
  try {
    const project = await findOwnedProject(req.params.id, currentUser(req)._id)
    res.json({ project: serializeProject(project) })
  } catch (error) {
    next(error)
  }
})

projectRouter.patch('/:id', async (req, res, next) => {
  try {
    const project = await findOwnedProject(req.params.id, currentUser(req)._id)
    const { errors, value } = validateProject(req.body, { partial: true })
    if (errors.length) throw new AppError(errors[0], 400)
    if (!Object.keys(value).length) throw new AppError('Nothing to update.', 400)
    Object.assign(project, value)
    await project.save()
    res.json({ project: serializeProject(project) })
  } catch (error) {
    next(error)
  }
})

projectRouter.delete('/:id', async (req, res, next) => {
  try {
    const user = currentUser(req)
    const project = await findOwnedProject(req.params.id, user._id)
    await Task.deleteMany({ project: project._id, owner: user._id })
    await project.deleteOne()
    res.json({ id: String(project._id) })
  } catch (error) {
    next(error)
  }
})

projectRouter.use('/:id/tasks', taskRouter)
