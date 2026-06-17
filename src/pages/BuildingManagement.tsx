import { useEffect, useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from 'recharts';
import {
  Building2,
  Zap,
  Thermometer,
  Snowflake,
  AlertTriangle,
  Clock,
  User,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle,
  AlertCircle,
  Info,
  Loader2,
  FileText,
  Filter,
  Leaf,
} from 'lucide-react';
import { useDataStore } from '@/store/useDataStore';
import {
  mockBuildings,
  generateBuildingEnergyData,
  generateRecentAlerts,
  generateWorkOrders,
} from '@/mock/data';
import type {
  Building,
  BuildingEnergyData,
  EnergyAlert,
  WorkOrder,
} from '../../shared/types';

const buildingTypeLabels: Record<Building['type'], string> = {
  office: '办公楼',
  commercial: '商业楼',
  industrial: '工业楼',
  residential: '住宅楼',
};

const alertSeverityLabels: Record<EnergyAlert['severity'], string> = {
  critical: '严重',
  warning: '警告',
  info: '信息',
};

const alertSeverityColors: Record<EnergyAlert['severity'], string> = {
  critical: 'bg-red-500/20 text-red-400 border-red-500/20',
  warning: 'bg-warning-500/20 text-warning-400 border-warning-500/20',
  info: 'bg-teal-500/20 text-teal-400 border-teal-500/20',
};

const alertSeverityIcons: Record<EnergyAlert['severity'], typeof AlertCircle> = {
  critical: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const alertStatusLabels: Record<EnergyAlert['status'], string> = {
  open: '未处理',
  acknowledged: '已确认',
  resolved: '已解决',
};

const alertStatusColors: Record<EnergyAlert['status'], string> = {
  open: 'bg-red-500/20 text-red-400',
  acknowledged: 'bg-warning-500/20 text-warning-400',
  resolved: 'bg-forest-500/20 text-forest-400',
};

const workOrderStatusLabels: Record<WorkOrder['status'], string> = {
  pending: '待处理',
  in_progress: '处理中',
  completed: '已完成',
  cancelled: '已取消',
};

const workOrderStatusColors: Record<WorkOrder['status'], string> = {
  pending: 'bg-warning-500/20 text-warning-400',
  in_progress: 'bg-primary-500/20 text-primary-400',
  completed: 'bg-forest-500/20 text-forest-400',
  cancelled: 'bg-gray-500/20 text-gray-400',
};

const priorityLabels: Record<WorkOrder['priority'], string> = {
  low: '低',
  medium: '中',
  high: '高',
};

const priorityColors: Record<WorkOrder['priority'], string> = {
  low: 'bg-forest-500/20 text-forest-400',
  medium: 'bg-warning-500/20 text-warning-400',
  high: 'bg-red-500/20 text-red-400',
};

const trendIcons: Record<BuildingEnergyData['trend'], typeof TrendingUp> = {
  up: TrendingUp,
  down: TrendingDown,
  stable: Minus,
};

const trendColors: Record<BuildingEnergyData['trend'], string> = {
  up: 'text-red-400',
  down: 'text-forest-400',
  stable: 'text-dark-muted',
};

const chartColors = [
  '#4ECDC4',
  '#45B7D1',
  '#96CEB4',
  '#FFEAA7',
  '#FF9F1C',
  '#F38181',
  '#AA96DA',
  '#FCBAD3',
];

export default function BuildingManagement() {
  const {
    buildings,
    buildingEnergyData,
    energyAlerts,
    workOrders,
    users,
    fetchBuildingEnergyData,
    createWorkOrder,
    updateAlertStatus,
    isLoading,
    updateWorkOrder,
    registerWorkOrderReduction,
  } = useDataStore();

  const [energyData, setEnergyData] = useState<BuildingEnergyData[]>([]);
  const [showWorkOrderModal, setShowWorkOrderModal] = useState(false);
  const [newWorkOrder, setNewWorkOrder] = useState({
    title: '',
    description: '',
    buildingId: '',
    assignee: '',
    priority: 'medium' as WorkOrder['priority'],
  });
  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);
  const [showReductionModal, setShowReductionModal] = useState(false);
  const [reductionForm, setReductionForm] = useState({ energySavedMWh: 0, carbonReducedT: 0 });
  const [alertFilter, setAlertFilter] = useState<EnergyAlert['severity'] | 'all'>(
    'all'
  );
  const [orderFilter, setOrderFilter] = useState<WorkOrder['status'] | 'all'>(
    'all'
  );
  const [buildingFilter, setBuildingFilter] = useState('');
  const [orderPage, setOrderPage] = useState(1);
  const pageSize = 5;

  useEffect(() => {
    fetchBuildingEnergyData();
  }, [fetchBuildingEnergyData]);

  useEffect(() => {
    if (buildingEnergyData.length > 0) {
      setEnergyData(buildingEnergyData);
    } else {
      setEnergyData(generateBuildingEnergyData(mockBuildings));
    }
  }, [buildingEnergyData]);

  const alerts = energyAlerts.length > 0 ? energyAlerts : generateRecentAlerts(mockBuildings);
  const orders = workOrders;

  const stats = useMemo(() => {
    const totalEnergy = energyData.reduce((sum, b) => sum + b.total, 0);
    const totalArea = buildings.reduce((sum, b) => sum + b.area, 0);
    const perArea = totalArea > 0 ? Math.round((totalEnergy / totalArea) * 10000 * 100) / 100 : 0;
    const yearOverYear = Math.round((Math.random() - 0.3) * 20 * 100) / 100;
    const openAlerts = energyAlerts.filter((a) => a.status === 'open').length;

    return {
      totalEnergy: Math.round(totalEnergy * 10) / 10,
      perArea,
      yearOverYear,
      openAlerts,
    };
  }, [energyData, buildings, energyAlerts]);

  const chartData = useMemo(() => {
    return buildings.map((b, idx) => {
      const data = energyData.find((d) => d.buildingId === b.id);
      return {
        name: b.name,
        electricity: data?.electricity || 0,
        cooling: data?.cooling || 0,
        heating: data?.heating || 0,
        color: chartColors[idx % chartColors.length],
      };
    });
  }, [buildings, energyData]);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (alertFilter !== 'all' && a.severity !== alertFilter) return false;
      if (buildingFilter && a.buildingId !== buildingFilter) return false;
      return true;
    });
  }, [alerts, alertFilter, buildingFilter]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderFilter !== 'all' && o.status !== orderFilter) return false;
      if (buildingFilter && o.buildingId !== buildingFilter) return false;
      return true;
    });
  }, [orders, orderFilter, buildingFilter]);

  const paginatedOrders = useMemo(() => {
    const start = (orderPage - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, orderPage]);

  const totalOrderPages = Math.ceil(filteredOrders.length / pageSize);

  const getBuildingName = (id: string) => {
    return buildings.find((b) => b.id === id)?.name || '未知楼宇';
  };

  const getUserName = (id: string) => {
    return users.find((u) => u.id === id)?.name || '未知用户';
  };

  const handleCreateWorkOrder = async () => {
    if (
      !newWorkOrder.title ||
      !newWorkOrder.buildingId ||
      !newWorkOrder.assignee
    )
      return;

    const success = await createWorkOrder({
      alertId: '',
      buildingId: newWorkOrder.buildingId,
      title: newWorkOrder.title,
      description: newWorkOrder.description,
      assignee: newWorkOrder.assignee,
      status: 'pending',
      priority: newWorkOrder.priority,
      recommendations: [],
    });

    if (success) {
      setShowWorkOrderModal(false);
      setNewWorkOrder({
        title: '',
        description: '',
        buildingId: '',
        assignee: '',
        priority: 'medium',
      });
      setOrderPage(1);
    }
  };

  const handleAlertStatusChange = async (
    alertId: string,
    status: EnergyAlert['status']
  ) => {
    await updateAlertStatus(alertId, status);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-display font-bold text-white">
          楼宇用能管理
        </h2>
        <button
          onClick={() => setShowWorkOrderModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          创建工单
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="stat-label">今日总能耗</span>
            <div className="w-10 h-10 rounded-lg bg-primary-500/20 flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary-400" />
            </div>
          </div>
          <p className="stat-value">
            {stats.totalEnergy}
            <span className="text-lg text-dark-muted ml-1">kWh</span>
          </p>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="stat-label">单位面积能耗</span>
            <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-teal-400" />
            </div>
          </div>
          <p className="stat-value">
            {stats.perArea}
            <span className="text-lg text-dark-muted ml-1">kWh/万㎡</span>
          </p>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="stat-label">同比变化</span>
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                stats.yearOverYear < 0
                  ? 'bg-forest-500/20'
                  : 'bg-red-500/20'
              }`}
            >
              {stats.yearOverYear < 0 ? (
                <TrendingDown className="w-5 h-5 text-forest-400" />
              ) : (
                <TrendingUp className="w-5 h-5 text-red-400" />
              )}
            </div>
          </div>
          <p
            className={`stat-value ${
              stats.yearOverYear < 0 ? 'text-forest-400' : 'text-red-400'
            }`}
          >
            {stats.yearOverYear > 0 ? '+' : ''}
            {stats.yearOverYear}%
          </p>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="stat-label">异常告警数</span>
            <div className="w-10 h-10 rounded-lg bg-warning-500/20 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-warning-400" />
            </div>
          </div>
          <p className="stat-value text-warning-400">{stats.openAlerts}</p>
        </div>
      </div>

      <div className="card-base p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <BarChart className="w-5 h-5 text-primary-400" />
            楼宇能耗对比
          </h3>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-xs">
              <div className="w-3 h-3 rounded bg-[#4ECDC4]"></div>
              <span className="text-dark-muted">用电</span>
            </div>
            <div className="flex items-center gap-1 text-xs">
              <div className="w-3 h-3 rounded bg-[#45B7D1]"></div>
              <span className="text-dark-muted">制冷</span>
            </div>
            <div className="flex items-center gap-1 text-xs">
              <div className="w-3 h-3 rounded bg-[#FF9F1C]"></div>
              <span className="text-dark-muted">供热</span>
            </div>
          </div>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(226, 232, 240, 0.05)"
              />
              <XAxis
                dataKey="name"
                stroke="rgba(226, 232, 240, 0.3)"
                fontSize={11}
                tickFormatter={(v) => v.replace('创新大厦', '')}
              />
              <YAxis
                stroke="rgba(226, 232, 240, 0.3)"
                fontSize={11}
                tickFormatter={(v) => `${v}kWh`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#2D3748',
                  border: '1px solid rgba(78, 205, 196, 0.2)',
                  borderRadius: '8px',
                  color: '#fff',
                }}
                formatter={(value: number) => [`${value} kWh`, '']}
              />
              <Legend />
              <Bar
                dataKey="electricity"
                name="用电量"
                fill="#4ECDC4"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="cooling"
                name="制冷量"
                fill="#45B7D1"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="heating"
                name="供热量"
                fill="#FF9F1C"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card-base p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-teal-400" />
            楼宇列表
          </h3>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-dark-muted" />
              <select
                value={buildingFilter}
                onChange={(e) => setBuildingFilter(e.target.value)}
                className="input-base pl-9 pr-8 py-1.5 text-sm w-48 appearance-none"
              >
                <option value="">全部楼宇</option>
                {buildings.map((b) => (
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
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  楼宇名称
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  类型
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  面积
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  今日用电量
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  今日制冷量
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  今日供热量
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  趋势
                </th>
              </tr>
            </thead>
            <tbody>
              {buildings
                .filter((b) => !buildingFilter || b.id === buildingFilter)
                .map((building) => {
                  const data = energyData.find(
                    (d) => d.buildingId === building.id
                  );
                  const TrendIcon = trendIcons[data?.trend || 'stable'];
                  return (
                    <tr
                      key={building.id}
                      className="border-b border-dark-border/10 hover:bg-dark-bg/30"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center">
                            <Building2 className="w-4 h-4 text-primary-400" />
                          </div>
                          <span className="text-white text-sm font-medium">
                            {building.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-xs bg-teal-500/20 text-teal-400">
                          {buildingTypeLabels[building.type]}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-white">
                        {building.area.toLocaleString()} ㎡
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <Zap className="w-4 h-4 text-[#4ECDC4]" />
                          <span className="text-sm text-white">
                            {data?.electricity || 0} kWh
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <Snowflake className="w-4 h-4 text-[#45B7D1]" />
                          <span className="text-sm text-white">
                            {data?.cooling || 0} kWh
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <Thermometer className="w-4 h-4 text-[#FF9F1C]" />
                          <span className="text-sm text-white">
                            {data?.heating || 0} kWh
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <TrendIcon
                            className={`w-4 h-4 ${
                              trendColors[data?.trend || 'stable']
                            }`}
                          />
                          <span
                            className={`text-sm ${
                              trendColors[data?.trend || 'stable']
                            }`}
                          >
                            {data?.trend === 'up'
                              ? '上升'
                              : data?.trend === 'down'
                              ? '下降'
                              : '平稳'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-base p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-warning-400" />
              实时告警
              {filteredAlerts.filter((a) => a.status === 'open').length > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-red-500/20 text-red-400 rounded-full text-xs">
                  {filteredAlerts.filter((a) => a.status === 'open').length}{' '}
                  条未处理
                </span>
              )}
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAlertFilter('all')}
                className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                  alertFilter === 'all'
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'text-dark-muted hover:text-white'
                }`}
              >
                全部
              </button>
              <button
                onClick={() => setAlertFilter('critical')}
                className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                  alertFilter === 'critical'
                    ? 'bg-red-500/20 text-red-400'
                    : 'text-dark-muted hover:text-white'
                }`}
              >
                严重
              </button>
              <button
                onClick={() => setAlertFilter('warning')}
                className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                  alertFilter === 'warning'
                    ? 'bg-warning-500/20 text-warning-400'
                    : 'text-dark-muted hover:text-white'
                }`}
              >
                警告
              </button>
              <button
                onClick={() => setAlertFilter('info')}
                className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                  alertFilter === 'info'
                    ? 'bg-teal-500/20 text-teal-400'
                    : 'text-dark-muted hover:text-white'
                }`}
              >
                信息
              </button>
            </div>
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-thin">
            {filteredAlerts.map((alert) => {
              const SeverityIcon = alertSeverityIcons[alert.severity];
              return (
                <div
                  key={alert.id}
                  className={`p-4 rounded-lg border ${alertSeverityColors[alert.severity]}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <SeverityIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium">
                            {alertSeverityLabels[alert.severity]}
                          </span>
                          <span className="text-xs text-dark-muted">
                            {getBuildingName(alert.buildingId)}
                          </span>
                        </div>
                        <p className="text-sm text-white">{alert.message}</p>
                        <p className="text-xs text-dark-muted mt-1">
                          当前值: {alert.value} / 阈值: {alert.threshold}
                        </p>
                        <p className="text-xs text-dark-muted mt-0.5">
                          {new Date(alert.timestamp).toLocaleString('zh-CN')}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs ${alertStatusColors[alert.status]}`}
                      >
                        {alertStatusLabels[alert.status]}
                      </span>
                      {alert.status === 'open' && (
                        <div className="flex gap-1">
                          <button
                            onClick={() =>
                              handleAlertStatusChange(alert.id, 'acknowledged')
                            }
                            className="p-1.5 rounded hover:bg-dark-bg/50 text-warning-400 hover:text-warning-300"
                            title="确认"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              handleAlertStatusChange(alert.id, 'resolved')
                            }
                            className="p-1.5 rounded hover:bg-dark-bg/50 text-forest-400 hover:text-forest-300"
                            title="解决"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            {filteredAlerts.length === 0 && (
              <div className="py-8 text-center text-dark-muted">
                暂无告警信息
              </div>
            )}
          </div>
        </div>

        <div className="card-base p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-400" />
              能效工单
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setOrderFilter('all')}
                className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                  orderFilter === 'all'
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'text-dark-muted hover:text-white'
                }`}
              >
                全部
              </button>
              <button
                onClick={() => setOrderFilter('pending')}
                className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                  orderFilter === 'pending'
                    ? 'bg-warning-500/20 text-warning-400'
                    : 'text-dark-muted hover:text-white'
                }`}
              >
                待处理
              </button>
              <button
                onClick={() => setOrderFilter('in_progress')}
                className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                  orderFilter === 'in_progress'
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'text-dark-muted hover:text-white'
                }`}
              >
                处理中
              </button>
              <button
                onClick={() => setOrderFilter('completed')}
                className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                  orderFilter === 'completed'
                    ? 'bg-forest-500/20 text-forest-400'
                    : 'text-dark-muted hover:text-white'
                }`}
              >
                已完成
              </button>
            </div>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto scrollbar-thin">
            {paginatedOrders.map((order) => (
              <div
                key={order.id}
                className="p-4 rounded-lg bg-dark-bg/50 border border-dark-border/10 hover:border-primary-500/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <h4 className="font-medium text-white text-sm">
                      {order.title}
                    </h4>
                    <p className="text-xs text-dark-muted mt-0.5">
                      {getBuildingName(order.buildingId)}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs flex-shrink-0 ${workOrderStatusColors[order.status]}`}
                  >
                    {workOrderStatusLabels[order.status]}
                  </span>
                </div>
                <p className="text-xs text-dark-muted mb-3 line-clamp-2">
                  {order.description}
                </p>
                {(order.energySavedMWh || order.carbonReducedT) && (
                  <div className="mb-3 p-2 bg-forest-500/10 border border-forest-500/20 rounded-lg grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-dark-muted">预计节能量:</span>
                      <span className="text-forest-400 ml-1">{(order.energySavedMWh || 0).toFixed(2)} MWh</span>
                    </div>
                    <div>
                      <span className="text-dark-muted">预计减排:</span>
                      <span className="text-forest-400 ml-1">{(order.carbonReducedT || 0).toFixed(2)} tCO₂</span>
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-dark-muted" />
                      <span className="text-xs text-white">
                        {getUserName(order.assignee)}
                      </span>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded text-xs ${priorityColors[order.priority]}`}
                    >
                      {priorityLabels[order.priority]}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-dark-muted flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(order.createdAt).toLocaleDateString('zh-CN')}
                    </span>
                    {order.status === 'pending' && (
                      <button
                        className="text-xs px-2 py-1 rounded bg-primary-500/20 text-primary-400 hover:bg-primary-500/30"
                        onClick={async () => {
                          await updateWorkOrder(order.id, { status: 'in_progress' });
                        }}
                      >
                        开始处理
                      </button>
                    )}
                    {order.status === 'in_progress' && (
                      <button
                        className="text-xs px-2 py-1 rounded bg-forest-500/20 text-forest-400 hover:bg-forest-500/30"
                        onClick={() => {
                          setSelectedOrder(order);
                          setReductionForm({ energySavedMWh: 0, carbonReducedT: 0 });
                          setShowReductionModal(true);
                        }}
                      >
                        完成/登记减排
                      </button>
                    )}
                    {order.status === 'completed' && !order.carbonReducedT && (
                      <button
                        className="text-xs px-2 py-1 rounded bg-forest-500/10 text-forest-400 hover:bg-forest-500/20"
                        onClick={() => {
                          setSelectedOrder(order);
                          setReductionForm({
                            energySavedMWh: order.energySavedMWh || 0,
                            carbonReducedT: order.carbonReducedT || 0,
                          });
                          setShowReductionModal(true);
                        }}
                      >
                        登记减排
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {paginatedOrders.length === 0 && (
              <div className="py-8 text-center text-dark-muted">
                暂无工单记录
              </div>
            )}
          </div>
          {filteredOrders.length > pageSize && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-border/20">
              <p className="text-sm text-dark-muted">
                共 {filteredOrders.length} 条工单
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setOrderPage((p) => Math.max(1, p - 1))}
                  disabled={orderPage === 1}
                  className="p-2 rounded-lg border border-dark-border/30 hover:bg-dark-bg/50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm text-white px-3">
                  {orderPage} / {totalOrderPages || 1}
                </span>
                <button
                  onClick={() =>
                    setOrderPage((p) => Math.min(totalOrderPages, p + 1))
                  }
                  disabled={orderPage >= totalOrderPages}
                  className="p-2 rounded-lg border border-dark-border/30 hover:bg-dark-bg/50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showWorkOrderModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-dark-card rounded-xl border border-dark-border/20 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-dark-border/20">
              <h3 className="text-lg font-semibold text-white">创建能效工单</h3>
              <button
                onClick={() => setShowWorkOrderModal(false)}
                className="p-1 hover:bg-dark-bg/50 rounded-lg"
              >
                <X className="w-5 h-5 text-dark-muted" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-muted mb-2">
                  工单标题 <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={newWorkOrder.title}
                  onChange={(e) =>
                    setNewWorkOrder((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  placeholder="请输入工单标题"
                  className="input-base"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-muted mb-2">
                  相关楼宇 <span className="text-red-400">*</span>
                </label>
                <select
                  value={newWorkOrder.buildingId}
                  onChange={(e) =>
                    setNewWorkOrder((prev) => ({
                      ...prev,
                      buildingId: e.target.value,
                    }))
                  }
                  className="input-base"
                >
                  <option value="">请选择楼宇</option>
                  {buildings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-muted mb-2">
                  负责人 <span className="text-red-400">*</span>
                </label>
                <select
                  value={newWorkOrder.assignee}
                  onChange={(e) =>
                    setNewWorkOrder((prev) => ({
                      ...prev,
                      assignee: e.target.value,
                    }))
                  }
                  className="input-base"
                >
                  <option value="">请选择负责人</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-muted mb-2">
                  优先级
                </label>
                <select
                  value={newWorkOrder.priority}
                  onChange={(e) =>
                    setNewWorkOrder((prev) => ({
                      ...prev,
                      priority: e.target.value as WorkOrder['priority'],
                    }))
                  }
                  className="input-base"
                >
                  <option value="low">低</option>
                  <option value="medium">中</option>
                  <option value="high">高</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-muted mb-2">
                  问题描述
                </label>
                <textarea
                  value={newWorkOrder.description}
                  onChange={(e) =>
                    setNewWorkOrder((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="请详细描述问题..."
                  rows={4}
                  className="input-base resize-none"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-dark-border/20">
              <button
                onClick={() => setShowWorkOrderModal(false)}
                className="btn-secondary"
              >
                取消
              </button>
              <button
                onClick={handleCreateWorkOrder}
                disabled={
                  !newWorkOrder.title ||
                  !newWorkOrder.buildingId ||
                  !newWorkOrder.assignee ||
                  isLoading
                }
                className="btn-primary flex items-center gap-2"
              >
                {isLoading && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                创建工单
              </button>
            </div>
          </div>
        </div>
      )}

      {showReductionModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="card-base p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Leaf className="w-5 h-5 text-forest-400" />
                登记能效成果与减排量
              </h3>
              <button
                className="text-dark-muted hover:text-white"
                onClick={() => {
                  setShowReductionModal(false);
                  setSelectedOrder(null);
                }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="p-3 bg-dark-bg/50 rounded-lg">
                <p className="text-xs text-dark-muted mb-0.5">工单标题</p>
                <p className="text-sm text-white">{selectedOrder.title}</p>
                <p className="text-xs text-dark-muted mt-1">{getBuildingName(selectedOrder.buildingId)} · 负责人 {getUserName(selectedOrder.assignee)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  预计节能量 (MWh)
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  className="input-base"
                  placeholder="例如：12.5"
                  value={reductionForm.energySavedMWh}
                  onChange={(e) =>
                    setReductionForm((prev) => ({ ...prev, energySavedMWh: Math.max(0, Number(e.target.value) || 0) }))
                  }
                />
                <p className="text-xs text-dark-muted mt-1">通过本次能效提升节约的用电量</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  预计碳减排量 (tCO₂)
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  className="input-base"
                  placeholder="例如：8.2"
                  value={reductionForm.carbonReducedT}
                  onChange={(e) =>
                    setReductionForm((prev) => ({ ...prev, carbonReducedT: Math.max(0, Number(e.target.value) || 0) }))
                  }
                />
                <p className="text-xs text-dark-muted mt-1">建议按 0.5810 tCO₂/MWh 电网排放因子估算：{reductionForm.energySavedMWh ? `≈ ${(reductionForm.energySavedMWh * 0.581).toFixed(2)} tCO₂` : '—'}</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                className="btn-secondary"
                onClick={() => {
                  setShowReductionModal(false);
                  setSelectedOrder(null);
                }}
              >
                取消
              </button>
              <button
                className="btn-primary flex items-center gap-2"
                disabled={reductionForm.carbonReducedT < 0}
                onClick={async () => {
                  if (!selectedOrder) return;
                  await registerWorkOrderReduction(selectedOrder.id, reductionForm.energySavedMWh, reductionForm.carbonReducedT);
                  setShowReductionModal(false);
                  setSelectedOrder(null);
                }}
              >
                <CheckCircle className="w-4 h-4" />
                确认并完成工单
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
