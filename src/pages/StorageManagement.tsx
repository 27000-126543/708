import { useEffect, useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  Battery,
  Zap,
  Thermometer,
  Activity,
  Clock,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Settings,
  TrendingUp,
  TrendingDown,
  Gauge,
  AlertTriangle,
  CheckCircle,
  Play,
  Pause,
  Plus,
  Save,
} from 'lucide-react';
import StatCard from '@/components/StatCard';
import { useDataStore } from '@/store/useDataStore';
import {
  generateStorageData,
  generateStorageSOCTrend,
  generateStorageSchedule,
  generateStorageHistory,
  generateStorageDailyData,
  mockSystemThresholds,
} from '../mock/data';
import type { StorageSOCData, StorageHistoryRecord } from '../mock/data';
import type { StorageSchedule, SystemThreshold } from '../../shared/types';

export default function StorageManagement() {
  const {
    storageData,
    storageSOCTrend,
    storageSchedule,
    storageHistory,
    storageDailyData,
    systemThresholds,
    isLoading,
    fetchStorageData,
    fetchStorageSOCTrend,
    fetchStorageSchedule,
    fetchStorageHistory,
    fetchStorageDailyData,
    fetchSystemThresholds,
    updateThreshold,
  } = useDataStore();

  const [historyFilter, setHistoryFilter] = useState<string>('all');
  const [schedulePage, setSchedulePage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  const pageSize = 5;

  const [chargeThreshold, setChargeThreshold] = useState(95);
  const [dischargeThreshold, setDischargeThreshold] = useState(20);
  const [maxChargePower, setMaxChargePower] = useState(300);
  const [maxDischargePower, setMaxDischargePower] = useState(250);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchStorageData();
    fetchStorageSOCTrend();
    fetchStorageSchedule();
    fetchStorageHistory();
    fetchStorageDailyData();
    fetchSystemThresholds();

    const interval = setInterval(() => {
      fetchStorageData();
      fetchStorageSOCTrend();
    }, 10000);

    return () => clearInterval(interval);
  }, [
    fetchStorageData,
    fetchStorageSOCTrend,
    fetchStorageSchedule,
    fetchStorageHistory,
    fetchStorageDailyData,
    fetchSystemThresholds,
  ]);

  const [currentStorageData, setCurrentStorageData] = useState<ReturnType<typeof generateStorageData> | null>(null);
  const [socTrend, setSocTrend] = useState<StorageSOCData[]>([]);
  const [schedule, setSchedule] = useState<StorageSchedule[]>([]);
  const [history, setHistory] = useState<StorageHistoryRecord[]>([]);
  const [dailyData, setDailyData] = useState<{ todayCharge: number; todayDischarge: number } | null>(null);
  const [thresholds, setThresholds] = useState<SystemThreshold[]>([]);

  useEffect(() => {
    if (!storageData) setCurrentStorageData(generateStorageData());
    else setCurrentStorageData(storageData);
  }, [storageData]);

  useEffect(() => {
    if (storageSOCTrend.length === 0) setSocTrend(generateStorageSOCTrend());
    else setSocTrend(storageSOCTrend);
  }, [storageSOCTrend]);

  useEffect(() => {
    if (storageSchedule.length === 0) setSchedule(generateStorageSchedule());
    else setSchedule(storageSchedule);
  }, [storageSchedule]);

  useEffect(() => {
    if (storageHistory.length === 0) setHistory(generateStorageHistory());
    else setHistory(storageHistory);
  }, [storageHistory]);

  useEffect(() => {
    if (!storageDailyData) setDailyData(generateStorageDailyData());
    else setDailyData(storageDailyData);
  }, [storageDailyData]);

  useEffect(() => {
    if (systemThresholds.length === 0) setThresholds(mockSystemThresholds);
    else setThresholds(systemThresholds);
  }, [systemThresholds]);

  useEffect(() => {
    const chargeThresh = thresholds.find((t) => t.key === 'storage_max_soc');
    const dischargeThresh = thresholds.find((t) => t.key === 'storage_min_soc');
    if (chargeThresh) setChargeThreshold(chargeThresh.value);
    if (dischargeThresh) setDischargeThreshold(dischargeThresh.value);
  }, [thresholds]);

  const filteredHistory = useMemo(() => {
    let result = [...history];
    if (historyFilter !== 'all') {
      result = result.filter((h) => h.action === historyFilter);
    }
    return result;
  }, [history, historyFilter]);

  const paginatedSchedule = useMemo(() => {
    const start = (schedulePage - 1) * pageSize;
    return schedule.slice(start, start + pageSize);
  }, [schedule, schedulePage]);

  const paginatedHistory = useMemo(() => {
    const start = (historyPage - 1) * pageSize;
    return filteredHistory.slice(start, start + pageSize);
  }, [filteredHistory, historyPage]);

  const totalSchedulePages = Math.ceil(schedule.length / pageSize);
  const totalHistoryPages = Math.ceil(filteredHistory.length / pageSize);

  const getActionBadge = (action: StorageSchedule['action']) => {
    const badges = {
      charge: { label: '充电', class: 'bg-teal-500/20 text-teal-400 border-teal-500/30', icon: Plus },
      discharge: { label: '放电', class: 'bg-warning-500/20 text-warning-400 border-warning-500/30', icon: Zap },
      idle: { label: '待机', class: 'bg-gray-500/20 text-gray-400 border-gray-500/30', icon: Pause },
    };
    return badges[action];
  };

  const getStatusBadge = (status: StorageSchedule['status']) => {
    const badges = {
      pending: { label: '待执行', class: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
      executing: { label: '执行中', class: 'bg-teal-500/20 text-teal-400 border-teal-500/30 animate-pulse' },
      completed: { label: '已完成', class: 'bg-forest-500/20 text-forest-400 border-forest-500/30' },
      cancelled: { label: '已取消', class: 'bg-gray-500/20 text-gray-400 border-gray-500/30' },
    };
    return badges[status];
  };

  const getHistoryActionBadge = (action: StorageHistoryRecord['action']) => {
    const badges = {
      charge: { label: '充电', class: 'bg-teal-500/20 text-teal-400 border-teal-500/30' },
      discharge: { label: '放电', class: 'bg-warning-500/20 text-warning-400 border-warning-500/30' },
    };
    return badges[action];
  };

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleSaveThresholds = async () => {
    const chargeThresh = thresholds.find((t) => t.key === 'storage_max_soc');
    const dischargeThresh = thresholds.find((t) => t.key === 'storage_min_soc');
    if (chargeThresh) {
      await updateThreshold(chargeThresh.id, chargeThreshold);
    }
    if (dischargeThresh) {
      await updateThreshold(dischargeThresh.id, dischargeThreshold);
    }
    setIsEditing(false);
  };

  const cycleCount = 328;
  const batteryHealth = currentStorageData?.health || 95;

  if (!currentStorageData || !dailyData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-teal-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-display font-bold text-white">储能调度管理</h2>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse"></span>
            实时监控
          </span>
        </div>
        <button
          onClick={() => {
            fetchStorageData();
            fetchStorageSOCTrend();
          }}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          刷新数据
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="当前SOC"
          value={currentStorageData.soc}
          unit="%"
          trend={currentStorageData.status === 'charging' ? 2.5 : currentStorageData.status === 'discharging' ? -1.8 : 0}
          icon={Battery}
          color="teal"
        />
        <StatCard
          title="今日充电量"
          value={dailyData.todayCharge}
          unit="kWh"
          trend={3.2}
          icon={TrendingUp}
          color="green"
        />
        <StatCard
          title="今日放电量"
          value={dailyData.todayDischarge}
          unit="kWh"
          trend={-2.1}
          icon={TrendingDown}
          color="orange"
        />
        <StatCard
          title="电池健康度"
          value={batteryHealth}
          unit="%"
          trend={-0.2}
          icon={Activity}
          color="primary"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-base p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-400" />
              SOC趋势曲线
            </h3>
            <span className="text-sm text-dark-muted">24小时预测</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={socTrend}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="socGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#4ECDC4"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="#4ECDC4"
                      stopOpacity={0.01}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(226, 232, 240, 0.05)"
                />
                <XAxis
                  dataKey="hour"
                  stroke="rgba(226, 232, 240, 0.3)"
                  fontSize={12}
                  tickFormatter={(h) => `${h}:00`}
                />
                <YAxis
                  stroke="rgba(226, 232, 240, 0.3)"
                  fontSize={12}
                  tickFormatter={(v) => `${v}%`}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#2D3748',
                    border: '1px solid rgba(78, 205, 196, 0.2)',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                  labelFormatter={(label) => `${label}:00`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="soc"
                  stroke="#4ECDC4"
                  strokeWidth={3}
                  dot={{ fill: '#4ECDC4', r: 4 }}
                  activeDot={{ r: 6 }}
                  name="实际SOC (%)"
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="predicted"
                  stroke="#FF9F1C"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                  name="预测SOC (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-base p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Gauge className="w-5 h-5 text-primary-400" />
              电池组状态详情
            </h3>
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-dark-muted">当前SOC</span>
              <span className="text-2xl font-bold text-teal-400">
                {currentStorageData.soc}%
              </span>
            </div>
            <div className="w-full h-3 bg-dark-bg rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  currentStorageData.soc > 80
                    ? 'bg-gradient-to-r from-forest-500 to-teal-400'
                    : currentStorageData.soc > 30
                    ? 'bg-gradient-to-r from-teal-500 to-warning-400'
                    : 'bg-gradient-to-r from-warning-500 to-red-400'
                }`}
                style={{ width: `${currentStorageData.soc}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-dark-muted mt-1">
              <span>{dischargeThreshold}%</span>
              <span>50%</span>
              <span>{chargeThreshold}%</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-dark-bg/50 rounded-lg p-3">
              <p className="text-xs text-dark-muted">电压</p>
              <p className="text-lg font-semibold text-white">
                {currentStorageData.voltage.toFixed(1)} V
              </p>
            </div>
            <div className="bg-dark-bg/50 rounded-lg p-3">
              <p className="text-xs text-dark-muted">电流</p>
              <p className={`text-lg font-semibold ${
                currentStorageData.current > 0 ? 'text-teal-400' : currentStorageData.current < 0 ? 'text-warning-400' : 'text-white'
              }`}>
                {currentStorageData.current.toFixed(1)} A
              </p>
            </div>
            <div className="bg-dark-bg/50 rounded-lg p-3">
              <p className="text-xs text-dark-muted">功率</p>
              <p className={`text-lg font-semibold ${
                currentStorageData.power > 0 ? 'text-teal-400' : currentStorageData.power < 0 ? 'text-warning-400' : 'text-white'
              }`}>
                {Math.abs(currentStorageData.power).toFixed(0)} kW
              </p>
            </div>
            <div className="bg-dark-bg/50 rounded-lg p-3">
              <p className="text-xs text-dark-muted">温度</p>
              <p className={`text-lg font-semibold ${
                currentStorageData.temperature > 45 ? 'text-red-400' : currentStorageData.temperature > 35 ? 'text-warning-400' : 'text-forest-400'
              }`}>
                {currentStorageData.temperature.toFixed(1)} °C
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-dark-border/20">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm text-dark-muted">电池健康度</p>
                <p className="text-xs text-dark-muted mt-0.5">循环次数: {cycleCount} 次</p>
              </div>
              <span className="text-lg font-semibold text-forest-400">
                {batteryHealth.toFixed(1)}%
              </span>
            </div>
            <div className="w-full h-2 bg-dark-bg rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-forest-500 to-teal-400 rounded-full transition-all duration-1000"
                style={{ width: `${batteryHealth}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="card-base p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-warning-400" />
            充放电调度计划表
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border/20">
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  时间段
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  动作
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  功率
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  原因
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  状态
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedSchedule.map((item) => {
                const actionBadge = getActionBadge(item.action);
                const statusBadge = getStatusBadge(item.status);
                const ActionIcon = actionBadge.icon;
                return (
                  <tr
                    key={item.id}
                    className="border-b border-dark-border/10 hover:bg-dark-bg/30 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-medium">
                          {formatTime(item.startTime)} - {formatTime(item.endTime)}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${actionBadge.class}`}
                      >
                        <ActionIcon className="w-3 h-3" />
                        {actionBadge.label}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-white">{item.power} kW</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-dark-muted">{item.reason}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${statusBadge.class}`}
                      >
                        {item.status === 'executing' && (
                          <Play className="w-3 h-3 mr-1" />
                        )}
                        {statusBadge.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-border/20">
          <span className="text-sm text-dark-muted">
            共 {schedule.length} 条计划，第 {schedulePage}/{totalSchedulePages} 页
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSchedulePage((p) => Math.max(1, p - 1))}
              disabled={schedulePage === 1}
              className="p-1.5 rounded-lg border border-dark-border/30 text-dark-muted hover:text-white hover:border-dark-border/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalSchedulePages }, (_, i) => i + 1).map(
              (page) => (
                <button
                  key={page}
                  onClick={() => setSchedulePage(page)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                    schedulePage === page
                      ? 'bg-primary-500 text-white'
                      : 'text-dark-muted hover:text-white hover:bg-dark-bg/50'
                  }`}
                >
                  {page}
                </button>
              )
            )}
            <button
              onClick={() =>
                setSchedulePage((p) => Math.min(totalSchedulePages, p + 1))
              }
              disabled={schedulePage === totalSchedulePages}
              className="p-1.5 rounded-lg border border-dark-border/30 text-dark-muted hover:text-white hover:border-dark-border/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-base p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary-400" />
              调度策略配置
            </h3>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="btn-secondary text-sm py-1.5 px-3"
              >
                编辑配置
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="btn-secondary text-sm py-1.5 px-3"
                >
                  取消
                </button>
                <button
                  onClick={handleSaveThresholds}
                  className="btn-primary text-sm py-1.5 px-3 flex items-center gap-1"
                >
                  <Save className="w-3.5 h-3.5" />
                  保存
                </button>
              </div>
            )}
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-dark-muted">充电阈值 (SOC上限)</label>
                <span className="text-teal-400 font-medium">{chargeThreshold}%</span>
              </div>
              <input
                type="range"
                min="80"
                max="100"
                value={chargeThreshold}
                onChange={(e) => setChargeThreshold(Number(e.target.value))}
                disabled={!isEditing}
                className="w-full h-2 bg-dark-bg rounded-lg appearance-none cursor-pointer accent-teal-500 disabled:cursor-not-allowed"
              />
              <div className="flex justify-between text-xs text-dark-muted mt-1">
                <span>80%</span>
                <span>100%</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-dark-muted">放电阈值 (SOC下限)</label>
                <span className="text-warning-400 font-medium">{dischargeThreshold}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="40"
                value={dischargeThreshold}
                onChange={(e) => setDischargeThreshold(Number(e.target.value))}
                disabled={!isEditing}
                className="w-full h-2 bg-dark-bg rounded-lg appearance-none cursor-pointer accent-warning-500 disabled:cursor-not-allowed"
              />
              <div className="flex justify-between text-xs text-dark-muted mt-1">
                <span>10%</span>
                <span>40%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-dark-muted block mb-2">
                  最大充电功率
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={maxChargePower}
                    onChange={(e) => setMaxChargePower(Number(e.target.value))}
                    disabled={!isEditing}
                    className="input-base pr-12"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-muted text-sm">
                    kW
                  </span>
                </div>
              </div>
              <div>
                <label className="text-sm text-dark-muted block mb-2">
                  最大放电功率
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={maxDischargePower}
                    onChange={(e) => setMaxDischargePower(Number(e.target.value))}
                    disabled={!isEditing}
                    className="input-base pr-12"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-muted text-sm">
                    kW
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card-base p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-400" />
              调度历史记录
            </h3>
            <div className="relative">
              <select
                value={historyFilter}
                onChange={(e) => {
                  setHistoryFilter(e.target.value);
                  setHistoryPage(1);
                }}
                className="input-base py-1.5 text-sm w-28"
              >
                <option value="all">全部</option>
                <option value="charge">充电</option>
                <option value="discharge">放电</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto max-h-64 overflow-y-auto scrollbar-thin">
            <table className="w-full">
              <thead className="sticky top-0 bg-dark-card">
                <tr className="border-b border-dark-border/20">
                  <th className="text-left py-3 px-3 text-sm font-medium text-dark-muted">
                    日期
                  </th>
                  <th className="text-left py-3 px-3 text-sm font-medium text-dark-muted">
                    动作
                  </th>
                  <th className="text-left py-3 px-3 text-sm font-medium text-dark-muted">
                    电量
                  </th>
                  <th className="text-left py-3 px-3 text-sm font-medium text-dark-muted">
                    效率
                  </th>
                  <th className="text-left py-3 px-3 text-sm font-medium text-dark-muted">
                    收益
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedHistory.map((record) => {
                  const badge = getHistoryActionBadge(record.action);
                  return (
                    <tr
                      key={record.id}
                      className="border-b border-dark-border/10 hover:bg-dark-bg/30 transition-colors"
                    >
                      <td className="py-2.5 px-3">
                        <span className="text-sm text-white">{record.date}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${badge.class}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="text-sm text-white">{record.energy} kWh</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="text-sm text-forest-400">{record.efficiency}%</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`text-sm font-medium ${
                            record.cost > 0 ? 'text-forest-400' : 'text-warning-400'
                          }`}
                        >
                          {record.cost > 0 ? '+' : ''}¥{record.cost}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-border/20">
            <span className="text-sm text-dark-muted">
              共 {filteredHistory.length} 条记录
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                disabled={historyPage === 1}
                className="p-1.5 rounded-lg border border-dark-border/30 text-dark-muted hover:text-white hover:border-dark-border/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-dark-muted">
                {historyPage}/{totalHistoryPages}
              </span>
              <button
                onClick={() =>
                  setHistoryPage((p) => Math.min(totalHistoryPages, p + 1))
                }
                disabled={historyPage === totalHistoryPages}
                className="p-1.5 rounded-lg border border-dark-border/30 text-dark-muted hover:text-white hover:border-dark-border/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
