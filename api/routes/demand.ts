import { Router, type Request, type Response } from 'express'
import type { DemandResponseEvent, UserPoints, ApiResponse, PageResponse } from '../../shared/types.js'
import { mockDemandEvents } from '../../src/mock/data.js'

const router = Router()

let events: DemandResponseEvent[] = [...mockDemandEvents]

const userPointsData: Record<string, UserPoints> = {
  'building-001': {
    userId: 'building-001',
    totalPoints: 2580,
    availablePoints: 1850,
    history: [
      { id: 'ph-001', eventId: 'demand-003', points: 450, type: 'earn', description: '参与紧急负荷响应', createdAt: '2026-06-15T10:00:00Z' },
      { id: 'ph-002', eventId: 'demand-002', points: 300, type: 'earn', description: '参与夏季高峰响应', createdAt: '2026-06-10T14:00:00Z' },
      { id: 'ph-003', eventId: '', points: 500, type: 'redeem', description: '兑换商城礼品', createdAt: '2026-06-05T09:00:00Z' },
      { id: 'ph-004', eventId: 'demand-001', points: 380, type: 'earn', description: '参与晚高峰响应', createdAt: '2026-06-01T18:00:00Z' },
    ],
  },
  'emp-001': {
    userId: 'emp-001',
    totalPoints: 1250,
    availablePoints: 980,
    history: [
      { id: 'ph-005', eventId: 'demand-003', points: 120, type: 'earn', description: '参与紧急负荷响应', createdAt: '2026-06-15T10:00:00Z' },
      { id: 'ph-006', eventId: 'demand-002', points: 80, type: 'earn', description: '参与夏季高峰响应', createdAt: '2026-06-10T14:00:00Z' },
      { id: 'ph-007', eventId: '', points: 150, type: 'redeem', description: '兑换充电优惠券', createdAt: '2026-06-03T15:00:00Z' },
    ],
  },
}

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

router.get('/events', async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 10
    const status = req.query.status as string
    const userId = req.query.userId as string

    let filteredEvents = [...events]
    if (status) {
      filteredEvents = filteredEvents.filter(e => e.status === status)
    }
    if (userId) {
      filteredEvents = filteredEvents.filter(e =>
        e.participants.some(p => p.userId === userId)
      )
    }

    const start = (page - 1) * pageSize
    const end = start + pageSize
    const list = filteredEvents.slice(start, end)

    const result: PageResponse<DemandResponseEvent> = {
      list,
      total: filteredEvents.length,
      page,
      pageSize,
    }

    res.json(successResponse(result, '获取需方响应事件列表成功'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '获取需方响应事件列表失败'))
  }
})

router.get('/events/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const event = events.find(e => e.id === id)

    if (!event) {
      res.status(404).json(errorResponse(404, '事件不存在'))
      return
    }

    res.json(successResponse(event, '获取事件详情成功'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '获取事件详情失败'))
  }
})

router.post('/events/:id/participate', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { userId, buildingId } = req.body

    if (!userId) {
      res.status(400).json(errorResponse(400, '缺少必要参数'))
      return
    }

    const eventIndex = events.findIndex(e => e.id === id)
    if (eventIndex === -1) {
      res.status(404).json(errorResponse(404, '事件不存在'))
      return
    }

    const event = events[eventIndex]
    if (event.status !== 'upcoming') {
      res.status(400).json(errorResponse(400, '该事件已开始或已结束，无法报名'))
      return
    }

    const existingParticipant = event.participants.find(p => p.userId === userId)
    if (existingParticipant) {
      existingParticipant.participated = true
      if (buildingId) {
        existingParticipant.buildingId = buildingId
      }
    } else {
      event.participants.push({
        userId,
        buildingId,
        actualReduction: 0,
        pointsEarned: 0,
        participated: true,
      })
    }

    res.json(successResponse(event, '报名成功'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '报名失败'))
  }
})

router.get('/points', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.query.userId as string

    if (!userId) {
      res.status(400).json(errorResponse(400, '缺少用户ID参数'))
      return
    }

    const points = userPointsData[userId] || {
      userId,
      totalPoints: 0,
      availablePoints: 0,
      history: [],
    }

    res.json(successResponse(points, '获取用户积分成功'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '获取用户积分失败'))
  }
})

router.get('/points/history', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.query.userId as string
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 10
    const type = req.query.type as string

    if (!userId) {
      res.status(400).json(errorResponse(400, '缺少用户ID参数'))
      return
    }

    const userPoints = userPointsData[userId]
    if (!userPoints) {
      res.json(successResponse({ list: [], total: 0, page, pageSize }, '获取积分历史成功'))
      return
    }

    let history = [...userPoints.history]
    if (type) {
      history = history.filter(h => h.type === type)
    }

    const start = (page - 1) * pageSize
    const end = start + pageSize
    const list = history.slice(start, end)

    const result: PageResponse<UserPoints['history'][0]> = {
      list,
      total: history.length,
      page,
      pageSize,
    }

    res.json(successResponse(result, '获取积分历史成功'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '获取积分历史失败'))
  }
})

export default router
