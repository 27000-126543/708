import { Router, type Request, type Response } from 'express'
import type { CarbonQuota, CarbonEmission, CarbonApproval, CarbonOffsetRecord, CarbonAssetLog } from '../../shared/types.js'
import {
  mockCarbonQuota,
  generateCarbonEmissions,
} from '../../src/mock/data.js'

const router = Router()

const STORAGE_DIR = process.env.NODE_ENV === 'test' ? '' : ''

const readJsonFile = (key: string): any => {
  return null
}

const approvalLevels = [
  { level: 1, role: '能效主管', roleName: '能效主管' },
  { level: 2, role: 'green_committee', roleName: '绿色认证委员会' },
  { level: 3, role: 'management', roleName: '管理层' },
]

const generateConsistentApprovals = (): CarbonApproval[] => {
  const now = new Date()
  return [
    {
      id: 'approval-001',
      quotaId: 'quota-2026-q2',
      exceededAmount: 100,
      currentLevel: 1,
      status: 'pending',
      approvals: approvalLevels.map((level, idx) => ({
        level: level.level,
        role: level.role,
        roleName: level.roleName,
        userId: idx === 0 ? 'manager-001' : undefined,
        decision: undefined,
        comment: undefined,
        createdAt: new Date(now.getTime() - 3600000).toISOString(),
        deadline: new Date(now.getTime() + 48 * 3600000).toISOString(),
      })),
      createdAt: new Date(now.getTime() - 3600000).toISOString(),
    },
  ]
}

let cachedApprovals: CarbonApproval[] | null = null
let cachedQuota: CarbonQuota | null = null
let cachedOffsets: CarbonOffsetRecord[] = []
let cachedLogs: CarbonAssetLog[] = []

router.get('/quota', async (req: Request, res: Response): Promise<void> => {
  try {
    const data: CarbonQuota = cachedQuota || {
      id: 'quota-2026-q2',
      year: 2026,
      quarter: 2,
      totalQuota: 2000,
      usedQuota: 1580,
      remainingQuota: 420,
      status: 'normal',
    }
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

router.put('/quota', async (req: Request, res: Response): Promise<void> => {
  try {
    cachedQuota = req.body
    res.status(200).json({
      code: 200,
      message: '同步配额成功',
      data: cachedQuota,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '同步配额失败',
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
    const data: CarbonApproval[] = cachedApprovals || generateConsistentApprovals()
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

router.put('/approvals', async (req: Request, res: Response): Promise<void> => {
  try {
    cachedApprovals = req.body
    res.status(200).json({
      code: 200,
      message: '同步审批数据成功',
      data: cachedApprovals,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '同步审批数据失败',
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

    const validDecisions: Array<string> = ['approve', 'reject']
    if (!validDecisions.includes(decision)) {
      res.status(400).json({
        code: 400,
        message: '无效的决策值',
        data: null,
        timestamp: Date.now(),
      })
      return
    }

    if (cachedApprovals) {
      const approval = cachedApprovals.find((a) => a.id === id)
      if (approval) {
        const levelApproval = approval.approvals.find((a) => a.level === level)
        if (levelApproval) {
          levelApproval.decision = decision
          levelApproval.comment = comment || ''
          levelApproval.userId = userId
          levelApproval.decisionAt = new Date().toISOString()
          if (decision === 'approve' && approval.currentLevel < 3) {
            approval.currentLevel++
          } else if (decision === 'approve' && approval.currentLevel === 3) {
            approval.status = 'approved'
          } else if (decision === 'reject') {
            approval.status = 'rejected'
          }
        }
      }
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

router.get('/offsets', async (req: Request, res: Response): Promise<void> => {
  try {
    res.status(200).json({
      code: 200,
      message: '获取购碳抵消记录成功',
      data: cachedOffsets,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取购碳抵消记录失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.put('/offsets', async (req: Request, res: Response): Promise<void> => {
  try {
    cachedOffsets = req.body
    res.status(200).json({
      code: 200,
      message: '同步抵消记录成功',
      data: cachedOffsets,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '同步抵消记录失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.get('/logs', async (req: Request, res: Response): Promise<void> => {
  try {
    res.status(200).json({
      code: 200,
      message: '获取碳资产流水成功',
      data: cachedLogs,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '获取碳资产流水失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

router.put('/logs', async (req: Request, res: Response): Promise<void> => {
  try {
    cachedLogs = req.body
    res.status(200).json({
      code: 200,
      message: '同步流水记录成功',
      data: cachedLogs,
      timestamp: Date.now(),
    })
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: '同步流水记录失败',
      data: null,
      timestamp: Date.now(),
    })
  }
})

export default router
