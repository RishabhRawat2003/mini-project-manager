import { Router } from 'express'
import { currentUser, requireUser } from '../middleware/auth'
import { cookieOptions, signToken, TOKEN_COOKIE } from '../lib/jwt'
import { AppError, publicUser } from '../lib/serialize'
import { validateLogin, validateSignup } from '../lib/validators'
import { User } from '../models/User'

export const authRouter = Router()

authRouter.post('/signup', async (req, res, next) => {
  try {
    const { errors, value } = validateSignup(req.body)
    if (errors.length) throw new AppError(errors[0], 400)

    const existing = await User.findOne({ email: value.email }).select('_id')
    if (existing) throw new AppError('An account with that email already exists.', 409)

    const user = await User.create(value)
    const token = signToken(user)
    res.cookie(TOKEN_COOKIE, token, cookieOptions())
    res.status(201).json({ user: publicUser(user), token })
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      next(new AppError('An account with that email already exists.', 409))
      return
    }
    next(error)
  }
})

authRouter.post('/login', async (req, res, next) => {
  try {
    const { errors, value } = validateLogin(req.body)
    if (errors.length) throw new AppError(errors[0], 400)

    const user = await User.findOne({ email: value.email }).select('+password')
    if (!user || !(await user.comparePassword(value.password))) {
      throw new AppError('Invalid email or password.', 401)
    }

    const token = signToken(user)
    res.cookie(TOKEN_COOKIE, token, cookieOptions())
    res.json({ user: publicUser(user), token })
  } catch (error) {
    next(error)
  }
})

authRouter.post('/logout', (_req, res) => {
  res.cookie(TOKEN_COOKIE, '', { ...cookieOptions(), maxAge: 0 })
  res.json({ ok: true })
})

authRouter.get('/me', requireUser, (req, res) => {
  res.json({ user: publicUser(currentUser(req)) })
})
