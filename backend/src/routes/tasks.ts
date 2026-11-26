import { Router, type Request } from 'express'
import { currentUser, findOwnedProject, findOwnedTask, requireUser, touchProject } from '../middleware/auth'
import { AppError, serializeTask } from '../lib/serialize'
import { buildTaskListPipeline, summarizeCounts } from '../lib/taskQuery'
import { validateTask } from '../lib/validators'
import { Task } from '../models/Task'

export const taskRouter = Router({ mergeParams: true })
export const taskItemRouter = Router()

taskRouter.use(requireUser)
taskItemRouter.use(requireUser)

function routeId(req: Request): string {
  return String((req.params as { id?: string }).id || '')
}

taskRouter.get('/', async (req, res, next) => {
  try {
    const user = currentUser(req)
    const project = await findOwnedProject(routeId(req), user._id)
    const pipeline = buildTaskListPipeline({
      ownerId: user._id,
      projectId: project._id,
      status: typeof req.query.status === 'string' ? req.query.status : 'all',
      sort: typeof req.query.sort === 'string' ? req.query.sort : 'dueDate-asc',
    })
    const [tasks, grouped] = await Promise.all([
      Task.aggregate(pipeline as Parameters<typeof Task.aggregate>[0]),
      Task.aggregate<{ _id: string; count: number }>([
        { $match: { project: project._id, owner: user._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ])
    res.json({ tasks: tasks.map(serializeTask), counts: summarizeCounts(grouped) })
  } catch (error) {
    next(error)
  }
})

taskRouter.post('/', async (req, res, next) => {
  try {
    const user = currentUser(req)
    const project = await findOwnedProject(routeId(req), user._id)
    const { errors, value } = validateTask(req.body)
    if (errors.length) throw new AppError(errors[0], 400)
    const task = await Task.create({ ...value, project: project._id, owner: user._id })
    await touchProject(project._id, user._id)
    res.status(201).json({ task: serializeTask(task) })
  } catch (error) {
    next(error)
  }
})

taskItemRouter.patch('/:id', async (req, res, next) => {
  try {
    const user = currentUser(req)
    const task = await findOwnedTask(routeId(req), user._id)
    const { errors, value } = validateTask(req.body, { partial: true })
    if (errors.length) throw new AppError(errors[0], 400)
    if (!Object.keys(value).length) throw new AppError('Nothing to update.', 400)
    Object.assign(task, value)
    await task.save()
    await touchProject(task.project, user._id)
    res.json({ task: serializeTask(task) })
  } catch (error) {
    next(error)
  }
})

taskItemRouter.delete('/:id', async (req, res, next) => {
  try {
    const user = currentUser(req)
    const task = await findOwnedTask(routeId(req), user._id)
    const projectId = task.project
    await task.deleteOne()
    await touchProject(projectId, user._id)
    res.json({ id: String(task._id) })
  } catch (error) {
    next(error)
  }
})
