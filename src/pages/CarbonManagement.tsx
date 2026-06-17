import { useState, useEffect, useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  Leaf,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Zap,
  Flame,
  Thermometer,
  Snowflake,
  Car,
  RefreshCw,
  History,
  Layers,
  FileText,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Play,
  X,
} from 'lucide-react';
import StatCard from '@/components/StatCard';
import { useDataStore, CARBONQUOTA_KEY } from '@/store/useDataStore';
import type { CarbonEmission, CarbonQuota, CarbonApproval, CarbonAssetLogType, CarbonOffsetRecord, CarbonAssetLog } from '../../shared/types';

const COLORS = ['#4ECDC4', '#FF9F1C', '#228B22', '#FF6B6B', '#6C5CE7'];

const sourceTypeLabels: Record<string, string> = {
  electricity: '电力',
  gas: '燃气',
  heating: '供热',
  cooling: '制冷',
  transport: '交通',
};

const sourceTypeIcons: Record<string, React.ElementType> = {
  electricity: Zap,
  gas: Flame,
  heating: Thermometer,
  cooling: Snowflake,
  transport: Car,
};

const approvalLevels = [
  { level: 1, role: '能效主管', roleName: '能效主管' },
  { level: 2, role: 'green_committee', roleName: '绿色认证委员会' },
  { level: 3, role: 'management', roleName: '管理层' },
];

const assetLogTypeMeta: Record<CarbonAssetLogType, { label: string; color: string; icon: React.ElementType }> = {
  quota_allocated: { label: '配额分配', color: 'bg-primary-500/20 text-primary-400 border-primary-500/30', icon: Layers },
  emission_accounted: { label: '排放核算', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30', icon: Flame },
  approval_submitted: { label: '发起审批', color: 'bg-warning-500/20 text-warning-400 border-warning-500/30', icon: AlertTriangle },
  approval_level_passed: { label: '审批通过', color: 'bg-teal-500/20 text-teal-400 border-teal-500/30', icon: CheckCircle },
  approval_approved: { label: '全部审批通过', color: 'bg-forest-500/20 text-forest-400 border-forest-500/30', icon: CheckCircle },
  approval_rejected: { label: '审批驳回', color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: ThumbsDown },
  auto_offset: { label: '超时自动购碳', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30', icon: Clock },
  manual_offset: { label: '手动购碳抵消', color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30', icon: DollarSign },
  reduction_from_workorder: { label: '工单减排贡献', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: ArrowDownRight },
};

export default function CarbonManagement() {
  const {
    carbonQuota,
    carbonEmissions,
    fetchCarbonData,
    approveCarbon,
    carbonApprovals,
    checkCarbonApprovalsTimeout,
    setCarbonApprovalOffset,
    carbonOffsetRecords,
    carbonAssetLogs,
    ensureCarbonQuota,
    checkAndInitCarbonApproval,
    getFilteredCarbonLogs,
    manualPurchaseCarbonCredits,
    updateCarbonQuotaStatus,
  } = useDataStore();
  const [currentPage, setCurrentPage] = useState(1);
  const [filterSource, setFilterSource] = useState<string>('all');
  const [filterVerified, setFilterVerified] = useState<string>('all');
  const [filterOffset, setFilterOffset] = useState<string>('all');
  const [selectedApproval, setSelectedApproval] = useState<CarbonApproval | null>(null);
  const [approvalComment, setApprovalComment] = useState('');
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [chartType, setChartType] = useState<'pie' | 'bar'>('pie');
  const [, setTick] = useState(0);
  const [logQuarter, setLogQuarter] = useState<string>('all');
  const [logType, setLogType] = useState<CarbonAssetLogType | 'all'>('all');
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [purchaseTons, setPurchaseTons] = useState<number>(10);
  const pageSize = 10;

  useEffect(() => {
    fetchCarbonData();
  }, [fetchCarbonData]);

  useEffect(() => {
    ensureCarbonQuota();
    updateCarbonQuotaStatus();
    if (carbonQuota && carbonQuota.status === 'exceeded') {
      checkAndInitCarbonApproval();
    }
  }, [carbonQuota?.status, carbonQuota?.usedQuota, carbonQuota?.totalQuota, ensureCarbonQuota, updateCarbonQuotaStatus, checkAndInitCarbonApproval]);

  useEffect(() => {
    const timer = setInterval(() => {
      ensureCarbonQuota();
      updateCarbonQuotaStatus();
      if (carbonQuota && carbonQuota.status === 'exceeded') checkAndInitCarbonApproval();
      checkCarbonApprovalsTimeout();
      setTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [carbonQuota, checkCarbonApprovalsTimeout, ensureCarbonQuota, updateCarbonQuotaStatus, checkAndInitCarbonApproval]);

  const filteredLogsData = useMemo(() => {
    return getFilteredCarbonLogs({
      quarter: logQuarter === 'all' ? undefined : logQuarter,
      type: logType === 'all' ? undefined : logType,
    });
  }, [getFilteredCarbonLogs, logQuarter, logType, carbonAssetLogs, carbonQuota]);

  const activeApproval = useMemo(() => {
    if (!carbonApprovals || carbonApprovals.length === 0) return null;
    return [...carbonApprovals]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .find((a) => a.status === 'pending' || a.status === 'auto_offset' || a.status === 'approved' || a.status === 'rejected');
  }, [carbonApprovals]);

  const totalOffsets = useMemo(() => {
    return carbonOffsetRecords.reduce(
      (acc, r) => ({
        count: acc.count + 1,
        credits: acc.credits + r.carbonCreditsPurchased,
        cost: acc.cost + r.totalCost,
      }),
      { count: 0, credits: 0, cost: 0 }
    );
  }, [carbonOffsetRecords]);

  const latestOffset = useMemo(() => {
    if (carbonOffsetRecords.length === 0) return null;
    return [...carbonOffsetRecords].sort((a, b) => new Date(b.offsetAt).getTime() - new Date(a.offsetAt).getTime())[0];
  }, [carbonOffsetRecords]);

  const availableQuarters = useMemo(() => {
    const set = new Set(carbonAssetLogs.map((l) => l.periodLabel));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [carbonAssetLogs]);

  const sourceData = useMemo(() => {
    const sourceMap = new Map<string, number>();
    carbonEmissions.forEach((emission) => {
      const current = sourceMap.get(emission.sourceType) || 0;
      sourceMap.set(emission.sourceType, current + emission.emissionAmount);
    });
    return Array.from(sourceMap.entries()).map(([name, value]) => ({
      name: sourceTypeLabels[name] || name,
      value: Math.round(value * 100) / 100,
    }));
  }, [carbonEmissions]);

  const monthlyTrendData = useMemo(() => {
    const monthMap = new Map<string, number>();
    carbonEmissions.forEach((emission) => {
      const month = emission.date.substring(0, 7);
      const current = monthMap.get(month) || 0;
      monthMap.set(month, current + emission.emissionAmount);
    });
    const workOrderReduction = useDataStore.getState().workOrders.reduce((sum, o) => sum + (o.carbonReducedT || 0), 0);
    const entries = Array.from(monthMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    const result = entries.map(([month, emission]) => ({
      month,
      emission: Math.round(emission * 100) / 100,
      quota: 500,
      reduction: month === entries[entries.length - 1][0] ? Math.round(workOrderReduction * 100) / 100 : 0,
    }));
    return result.slice(-6);
  }, [carbonEmissions]);

  const filteredEmissions = useMemo(() => {
    return carbonEmissions.filter((e) => {
      if (filterSource !== 'all' && e.sourceType !== filterSource) return false;
      if (filterVerified !== 'all') {
        const verified = filterVerified === 'verified';
        if (e.verified !== verified) return false;
      }
      if (filterOffset !== 'all') {
        if (filterOffset === 'offset_completed' && e.offsetStatus !== 'offset_completed') return false;
        if (filterOffset === 'no_offset' && e.offsetStatus && e.offsetStatus !== 'none') return false;
      }
      return true;
    });
  }, [carbonEmissions, filterSource, filterVerified, filterOffset]);

  const paginatedEmissions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEmissions.slice(start, start + pageSize);
  }, [filteredEmissions, currentPage]);

  const totalPages = Math.ceil(filteredEmissions.length / pageSize);

  const totalQuarterEmission = useMemo(() => {
    return carbonEmissions
      .filter((e) => {
        const d = new Date(e.date);
        const now = new Date();
        const quarter = Math.floor(now.getMonth() / 3);
        return d.getFullYear() === now.getFullYear() && Math.floor(d.getMonth() / 3) === quarter;
      })
      .reduce((sum, e) => sum + e.emissionAmount, 0);
  }, [carbonEmissions]);

  const getQuotaStatusColor = (status: CarbonQuota['status']) => {
    switch (status) {
      case 'normal':
        return 'bg-forest-500/20 text-forest-400 border-forest-500/30';
      case 'warning':
        return 'bg-warning-500/20 text-warning-400 border-warning-500/30';
      case 'exceeded':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'auto_offset':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getQuotaStatusLabel = (status: CarbonQuota['status']) => {
    switch (status) {
      case 'normal':
        return '正常';
      case 'warning':
        return '预警';
      case 'exceeded':
        return '超限';
      case 'auto_offset':
        return '购碳抵消';
      default:
        return '未知';
    }
  };

  const getProgressColor = (usageRate: number, status?: CarbonQuota['status']) => {
    if (status === 'auto_offset') return 'from-purple-500 to-purple-600';
    if (usageRate >= 100) return 'from-red-500 to-red-600';
    if (usageRate >= 80) return 'from-warning-500 to-warning-600';
    return 'from-forest-500 to-forest-600';
  };

  const handleApproval = async (decision: 'approve' | 'reject') => {
    if (!selectedApproval) return;
    await approveCarbon(selectedApproval.id, selectedApproval.currentLevel, decision, approvalComment);
    setShowApprovalModal(false);
    setApprovalComment('');
    setSelectedApproval(null);
  };

  const getTimeRemaining = (deadline: string) => {
    const remaining = new Date(deadline).getTime() - Date.now();
    if (remaining <= 0) return '已超时';
    const totalSeconds = Math.floor(remaining / 1000);
    const days = Math.floor(totalSeconds / (24 * 60 * 60));
    const hours = Math.floor((totalSeconds % (24 * 60 * 60)) / (60 * 60));
    const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);
    const seconds = totalSeconds % 60;
    if (days > 0) return `${days}天${hours}小时`;
    if (hours > 0) return `${hours}小时${minutes}分`;
    if (minutes > 0) return `${minutes}分${seconds}秒`;
    return `${seconds}秒`;
  };

  const getApprovalStatusInfo = (approval: CarbonApproval) => {
    switch (approval.status) {
      case 'approved':
        return { label: '全部通过', color: 'bg-forest-500/30 text-forest-400' };
      case 'rejected':
        return { label: '已驳回', color: 'bg-red-500/30 text-red-400' };
      case 'auto_offset':
        return { label: '自动购碳抵消', color: 'bg-purple-500/30 text-purple-400' };
      default:
        return { label: '审批中', color: 'bg-primary-500/30 text-primary-400' };
    }
  };

  if (!carbonQuota) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-teal-500 border-t-transparent"></div>
      </div>
    );
  }

  const usageRate = (carbonQuota.usedQuota / carbonQuota.totalQuota) * 100;
  const carbonFootprint = totalQuarterEmission / 1000;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-display font-bold text-white">碳排放管理</h2>
        <div className="flex items-center gap-2 text-sm text-dark-muted">
          <span>2026年第2季度</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="本季度排放量"
          value={totalQuarterEmission}
          unit="tCO₂"
          trend={-2.5}
          icon={Leaf}
          color="green"
          decimals={1}
        />
        <StatCard
          title="配额使用率"
          value={usageRate}
          unit="%"
          trend={5.2}
          icon={TrendingUp}
          color={usageRate >= 100 ? 'warning' : usageRate >= 80 ? 'orange' : 'teal'}
          decimals={1}
        />
        <StatCard
          title="剩余配额"
          value={carbonQuota.remainingQuota}
          unit="tCO₂"
          trend={-8.3}
          icon={TrendingDown}
          color={carbonQuota.remainingQuota < 200 ? 'warning' : 'primary'}
          decimals={0}
        />
        <StatCard
          title="碳足迹"
          value={carbonFootprint}
          unit="tCO₂/人"
          trend={-1.2}
          icon={Leaf}
          color="teal"
          decimals={2}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-base p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-warning-400" />
              配额使用进度
            </h3>
            <div className="flex items-center gap-2">
              <button
                className="btn-secondary text-xs"
                onClick={() => {
                  const state = useDataStore.getState();
                  const newQuota = { ...state.carbonQuota!, usedQuota: Math.round(state.carbonQuota!.totalQuota * 1.05) };
                  useDataStore.setState({ carbonQuota: newQuota });
                  try { localStorage.setItem(CARBONQUOTA_KEY, JSON.stringify(newQuota)); } catch {}
                  useDataStore.getState().updateCarbonQuotaStatus();
                }}
                title="模拟配额使用率调至105%触发超配额审批"
              >
                🧪 模拟超配额
              </button>
              <button
                className="btn-secondary text-xs"
                onClick={() => setShowPurchaseModal(true)}
              >
                手动购碳
              </button>
              <button
                className="btn-secondary text-xs"
                onClick={() => {
                  localStorage.removeItem('park_carbon_approvals');
                  localStorage.removeItem('park_carbon_offsets');
                  localStorage.removeItem('park_carbon_logs');
                  localStorage.removeItem('park_carbon_quota');
                  fetchCarbonData();
                }}
              >
                  🔄 重置碳数据
                </button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center p-4 bg-dark-bg/50 rounded-lg">
              <p className="text-xs text-dark-muted mb-1">总配额</p>
              <p className="text-2xl font-bold text-white">{carbonQuota.totalQuota}</p>
              <p className="text-xs text-dark-muted">tCO₂</p>
            </div>
            <div className="text-center p-4 bg-dark-bg/50 rounded-lg">
              <p className="text-xs text-dark-muted mb-1">已使用</p>
              <p className="text-2xl font-bold text-warning-400">{carbonQuota.usedQuota.toFixed(1)}</p>
              <p className="text-xs text-dark-muted">tCO₂</p>
            </div>
            <div className="text-center p-4 bg-dark-bg/50 rounded-lg">
              <p className="text-xs text-dark-muted mb-1">剩余</p>
              <p className={`text-2xl font-bold ${carbonQuota.remainingQuota >= 0 ? 'text-forest-400' : 'text-red-400'}`}>{carbonQuota.remainingQuota.toFixed(1)}</p>
              <p className="text-xs text-dark-muted">tCO₂</p>
            </div>
          </div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-dark-muted">配额使用率</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getQuotaStatusColor(
                carbonQuota.status
              )}`}
            >
              {getQuotaStatusLabel(carbonQuota.status)}
            </span>
          </div>
          <div className="w-full h-4 bg-dark-bg rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${getProgressColor(
                usageRate,
                carbonQuota.status
              )} rounded-full transition-all duration-500`}
              style={{ width: `${Math.min(usageRate, 120)}%` }}
            ></div>
          </div>
          <div className="flex justify-between mt-2 text-xs text-dark-muted">
            <span>0%</span>
            <span className="text-warning-400">80% (预警线)</span>
            <span className="text-red-400">100% (超限线)</span>
            <span>{Math.round(usageRate).toFixed(0)}%</span>
          </div>

          {carbonQuota.status === 'exceeded' && activeApproval && (
            <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                  <span className="font-medium text-white">配额超限，已触发审批流程</span>
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${getApprovalStatusInfo(activeApproval).color}`}>
                    {getApprovalStatusInfo(activeApproval).label}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {activeApproval.status === 'pending' && (
                    <button
                      className="btn-secondary text-xs"
                      onClick={() => {
                        setCarbonApprovalOffset(activeApproval.id, -48 * 60 * 60 * 1000 + 5000);
                      }}
                      title="将当前审批截止时间往前调48小时，用于测试自动购碳抵消"
                    >
                      🧪 测试超时
                    </button>
                  )}
                </div>
              </div>
              <div className="relative">
                <div className="flex items-start justify-between">
                  {approvalLevels.map((level, idx) => {
                    const approval = activeApproval.approvals.find((a) => a.level === level.level);
                    const isCurrent = activeApproval.currentLevel === level.level && activeApproval.status === 'pending';
                    const isCompleted = approval?.decision !== undefined && approval?.decision !== 'auto_offset';
                    const isRejected = approval?.decision === 'reject';
                    const isAutoOffset = approval?.decision === 'auto_offset';
                    return (
                      <div key={level.level} className="flex-1 relative">
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                              isRejected
                                ? 'bg-red-500/30 text-red-400'
                                : isAutoOffset
                                ? 'bg-purple-500/30 text-purple-400'
                                : isCompleted
                                ? 'bg-forest-500/30 text-forest-400'
                                : isCurrent
                                ? 'bg-primary-500/30 text-primary-400 animate-pulse'
                                : 'bg-dark-bg text-dark-muted'
                            }`}
                          >
                            {isRejected ? (
                              <ThumbsDown className="w-5 h-5" />
                            ) : isAutoOffset ? (
                              <Zap className="w-5 h-5" />
                            ) : isCompleted ? (
                              <CheckCircle className="w-5 h-5" />
                            ) : (
                              <span>{level.level}</span>
                            )}
                          </div>
                          <p className="text-sm font-medium text-white">{level.roleName}</p>
                          <p className="text-xs text-dark-muted mt-1">
                            {isAutoOffset
                              ? '自动抵消'
                              : approval?.decision === 'approve'
                              ? '已批准'
                              : approval?.decision === 'reject'
                              ? '已驳回'
                              : isCurrent
                              ? `剩余: ${getTimeRemaining(approval?.deadline || '')}`
                              : '待处理'}
                          </p>
                          {approval?.comment && (
                            <p className="text-xs text-dark-muted mt-1 px-2 text-center">
                              "{approval.comment}"
                            </p>
                          )}
                        </div>
                        {idx < approvalLevels.length - 1 && (
                          <div className={`absolute top-5 left-1/2 w-full h-0.5 ${isCompleted ? 'bg-forest-500/50' : 'bg-dark-border'}`}></div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-dark-muted">
                    <Clock className="w-3.5 h-3.5" />
                    <span>超过48小时未处理将自动购碳抵消</span>
                  </div>
                  {activeApproval.status === 'pending' && (
                    <button
                      className="btn-primary text-sm"
                      onClick={() => {
                        setSelectedApproval(activeApproval);
                        setShowApprovalModal(true);
                      }}
                    >
                      处理审批
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {carbonQuota.status === 'auto_offset' && (
            <div className="mt-6 p-4 bg-purple-500/10 border border-purple-500/30 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="w-5 h-5 text-purple-400" />
                <span className="font-medium text-white">已完成购碳抵消</span>
              </div>
              {latestOffset && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="bg-dark-bg/50 rounded-lg p-3">
                    <p className="text-xs text-dark-muted mb-1">超出配额</p>
                    <p className="text-lg font-bold text-purple-400">{latestOffset.exceededAmount.toFixed(2)} tCO₂</p>
                  </div>
                  <div className="bg-dark-bg/50 rounded-lg p-3">
                    <p className="text-xs text-dark-muted mb-1">购入碳信用</p>
                    <p className="text-lg font-bold text-primary-400">{latestOffset.carbonCreditsPurchased.toFixed(2)} tCO₂</p>
                  </div>
                  <div className="bg-dark-bg/50 rounded-lg p-3">
                    <p className="text-xs text-dark-muted mb-1">抵消时间</p>
                    <p className="text-sm font-medium text-white">{new Date(latestOffset.offsetAt).toLocaleString('zh-CN')}</p>
                  </div>
                  <div className="bg-dark-bg/50 rounded-lg p-3">
                    <p className="text-xs text-dark-muted mb-1">来源</p>
                    <p className="text-sm font-medium text-white">{latestOffset.sourceType === 'auto_timeout' ? '超时自动' : '手动购买'}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="card-base p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">购碳抵消记录</h3>
            <DollarSign className="w-5 h-5 text-purple-400" />
          </div>
          {carbonOffsetRecords.length === 0 ? (
            <div className="text-center py-8 text-dark-muted">
              <DollarSign className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">暂无购碳抵消记录</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[400px] overflow-auto">
              {[...carbonOffsetRecords].sort((a, b) => new Date(b.offsetAt).getTime() - new Date(a.offsetAt).getTime()).map((record) => (
                <div key={record.id} className="p-3 bg-dark-bg/50 rounded-lg border border-dark-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400">
                      {record.sourceType === 'auto_timeout' ? '超时自动' : '手动购买'}
                    </span>
                    <span className="text-xs text-dark-muted">{new Date(record.offsetAt).toLocaleString('zh-CN')}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-dark-muted">超出配额:</span>
                      <span className="text-white ml-1">{record.exceededAmount.toFixed(1)} t</span>
                    </div>
                    <div>
                      <span className="text-dark-muted">购入:</span>
                      <span className="text-primary-400 ml-1">{record.carbonCreditsPurchased.toFixed(1)} t</span>
                    </div>
                    <div>
                      <span className="text-dark-muted">花费:</span>
                      <span className="text-warning-400 ml-1">¥{record.totalCost.toFixed(0)}</span>
                    </div>
                    <div>
                      <span className="text-dark-muted">单价:</span>
                      <span className="text-white ml-1">¥{record.unitPrice}/t</span>
                    </div>
                  </div>
                  {record.projectName && (
                    <p className="text-xs text-dark-muted mt-2">项目: {record.projectName}</p>
                  )}
                </div>
              ))}
            </div>
          )}
          {carbonOffsetRecords.length > 0 && (
            <div className="mt-4 pt-4 border-t border-dark-border text-xs text-dark-muted grid grid-cols-3 gap-2 text-center">
              <div>
                <p>共{totalOffsets.count}笔</p>
              </div>
              <div>
                <p className="text-primary-400">{totalOffsets.credits.toFixed(1)} t</p>
              </div>
              <div>
                <p className="text-warning-400">¥{totalOffsets.cost.toFixed(0)}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="card-base p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-teal-400" />
          月度碳排放趋势
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="emissionGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4ECDC4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#4ECDC4" stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="reductionGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(226, 232, 240, 0.05)"
              />
              <XAxis
                dataKey="month"
                stroke="rgba(226, 232, 240, 0.3)"
                fontSize={12}
              />
              <YAxis
                stroke="rgba(226, 232, 240, 0.3)"
                fontSize={12}
                tickFormatter={(v) => `${v}t`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#2D3748',
                  border: '1px solid rgba(78, 205, 196, 0.2)',
                  borderRadius: '8px',
                  color: '#fff',
                }}
                formatter={(value: number) => [`${value} tCO₂`, '']}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="emission"
                name="实际排放"
                stroke="#4ECDC4"
                strokeWidth={2}
                fill="url(#emissionGradient)"
              />
              <Area
                type="monotone"
                dataKey="reduction"
                name="工单减排贡献"
                stroke="#10B981"
                strokeWidth={2}
                fill="url(#reductionGradient)"
              />
              <Area
                type="monotone"
                dataKey="quota"
                name="配额基线"
                stroke="#FF9F1C"
                strokeWidth={2}
                strokeDasharray="5 5"
                fill="none"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-base p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <History className="w-5 h-5 text-primary-400" />
              碳资产流水时间线
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <select
              className="input-base w-36 text-sm"
              value={logQuarter}
              onChange={(e) => setLogQuarter(e.target.value)}
            >
              <option value="all">全部季度</option>
              {availableQuarters.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
            <div className="flex flex-wrap gap-1">
              <button
                className={`px-2 py-1 text-xs rounded ${logType === 'all' ? 'bg-primary-500/20 text-primary-400' : 'bg-dark-bg text-dark-muted hover:text-white'}`}
                onClick={() => setLogType('all')}
              >
                全部
              </button>
              {Object.entries(assetLogTypeMeta).map(([key, meta]) => (
                <button
                  key={key}
                  className={`px-2 py-1 text-xs rounded ${logType === key ? 'bg-primary-500/20 text-primary-400' : 'bg-dark-bg text-dark-muted hover:text-white'}`}
                  onClick={() => setLogType(key as CarbonAssetLogType)}
                >
                  {meta.label}
                </button>
              ))}
            </div>
          </div>
          <div className="mb-3 p-3 bg-dark-bg/50 rounded-lg border border-dark-border text-xs">
            <div className="grid grid-cols-5 gap-2 text-center">
              <div>
                <p className="text-dark-muted">筛选记录数</p>
                <p className="text-white font-medium mt-0.5">{filteredLogsData.logs.length} 条</p>
              </div>
              <div>
                <p className="text-dark-muted">筛选·剩余配额</p>
                <p className={`font-medium mt-0.5 ${filteredLogsData.summaryRemaining >= 0 ? 'text-forest-400' : 'text-red-400'}`}>{filteredLogsData.summaryRemaining.toFixed(1)} t</p>
              </div>
              <div>
                <p className="text-dark-muted">筛选·使用率</p>
                <p className={`font-medium mt-0.5 ${filteredLogsData.summaryUsageRate >= 100 ? 'text-red-400' : filteredLogsData.summaryUsageRate >= 80 ? 'text-warning-400' : 'text-primary-400'}`}>{filteredLogsData.summaryUsageRate.toFixed(1)}%</p>
              </div>
              <div className="border-l border-dark-border pl-2">
                <p className="text-dark-muted">全局·剩余配额</p>
                <p className={`font-medium mt-0.5 ${(carbonQuota?.remainingQuota ?? 0) >= 0 ? 'text-forest-400' : 'text-red-400'}`}>{(carbonQuota?.remainingQuota ?? 0).toFixed(1)} t</p>
              </div>
              <div>
                <p className="text-dark-muted">全局·使用率</p>
                <p className={`font-medium mt-0.5 ${usageRate >= 100 ? 'text-red-400' : usageRate >= 80 ? 'text-warning-400' : 'text-primary-400'}`}>{usageRate.toFixed(1)}%</p>
              </div>
            </div>
            {(logQuarter !== 'all' || logType !== 'all') && (
              <p className="text-center text-dark-muted mt-2 text-[10px]">
                筛选小计仅反映当前筛选条件的流水汇总，右侧全局数据为当前配额总账（与顶部卡片一致）
              </p>
            )}
          </div>
          <div className="max-h-[420px] overflow-auto space-y-3">
            {filteredLogsData.logs.length === 0 ? (
              <div className="text-center py-12 text-dark-muted">
                <History className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">暂无流水记录</p>
              </div>
            ) : (
              filteredLogsData.logs.map((log) => {
                const meta = assetLogTypeMeta[log.type];
                const Icon = meta.icon;
                return (
                  <div key={log.id} className="flex items-start gap-3">
                    <div className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center border ${meta.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-white">{log.title}</span>
                        <span className="text-xs text-dark-muted flex-shrink-0">{new Date(log.createdAt).toLocaleString('zh-CN')}</span>
                      </div>
                      {log.description && <p className="text-xs text-dark-muted mt-0.5">{log.description}</p>}
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        {log.quotaChange !== undefined && log.quotaChange !== 0 && (
                          <span className={`text-xs ${log.quotaChange > 0 ? 'text-forest-400' : 'text-red-400'}`}>
                            配额{log.quotaChange > 0 ? '+' : ''}{log.quotaChange.toFixed(1)}t
                          </span>
                        )}
                        {log.emissionChange !== undefined && log.emissionChange !== 0 && (
                          <span className={`text-xs ${log.emissionChange < 0 ? 'text-forest-400' : 'text-red-400'}`}>
                            排放{log.emissionChange > 0 ? '+' : ''}{log.emissionChange.toFixed(1)}t
                          </span>
                        )}
                        <span className="text-xs text-dark-muted">
                          剩余配额 <span className={log.runningRemaining >= 0 ? 'text-primary-400' : 'text-red-400'}>{log.runningRemaining.toFixed(1)}t</span>
                          <span className="ml-1">({log.runningUsageRate.toFixed(1)}%)</span>
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="card-base p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">碳排放来源</h3>
            <div className="flex gap-1">
              <button
                className={`px-2 py-1 text-xs rounded ${chartType === 'pie' ? 'bg-primary-500/20 text-primary-400' : 'bg-dark-bg text-dark-muted hover:text-white'}`}
                onClick={() => setChartType('pie')}
              >
                饼图
              </button>
              <button
                className={`px-2 py-1 text-xs rounded ${chartType === 'bar' ? 'bg-primary-500/20 text-primary-400' : 'bg-dark-bg text-dark-muted hover:text-white'}`}
                onClick={() => setChartType('bar')}
              >
                柱状图
              </button>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'pie' ? (
                <PieChart>
                  <Pie
                    data={sourceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {sourceData.map((_, index) => (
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
                    formatter={(value: number) => [`${value} tCO₂`, '排放量']}
                  />
                  <Legend />
                </PieChart>
              ) : (
                <BarChart data={sourceData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(226, 232, 240, 0.05)"
                  />
                  <XAxis
                    dataKey="name"
                    stroke="rgba(226, 232, 240, 0.3)"
                    fontSize={12}
                  />
                  <YAxis
                    stroke="rgba(226, 232, 240, 0.3)"
                    fontSize={12}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#2D3748',
                      border: '1px solid rgba(78, 205, 196, 0.2)',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                    formatter={(value: number) => [`${value} tCO₂`, '排放量']}
                  />
                  <Bar dataKey="value" name="排放量" radius={[4, 4, 0, 0]}>
                    {sourceData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-1 gap-2 mt-4">
            {sourceData.map((item, index) => {
              const sourceTypeKey = Object.keys(sourceTypeLabels).find(
                (key) => sourceTypeLabels[key] === item.name
              );
              const Icon = sourceTypeKey ? sourceTypeIcons[sourceTypeKey] : Zap;
              return (
                <div key={item.name} className="flex items-center justify-between p-2 bg-dark-bg/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    ></div>
                    <Icon className="w-4 h-4 text-dark-muted" />
                    <span className="text-sm text-white">{item.name}</span>
                  </div>
                  <span className="text-sm font-medium text-white">{item.value} tCO₂</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card-base p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Leaf className="w-5 h-5 text-forest-400" />
            碳排放明细
          </h3>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-dark-muted" />
              <input
                type="text"
                placeholder="搜索..."
                className="input-base w-40 text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-dark-muted" />
              <select
                className="input-base w-32 text-sm"
                value={filterSource}
                onChange={(e) => setFilterSource(e.target.value)}
              >
                <option value="all">全部来源</option>
                {Object.entries(sourceTypeLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
              <select
                className="input-base w-32 text-sm"
                value={filterVerified}
                onChange={(e) => setFilterVerified(e.target.value)}
              >
                <option value="all">全部核实</option>
                <option value="verified">已核实</option>
                <option value="unverified">未核实</option>
              </select>
              <select
                className="input-base w-32 text-sm"
                value={filterOffset}
                onChange={(e) => setFilterOffset(e.target.value)}
              >
                <option value="all">全部抵消</option>
                <option value="offset_completed">已抵消</option>
                <option value="no_offset">未抵消</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border/20">
                <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted uppercase">
                  日期
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted uppercase">
                  能源类型
                </th>
                <th className="text-right py-3 px-4 text-xs font-medium text-dark-muted uppercase">
                  能耗量
                </th>
                <th className="text-right py-3 px-4 text-xs font-medium text-dark-muted uppercase">
                  排放因子
                </th>
                <th className="text-right py-3 px-4 text-xs font-medium text-dark-muted uppercase">
                  排放量 (tCO₂)
                </th>
                <th className="text-center py-3 px-4 text-xs font-medium text-dark-muted uppercase">
                  核实状态
                </th>
                <th className="text-center py-3 px-4 text-xs font-medium text-dark-muted uppercase">
                  抵消状态
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedEmissions.map((emission) => {
                const Icon = sourceTypeIcons[emission.sourceType] || Zap;
                return (
                  <tr
                    key={emission.id}
                    className="border-b border-dark-border/10 hover:bg-dark-bg/30 transition-colors"
                  >
                    <td className="py-3 px-4 text-sm text-white">{emission.date}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-teal-400" />
                        <span className="text-sm text-white">
                          {sourceTypeLabels[emission.sourceType] || emission.sourceType}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right text-sm text-white">
                      {emission.energyConsumption.toLocaleString()} kWh
                    </td>
                    <td className="py-3 px-4 text-right text-sm text-dark-muted">
                      {emission.emissionFactor}
                    </td>
                    <td className="py-3 px-4 text-right text-sm font-medium text-white">
                      {emission.emissionAmount.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {emission.verified ? (
                        <span className="badge-success">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          已核实
                        </span>
                      ) : (
                        <span className="badge-warning">
                          <Clock className="w-3 h-3 mr-1" />
                          待核实
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {emission.offsetStatus === 'offset_completed' ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400 border border-purple-500/30">
                          <DollarSign className="w-3 h-3 mr-1" />
                          已抵消
                        </span>
                      ) : emission.offsetStatus === 'offset_pending' ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-warning-500/20 text-warning-400 border border-warning-500/30">
                          <Clock className="w-3 h-3 mr-1" />
                          抵消中
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-dark-bg/50 text-dark-muted border border-dark-border">
                          —
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-dark-muted">
            共 {filteredEmissions.length} 条记录，当前第 {currentPage} / {totalPages} 页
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

      {showApprovalModal && selectedApproval && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="card-base p-6 w-full max-w-lg mx-4">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary-400" />
              超限审批处理
            </h3>
            <div className="space-y-4">
              <div className="p-4 bg-dark-bg/50 rounded-lg">
                <p className="text-sm text-dark-muted mb-1">超限排放量</p>
                <p className="text-xl font-bold text-red-400">
                  {selectedApproval.exceededAmount.toFixed(2)} tCO₂
                </p>
              </div>
              <div className="p-4 bg-dark-bg/50 rounded-lg">
                <p className="text-sm text-dark-muted mb-1">当前审批级别</p>
                <p className="text-lg font-medium text-white">
                  {approvalLevels.find((l) => l.level === selectedApproval.currentLevel)?.roleName}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  审批意见
                </label>
                <textarea
                  className="input-base h-24 resize-none"
                  placeholder="请填写审批意见..."
                  value={approvalComment}
                  onChange={(e) => setApprovalComment(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                className="flex-1 btn-success flex items-center justify-center gap-2"
                onClick={() => handleApproval('approve')}
              >
                <ThumbsUp className="w-4 h-4" />
                批准
              </button>
              <button
                className="flex-1 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg font-medium hover:from-red-600 hover:to-red-700 transition-all duration-300 flex items-center justify-center gap-2"
                onClick={() => handleApproval('reject')}
              >
                <ThumbsDown className="w-4 h-4" />
                驳回
              </button>
              <button
                className="btn-secondary"
                onClick={() => {
                  setShowApprovalModal(false);
                  setApprovalComment('');
                  setSelectedApproval(null);
                }}
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {showPurchaseModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="card-base p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-purple-400" />
                手动购碳抵消
              </h3>
              <button
                className="text-dark-muted hover:text-white"
                onClick={() => setShowPurchaseModal(false)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="p-3 bg-dark-bg/50 rounded-lg text-xs text-dark-muted">
                参考项目：云南风电+竹林碳汇组合项目 · 参考单价：¥180/tCO₂
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  购入碳信用量 (tCO₂)
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  className="input-base"
                  value={purchaseTons}
                  onChange={(e) => setPurchaseTons(Math.max(1, Number(e.target.value) || 0))}
                />
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 bg-dark-bg/50 rounded-lg">
                  <p className="text-dark-muted mb-1">预计花费</p>
                  <p className="text-lg font-bold text-warning-400">¥{(purchaseTons * 180).toFixed(0)}</p>
                </div>
                <div className="p-3 bg-dark-bg/50 rounded-lg">
                  <p className="text-dark-muted mb-1">抵消后配额状态</p>
                  <p className={`text-lg font-bold ${carbonQuota && (carbonQuota.remainingQuota + purchaseTons) >= 0 ? 'text-forest-400' : 'text-red-400'}`}>
                    {carbonQuota ? (carbonQuota.remainingQuota + purchaseTons).toFixed(1) : '--'} t
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                className="flex-1 btn-primary flex items-center justify-center gap-2"
                onClick={() => {
                  if (purchaseTons <= 0) return;
                  manualPurchaseCarbonCredits(purchaseTons, 180);
                  setShowPurchaseModal(false);
                }}
              >
                <DollarSign className="w-4 h-4" />
                确认购买
              </button>
              <button
                className="btn-secondary"
                onClick={() => setShowPurchaseModal(false)}
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
