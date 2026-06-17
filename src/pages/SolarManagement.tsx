import { useEffect, useState, useMemo } from 'react';
import {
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
  Sun,
  Zap,
  Gauge,
  Activity,
  Thermometer,
  MapPin,
  AlertTriangle,
  CheckCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  RefreshCw,
  Battery,
  TrendingUp,
} from 'lucide-react';
import StatCard from '@/components/StatCard';
import { useDataStore } from '@/store/useDataStore';
import { generateSolarForecast, generateSolarDevices, generateSolarHistoryData, generateDispatchAdvices, mockSystemThresholds } from '../mock/data';
import type { SolarDevice, SolarHistoryData, DispatchAdvice } from '../mock/data';
import type { SolarForecast } from '../../shared/types';

export default function SolarManagement() {
  const {
    solarForecast,
    solarDevices,
    solarHistoryData,
    dispatchAdvices,
    isLoading,
    fetchSolarForecast,
    fetchSolarDevices,
    fetchSolarHistoryData,
    fetchDispatchAdvices,
  } = useDataStore();

  const [deviceFilter, setDeviceFilter] = useState<string>('all');
  const [historyFilter, setHistoryFilter] = useState<string>('');
  const [devicePage, setDevicePage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  const pageSize = 5;

  useEffect(() => {
    fetchSolarForecast();
    fetchSolarDevices();
    fetchSolarHistoryData();
    fetchDispatchAdvices();

    const interval = setInterval(() => {
      fetchSolarForecast();
      fetchSolarDevices();
    }, 10000);

    return () => clearInterval(interval);
  }, [fetchSolarForecast, fetchSolarDevices, fetchSolarHistoryData, fetchDispatchAdvices]);

  const [forecastData, setForecastData] = useState<SolarForecast | null>(null);
  const [devices, setDevices] = useState<SolarDevice[]>([]);
  const [historyData, setHistoryData] = useState<SolarHistoryData[]>([]);
  const [advices, setAdvices] = useState<DispatchAdvice[]>([]);

  useEffect(() => {
    if (!solarForecast) setForecastData(generateSolarForecast());
    else setForecastData(solarForecast);
  }, [solarForecast]);

  useEffect(() => {
    if (solarDevices.length === 0) setDevices(generateSolarDevices());
    else setDevices(solarDevices);
  }, [solarDevices]);

  useEffect(() => {
    if (solarHistoryData.length === 0) setHistoryData(generateSolarHistoryData());
    else setHistoryData(solarHistoryData);
  }, [solarHistoryData]);

  useEffect(() => {
    if (dispatchAdvices.length === 0) setAdvices(generateDispatchAdvices());
    else setAdvices(dispatchAdvices);
  }, [dispatchAdvices]);

  const filteredDevices = useMemo(() => {
    let result = [...devices];
    if (deviceFilter !== 'all') {
      result = result.filter((d) => d.status === deviceFilter);
    }
    return result;
  }, [devices, deviceFilter]);

  const filteredHistory = useMemo(() => {
    let result = [...historyData];
    if (historyFilter) {
      result = result.filter((d) =>
        d.date.includes(historyFilter) ||
        d.weather.includes(historyFilter)
      );
    }
    return result;
  }, [historyData, historyFilter]);

  const paginatedDevices = useMemo(() => {
    const start = (devicePage - 1) * pageSize;
    return filteredDevices.slice(start, start + pageSize);
  }, [filteredDevices, devicePage]);

  const paginatedHistory = useMemo(() => {
    const start = (historyPage - 1) * pageSize;
    return filteredHistory.slice(start, start + pageSize);
  }, [filteredHistory, historyPage]);

  const totalDevicePages = Math.ceil(filteredDevices.length / pageSize);
  const totalHistoryPages = Math.ceil(filteredHistory.length / pageSize);

  const getStatusBadge = (status: SolarDevice['status']) => {
    const badges = {
      normal: { label: '正常', class: 'bg-forest-500/20 text-forest-400 border-forest-500/30' },
      degraded: { label: '降级', class: 'bg-warning-500/20 text-warning-400 border-warning-500/30' },
      fault: { label: '故障', class: 'bg-red-500/20 text-red-400 border-red-500/30' },
    };
    return badges[status];
  };

  const getPriorityClass = (priority: DispatchAdvice['priority']) => {
    const classes = {
      high: 'border-red-500/30 bg-red-500/10',
      medium: 'border-warning-500/30 bg-warning-500/10',
      low: 'border-teal-500/30 bg-teal-500/10',
    };
    return classes[priority];
  };

  const getPriorityIcon = (priority: DispatchAdvice['priority']) => {
    if (priority === 'high') return <AlertTriangle className="w-4 h-4 text-red-400" />;
    if (priority === 'medium') return <Clock className="w-4 h-4 text-warning-400" />;
    return <CheckCircle className="w-4 h-4 text-teal-400" />;
  };

  const totalGeneration = useMemo(() => {
    return historyData.reduce((sum, d) => sum + d.powerGeneration, 0);
  }, [historyData]);

  const todayGeneration = useMemo(() => {
    return forecastData?.totalPredicted || 0;
  }, [forecastData]);

  const avgEfficiency = useMemo(() => {
    if (devices.length === 0) return 0;
    const normalDevices = devices.filter((d) => d.status !== 'fault');
    if (normalDevices.length === 0) return 0;
    return normalDevices.reduce((sum, d) => sum + d.efficiency, 0) / normalDevices.length;
  }, [devices]);

  const healthRate = useMemo(() => {
    if (devices.length === 0) return 0;
    const normalDevices = devices.filter((d) => d.status === 'normal');
    return Math.round((normalDevices.length / devices.length) * 100);
  }, [devices]);

  if (!forecastData) {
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
          <h2 className="text-2xl font-display font-bold text-white">光伏发电管理</h2>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-500/10 border border-warning-500/20 text-warning-400 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-warning-400 animate-pulse"></span>
            实时监控
          </span>
        </div>
        <button
          onClick={() => {
            fetchSolarForecast();
            fetchSolarDevices();
          }}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          刷新数据
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="累计发电量"
          value={totalGeneration}
          unit="kWh"
          trend={5.2}
          icon={Sun}
          color="orange"
        />
        <StatCard
          title="今日发电量"
          value={todayGeneration}
          unit="kWh"
          trend={3.8}
          icon={Zap}
          color="teal"
        />
        <StatCard
          title="发电效率"
          value={avgEfficiency}
          unit="%"
          trend={1.2}
          icon={Gauge}
          color="green"
        />
        <StatCard
          title="设备健康度"
          value={healthRate}
          unit="%"
          trend={-0.5}
          icon={Activity}
          color="primary"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-base p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Sun className="w-5 h-5 text-warning-400" />
              24小时光伏发电预测
            </h3>
            <div className="text-sm text-dark-muted">
              置信度: {forecastData.confidence.toFixed(1)}%
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={forecastData.hourlyData}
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
                  <linearGradient
                    id="irradianceGradient"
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
                  tickFormatter={(v) => `${v}`}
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
                <Area
                  type="monotone"
                  dataKey="power"
                  stroke="#FF9F1C"
                  strokeWidth={2}
                  fill="url(#solarGradient)"
                  name="发电功率 (kW)"
                />
                <Area
                  type="monotone"
                  dataKey="irradiance"
                  stroke="#4ECDC4"
                  strokeWidth={2}
                  fill="url(#irradianceGradient)"
                  name="辐照度 (W/m²)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-base p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-teal-400" />
              发电调度建议
            </h3>
          </div>
          <div className="space-y-3">
            {advices.map((advice) => (
              <div
                key={advice.id}
                className={`p-3 rounded-lg border ${getPriorityClass(advice.priority)}`}
              >
                <div className="flex items-start gap-2">
                  {getPriorityIcon(advice.priority)}
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-white text-sm">
                        {advice.title}
                      </span>
                    </div>
                    <p className="text-xs text-dark-muted mt-1">
                      {advice.description}
                    </p>
                    <div className="flex items-center justify-between mt-2 text-xs">
                      <span className="text-dark-muted">
                        <Clock className="w-3 h-3 inline mr-1" />
                        {advice.recommendedTime}
                      </span>
                      <span className="text-forest-400 font-medium">
                        {advice.expectedBenefit}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card-base p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary-400" />
            光伏设备列表
          </h3>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-dark-muted" />
              <select
                value={deviceFilter}
                onChange={(e) => {
                  setDeviceFilter(e.target.value);
                  setDevicePage(1);
                }}
                className="input-base pl-9 pr-8 py-1.5 text-sm w-32"
              >
                <option value="all">全部状态</option>
                <option value="normal">正常</option>
                <option value="degraded">降级</option>
                <option value="fault">故障</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border/20">
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  设备ID
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  位置
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  当前功率
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  效率
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  状态
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  温度
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  上次维护
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedDevices.map((device) => {
                const badge = getStatusBadge(device.status);
                return (
                  <tr
                    key={device.id}
                    className="border-b border-dark-border/10 hover:bg-dark-bg/30 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <span className="font-mono text-sm text-white">
                        {device.deviceId}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5 text-sm text-dark-muted">
                        <MapPin className="w-3.5 h-3.5" />
                        {device.location}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-white font-medium">
                        {device.currentPower} kW
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-dark-bg rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              device.efficiency >= 90
                                ? 'bg-forest-500'
                                : device.efficiency >= 70
                                ? 'bg-warning-500'
                                : 'bg-red-500'
                            }`}
                            style={{ width: `${device.efficiency}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-white">{device.efficiency}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${badge.class}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1">
                        <Thermometer
                          className={`w-3.5 h-3.5 ${
                            device.temperature > 55
                              ? 'text-red-400'
                              : device.temperature > 45
                              ? 'text-warning-400'
                              : 'text-forest-400'
                          }`}
                        />
                        <span className="text-sm text-white">
                          {device.temperature}°C
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-dark-muted">
                      {device.lastMaintenance}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-border/20">
          <span className="text-sm text-dark-muted">
            共 {filteredDevices.length} 台设备，第 {devicePage}/{totalDevicePages} 页
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDevicePage((p) => Math.max(1, p - 1))}
              disabled={devicePage === 1}
              className="p-1.5 rounded-lg border border-dark-border/30 text-dark-muted hover:text-white hover:border-dark-border/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalDevicePages }, (_, i) => i + 1).map(
              (page) => (
                <button
                  key={page}
                  onClick={() => setDevicePage(page)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                    devicePage === page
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
                setDevicePage((p) => Math.min(totalDevicePages, p + 1))
              }
              disabled={devicePage === totalDevicePages}
              className="p-1.5 rounded-lg border border-dark-border/30 text-dark-muted hover:text-white hover:border-dark-border/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="card-base p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-400" />
            历史数据
          </h3>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-dark-muted" />
            <input
              type="text"
              placeholder="搜索日期或天气..."
              value={historyFilter}
              onChange={(e) => {
                setHistoryFilter(e.target.value);
                setHistoryPage(1);
              }}
              className="input-base pl-9 py-1.5 text-sm w-48"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border/20">
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  日期
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  辐照度
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  发电量
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  效率
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  气象条件
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedHistory.map((data) => (
                <tr
                  key={data.id}
                  className="border-b border-dark-border/10 hover:bg-dark-bg/30 transition-colors"
                >
                  <td className="py-3 px-4 text-sm text-white">{data.date}</td>
                  <td className="py-3 px-4">
                    <span className="text-white">{data.irradiance} W/m²</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-warning-400 font-medium">
                      {data.powerGeneration} kWh
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-dark-bg rounded-full overflow-hidden">
                        <div
                          className="h-full bg-teal-500 rounded-full"
                          style={{ width: `${data.efficiency}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-white">{data.efficiency}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-dark-bg text-dark-muted">
                      {data.weather}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-border/20">
          <span className="text-sm text-dark-muted">
            共 {filteredHistory.length} 条记录，第 {historyPage}/{totalHistoryPages} 页
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
              disabled={historyPage === 1}
              className="p-1.5 rounded-lg border border-dark-border/30 text-dark-muted hover:text-white hover:border-dark-border/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalHistoryPages }, (_, i) => i + 1).map(
              (page) => (
                <button
                  key={page}
                  onClick={() => setHistoryPage(page)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                    historyPage === page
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
  );
}
