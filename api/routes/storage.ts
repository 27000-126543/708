import { Router, type Request, type Response } from 'express'
import type { StorageData, StorageSchedule } from '../../shared/types.js'
import {
  generateStorageData,
  generateStorageSchedule,
  generateStorageHistory,
  generateStorageSOCTrend,
  generateStorageDailyData,
  generateDispatchAdvices,
} from '../../src/mock/data.js'

const router = Router()

router.get('/status', async (req: Request, res: Response): Promise<void> => {
  try {
    const storageData: StorageData = generateStorageData()
    const socTrend = generateStorageSOCTrend()
    const dailyData = generateStorageDailyData()
    const dispatchAdvices = generateDispatchAdvices()

    const data = {
      current: storageData,
      socTrend,
      dailyData,
      dispatchAdvices,
    }

    res.status(200).json({
      code: 200,
      message: '获取储能状态成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取储能状态失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.get('/schedule', async (req: Request, res: Response): Promise<void> => {
  try {
    const data: StorageSchedule[] = generateStorageSchedule()
    res.status(200).json({
      code: 200,
      message: '获取调度计划成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取调度计划失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.post('/schedule', async (req: Request, res: Response): Promise<void> => {
  try {
    const { startTime, endTime, action, power, reason } = req.body

    if (!startTime || !endTime || !action || power === undefined) {
      res.status(400).json({
        code: 400,
        message: '参数不完整',
        data: null,
        timestamp: Date.now(),
      })
      return
    }

    const newSchedule: StorageSchedule = {
      id: `schedule-${Date.now()}`,
      startTime,
      endTime,
      action,
      power,
      reason: reason || '',
      status: 'pending',
    }

    res.status(201).json({
      code: 201,
      message: '创建调度计划成功',
      data: newSchedule,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '创建调度计划失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.get('/history', async (req: Request, res: Response): Promise<void> => {
  try {
    const data = generateStorageHistory()
    res.status(200).json({
      code: 200,
      message: '获取调度历史成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取调度历史失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

export default router
