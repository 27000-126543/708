import { Router, type Request, type Response } from 'express'
import { v4 as uuidv4 } from 'uuid'
import type { RetrofitProject, ApiResponse, PageResponse } from '../../shared/types.js'
import { mockRetrofitProjects } from '../../src/mock/data.js'

const router = Router()

let projects: RetrofitProject[] = [...mockRetrofitProjects]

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

router.get('/projects', async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 10
    const status = req.query.status as string

    let filteredProjects = [...projects]
    if (status) {
      filteredProjects = filteredProjects.filter(p => p.status === status)
    }

    const start = (page - 1) * pageSize
    const end = start + pageSize
    const list = filteredProjects.slice(start, end)

    const result: PageResponse<RetrofitProject> = {
      list,
      total: filteredProjects.length,
      page,
      pageSize,
    }

    res.json(successResponse(result, '获取项目列表成功'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '获取项目列表失败'))
  }
})

router.get('/projects/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const project = projects.find(p => p.id === id)

    if (!project) {
      res.status(404).json(errorResponse(404, '项目不存在'))
      return
    }

    res.json(successResponse(project, '获取项目详情成功'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '获取项目详情失败'))
  }
})

router.post('/projects', async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, description, buildingId, estimatedInvestment, estimatedSaving } = req.body

    if (!name || !description || !estimatedInvestment || !estimatedSaving) {
      res.status(400).json(errorResponse(400, '缺少必要参数'))
      return
    }

    const roi = Number(((estimatedSaving / estimatedInvestment) * 100).toFixed(2))
    const paybackPeriod = Number((estimatedInvestment / estimatedSaving).toFixed(2))

    const newProject: RetrofitProject = {
      id: `proj-${uuidv4().slice(0, 8)}`,
      name,
      description,
      buildingId,
      estimatedInvestment: Number(estimatedInvestment),
      estimatedSaving: Number(estimatedSaving),
      roi,
      paybackPeriod,
      status: 'draft',
      createdAt: new Date().toISOString(),
    }

    projects.push(newProject)
    res.status(201).json(successResponse(newProject, '项目创建成功'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '项目创建失败'))
  }
})

router.put('/projects/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { name, description, buildingId, estimatedInvestment, estimatedSaving, status } = req.body

    const projectIndex = projects.findIndex(p => p.id === id)
    if (projectIndex === -1) {
      res.status(404).json(errorResponse(404, '项目不存在'))
      return
    }

    const project = projects[projectIndex]
    const updatedProject: RetrofitProject = {
      ...project,
      name: name ?? project.name,
      description: description ?? project.description,
      buildingId: buildingId ?? project.buildingId,
      estimatedInvestment: estimatedInvestment ?? project.estimatedInvestment,
      estimatedSaving: estimatedSaving ?? project.estimatedSaving,
      status: status ?? project.status,
    }

    if (estimatedInvestment && estimatedSaving) {
      updatedProject.roi = Number(((estimatedSaving / estimatedInvestment) * 100).toFixed(2))
      updatedProject.paybackPeriod = Number((estimatedInvestment / estimatedSaving).toFixed(2))
    }

    projects[projectIndex] = updatedProject
    res.json(successResponse(updatedProject, '项目更新成功'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '项目更新失败'))
  }
})

router.post('/projects/:id/review', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { reviewer, comments, approved } = req.body

    if (!reviewer || comments === undefined || approved === undefined) {
      res.status(400).json(errorResponse(400, '缺少必要参数'))
      return
    }

    const projectIndex = projects.findIndex(p => p.id === id)
    if (projectIndex === -1) {
      res.status(404).json(errorResponse(404, '项目不存在'))
      return
    }

    const project = projects[projectIndex]
    project.technicalReview = {
      reviewer,
      comments,
      approved,
      reviewedAt: new Date().toISOString(),
    }
    project.status = approved ? 'approved' : 'rejected'

    res.json(successResponse(project, approved ? '项目审核通过' : '项目审核未通过'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '项目审核失败'))
  }
})

router.post('/projects/:id/acceptance', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { actualSaving } = req.body

    if (actualSaving === undefined) {
      res.status(400).json(errorResponse(400, '缺少必要参数'))
      return
    }

    const projectIndex = projects.findIndex(p => p.id === id)
    if (projectIndex === -1) {
      res.status(404).json(errorResponse(404, '项目不存在'))
      return
    }

    const project = projects[projectIndex]
    project.acceptanceAt = new Date().toISOString()
    project.actualSaving = Number(actualSaving)
    project.status = 'completed'

    res.json(successResponse(project, '项目验收完成'))
  } catch (error) {
    res.status(500).json(errorResponse(500, '项目验收失败'))
  }
})

export default router
