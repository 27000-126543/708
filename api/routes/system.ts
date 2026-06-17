import { Router, type Request, type Response } from 'express'
import type { User, SystemThreshold, ApiResponse, PageResponse } from '../../shared/types.js'
import { mockUsers, mockSystemThresholds } from '../../src/mock/data.js'

const router = Router()

let users: User[] = [...mockUsers]
let thresholds: SystemThreshold[] = [...mockSystemThresholds]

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

router.get('/users', async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 10
    const role = req.query.role as string
    const status = req.query.status as string
    const keyword = req.query.keyword as string

    let filteredUsers = [...users]
    if (role) {
      filteredUsers = filteredUsers.filter(u => u.role === role)
    }
    if (status) {
      filteredUsers = filteredUsers.filter(u => u.status === status)
    }
    if (keyword) {
      filteredUsers = filteredUsers.filter(u =>
        u.name.includes(keyword) || u.username.includes(keyword) || u.email.includes(keyword)
      )
    }

    const start = (page - 1) * pageSize
    const end = start + pageSize
    const list = filteredUsers.slice(start, end)

    const result: PageResponse<User> = {
      list,
      total: filteredUsers.length,
      page,
      pageSize,
    }

    res.json(successResponse(result, '获取用户列表成功'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '获取用户列表失败'))
  }
})

router.put('/users/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { name, email, phone, role, status, buildingId, stationIds } = req.body

    const userIndex = users.findIndex(u => u.id === id)
    if (userIndex === -1) {
      res.status(404).json(errorResponse(404, '用户不存在'))
      return
    }

    const user = users[userIndex]
    const updatedUser: User = {
      ...user,
      name: name ?? user.name,
      email: email ?? user.email,
      phone: phone ?? user.phone,
      role: role ?? user.role,
      status: status ?? user.status,
      buildingId: buildingId !== undefined ? buildingId : user.buildingId,
      stationIds: stationIds !== undefined ? stationIds : user.stationIds,
    }

    users[userIndex] = updatedUser
    res.json(successResponse(updatedUser, '用户信息更新成功'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '用户信息更新失败'))
  }
})

router.get('/thresholds', async (req: Request, res: Response): Promise<void> => {
  try {
    const category = req.query.category as string

    let filteredThresholds = [...thresholds]
    if (category) {
      filteredThresholds = filteredThresholds.filter(t => t.category === category)
    }

    res.json(successResponse(filteredThresholds, '获取系统阈值成功'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '获取系统阈值失败'))
  }
})

router.put('/thresholds/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { value, updatedBy } = req.body

    if (value === undefined || !updatedBy) {
      res.status(400).json(errorResponse(400, '缺少必要参数'))
      return
    }

    const thresholdIndex = thresholds.findIndex(t => t.id === id)
    if (thresholdIndex === -1) {
      res.status(404).json(errorResponse(404, '阈值不存在'))
      return
    }

    const threshold = thresholds[thresholdIndex]
    const updatedThreshold: SystemThreshold = {
      ...threshold,
      value: Number(value),
      updatedAt: new Date().toISOString(),
      updatedBy,
    }

    thresholds[thresholdIndex] = updatedThreshold
    res.json(successResponse(updatedThreshold, '阈值更新成功'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '阈值更新失败'))
  }
})

export default router
