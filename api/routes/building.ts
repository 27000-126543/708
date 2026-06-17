import { Router, type Request, type Response } from 'express'
import type { Building, BuildingEnergyData, EnergyAlert, WorkOrder } from '../../shared/types.js'
import {
  mockBuildings,
  generateBuildingEnergyData,
  generateRecentAlerts,
  generateWorkOrders,
} from '../../src/mock/data.js'

const router = Router()

router.get('/list', async (req: Request, res: Response): Promise<void> => {
  try {
    const data: Building[] = mockBuildings
    res.status(200).json({
      code: 200,
      message: '获取楼宇列表成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取楼宇列表失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.get('/energy', async (req: Request, res: Response): Promise<void> => {
  try {
    const data: BuildingEnergyData[] = generateBuildingEnergyData(mockBuildings)
    res.status(200).json({
      code: 200,
      message: '获取能耗数据成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取能耗数据失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.get('/alerts', async (req: Request, res: Response): Promise<void> => {
  try {
    const data: EnergyAlert[] = generateRecentAlerts(mockBuildings)
    res.status(200).json({
      code: 200,
      message: '获取告警列表成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取告警列表失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.put('/alerts/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { status } = req.body

    if (!id || !status) {
      res.status(400).json({
        code: 400,
        message: '参数不完整',
        data: null,
        timestamp: Date.now(),
      })
      return
    }

    const validStatuses: EnergyAlert['status'][] = ['open', 'acknowledged', 'resolved']
    if (!validStatuses.includes(status)) {
      res.status(400).json({
        code: 400,
        message: '无效的状态值',
        data: null,
        timestamp: Date.now(),
      })
      return
    }

    res.status(200).json({
      code: 200,
      message: '更新告警状态成功',
      data: { id, status },
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '更新告警状态失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.get('/workorders', async (req: Request, res: Response): Promise<void> => {
  try {
    const alerts = generateRecentAlerts(mockBuildings)
    const data: WorkOrder[] = generateWorkOrders(alerts)
    res.status(200).json({
      code: 200,
      message: '获取工单列表成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取工单列表失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.post('/workorders', async (req: Request, res: Response): Promise<void> => {
  try {
    const { alertId, buildingId, title, description, assignee, priority } = req.body

    if (!alertId || !buildingId || !title || !description || !assignee || !priority) {
      res.status(400).json({
        code: 400,
        message: '参数不完整',
        data: null,
        timestamp: Date.now(),
      })
      return
    }

    const validPriorities: WorkOrder['priority'][] = ['low', 'medium', 'high']
    if (!validPriorities.includes(priority)) {
      res.status(400).json({
        code: 400,
        message: '无效的优先级值',
        data: null,
        timestamp: Date.now(),
      })
      return
    }

    const newWorkOrder: WorkOrder = {
      id: `wo-${Date.now()}`,
      alertId,
      buildingId,
      title,
      description,
      assignee,
      status: 'pending',
      priority,
      recommendations: ['检查设备运行状态', '优化运行策略', '安排维护检修'],
      createdAt: new Date().toISOString(),
    }

    res.status(201).json({
      code: 201,
      message: '创建工单成功',
      data: newWorkOrder,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '创建工单失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

export default router
