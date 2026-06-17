import { Router, type Request, type Response } from 'express'
import type { BuildingEnergyData, CarbonEmission, ApiResponse } from '../../shared/types.js'
import { mockBuildings, generateBuildingEnergyData, generateCarbonEmissions } from '../../src/mock/data.js'

const router = Router()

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

const escapeCSV = (value: string | number): string => {
  const str = String(value)
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

const generateEnergyReportCSV = (): string => {
  const buildings = mockBuildings
  const buildingMap = new Map(buildings.map(b => [b.id, b.name]))
  const energyData = generateBuildingEnergyData(buildings)

  const headers = ['日期', '楼宇名称', '用电(kWh)', '制冷(kWh)', '采暖(kWh)', '总计(kWh)', '单位面积能耗(kWh/m²)', '趋势']
  const rows: string[][] = [headers]

  const now = new Date()
  for (let day = 29; day >= 0; day--) {
    const date = new Date(now)
    date.setDate(date.getDate() - day)
    const dateStr = date.toISOString().split('T')[0]

    energyData.forEach((data: BuildingEnergyData) => {
      const buildingName = buildingMap.get(data.buildingId) || '未知楼宇'
      const randomFactor = 0.9 + Math.random() * 0.2
      rows.push([
        dateStr,
        buildingName,
        Math.round(data.electricity * randomFactor).toString(),
        Math.round(data.cooling * randomFactor).toString(),
        Math.round(data.heating * randomFactor).toString(),
        Math.round(data.total * randomFactor).toString(),
        Math.round(data.perArea * randomFactor * 100) / 100 + '',
        data.trend === 'up' ? '上升' : data.trend === 'down' ? '下降' : '稳定',
      ])
    })
  }

  return rows.map(row => row.map(escapeCSV).join(',')).join('\n')
}

const generateCarbonReportCSV = (): string => {
  const emissions = generateCarbonEmissions()
  const sourceTypeMap: Record<string, string> = {
    electricity: '电力',
    gas: '天然气',
    heating: '供热',
    cooling: '制冷',
    transport: '交通',
  }

  const headers = ['日期', '排放源类型', '能源消耗量', '排放因子(tCO₂/MWh)', '排放量(tCO₂)', '是否已核实']
  const rows: string[][] = [headers]

  emissions.forEach((data: CarbonEmission) => {
    rows.push([
      data.date,
      sourceTypeMap[data.sourceType] || data.sourceType,
      data.energyConsumption.toString(),
      data.emissionFactor.toString(),
      data.emissionAmount.toString(),
      data.verified ? '是' : '否',
    ])
  })

  return rows.map(row => row.map(escapeCSV).join(',')).join('\n')
}

router.get('/energy', async (req: Request, res: Response): Promise<void> => {
  try {
    const month = req.query.month as string
    const year = req.query.year as string

    const now = new Date()
    const reportYear = year ? parseInt(year) : now.getFullYear()
    const reportMonth = month ? parseInt(month) : now.getMonth() + 1

    const csvContent = generateEnergyReportCSV()
    const filename = `月度能效分析报告_${reportYear}${String(reportMonth).padStart(2, '0')}.csv`

    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    res.setHeader('Cache-Control', 'no-cache')

    const BOM = '\uFEFF'
    res.send(BOM + csvContent)
  } catch (error) {
    res.status(500).json(errorResponse(500, '导出月度能效分析报告失败'))
  }
})

router.get('/carbon', async (req: Request, res: Response): Promise<void> => {
  try {
    const month = req.query.month as string
    const year = req.query.year as string

    const now = new Date()
    const reportYear = year ? parseInt(year) : now.getFullYear()
    const reportMonth = month ? parseInt(month) : now.getMonth() + 1

    const csvContent = generateCarbonReportCSV()
    const filename = `碳资产管理明细_${reportYear}${String(reportMonth).padStart(2, '0')}.csv`

    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    res.setHeader('Cache-Control', 'no-cache')

    const BOM = '\uFEFF'
    res.send(BOM + csvContent)
  } catch (error) {
    res.status(500).json(errorResponse(500, '导出碳资产管理明细失败'))
  }
})

export default router
