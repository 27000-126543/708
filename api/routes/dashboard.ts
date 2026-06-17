import { Router, type Request, type Response } from 'express'
import type { DashboardData } from '../../shared/types.js'
import { generateDashboardData } from '../../src/mock/data.js'

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const data: DashboardData = generateDashboardData()
    res.status(200).json({
      code: 200,
      message: '获取大屏数据成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取大屏数据失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.get('/refresh', async (req: Request, res: Response): Promise<void> => {
  try {
    const data: DashboardData = generateDashboardData()
    res.status(200).json({
      code: 200,
      message: '数据刷新成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '数据刷新失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

export default router
