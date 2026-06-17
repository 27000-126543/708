import { Router, type Request, type Response } from 'express'
import type { SolarForecast } from '../../shared/types.js'
import {
  generateSolarForecast,
  generateSolarDevices,
  generateSolarHistoryData,
} from '../../src/mock/data.js'

const router = Router()

router.get('/forecast', async (req: Request, res: Response): Promise<void> => {
  try {
    const data: SolarForecast = generateSolarForecast()
    res.status(200).json({
      code: 200,
      message: '获取光伏发电预测成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取光伏发电预测失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.get('/devices', async (req: Request, res: Response): Promise<void> => {
  try {
    const data = generateSolarDevices()
    res.status(200).json({
      code: 200,
      message: '获取设备列表成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取设备列表失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.get('/history', async (req: Request, res: Response): Promise<void> => {
  try {
    const data = generateSolarHistoryData()
    res.status(200).json({
      code: 200,
      message: '获取历史数据成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取历史数据失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

export default router
