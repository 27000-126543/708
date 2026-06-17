import { Router, type Request, type Response } from 'express'
import type { ChargingStation, ChargingPort, ChargingReservation } from '../../shared/types.js'
import {
  mockChargingStations,
  generateChargingPorts,
  generateReservations,
} from '../../src/mock/data.js'

const router = Router()

interface ChargingRecord {
  id: string
  userId: string
  portId: string
  stationId: string
  startTime: string
  endTime: string
  energy: number
  cost: number
  status: 'completed' | 'in_progress' | 'cancelled'
}

const generateChargingRecords = (): ChargingRecord[] => {
  const records: ChargingRecord[] = []
  const now = new Date()
  const statuses: ChargingRecord['status'][] = ['completed', 'completed', 'completed', 'in_progress', 'cancelled']

  for (let i = 0; i < 20; i++) {
    const d = new Date(now)
    d.setDate(d.getDate() - Math.floor(Math.random() * 7))
    const startTime = new Date(d)
    startTime.setHours(8 + Math.floor(Math.random() * 12), Math.floor(Math.random() * 60))
    const endTime = new Date(startTime)
    endTime.setMinutes(startTime.getMinutes() + 30 + Math.floor(Math.random() * 120))
    const energy = Math.round(20 + Math.random() * 80)
    const cost = Math.round(energy * (1.2 + Math.random() * 0.5) * 100) / 100

    records.push({
      id: `record-${i + 1}`,
      userId: `emp-${String(Math.floor(Math.random() * 5) + 1).padStart(3, '0')}`,
      portId: `port-stn-00${Math.floor(Math.random() * 4) + 1}-${Math.floor(Math.random() * 20) + 1}`,
      stationId: `stn-00${Math.floor(Math.random() * 4) + 1}`,
      startTime: startTime.toISOString(),
      endTime: statuses[i % 5] === 'in_progress' ? '' : endTime.toISOString(),
      energy,
      cost,
      status: statuses[i % 5],
    })
  }

  return records.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
}

router.get('/stations', async (req: Request, res: Response): Promise<void> => {
  try {
    const data: ChargingStation[] = mockChargingStations
    res.status(200).json({
      code: 200,
      message: '获取充电站列表成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取充电站列表失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.get('/ports', async (req: Request, res: Response): Promise<void> => {
  try {
    const data: ChargingPort[] = generateChargingPorts(mockChargingStations)
    res.status(200).json({
      code: 200,
      message: '获取充电桩列表成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取充电桩列表失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.get('/reservations', async (req: Request, res: Response): Promise<void> => {
  try {
    const data: ChargingReservation[] = generateReservations()
    res.status(200).json({
      code: 200,
      message: '获取预约列表成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取预约列表失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.post('/reservations', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, portId, stationId, startTime, endTime } = req.body

    if (!userId || !portId || !stationId || !startTime || !endTime) {
      res.status(400).json({
        code: 400,
        message: '参数不完整',
        data: null,
        timestamp: Date.now(),
      })
      return
    }

    const now = new Date()
    const newReservation: ChargingReservation = {
      id: `res-${Date.now()}`,
      userId,
      portId,
      stationId,
      startTime,
      endTime,
      recommendedSlot: false,
      status: 'pending',
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + 15 * 60 * 1000).toISOString(),
    }

    res.status(201).json({
      code: 201,
      message: '创建预约成功',
      data: newReservation,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '创建预约失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.delete('/reservations/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    if (!id) {
      res.status(400).json({
        code: 400,
        message: '预约ID不能为空',
        data: null,
        timestamp: Date.now(),
      })
      return
    }

    res.status(200).json({
      code: 200,
      message: '取消预约成功',
      data: { id, status: 'cancelled' },
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '取消预约失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.get('/records', async (req: Request, res: Response): Promise<void> => {
  try {
    const data = generateChargingRecords()
    res.status(200).json({
      code: 200,
      message: '获取充电记录成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取充电记录失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

export default router
