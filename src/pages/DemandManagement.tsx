import { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  Zap,
  Award,
  Leaf,
  TrendingUp,
  Calendar,
  Clock,
  Users,
  CheckCircle,
  XCircle,
  PlayCircle,
  AlertCircle,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Gift,
  History,
  ArrowUpRight,
} from 'lucide-react';
import StatCard from '@/components/StatCard';
import { useDataStore } from '@/store/useDataStore';
import { mockDemandEvents, mockUsers } from '../mock/data';
import type { DemandResponseEvent, UserPoints } from '../../shared/types';

const monthlyStats = [
  { month: '2026-01', participation: 3, reduction: 4500 },
  { month: '2026-02', participation: 5, reduction: 7200 },
  { month: '2026-03', participation: 4, reduction: 6100 },
  { month: '2026-04', participation: 6, reduction: 8500 },
  { month: '2026-05', participation: 7, reduction: 9800 },
  { month: '2026-06', participation: 5, reduction: 7600 },
];

const mockUserPoints: UserPoints = {
  userId: 'emp-001',
  totalPoints: 12580,
  availablePoints: 8320,
  history: [
    { id: 'h-001', eventId: 'demand-003', points: 450, type: 'earn', description: '参与紧急负荷响应', createdAt: '2026-06-10T14:00:00Z' },
    { id: 'h-002', eventId: 'demand-002', points: 120, type: 'earn', description: '参与冬季采暖负荷响应', createdAt: '2026-06-08T18:00:00Z' },
    { id: 'h-003', eventId: '', points: -2000, type: 'redeem', description: '兑换绿电优先购买权', createdAt: '2026-06-05T10:00:00Z' },
    { id: 'h-004', eventId: 'demand-001', points: 380, type: 'earn', description: '参与夏季用电高峰响应', createdAt: '2026-06-01T14:00:00Z' },
    { id: 'h-005', eventId: '', points: -1500, type: 'redeem', description: '兑换精美礼品', createdAt: '2026-05-20T15:00:00Z' },
  ],
};

export default function DemandManagement() {
  const { demandEvents, participateDemandEvent } = useDataStore();
  const [selectedEvent, setSelectedEvent] = useState<DemandResponseEvent | null>(null);
  const [eventPage, setEventPage] = useState(1);
  const [pointsTab, setPointsTab] = useState<'history' | 'mall'>('history');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showSignupModal, setShowSignupModal] = useState(false);
  const pageSize = 5;

  const getStatusBadge = (status: DemandResponseEvent['status']) => {
    const badges: Record<string, { label: string; class: string; icon: typeof CheckCircle }> = {
      upcoming: { label: '即将开始', class: 'bg-blue-500/20 text-blue-400', icon: Clock },
      active: { label: '进行中', class: 'bg-teal-500/20 text-teal-400', icon: PlayCircle },
      completed: { label: '已完成', class: 'bg-forest-500/20 text-forest-400', icon: CheckCircle },
      cancelled: { label: '已取消', class: 'bg-red-500/20 text-red-400', icon: XCircle },
    };
    return badges[status] || badges.upcoming;
  };

  const filteredEvents = useMemo(() => {
    return demandEvents.filter((event) => {
      const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || event.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [demandEvents, searchTerm, statusFilter]);

  const paginatedEvents = useMemo(() => {
    const start = (eventPage - 1) * pageSize;
    return filteredEvents.slice(start, start + pageSize);
  }, [filteredEvents, eventPage]);

  const totalPages = Math.ceil(filteredEvents.length / pageSize);

  const totalParticipations = useMemo(() => {
    return demandEvents.reduce((sum, event) => {
      return sum + event.participants.filter(p => p.participated).length;
    }, 0);
  }, [demandEvents]);

  const totalReduction = useMemo(() => {
    return demandEvents.reduce((sum, event) => {
      return sum + event.participants.reduce((s, p) => s + p.actualReduction, 0);
    }, 0);
  }, [demandEvents]);

  const totalPointsEarned = useMemo(() => {
    return demandEvents.reduce((sum, event) => {
      return sum + event.participants.reduce((s, p) => s + p.pointsEarned, 0);
    }, 0);
  }, [demandEvents]);

  const handleSignup = async (eventId: string) => {
    await participateDemandEvent(eventId, 'emp-001');
    setShowSignupModal(false);
  };

  const getUserName = (userId: string) => {
    return mockUsers.find(u => u.id === userId)?.name || '未知用户';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-display font-bold text-white">
            需方响应管理
          </h2>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
            需求响应
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="累计参与次数"
          value={totalParticipations}
          unit="次"
          trend={12.5}
          icon={Zap}
          color="teal"
        />
        <StatCard
          title="累计削减负荷"
          value={totalReduction}
          unit="kW"
          trend={8.3}
          icon={TrendingUp}
          color="primary"
        />
        <StatCard
          title="累计获得积分"
          value={mockUserPoints.totalPoints}
          unit="分"
          trend={15.2}
          icon={Award}
          color="warning"
        />
        <StatCard
          title="绿电优先权"
          value={3}
          unit="次"
          trend={0}
          icon={Leaf}
          color="green"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-base p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-teal-400" />
              需方响应事件列表
            </h3>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-dark-muted" />
                <input
                  type="text"
                  placeholder="搜索事件..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2 bg-dark-bg border border-dark-border/30 rounded-lg text-white text-sm placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-teal-400 w-48"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-dark-bg border border-dark-border/30 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
              >
                <option value="all">全部状态</option>
                <option value="upcoming">即将开始</option>
                <option value="active">进行中</option>
                <option value="completed">已完成</option>
                <option value="cancelled">已取消</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-border/20">
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">事件标题</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">开始时间</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">结束时间</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">目标削减量</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">状态</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">操作</th>
                </tr>
              </thead>
              <tbody>
                {paginatedEvents.map((event) => {
                  const statusInfo = getStatusBadge(event.status);
                  const StatusIcon = statusInfo.icon;
                  return (
                    <tr
                      key={event.id}
                      className="border-b border-dark-border/10 hover:bg-dark-bg/50 transition-colors cursor-pointer"
                      onClick={() => setSelectedEvent(event)}
                    >
                      <td className="py-4 px-4">
                        <p className="font-medium text-white text-sm">{event.title}</p>
                        <p className="text-xs text-dark-muted mt-0.5 line-clamp-1">{event.description}</p>
                      </td>
                      <td className="py-4 px-4 text-sm text-dark-muted">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(event.startTime).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-sm text-dark-muted">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(event.endTime).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-sm text-white font-medium">
                        {event.targetLoadReduction} kW
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusInfo.class}`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        {event.status === 'upcoming' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedEvent(event);
                              setShowSignupModal(true);
                            }}
                            className="btn-primary text-xs py-1.5 px-3"
                          >
                            报名参与
                          </button>
                        )}
                        {event.status === 'active' && (
                          <span className="text-teal-400 text-xs">进行中</span>
                        )}
                        {event.status === 'completed' && (
                          <span className="text-forest-400 text-xs">已结束</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {paginatedEvents.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-dark-muted">
                      <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>暂无匹配的事件</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-border/20">
            <span className="text-sm text-dark-muted">
              共 {filteredEvents.length} 条记录
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setEventPage(p => Math.max(1, p - 1))}
                disabled={eventPage === 1}
                className="p-1.5 rounded-lg border border-dark-border/30 text-dark-muted hover:text-white hover:bg-dark-bg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-white">
                {eventPage} / {totalPages || 1}
              </span>
              <button
                onClick={() => setEventPage(p => Math.min(totalPages, p + 1))}
                disabled={eventPage >= totalPages}
                className="p-1.5 rounded-lg border border-dark-border/30 text-dark-muted hover:text-white hover:bg-dark-bg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="card-base p-6">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-primary-400" />
            参与详情
          </h3>
          {selectedEvent ? (
            <div className="space-y-4">
              <div className="bg-dark-bg/50 rounded-lg p-4">
                <h4 className="font-medium text-white mb-1">{selectedEvent.title}</h4>
                <p className="text-xs text-dark-muted">{selectedEvent.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-dark-bg/50 rounded-lg p-3">
                  <p className="text-dark-muted text-xs">目标削减量</p>
                  <p className="text-white font-medium">{selectedEvent.targetLoadReduction} kW</p>
                </div>
                <div className="bg-dark-bg/50 rounded-lg p-3">
                  <p className="text-dark-muted text-xs">参与人数</p>
                  <p className="text-white font-medium">{selectedEvent.participants.filter(p => p.participated).length} 人</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-white">参与用户</p>
                <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-thin">
                  {selectedEvent.participants.length > 0 ? (
                    selectedEvent.participants.map((p, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-dark-bg/30 rounded-lg p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-primary-500 flex items-center justify-center text-white text-xs font-medium">
                            {getUserName(p.userId).charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm text-white">{getUserName(p.userId)}</p>
                            <p className="text-xs text-dark-muted">
                              {p.participated ? '已参与' : '未参与'}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-white">{p.actualReduction} kW</p>
                          <p className="text-xs text-warning-400">+{p.pointsEarned} 分</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-dark-muted text-center py-4">暂无参与用户</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-dark-muted">
              <Users className="w-12 h-12 mb-2 opacity-30" />
              <p className="text-sm">点击左侧事件查看详情</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-base p-6">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-teal-400" />
            历史参与统计
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyStats} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(226, 232, 240, 0.05)" />
                <XAxis dataKey="month" stroke="rgba(226, 232, 240, 0.3)" fontSize={12} />
                <YAxis yAxisId="left" stroke="rgba(226, 232, 240, 0.3)" fontSize={12} />
                <YAxis yAxisId="right" orientation="right" stroke="rgba(226, 232, 240, 0.3)" fontSize={12} tickFormatter={(v) => `${v}kW`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#2D3748',
                    border: '1px solid rgba(78, 205, 196, 0.2)',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                  formatter={(value: number, name: string) => [
                    name === 'participation' ? `${value} 次` : `${value} kW`,
                    name === 'participation' ? '参与次数' : '削减负荷',
                  ]}
                />
                <Legend />
                <Bar yAxisId="left" dataKey="participation" name="参与次数" fill="#4ECDC4" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="reduction" name="削减负荷" fill="#FF9F1C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-base p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-warning-400" />
              积分管理
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-gradient-to-br from-warning-500/10 to-warning-500/5 border border-warning-500/20 rounded-lg p-4">
              <p className="text-xs text-dark-muted">累计积分</p>
              <p className="text-2xl font-bold text-warning-400">{mockUserPoints.totalPoints.toLocaleString()}</p>
            </div>
            <div className="bg-gradient-to-br from-teal-500/10 to-teal-500/5 border border-teal-500/20 rounded-lg p-4">
              <p className="text-xs text-dark-muted">可用积分</p>
              <p className="text-2xl font-bold text-teal-400">{mockUserPoints.availablePoints.toLocaleString()}</p>
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setPointsTab('history')}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${pointsTab === 'history' ? 'bg-teal-500/20 text-teal-400' : 'text-dark-muted hover:text-white'}`}
            >
              <History className="w-4 h-4 inline mr-1.5" />
              积分历史
            </button>
            <button
              onClick={() => setPointsTab('mall')}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${pointsTab === 'mall' ? 'bg-teal-500/20 text-teal-400' : 'text-dark-muted hover:text-white'}`}
            >
              <Gift className="w-4 h-4 inline mr-1.5" />
              积分商城
            </button>
          </div>

          {pointsTab === 'history' ? (
            <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin">
              {mockUserPoints.history.map((item) => (
                <div key={item.id} className="flex items-center justify-between bg-dark-bg/30 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${item.type === 'earn' ? 'bg-forest-500/20' : 'bg-warning-500/20'}`}>
                      {item.type === 'earn' ? <ArrowUpRight className="w-4 h-4 text-forest-400" /> : <Gift className="w-4 h-4 text-warning-400" />}
                    </div>
                    <div>
                      <p className="text-sm text-white">{item.description}</p>
                      <p className="text-xs text-dark-muted">
                        {new Date(item.createdAt).toLocaleDateString('zh-CN')}
                      </p>
                    </div>
                  </div>
                  <span className={`text-sm font-medium ${item.type === 'earn' ? 'text-forest-400' : 'text-warning-400'}`}>
                    {item.type === 'earn' ? '+' : ''}{item.points}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="bg-dark-bg/50 rounded-lg p-4 border border-dark-border/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-forest-500/20 flex items-center justify-center">
                    <Leaf className="w-6 h-6 text-forest-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white">绿电优先购买权</p>
                    <p className="text-xs text-dark-muted">优先购买绿色电力</p>
                  </div>
                  </div>
                  <div className="text-right">
                    <p className="text-warning-400 font-medium">2000 分</p>
                    <button className="btn-primary text-xs py-1 px-3 mt-1">兑换</button>
                  </div>
                </div>
              </div>
              <div className="bg-dark-bg/50 rounded-lg p-4 border border-dark-border/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-teal-500/20 flex items-center justify-center">
                    <Gift className="w-6 h-6 text-teal-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white">精美礼品</p>
                    <p className="text-xs text-dark-muted">定制纪念礼品</p>
                  </div>
                  </div>
                  <div className="text-right">
                    <p className="text-warning-400 font-medium">1500 分</p>
                    <button className="btn-primary text-xs py-1 px-3 mt-1">兑换</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showSignupModal && selectedEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-dark-card rounded-xl p-6 w-full max-w-md border border-dark-border/30 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-white">参与需方响应</h3>
              <button
                onClick={() => setShowSignupModal(false)}
                className="text-dark-muted hover:text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="bg-dark-bg/50 rounded-lg p-4">
                <p className="font-medium text-white">{selectedEvent.title}</p>
                <p className="text-sm text-dark-muted mt-1">{selectedEvent.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-dark-bg/50 rounded-lg p-3">
                  <p className="text-dark-muted text-xs">开始时间</p>
                  <p className="text-white">
                    {new Date(selectedEvent.startTime).toLocaleString('zh-CN')}
                  </p>
                </div>
                <div className="bg-dark-bg/50 rounded-lg p-3">
                  <p className="text-dark-muted text-xs">目标削减量</p>
                  <p className="text-white">{selectedEvent.targetLoadReduction} kW</p>
                </div>
              </div>
              <div className="bg-teal-500/10 border border-teal-500/20 rounded-lg p-4">
                <p className="text-sm text-teal-400">
                  <AlertCircle className="w-4 h-4 inline mr-1.5" />
                  参与成功后将根据实际削减量获得相应积分奖励
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowSignupModal(false)}
                  className="flex-1 btn-secondary"
                >
                  取消
                </button>
                <button
                  onClick={() => handleSignup(selectedEvent.id)}
                  className="flex-1 btn-primary flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  确认报名
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
