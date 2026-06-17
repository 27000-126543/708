import { useEffect, useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import {
  Zap,
  MapPin,
  Clock,
  Calendar,
  User,
  CreditCard,
  Timer,
  Plus,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useDataStore } from '@/store/useDataStore';
import { mockChargingStations, generateReservations } from '@/mock/data';
import type {
  ChargingStation,
  ChargingPort,
  ChargingReservation,
} from '../../shared/types';

const statusLabels: Record<ChargingReservation['status'], string> = {
  pending: '待确认',
  active: '进行中',
  completed: '已完成',
  cancelled: '已取消',
  expired: '已过期',
};

const statusColors: Record<ChargingReservation['status'], string> = {
  pending: 'bg-warning-500/20 text-warning-400',
  active: 'bg-teal-500/20 text-teal-400',
  completed: 'bg-forest-500/20 text-forest-400',
  cancelled: 'bg-gray-500/20 text-gray-400',
  expired: 'bg-red-500/20 text-red-400',
};

const portStatusColors: Record<ChargingPort['status'], string> = {
  available: 'bg-forest-400',
  charging: 'bg-teal-400 animate-pulse',
  occupied: 'bg-warning-500',
  reserved: 'bg-blue-400',
  fault: 'bg-red-500',
};

const portStatusLabels: Record<ChargingPort['status'], string> = {
  available: '空闲',
  charging: '充电中',
  occupied: '占用',
  reserved: '预约',
  fault: '故障',
};

interface ChargingRecord {
  id: string;
  time: string;
  userName: string;
  portNumber: number;
  stationName: string;
  energy: number;
  cost: number;
  duration: number;
}

const generateChargingRecords = (): ChargingRecord[] => {
  const names = ['刘员工', '张管理', '李能效', '王楼宇', '赵充电'];
  const stations = mockChargingStations;
  const records: ChargingRecord[] = [];
  const now = new Date();

  for (let i = 0; i < 25; i++) {
    const d = new Date(now.getTime() - i * 3600000 * 2);
    records.push({
      id: `rec-${i}`,
      time: d.toISOString(),
      userName: names[Math.floor(Math.random() * names.length)],
      portNumber: Math.floor(Math.random() * 20) + 1,
      stationName: stations[Math.floor(Math.random() * stations.length)].name,
      energy: Math.round(Math.random() * 80 + 10) / 10,
      cost: Math.round((Math.random() * 120 + 15) * 100) / 100,
      duration: Math.round(Math.random() * 180 + 30),
    });
  }
  return records;
};

export default function ChargingManagement() {
  const {
    chargingStations,
    chargingPorts,
    chargingReservations,
    fetchChargingData,
    createReservation,
    cancelReservation,
    checkExpiredReservations,
    isLoading,
    users,
  } = useDataStore();

  const [records] = useState<ChargingRecord[]>(generateChargingRecords);
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [selectedStation, setSelectedStation] = useState('');
  const [selectedPort, setSelectedPort] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [duration, setDuration] = useState(60);
  const [recordPage, setRecordPage] = useState(1);
  const [recordFilter, setRecordFilter] = useState('');
  const [reservationFilter, setReservationFilter] = useState('');
  const [, setTick] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    fetchChargingData();
  }, [fetchChargingData]);

  useEffect(() => {
    const timer = setInterval(() => {
      checkExpiredReservations();
      setTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [checkExpiredReservations]);

  const stats = useMemo(() => {
    const totalPorts = chargingPorts.length;
    const availablePorts = chargingPorts.filter(
      (p) => p.status === 'available'
    ).length;
    const chargingPortsCount = chargingPorts.filter(
      (p) => p.status === 'charging'
    ).length;
    const todayEnergy = records
      .filter((r) => {
        const d = new Date(r.time);
        const today = new Date();
        return d.toDateString() === today.toDateString();
      })
      .reduce((sum, r) => sum + r.energy, 0);

    return {
      total: totalPorts,
      available: availablePorts,
      charging: chargingPortsCount,
      todayEnergy: Math.round(todayEnergy * 10) / 10,
    };
  }, [chargingPorts, records]);

  const availablePortsForStation = useMemo(() => {
    if (!selectedStation) return [];
    return chargingPorts.filter(
      (p) => p.stationId === selectedStation && p.status === 'available'
    );
  }, [selectedStation, chargingPorts]);

  const recommendedSlots = useMemo(() => {
    const slots = [];
    const baseHour = new Date().getHours() + 1;
    for (let i = 0; i < 4; i++) {
      const hour = (baseHour + i) % 24;
      const load = Math.random() * 40 + 30;
      const gridLoad = Math.random() * 30 + 50;
      const score = Math.round(100 - load * 0.5 - gridLoad * 0.3);
      slots.push({
        time: `${hour.toString().padStart(2, '0')}:00`,
        availability: Math.round(100 - load),
        gridLoad: Math.round(gridLoad),
        score,
      });
    }
    return slots.sort((a, b) => b.score - a.score);
  }, []);

  const filteredReservations = useMemo(() => {
    return chargingReservations.filter((r) => {
      const user = users.find((u) => u.id === r.userId);
      const station = chargingStations.find((s) => s.id === r.stationId);
      const port = chargingPorts.find((p) => p.id === r.portId);
      const searchStr = `${user?.name || ''} ${station?.name || ''} ${
        port?.portNumber || ''
      }`.toLowerCase();
      return searchStr.includes(reservationFilter.toLowerCase());
    });
  }, [chargingReservations, users, chargingStations, chargingPorts, reservationFilter]);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const searchStr = `${r.userName} ${r.stationName} ${r.portNumber}`.toLowerCase();
      return searchStr.includes(recordFilter.toLowerCase());
    });
  }, [records, recordFilter]);

  const paginatedRecords = useMemo(() => {
    const start = (recordPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, recordPage]);

  const totalRecordPages = Math.ceil(filteredRecords.length / pageSize);

  const handleCreateReservation = async () => {
    if (!selectedStation || !selectedPort || !selectedDate || !selectedTime)
      return;

    const startDateTime = new Date(`${selectedDate}T${selectedTime}`);
    const endDateTime = new Date(startDateTime.getTime() + duration * 60000);

    const success = await createReservation({
      portId: selectedPort,
      stationId: selectedStation,
      startTime: startDateTime.toISOString(),
      endTime: endDateTime.toISOString(),
    });

    if (success) {
      setShowReservationModal(false);
      setSelectedStation('');
      setSelectedPort('');
      setSelectedDate('');
      setSelectedTime('');
      setDuration(60);
    }
  };

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const exp = new Date(expiresAt);
    const diff = exp.getTime() - now.getTime();
    if (diff <= 0) return '已超时';
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${minutes}分${seconds}秒`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-display font-bold text-white">
          充电桩管理
        </h2>
        <button
          onClick={() => setShowReservationModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          创建预约
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="stat-label">总桩数</span>
            <div className="w-10 h-10 rounded-lg bg-primary-500/20 flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary-400" />
            </div>
          </div>
          <p className="stat-value">{stats.total}</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="stat-label">空闲桩数</span>
            <div className="w-10 h-10 rounded-lg bg-forest-500/20 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-forest-400" />
            </div>
          </div>
          <p className="stat-value text-forest-400">{stats.available}</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="stat-label">充电中</span>
            <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center">
              <Zap className="w-5 h-5 text-teal-400" />
            </div>
          </div>
          <p className="stat-value text-teal-400">{stats.charging}</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="stat-label">今日充电量</span>
            <div className="w-10 h-10 rounded-lg bg-warning-500/20 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-warning-400" />
            </div>
          </div>
          <p className="stat-value">
            {stats.todayEnergy}
            <span className="text-lg text-dark-muted ml-1">kWh</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-base p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary-400" />
            充电站列表
          </h3>
          <div className="space-y-4">
            {chargingStations.map((station) => {
              const stationPorts = chargingPorts.filter(
                (p) => p.stationId === station.id
              );
              const statusCounts = stationPorts.reduce(
                (acc, p) => {
                  acc[p.status] = (acc[p.status] || 0) + 1;
                  return acc;
                },
                {} as Record<string, number>
              );

              return (
                <div
                  key={station.id}
                  className="bg-dark-bg/50 rounded-lg p-4 border border-dark-border/10 hover:border-primary-500/30 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-medium text-white">{station.name}</h4>
                      <p className="text-sm text-dark-muted flex items-center gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {station.location}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs ${
                        station.status === 'online'
                          ? 'bg-forest-500/20 text-forest-400'
                          : station.status === 'maintenance'
                          ? 'bg-warning-500/20 text-warning-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {station.status === 'online'
                        ? '在线'
                        : station.status === 'maintenance'
                        ? '维护中'
                        : '离线'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mb-3">
                    {stationPorts.slice(0, 20).map((port) => (
                      <div
                        key={port.id}
                        className={`w-2.5 h-2.5 rounded-sm ${portStatusColors[port.status]}`}
                        title={`${port.portNumber}号桩 - ${portStatusLabels[port.status]}`}
                      />
                    ))}
                    {stationPorts.length > 20 && (
                      <span className="text-xs text-dark-muted ml-1">
                        +{stationPorts.length - 20}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-xs">
                    <div className="text-center">
                      <p className="text-forest-400 font-medium">
                        {statusCounts.available || 0}
                      </p>
                      <p className="text-dark-muted">空闲</p>
                    </div>
                    <div className="text-center">
                      <p className="text-teal-400 font-medium">
                        {statusCounts.charging || 0}
                      </p>
                      <p className="text-dark-muted">充电</p>
                    </div>
                    <div className="text-center">
                      <p className="text-warning-400 font-medium">
                        {statusCounts.occupied || 0}
                      </p>
                      <p className="text-dark-muted">占用</p>
                    </div>
                    <div className="text-center">
                      <p className="text-white font-medium">{station.power}kW</p>
                      <p className="text-dark-muted">总功率</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card-base p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart className="w-5 h-5 text-teal-400" />
            各充电站充电量对比
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chargingStations.map((s) => ({
                  name: s.name,
                  energy: Math.round(Math.random() * 500 + 200),
                }))}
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
                  tickFormatter={(v) => v.replace('充电站', '')}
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
                  formatter={(value: number) => [`${value} kWh`, '充电量']}
                />
                <Bar dataKey="energy" radius={[4, 4, 0, 0]}>
                  {chargingStations.map((_, index) => (
                    <Cell
                      key={index}
                      fill={
                        ['#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'][
                          index % 4
                        ]
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card-base p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary-400" />
            当前预约列表
          </h3>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-dark-muted" />
            <input
              type="text"
              placeholder="搜索预约..."
              value={reservationFilter}
              onChange={(e) => setReservationFilter(e.target.value)}
              className="input-base pl-9 pr-4 py-1.5 text-sm w-64"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border/20">
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  用户
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  充电站
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  桩号
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  预约时间
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  状态
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  超时倒计时
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredReservations.map((reservation) => {
                const user = users.find((u) => u.id === reservation.userId);
                const station = chargingStations.find(
                  (s) => s.id === reservation.stationId
                );
                const port = chargingPorts.find(
                  (p) => p.id === reservation.portId
                );
                const isUrgent =
                  reservation.status === 'pending' &&
                  new Date(reservation.expiresAt).getTime() -
                    new Date().getTime() <
                    5 * 60000;

                return (
                  <tr
                    key={reservation.id}
                    className="border-b border-dark-border/10 hover:bg-dark-bg/30"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center">
                          <User className="w-4 h-4 text-primary-400" />
                        </div>
                        <span className="text-white text-sm">
                          {user?.name || '未知用户'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-white">
                      {station?.name}
                    </td>
                    <td className="py-3 px-4 text-sm text-white">
                      {port?.portNumber}号
                    </td>
                    <td className="py-3 px-4 text-sm text-dark-muted">
                      {new Date(reservation.startTime).toLocaleString('zh-CN')}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs ${statusColors[reservation.status]}`}
                      >
                        {statusLabels[reservation.status]}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {reservation.status === 'pending' && (
                        <div className="flex items-center gap-1.5">
                          <Timer
                            className={`w-4 h-4 ${
                              isUrgent ? 'text-red-400' : 'text-warning-400'
                            }`}
                          />
                          <span
                            className={`text-sm ${
                              isUrgent ? 'text-red-400' : 'text-warning-400'
                            }`}
                          >
                            {getTimeRemaining(reservation.expiresAt)}
                          </span>
                        </div>
                      )}
                      {reservation.status !== 'pending' && (
                        <span className="text-dark-muted text-sm">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {reservation.status === 'pending' && (
                        <button
                          onClick={() => cancelReservation(reservation.id)}
                          className="text-red-400 hover:text-red-300 text-sm"
                        >
                          取消
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredReservations.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 text-center text-dark-muted"
                  >
                    暂无预约记录
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {filteredReservations.some(
          (r) =>
            r.status === 'pending' &&
            new Date(r.expiresAt).getTime() - new Date().getTime() <
              5 * 60000
        ) && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <p className="text-sm text-red-400">
              提示：预约锁定时间为15分钟，超时将自动释放。有预约即将超时，请及时处理。
            </p>
          </div>
        )}
      </div>

      <div className="card-base p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-teal-400" />
            充电记录
          </h3>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-dark-muted" />
              <input
                type="text"
                placeholder="搜索记录..."
                value={recordFilter}
                onChange={(e) => setRecordFilter(e.target.value)}
                className="input-base pl-9 pr-4 py-1.5 text-sm w-64"
              />
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border/20">
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  时间
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  用户
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  充电站
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  桩号
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  充电量
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  费用
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-dark-muted">
                  时长
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedRecords.map((record) => (
                <tr
                  key={record.id}
                  className="border-b border-dark-border/10 hover:bg-dark-bg/30"
                >
                  <td className="py-3 px-4 text-sm text-dark-muted">
                    {new Date(record.time).toLocaleString('zh-CN')}
                  </td>
                  <td className="py-3 px-4 text-sm text-white">
                    {record.userName}
                  </td>
                  <td className="py-3 px-4 text-sm text-white">
                    {record.stationName}
                  </td>
                  <td className="py-3 px-4 text-sm text-white">
                    {record.portNumber}号
                  </td>
                  <td className="py-3 px-4 text-sm text-teal-400">
                    {record.energy} kWh
                  </td>
                  <td className="py-3 px-4 text-sm text-warning-400">
                    ¥{record.cost.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-sm text-dark-muted">
                    {record.duration}分钟
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-border/20">
          <p className="text-sm text-dark-muted">
            共 {filteredRecords.length} 条记录
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRecordPage((p) => Math.max(1, p - 1))}
              disabled={recordPage === 1}
              className="p-2 rounded-lg border border-dark-border/30 hover:bg-dark-bg/50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-white px-3">
              {recordPage} / {totalRecordPages || 1}
            </span>
            <button
              onClick={() =>
                setRecordPage((p) => Math.min(totalRecordPages, p + 1))
              }
              disabled={recordPage >= totalRecordPages}
              className="p-2 rounded-lg border border-dark-border/30 hover:bg-dark-bg/50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {showReservationModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-dark-card rounded-xl border border-dark-border/20 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-dark-border/20">
              <h3 className="text-lg font-semibold text-white">
                创建充电桩预约
              </h3>
              <button
                onClick={() => setShowReservationModal(false)}
                className="p-1 hover:bg-dark-bg/50 rounded-lg"
              >
                <X className="w-5 h-5 text-dark-muted" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-muted mb-2">
                  选择充电站
                </label>
                <select
                  value={selectedStation}
                  onChange={(e) => {
                    setSelectedStation(e.target.value);
                    setSelectedPort('');
                  }}
                  className="input-base"
                >
                  <option value="">请选择充电站</option>
                  {chargingStations.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} - {s.location}
                    </option>
                  ))}
                </select>
              </div>

              {selectedStation && (
                <div>
                  <label className="block text-sm font-medium text-dark-muted mb-2">
                    选择桩号
                  </label>
                  <select
                    value={selectedPort}
                    onChange={(e) => setSelectedPort(e.target.value)}
                    className="input-base"
                  >
                    <option value="">请选择桩号</option>
                    {availablePortsForStation.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.portNumber}号桩
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-dark-muted mb-2">
                  选择日期
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="input-base"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-muted mb-2">
                  选择时间
                </label>
                <input
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="input-base"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-muted mb-2">
                  充电时长: {duration}分钟
                </label>
                <input
                  type="range"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  min={30}
                  max={240}
                  step={30}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-dark-muted mt-1">
                  <span>30分钟</span>
                  <span>240分钟</span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-primary-500/10 to-teal-500/10 border border-primary-500/20 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-primary-400" />
                  <span className="font-medium text-white">
                    智能推荐时段
                  </span>
                </div>
                <p className="text-xs text-dark-muted mb-3">
                  基于车位占用率和电网负载智能推荐
                </p>
                <div className="space-y-2">
                  {recommendedSlots.map((slot, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSelectedTime(slot.time);
                      }}
                      className={`w-full p-3 rounded-lg border transition-all ${
                        selectedTime === slot.time
                          ? 'border-primary-500 bg-primary-500/20'
                          : 'border-dark-border/20 hover:border-primary-500/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-teal-400" />
                          <span className="text-white font-medium">
                            {slot.time}
                          </span>
                          {idx === 0 && (
                            <span className="px-1.5 py-0.5 bg-primary-500/20 text-primary-400 rounded text-xs">
                              最优
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="text-dark-muted">
                            可用率:{' '}
                            <span className="text-forest-400">
                              {slot.availability}%
                            </span>
                          </span>
                          <span className="text-dark-muted">
                            电网负载:{' '}
                            <span
                              className={
                                slot.gridLoad < 70
                                  ? 'text-forest-400'
                                  : 'text-warning-400'
                              }
                            >
                              {slot.gridLoad}%
                            </span>
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-dark-border/20">
              <button
                onClick={() => setShowReservationModal(false)}
                className="btn-secondary"
              >
                取消
              </button>
              <button
                onClick={handleCreateReservation}
                disabled={
                  !selectedStation ||
                  !selectedPort ||
                  !selectedDate ||
                  !selectedTime ||
                  isLoading
                }
                className="btn-primary flex items-center gap-2"
              >
                {isLoading && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                确认预约
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
