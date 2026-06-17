import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import {
  Sun,
  Battery,
  Zap,
  Building2,
  Leaf,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
} from 'lucide-react';
import StatCard from '@/components/StatCard';
import GaugeChart from '@/components/GaugeChart';
import HeatmapChart from '@/components/HeatmapChart';
import { useDataStore } from '@/store/useDataStore';
import type { ChargingPort, EnergyAlert } from '../../shared/types';

export default function Dashboard() {
  const {
    dashboardData,
    fetchDashboardData,
    isLoading,
    lastUpdate,
    chargingStations,
  } = useDataStore();
  const [lastUpdateTime, setLastUpdateTime] = useState('');

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(() => {
      fetchDashboardData();
    }, 5000);

    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  useEffect(() => {
    if (lastUpdate) {
      setLastUpdateTime(
        new Date(lastUpdate).toLocaleTimeString('zh-CN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }
  }, [lastUpdate]);

  const getPortStatusColor = (status: ChargingPort['status']) => {
    switch (status) {
      case 'available':
        return 'bg-forest-400';
      case 'charging':
        return 'bg-teal-400 animate-pulse';
      case 'occupied':
        return 'bg-warning-500';
      case 'reserved':
        return 'bg-blue-400';
      case 'fault':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getSeverityColor = (severity: EnergyAlert['severity']) => {
    switch (severity) {
      case 'critical':
        return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'warning':
        return 'text-warning-400 bg-warning-500/10 border-warning-500/20';
      default:
        return 'text-teal-400 bg-teal-500/10 border-teal-500/20';
    }
  };

  const getSeverityLabel = (severity: EnergyAlert['severity']) => {
    switch (severity) {
      case 'critical':
        return '严重';
      case 'warning':
        return '警告';
      default:
        return '信息';
    }
  };

  const getStatusBadge = (status: ChargingPort['status']) => {
    const badges: Record<string, { label: string; class: string }> = {
      available: { label: '空闲', class: 'bg-forest-500/20 text-forest-400' },
      charging: { label: '充电中', class: 'bg-teal-500/20 text-teal-400' },
      occupied: { label: '占用', class: 'bg-warning-500/20 text-warning-400' },
      reserved: { label: '预约', class: 'bg-blue-500/20 text-blue-400' },
      fault: { label: '故障', class: 'bg-red-500/20 text-red-400' },
    };
    return badges[status] || badges.available;
  };

  if (!dashboardData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-teal-500 border-t-transparent"></div>
      </div>
    );
  }

  const portStatusCounts = dashboardData.chargingPorts.reduce(
    (acc, port) => {
      acc[port.status] = (acc[port.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const openAlerts = dashboardData.recentAlerts.filter(
    (a) => a.status === 'open'
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-display font-bold text-white">
            园区能源运行总览
          </h2>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse"></span>
            实时更新中
          </span>
        </div>
        <div className="text-sm text-dark-muted">
          最后更新: {lastUpdateTime}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          title="光伏出力"
          value={dashboardData.totalSolarPower}
          unit="kW"
          trend={dashboardData.solarTrend}
          icon={Sun}
          color="orange"
        />
        <StatCard
          title="储能SOC"
          value={dashboardData.storageSoc}
          unit="%"
          trend={dashboardData.storageTrend}
          icon={Battery}
          color="teal"
        />
        <StatCard
          title="充电桩利用率"
          value={dashboardData.chargingUtilization}
          unit="%"
          trend={dashboardData.chargingTrend}
          icon={Zap}
          color="primary"
        />
        <StatCard
          title="楼宇总能耗"
          value={dashboardData.buildingEnergy}
          unit="kWh"
          trend={dashboardData.buildingTrend}
          icon={Building2}
          color="warning"
        />
        <StatCard
          title="今日碳排放"
          value={dashboardData.carbonEmission}
          unit="tCO₂"
          trend={dashboardData.carbonTrend}
          icon={Leaf}
          color="green"
        />
        <StatCard
          title="节能率"
          value={dashboardData.energySavingRate}
          unit="%"
          trend={dashboardData.savingTrend}
          icon={TrendingUp}
          color="teal"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-base">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Sun className="w-5 h-5 text-warning-400" />
              光伏发电24小时预测
            </h3>
            <div className="text-sm text-dark-muted">
              置信度: {dashboardData.solarForecast.confidence.toFixed(1)}%
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={dashboardData.solarForecast.hourlyData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="solarGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#FF9F1C"
                      stopOpacity={0.4}
                    />
                    <stop
                      offset="95%"
                      stopColor="#FF9F1C"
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
                  tickFormatter={(v) => `${v}kW`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#2D3748',
                    border: '1px solid rgba(78, 205, 196, 0.2)',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                  labelFormatter={(label) => `${label}:00`}
                  formatter={(value: number) => [`${value} kW`, '发电功率']}
                />
                <Area
                  type="monotone"
                  dataKey="power"
                  stroke="#FF9F1C"
                  strokeWidth={2}
                  fill="url(#solarGradient)"
                  name="发电功率"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-dark-border/20">
            <div className="text-center">
              <p className="text-2xl font-bold text-warning-400">
                {dashboardData.solarForecast.totalPredicted}
              </p>
              <p className="text-xs text-dark-muted">今日预计发电量 kWh</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-teal-400">
                {dashboardData.solarForecast.hourlyData[
                  Math.floor(new Date().getHours())
                ]?.power || 0}
              </p>
              <p className="text-xs text-dark-muted">当前实时功率 kW</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-forest-400">
                {dashboardData.solarForecast.hourlyData.reduce(
                  (max, d) => (d.power > max.power ? d : max),
                  { hour: 0, power: 0 }
                ).hour}:00
              </p>
              <p className="text-xs text-dark-muted">峰值发电时段</p>
            </div>
          </div>
        </div>

        <div className="card-base">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Battery className="w-5 h-5 text-teal-400" />
              储能状态监控
            </h3>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                dashboardData.storageData.status === 'charging'
                  ? 'bg-teal-500/20 text-teal-400'
                  : dashboardData.storageData.status === 'discharging'
                  ? 'bg-warning-500/20 text-warning-400'
                  : 'bg-gray-500/20 text-gray-400'
              }`}
            >
              {dashboardData.storageData.status === 'charging'
                ? '充电中'
                : dashboardData.storageData.status === 'discharging'
                ? '放电中'
                : '待机'}
            </span>
          </div>

          <GaugeChart
            value={dashboardData.storageSoc}
            label="剩余电量"
            unit="%"
            colorStart="#4ECDC4"
            colorEnd="#228B22"
            className="mt-2"
          />

          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="bg-dark-bg/50 rounded-lg p-3">
              <p className="text-xs text-dark-muted">电压</p>
              <p className="text-lg font-semibold text-white">
                {dashboardData.storageData.voltage.toFixed(1)} V
              </p>
            </div>
            <div className="bg-dark-bg/50 rounded-lg p-3">
              <p className="text-xs text-dark-muted">电流</p>
              <p className="text-lg font-semibold text-white">
                {dashboardData.storageData.current.toFixed(1)} A
              </p>
            </div>
            <div className="bg-dark-bg/50 rounded-lg p-3">
              <p className="text-xs text-dark-muted">功率</p>
              <p className="text-lg font-semibold text-white">
                {dashboardData.storageData.power.toFixed(0)} kW
              </p>
            </div>
            <div className="bg-dark-bg/50 rounded-lg p-3">
              <p className="text-xs text-dark-muted">温度</p>
              <p className="text-lg font-semibold text-white">
                {dashboardData.storageData.temperature.toFixed(1)} °C
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-dark-border/20">
            <div className="flex items-center justify-between">
              <span className="text-sm text-dark-muted">电池健康度</span>
              <span className="text-sm font-medium text-forest-400">
                {dashboardData.storageData.health.toFixed(1)}%
              </span>
            </div>
            <div className="w-full h-2 bg-dark-bg rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-forest-500 to-teal-400 rounded-full transition-all duration-1000"
                style={{
                  width: `${dashboardData.storageData.health}%`,
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-base">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary-400" />
              楼宇能耗热力图
            </h3>
            <span className="text-sm text-dark-muted">
              点击楼宇查看详情
            </span>
          </div>
          <div className="h-96">
            <HeatmapChart
              buildings={dashboardData.buildingList}
              energyData={dashboardData.buildingEnergyData}
              width={700}
              height={380}
            />
          </div>
        </div>

        <div className="card-base">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-teal-400" />
              充电桩运行状态
            </h3>
          </div>

          <div className="space-y-3">
            {chargingStations.map((station) => {
              const stationPorts = dashboardData.chargingPorts.filter(
                (p) => p.stationId === station.id
              );
              const chargingCount = stationPorts.filter(
                (p) => p.status === 'charging'
              ).length;
              const availableCount = stationPorts.filter(
                (p) => p.status === 'available'
              ).length;

              return (
                <div
                  key={station.id}
                  className="bg-dark-bg/50 rounded-lg p-4 border border-dark-border/10"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-medium text-white text-sm">
                        {station.name}
                      </p>
                      <p className="text-xs text-dark-muted">
                        {station.location}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs ${
                        station.status === 'online'
                          ? 'bg-forest-500/20 text-forest-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {station.status === 'online' ? '在线' : '维护中'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 mb-2">
                    {stationPorts.slice(0, 16).map((port) => (
                      <div
                        key={port.id}
                        className={`w-3 h-3 rounded-sm ${getPortStatusColor(
                          port.status
                        )}`}
                        title={`${station.name} - ${port.portNumber}号桩`}
                      />
                    ))}
                    {stationPorts.length > 16 && (
                      <span className="text-xs text-dark-muted ml-1">
                        +{stationPorts.length - 16}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-dark-muted">
                      空闲:
                      <span className="text-forest-400 ml-1">
                        {availableCount}
                      </span>
                    </span>
                    <span className="text-dark-muted">
                      充电中:
                      <span className="text-teal-400 ml-1">
                        {chargingCount}
                      </span>
                    </span>
                    <span className="text-dark-muted">
                      总功率:
                      <span className="text-white ml-1">{station.power}kW</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-4 gap-2 mt-4 pt-4 border-t border-dark-border/20">
            <div className="text-center">
              <p className="text-xl font-bold text-forest-400">
                {portStatusCounts.available || 0}
              </p>
              <p className="text-xs text-dark-muted">空闲</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-teal-400">
                {portStatusCounts.charging || 0}
              </p>
              <p className="text-xs text-dark-muted">充电</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-warning-400">
                {portStatusCounts.occupied || 0}
              </p>
              <p className="text-xs text-dark-muted">占用</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-red-400">
                {portStatusCounts.fault || 0}
              </p>
              <p className="text-xs text-dark-muted">故障</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-base">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Leaf className="w-5 h-5 text-forest-400" />
              碳排放趋势
            </h3>
            <span className="text-sm text-dark-muted">近6个月</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dashboardData.carbonTrendData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(226, 232, 240, 0.05)"
                />
                <XAxis
                  dataKey="date"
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
                <Bar
                  dataKey="emission"
                  name="实际排放"
                  fill="#4ECDC4"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="quota"
                  name="配额"
                  fill="#FF9F1C"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-base">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-warning-400" />
              实时告警
              {openAlerts.length > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-red-500/20 text-red-400 rounded-full text-xs">
                  {openAlerts.length} 条未处理
                </span>
              )}
            </h3>
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto scrollbar-thin">
            {dashboardData.recentAlerts.slice(0, 6).map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-lg border ${getSeverityColor(
                  alert.severity
                )}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium">
                        {getSeverityLabel(alert.severity)}
                      </span>
                      <span className="text-xs text-dark-muted">
                        {
                          dashboardData.buildingList.find(
                            (b) => b.id === alert.buildingId
                          )?.name
                        }
                      </span>
                    </div>
                    <p className="text-sm text-white">{alert.message}</p>
                    <p className="text-xs text-dark-muted mt-1">
                      当前值: {alert.value} / 阈值: {alert.threshold}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {alert.status === 'open' ? (
                      <AlertTriangle className="w-4 h-4 text-warning-400" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-forest-400" />
                    )}
                    <span className="text-xs text-dark-muted">
                      {new Date(alert.timestamp).toLocaleTimeString('zh-CN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card-base">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-400" />
            调度建议
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-teal-500/10 to-teal-500/5 border border-teal-500/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Battery className="w-5 h-5 text-teal-400" />
              <span className="font-medium text-white">储能调度</span>
            </div>
            <p className="text-sm text-dark-muted mb-2">
              当前光伏发电充足，建议
              <span className="text-teal-400 font-medium">储能充电</span>
            </p>
            <div className="flex items-center gap-2 text-xs">
              <Clock className="w-3.5 h-3.5 text-dark-muted" />
              <span className="text-dark-muted">建议时段: 10:00-16:00</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-forest-500/10 to-forest-500/5 border border-forest-500/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-5 h-5 text-forest-400" />
              <span className="font-medium text-white">需方响应</span>
            </div>
            <p className="text-sm text-dark-muted mb-2">
              预计今日14:00-16:00电网高峰，建议
              <span className="text-forest-400 font-medium">削减2000kW</span>
            </p>
            <div className="flex items-center gap-2 text-xs">
              <TrendingUp className="w-3.5 h-3.5 text-dark-muted" />
              <span className="text-dark-muted">可获得积分: 2000分</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-warning-500/10 to-warning-500/5 border border-warning-500/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Leaf className="w-5 h-5 text-warning-400" />
              <span className="font-medium text-white">碳配额提醒</span>
            </div>
            <p className="text-sm text-dark-muted mb-2">
              本季度配额已使用
              <span className="text-warning-400 font-medium">79%</span>
              ，请注意控制
            </p>
            <div className="flex items-center gap-2 text-xs">
              <AlertTriangle className="w-3.5 h-3.5 text-dark-muted" />
              <span className="text-dark-muted">剩余配额: 420 tCO₂</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
