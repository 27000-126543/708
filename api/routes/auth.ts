import { Router, type Request, type Response } from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import type { ApiResponse, LoginRequest, LoginResponse } from '../../shared/types.js'
import { mockUsers } from '../../src/mock/data.js'

const router = Router()

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const JWT_EXPIRES_IN = '24h'

const tokenBlacklist = new Set<string>()

const userPasswords: Record<string, string> = {}

const initializePasswords = async () => {
  for (const user of mockUsers) {
    const hashedPassword = await bcrypt.hash(user.username + '123', 10)
    userPasswords[user.username] = hashedPassword
  }
}

initializePasswords()

const successResponse = <T>(data: T, message = 'success'): ApiResponse<T> => ({
  code: 200,
  message,
  data,
  timestamp: Date.now(),
})

const errorResponse = (code: number, message: string): ApiResponse<null> => ({
  code,
  message,
  data: null,
  timestamp: Date.now(),
})

const extractToken = (req: Request): string | null => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }
  return authHeader.slice(7)
}

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password }: LoginRequest = req.body

    if (!username || !password) {
      res.status(400).json(errorResponse(400, '用户名和密码不能为空'))
      return
    }

    const user = mockUsers.find(u => u.username === username)
    if (!user) {
      res.status(401).json(errorResponse(401, '用户名或密码错误'))
      return
    }

    if (user.status !== 'active') {
      res.status(403).json(errorResponse(403, '账号已被禁用'))
      return
    }

    const hashedPassword = userPasswords[username]
    const isValidPassword = await bcrypt.compare(password, hashedPassword)

    if (!isValidPassword) {
      res.status(401).json(errorResponse(401, '用户名或密码错误'))
      return
    }

    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    )

    const responseData: LoginResponse = {
      token,
      user,
    }

    res.json(successResponse(responseData, '登录成功'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '登录失败'))
  }
})

router.post('/logout', async (req: Request, res: Response): Promise<void> => {
  try {
    const token = extractToken(req)
    if (token) {
      tokenBlacklist.add(token)
    }

    res.json(successResponse(null, '登出成功'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '登出失败'))
  }
})

router.get('/me', async (req: Request, res: Response): Promise<void> => {
  try {
    const token = extractToken(req)

    if (!token) {
      res.status(401).json(errorResponse(401, '未提供认证令牌'))
      return
    }

    if (tokenBlacklist.has(token)) {
      res.status(401).json(errorResponse(401, '令牌已失效，请重新登录'))
      return
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string }
      const user = mockUsers.find(u => u.id === decoded.userId)

      if (!user) {
        res.status(404).json(errorResponse(404, '用户不存在'))
        return
      }

      if (user.status !== 'active') {
        res.status(403).json(errorResponse(403, '账号已被禁用'))
        return
      }

      res.json(successResponse(user, '获取用户信息成功'))
    } catch (jwtError) {
      res.status(401).json(errorResponse(401, '令牌无效或已过期'))
    }
  } catch (error) {
    res.status(500).json(errorResponse(500, '获取用户信息失败'))
  }
})

export default router
