import { Router, type Request, type Response } from 'express'
import type { CarbonQuota, CarbonEmission, CarbonApproval } from '../../shared/types.js'
import {
  mockCarbonQuota,
  generateCarbonEmissions,
} from '../../src/mock/data.js'

const router = Router()

const generateCarbonApprovals = (): CarbonApproval[] => {
  const now = new Date()
  return [
    {
      id: 'approval-001',
      quotaId: 'quota-2026-q2',
      exceededAmount: 120,
      currentLevel: 1,
      status: 'pending',
      approvals: [
        {
          level: 1,
          role: 'energy_manager',
          decision: undefined,
          comment: undefined,
          createdAt: new Date(now.getTime() - 3600000).toISOString(),
          deadline: new Date(now.getTime() + 48 * 3600000).toISOString(),
        },
        {
          level: 2,
          role: 'management',
          decision: undefined,
          comment: undefined,
          createdAt: new Date(now.getTime() - 3600000).toISOString(),
          deadline: new Date(now.getTime() + 72 * 3600000).toISOString(),
        },
      ],
      createdAt: new Date(now.getTime() - 3600000).toISOString(),
    },
    {
      id: 'approval-002',
      quotaId: 'quota-2026-q1',
      exceededAmount: 85,
      currentLevel: 2,
      status: 'pending',
      approvals: [
        {
          level: 1,
          role: 'energy_manager',
          userId: 'manager-001',
          decision: 'approve',
          comment: '情况属实，建议采购',
          createdAt: new Date(now.getTime() - 86400000).toISOString(),
          deadline: new Date(now.getTime() - 48 * 3600000).toISOString(),
        },
        {
          level: 2,
          role: 'management',
          decision: undefined,
          comment: undefined,
          createdAt: new Date(now.getTime() - 82800000).toISOString(),
          deadline: new Date(now.getTime() + 24 * 3600000).toISOString(),
        },
      ],
      createdAt: new Date(now.getTime() - 86400000).toISOString(),
    },
    {
      id: 'approval-003',
      quotaId: 'quota-2025-q4',
      exceededAmount: 200,
      currentLevel: 3,
      status: 'approved',
      approvals: [
        {
          level: 1,
          role: 'energy_manager',
          userId: 'manager-001',
          decision: 'approve',
          comment: '冬季采暖负荷增加，属正常范围',
          createdAt: new Date(now.getTime() - 86400000 * 60).toISOString(),
          deadline: new Date(now.getTime() - 86400000 * 58).toISOString(),
        },
        {
          level: 2,
          role: 'management',
          userId: 'admin-001',
          decision: 'approve',
          comment: '同意采购',
          createdAt: new Date(now.getTime() - 86400000 * 59).toISOString(),
          deadline: new Date(now.getTime() - 86400000 * 57).toISOString(),
        },
      ],
      createdAt: new Date(now.getTime() - 86400000 * 60).toISOString(),
    },
  ]
}

router.get('/quota', async (req: Request, res: Response): Promise<void> => {
  try {
    const data: CarbonQuota = mockCarbonQuota
    res.status(200).json({
      code: 200,
      message: '获取配额信息成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取配额信息失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.get('/emissions', async (req: Request, res: Response): Promise<void> => {
  try {
    const data: CarbonEmission[] = generateCarbonEmissions()
    res.status(200).json({
      code: 200,
      message: '获取碳排放明细成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取碳排放明细失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.get('/approvals', async (req: Request, res: Response): Promise<void> => {
  try {
    const data: CarbonApproval[] = generateCarbonApprovals()
    res.status(200).json({
      code: 200,
      message: '获取审批列表成功',
      data,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取审批列表失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.post('/approvals/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { decision, comment, userId, level } = req.body

    if (!id || !decision || !userId || level === undefined) {
      res.status(400).json({
        code: 400,
        message: '参数不完整',
        data: null,
        timestamp: Date.now(),
      })
      return
    }

    const validDecisions: Array<'approve' | 'reject'> = ['approve', 'reject']
    if (!validDecisions.includes(decision)) {
      res.status(400).json({
        code: 400,
        message: '无效的决策值',
        data: null,
        timestamp: Date.now(),
      })
      return
    }

    res.status(200).json({
      code: 200,
      message: '审批操作成功',
      data: {
        id,
        level,
        decision,
        comment: comment || '',
        userId,
        operatedAt: new Date().toISOString(),
      },
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '审批操作失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

export default router
