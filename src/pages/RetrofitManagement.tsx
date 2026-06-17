import { useState, useEffect, useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Wrench,
  CheckCircle2,
  DollarSign,
  Zap,
  Building2,
  Calendar,
  FileText,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Calculator,
  Clock,
  Eye,
  Edit,
  Trash2,
  User,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import StatCard from '@/components/StatCard';
import { useDataStore } from '@/store/useDataStore';
import type { RetrofitProject, Building } from '../../shared/types';

const COLORS = ['#4ECDC4', '#FF9F1C', '#228B22', '#6C5CE7', '#FF6B6B', '#A8E6CF', '#74B9FF'];

const projectStatusLabels: Record<string, string> = {
  draft: '草稿',
  reviewing: '审核中',
  approved: '已批准',
  queued: '排队中',
  construction: '施工中',
  completed: '已完成',
  rejected: '已驳回',
};

const projectStatusColors: Record<string, string> = {
  draft: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  reviewing: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  approved: 'bg-teal-500/20 text-teal-400 border-teal-500/30',
  queued: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  construction: 'bg-warning-500/20 text-warning-400 border-warning-500/30',
  completed: 'bg-forest-500/20 text-forest-400 border-forest-500/30',
  rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export default function RetrofitManagement() {
  const { retrofitProjects, buildings, fetchRetrofitProjects, users } = useDataStore();
  const [currentPage, setCurrentPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterBuilding, setFilterBuilding] = useState<string>('all');
  const [selectedProject, setSelectedProject] = useState<RetrofitProject | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showRoiCalculator, setShowRoiCalculator] = useState(false);
  const pageSize = 8;

  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    buildingId: '',
    estimatedInvestment: 0,
    estimatedSaving: 0,
  });

  const [roiInput, setRoiInput] = useState({
    investment: 0,
    saving: 0,
  });

  useEffect(() => {
    fetchRetrofitProjects();
  }, [fetchRetrofitProjects]);

  const statusData = useMemo(() => {
    const statusMap = new Map<string, number>();
    retrofitProjects.forEach((project) => {
      const current = statusMap.get(project.status) || 0;
      statusMap.set(project.status, current + 1);
    });
    return Array.from(statusMap.entries()).map(([name, value]) => ({
      name: projectStatusLabels[name] || name,
      value,
    }));
  }, [retrofitProjects]);

  const filteredProjects = useMemo(() => {
    return retrofitProjects.filter((p) => {
      if (filterStatus !== 'all' && p.status !== filterStatus) return false;
      if (filterBuilding !== 'all' && p.buildingId !== filterBuilding) return false;
      return true;
    });
  }, [retrofitProjects, filterStatus, filterBuilding]);

  const paginatedProjects = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProjects.slice(start, start + pageSize);
  }, [filteredProjects, currentPage]);

  const totalPages = Math.ceil(filteredProjects.length / pageSize);

  const stats = useMemo(() => {
    const inProgress = retrofitProjects.filter(
      (p) => p.status === 'construction' || p.status === 'queued' || p.status === 'approved'
    ).length;
    const completed = retrofitProjects.filter((p) => p.status === 'completed').length;
    const totalInvestment = retrofitProjects.reduce((sum, p) => sum + p.estimatedInvestment, 0);
    const totalSaving = retrofitProjects.reduce((sum, p) => sum + (p.actualSaving || p.estimatedSaving), 0);
    return { inProgress, completed, totalInvestment, totalSaving };
  }, [retrofitProjects]);

  const buildingNameMap = useMemo(() => {
    const map = new Map<string, string>();
    buildings.forEach((b: Building) => map.set(b.id, b.name));
    return map;
  }, [buildings]);

  const userNameMap = useMemo(() => {
    const map = new Map<string, string>();
    users.forEach((u) => map.set(u.id, u.name));
    return map;
  }, [users]);

  const calculateROI = (investment: number, saving: number) => {
    if (investment <= 0) return { roi: 0, paybackPeriod: 0 };
    const roi = (saving / investment) * 100;
    const paybackPeriod = investment / saving;
    return { roi, paybackPeriod };
  };

  const calculatedROI = useMemo(() => {
    return calculateROI(roiInput.investment, roiInput.saving);
  }, [roiInput]);

  const handleCreateProject = () => {
    if (!newProject.name || !newProject.buildingId || !newProject.estimatedInvestment || !newProject.estimatedSaving) {
      return;
    }
    const { roi, paybackPeriod } = calculateROI(newProject.estimatedInvestment, newProject.estimatedSaving);
    const project: RetrofitProject = {
      id: `proj-${Date.now()}`,
      ...newProject,
      roi: Math.round(roi * 100) / 100,
      paybackPeriod: Math.round(paybackPeriod * 100) / 100,
      status: 'draft',
      createdAt: new Date().toISOString(),
    };
    console.log('Created project:', project);
    setShowCreateModal(false);
    setNewProject({ name: '', description: '', buildingId: '', estimatedInvestment: 0, estimatedSaving: 0 });
  };

  const getBuildingName = (buildingId?: string) => {
    if (!buildingId) return '-';
    return buildingNameMap.get(buildingId) || buildingId;
  };

  const getUserName = (userId?: string) => {
    if (!userId) return '-';
    return userNameMap.get(userId) || userId;
  };

  const formatCurrency = (value: number) => {
    if (value >= 10000) {
      return `¥${(value / 10000).toFixed(1)}万`;
    }
    return `¥${value.toLocaleString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-display font-bold text-white">节能改造项目管理</h2>
        <div className="flex items-center gap-3">
          <button
            className="btn-secondary flex items-center gap-2"
            onClick={() => setShowRoiCalculator(true)}
          >
            <Calculator className="w-4 h-4" />
            ROI计算器
          </button>
          <button
            className="btn-primary flex items-center gap-2"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus className="w-4 h-4" />
            新建项目
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="进行中项目"
          value={stats.inProgress}
          unit="个"
          icon={Wrench}
          color="warning"
        />
        <StatCard
          title="已完成项目"
          value={stats.completed}
          unit="个"
          icon={CheckCircle2}
          color="green"
        />
        <StatCard
          title="总投资额"
          value={stats.totalInvestment}
          unit="元"
          icon={DollarSign}
          color="primary"
        />
        <StatCard
          title="累计节能量"
          value={stats.totalSaving}
          unit="kWh"
          icon={Zap}
          color="teal"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-base p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <PieChart className="w-5 h-5 text-primary-400" />
            项目状态分布
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {statusData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#2D3748',
                    border: '1px solid rgba(78, 205, 196, 0.2)',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                  formatter={(value: number) => [`${value} 个`, '项目数']}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {statusData.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                ></div>
                <span className="text-xs text-white">{item.name}</span>
                <span className="text-xs text-dark-muted ml-auto">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 card-base p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-400" />
              项目列表
            </h3>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-dark-muted" />
                <input
                  type="text"
                  placeholder="搜索项目..."
                  className="input-base w-40 text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-dark-muted" />
                <select
                  className="input-base w-32 text-sm"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">全部状态</option>
                  {Object.entries(projectStatusLabels).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
                <select
                  className="input-base w-40 text-sm"
                  value={filterBuilding}
                  onChange={(e) => setFilterBuilding(e.target.value)}
                >
                  <option value="all">全部楼宇</option>
                  {buildings.map((b: Building) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-border/20">
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted uppercase">
                    项目名称
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted uppercase">
                    所属楼宇
                  </th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-dark-muted uppercase">
                    预估投资
                  </th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-dark-muted uppercase">
                    预估节能
                  </th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-dark-muted uppercase">
                    ROI
                  </th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-dark-muted uppercase">
                    投资回收期
                  </th>
                  <th className="text-center py-3 px-4 text-xs font-medium text-dark-muted uppercase">
                    状态
                  </th>
                  <th className="text-center py-3 px-4 text-xs font-medium text-dark-muted uppercase">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedProjects.map((project) => (
                  <tr
                    key={project.id}
                    className="border-b border-dark-border/10 hover:bg-dark-bg/30 transition-colors cursor-pointer"
                    onClick={() => {
                      setSelectedProject(project);
                      setShowDetailModal(true);
                    }}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Wrench className="w-4 h-4 text-primary-400" />
                        <span className="text-sm font-medium text-white">{project.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-dark-muted" />
                        <span className="text-sm text-white">{getBuildingName(project.buildingId)}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right text-sm text-white">
                      {formatCurrency(project.estimatedInvestment)}
                    </td>
                    <td className="py-3 px-4 text-right text-sm text-white">
                      {project.estimatedSaving.toLocaleString()} kWh
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`text-sm font-medium ${
                          project.roi >= 20 ? 'text-forest-400' : project.roi >= 10 ? 'text-warning-400' : 'text-red-400'
                        }`}
                      >
                        {project.roi.toFixed(2)}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-sm text-white">
                      {project.paybackPeriod.toFixed(2)} 年
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`badge ${projectStatusColors[project.status] || ''}`}>
                        {projectStatusLabels[project.status] || project.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          className="p-1.5 rounded-lg bg-dark-bg text-dark-muted hover:text-teal-400 transition-colors"
                          title="查看详情"
                          onClick={() => {
                            setSelectedProject(project);
                            setShowDetailModal(true);
                          }}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {project.status === 'draft' && (
                          <button
                            className="p-1.5 rounded-lg bg-dark-bg text-dark-muted hover:text-primary-400 transition-colors"
                            title="编辑"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                        {project.status === 'draft' && (
                          <button
                            className="p-1.5 rounded-lg bg-dark-bg text-dark-muted hover:text-red-400 transition-colors"
                            title="删除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-dark-muted">
              共 {filteredProjects.length} 条记录，当前第 {currentPage} / {totalPages} 页
            </p>
            <div className="flex items-center gap-2">
              <button
                className="p-2 rounded-lg bg-dark-bg text-dark-muted hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                return (
                  <button
                    key={pageNum}
                    className={`w-8 h-8 rounded-lg text-sm ${
                      currentPage === pageNum
                        ? 'bg-primary-500 text-white'
                        : 'bg-dark-bg text-dark-muted hover:text-white'
                    }`}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                className="p-2 rounded-lg bg-dark-bg text-dark-muted hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="card-base p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary-400" />
                新建节能改造项目
              </h3>
              <button
                className="p-2 rounded-lg text-dark-muted hover:text-white hover:bg-dark-bg"
                onClick={() => {
                  setShowCreateModal(false);
                  setNewProject({ name: '', description: '', buildingId: '', estimatedInvestment: 0, estimatedSaving: 0 });
                }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  项目名称 <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  className="input-base"
                  placeholder="请输入项目名称"
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  项目描述
                </label>
                <textarea
                  className="input-base h-24 resize-none"
                  placeholder="请输入项目描述..."
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  所属楼宇 <span className="text-red-400">*</span>
                </label>
                <select
                  className="input-base"
                  value={newProject.buildingId}
                  onChange={(e) => setNewProject({ ...newProject, buildingId: e.target.value })}
                >
                  <option value="">请选择楼宇</option>
                  {buildings.map((b: Building) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    预估投资 (元) <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    className="input-base"
                    placeholder="0"
                    value={newProject.estimatedInvestment || ''}
                    onChange={(e) =>
                      setNewProject({
                        ...newProject,
                        estimatedInvestment: Number(e.target.value) || 0,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    预估年节能 (kWh) <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    className="input-base"
                    placeholder="0"
                    value={newProject.estimatedSaving || ''}
                    onChange={(e) =>
                      setNewProject({
                        ...newProject,
                        estimatedSaving: Number(e.target.value) || 0,
                      })
                    }
                  />
                </div>
              </div>

              {newProject.estimatedInvestment > 0 && newProject.estimatedSaving > 0 && (
                <div className="p-4 bg-dark-bg/50 rounded-lg border border-primary-500/20">
                  <h4 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-primary-400" />
                    自动计算结果
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-dark-muted mb-1">投资回报率 (ROI)</p>
                      <p className="text-lg font-bold text-teal-400">
                        {calculateROI(newProject.estimatedInvestment, newProject.estimatedSaving).roi.toFixed(2)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-dark-muted mb-1">投资回收期</p>
                      <p className="text-lg font-bold text-warning-400">
                        {calculateROI(newProject.estimatedInvestment, newProject.estimatedSaving).paybackPeriod.toFixed(2)} 年
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                className="flex-1 btn-primary"
                onClick={handleCreateProject}
                disabled={
                  !newProject.name ||
                  !newProject.buildingId ||
                  newProject.estimatedInvestment <= 0 ||
                  newProject.estimatedSaving <= 0
                }
              >
                创建项目
              </button>
              <button
                className="btn-secondary"
                onClick={() => {
                  setShowCreateModal(false);
                  setNewProject({ name: '', description: '', buildingId: '', estimatedInvestment: 0, estimatedSaving: 0 });
                }}
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {showDetailModal && selectedProject && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="card-base p-6 w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary-400" />
                项目详情
              </h3>
              <button
                className="p-2 rounded-lg text-dark-muted hover:text-white hover:bg-dark-bg"
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedProject(null);
                }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="p-4 bg-dark-bg/50 rounded-lg">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-1">{selectedProject.name}</h4>
                    <div className="flex items-center gap-4 text-sm text-dark-muted">
                      <span className="flex items-center gap-1">
                        <Building2 className="w-4 h-4" />
                        {getBuildingName(selectedProject.buildingId)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        创建于 {new Date(selectedProject.createdAt).toLocaleDateString('zh-CN')}
                      </span>
                    </div>
                  </div>
                  <span className={`badge ${projectStatusColors[selectedProject.status] || ''}`}>
                    {projectStatusLabels[selectedProject.status] || selectedProject.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <div className="p-4 bg-dark-bg/50 rounded-lg text-center">
                  <p className="text-xs text-dark-muted mb-1">预估投资</p>
                  <p className="text-xl font-bold text-primary-400">
                    {formatCurrency(selectedProject.estimatedInvestment)}
                  </p>
                </div>
                <div className="p-4 bg-dark-bg/50 rounded-lg text-center">
                  <p className="text-xs text-dark-muted mb-1">预估节能</p>
                  <p className="text-xl font-bold text-teal-400">
                    {selectedProject.estimatedSaving.toLocaleString()} kWh
                  </p>
                </div>
                <div className="p-4 bg-dark-bg/50 rounded-lg text-center">
                  <p className="text-xs text-dark-muted mb-1">ROI</p>
                  <p
                    className={`text-xl font-bold ${
                      selectedProject.roi >= 20
                        ? 'text-forest-400'
                        : selectedProject.roi >= 10
                        ? 'text-warning-400'
                        : 'text-red-400'
                    }`}
                  >
                    {selectedProject.roi.toFixed(2)}%
                  </p>
                </div>
                <div className="p-4 bg-dark-bg/50 rounded-lg text-center">
                  <p className="text-xs text-dark-muted mb-1">投资回收期</p>
                  <p className="text-xl font-bold text-warning-400">
                    {selectedProject.paybackPeriod.toFixed(2)} 年
                  </p>
                </div>
              </div>

              <div className="p-4 bg-dark-bg/50 rounded-lg">
                <h5 className="text-sm font-medium text-white mb-2 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-dark-muted" />
                  项目描述
                </h5>
                <p className="text-sm text-dark-muted">{selectedProject.description || '暂无描述'}</p>
              </div>

              {selectedProject.technicalReview && (
                <div className="p-4 bg-dark-bg/50 rounded-lg">
                  <h5 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                    <User className="w-4 h-4 text-dark-muted" />
                    技术审核意见
                  </h5>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-dark-muted">审核人</span>
                      <span className="text-sm text-white">
                        {getUserName(selectedProject.technicalReview.reviewer)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-dark-muted">审核时间</span>
                      <span className="text-sm text-white">
                        {new Date(selectedProject.technicalReview.reviewedAt).toLocaleDateString('zh-CN')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-dark-muted">审核结果</span>
                      <span
                        className={`text-sm font-medium ${
                          selectedProject.technicalReview.approved ? 'text-forest-400' : 'text-red-400'
                        }`}
                      >
                        {selectedProject.technicalReview.approved ? '已通过' : '已驳回'}
                      </span>
                    </div>
                    <div className="mt-2 pt-2 border-t border-dark-border/20">
                      <p className="text-xs text-dark-muted mb-1">审核意见</p>
                      <p className="text-sm text-white">{selectedProject.technicalReview.comments}</p>
                    </div>
                  </div>
                </div>
              )}

              {(selectedProject.constructionStart || selectedProject.constructionEnd) && (
                <div className="p-4 bg-dark-bg/50 rounded-lg">
                  <h5 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-dark-muted" />
                    施工信息
                  </h5>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-dark-muted mb-1">施工开始时间</p>
                      <p className="text-sm text-white">
                        {selectedProject.constructionStart || '待定'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-dark-muted mb-1">施工结束时间</p>
                      <p className="text-sm text-white">
                        {selectedProject.constructionEnd || '待定'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {selectedProject.acceptanceAt && (
                <div className="p-4 bg-dark-bg/50 rounded-lg">
                  <h5 className="text-sm font-medium text-white mb-2 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-dark-muted" />
                    验收信息
                  </h5>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-dark-muted">验收时间</span>
                    <span className="text-sm text-white">
                      {selectedProject.acceptanceAt}
                    </span>
                  </div>
                </div>
              )}

              {selectedProject.actualSaving !== undefined && (
                <div className="p-4 bg-gradient-to-r from-forest-500/10 to-teal-500/10 border border-forest-500/20 rounded-lg">
                  <h5 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-forest-400" />
                    实际节能效果
                  </h5>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-dark-muted mb-1">实际年节能量</p>
                      <p className="text-2xl font-bold text-forest-400">
                        {selectedProject.actualSaving.toLocaleString()} kWh
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-dark-muted mb-1">节能达标率</p>
                      <p className="text-2xl font-bold text-teal-400">
                        {((selectedProject.actualSaving / selectedProject.estimatedSaving) * 100).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {selectedProject.status === 'draft' && (
                <div className="flex gap-3">
                  <button className="flex-1 btn-primary">提交审核</button>
                  <button className="btn-secondary">编辑项目</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showRoiCalculator && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="card-base p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primary-400" />
                ROI计算器
              </h3>
              <button
                className="p-2 rounded-lg text-dark-muted hover:text-white hover:bg-dark-bg"
                onClick={() => {
                  setShowRoiCalculator(false);
                  setRoiInput({ investment: 0, saving: 0 });
                }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  预估投资 (元)
                </label>
                <input
                  type="number"
                  className="input-base"
                  placeholder="0"
                  value={roiInput.investment || ''}
                  onChange={(e) =>
                    setRoiInput({ ...roiInput, investment: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  预估年节能 (kWh)
                </label>
                <input
                  type="number"
                  className="input-base"
                  placeholder="0"
                  value={roiInput.saving || ''}
                  onChange={(e) =>
                    setRoiInput({ ...roiInput, saving: Number(e.target.value) || 0 })
                  }
                />
              </div>

              {roiInput.investment > 0 && (
                <div className="p-4 bg-dark-bg/50 rounded-lg">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertCircle className="w-4 h-4 text-warning-400" />
                    <span className="text-xs text-dark-muted">
                      按电价 0.8元/kWh 计算年节约金额
                    </span>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-dark-muted mb-1">年节约金额</p>
                      <p className="text-lg font-bold text-warning-400">
                        {formatCurrency(roiInput.saving * 0.8)}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-dark-border/20">
                      <div>
                        <p className="text-xs text-dark-muted mb-1">投资回报率 (ROI)</p>
                        <p
                          className={`text-2xl font-bold ${
                            calculatedROI.roi >= 20
                              ? 'text-forest-400'
                              : calculatedROI.roi >= 10
                              ? 'text-warning-400'
                              : 'text-red-400'
                          }`}
                        >
                          {calculatedROI.roi.toFixed(2)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-dark-muted mb-1">投资回收期</p>
                        <p className="text-2xl font-bold text-teal-400">
                          {calculatedROI.paybackPeriod.toFixed(2)} 年
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                className="flex-1 btn-secondary"
                onClick={() => setRoiInput({ investment: 0, saving: 0 })}
              >
                重置
              </button>
              <button
                className="flex-1 btn-primary"
                onClick={() => setShowRoiCalculator(false)}
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
