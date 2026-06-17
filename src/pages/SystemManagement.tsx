import { useState, useMemo } from 'react';
import {
  Users,
  Settings,
  Edit3,
  Search,
  ChevronLeft,
  ChevronRight,
  XCircle,
  CheckCircle,
  Shield,
  Save,
  AlertCircle,
  User as UserIcon,
  Mail,
  Phone,
  Building2,
  Zap,
} from 'lucide-react';
import { useDataStore } from '@/store/useDataStore';
import { mockSystemThresholds, mockUsers } from '../mock/data';
import { roleNames, rolePermissions } from '../../shared/types';
import type { User, UserRole, SystemThreshold } from '../../shared/types';

type TabType = 'users' | 'thresholds';

export default function SystemManagement() {
  const { systemThresholds, users, updateThreshold } = useDataStore();
  const [activeTab, setActiveTab] = useState<TabType>('users');
  const [userPage, setUserPage] = useState(1);
  const [thresholdPage, setThresholdPage] = useState(1);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showUserModal, setShowUserModal] = useState(false);
  const [showThresholdModal, setShowThresholdModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingThreshold, setEditingThreshold] = useState<SystemThreshold | null>(null);
  const [editForm, setEditForm] = useState<Partial<User>>({});
  const [thresholdValue, setThresholdValue] = useState<number>(0);
  const pageSize = 5;

  const roleOrder: UserRole[] = ['employee', 'building_admin', 'charging_operator', 'energy_manager', 'management'];

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch = user.name.toLowerCase().includes(userSearch.toLowerCase()) ||
        user.username.toLowerCase().includes(userSearch.toLowerCase()) ||
        user.email.toLowerCase().includes(userSearch.toLowerCase());
      const matchesRole = roleFilter === 'all' || user.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, userSearch, roleFilter]);

  const paginatedUsers = useMemo(() => {
    const start = (userPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, userPage]);

  const totalUserPages = Math.ceil(filteredUsers.length / pageSize);

  const filteredThresholds = useMemo(() => {
    return systemThresholds.filter((t) => {
      const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
      return matchesCategory;
    });
  }, [systemThresholds, categoryFilter]);

  const paginatedThresholds = useMemo(() => {
    const start = (thresholdPage - 1) * pageSize;
    return filteredThresholds.slice(start, start + pageSize);
  }, [filteredThresholds, thresholdPage]);

  const totalThresholdPages = Math.ceil(filteredThresholds.length / pageSize);

  const getRoleColor = (role: UserRole) => {
    const colors: Record<UserRole, string> = {
      employee: 'bg-gray-500/20 text-gray-400',
      building_admin: 'bg-blue-500/20 text-blue-400',
      charging_operator: 'bg-teal-500/20 text-teal-400',
      energy_manager: 'bg-warning-500/20 text-warning-400',
      management: 'bg-purple-500/20 text-purple-400',
    };
    return colors[role];
  };

  const getCategoryBadge = (category: SystemThreshold['category']) => {
    const badges: Record<string, { label: string; class: string }> = {
      energy: { label: '能源', class: 'bg-primary-500/20 text-primary-400' },
      carbon: { label: '碳管理', class: 'bg-forest-500/20 text-forest-400' },
      alert: { label: '告警', class: 'bg-warning-500/20 text-warning-400' },
      scheduling: { label: '调度', class: 'bg-teal-500/20 text-teal-400' },
    };
    return badges[category] || badges.energy;
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setEditForm({
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
    });
    setShowUserModal(true);
  };

  const handleSaveUser = () => {
    if (editingUser && editForm) {
      console.log('Saving user:', { ...editingUser, ...editForm });
      setShowUserModal(false);
    }
  };

  const handleEditThreshold = (threshold: SystemThreshold) => {
    setEditingThreshold(threshold);
    setThresholdValue(threshold.value);
    setShowThresholdModal(true);
  };

  const handleSaveThreshold = async () => {
    if (editingThreshold) {
      await updateThreshold(editingThreshold.id, thresholdValue);
      setShowThresholdModal(false);
    }
  };

  const getPermissionIcon = (perm: string) => {
    if (perm.includes('building')) return <Building2 className="w-3.5 h-3.5" />;
    if (perm.includes('charging')) return <Zap className="w-3.5 h-3.5" />;
    if (perm.includes('carbon')) return <Shield className="w-3.5 h-3.5" />;
    return <Settings className="w-3.5 h-3.5" />;
  };

  const getPermissionLabel = (perm: string) => {
    const labels: Record<string, string> = {
      'charging:view': '查看充电桩',
      'charging:reserve': '预约充电',
      'charging:manage': '管理充电桩',
      'charging:station': '管理充电站',
      'demand:view': '查看需方响应',
      'demand:participate': '参与需方响应',
      'building:view': '查看楼宇',
      'building:manage': '管理楼宇',
      'alert:view': '查看告警',
      'alert:manage': '处理告警',
      'workorder:manage': '管理工单',
      'solar:view': '查看光伏',
      'solar:manage': '管理光伏',
      'storage:view': '查看储能',
      'storage:manage': '管理储能',
      'carbon:view': '查看碳数据',
      'carbon:approve': '审批碳配额',
      'retrofit:view': '查看改造项目',
      'retrofit:manage': '管理改造项目',
      'threshold:view': '查看阈值配置',
      '*': '全部权限',
    };
    return labels[perm] || perm;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-display font-bold text-white">
            系统管理
          </h2>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-xs font-medium">
            <Settings className="w-3.5 h-3.5" />
            系统配置
          </span>
        </div>
      </div>

      <div className="flex gap-2 border-b border-dark-border/20 pb-4">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all ${activeTab === 'users' ? 'bg-teal-500/20 text-teal-400 border-b-2 border-teal-400' : 'text-dark-muted hover:text-white'}`}
        >
          <Users className="w-5 h-5" />
          用户管理
        </button>
        <button
          onClick={() => setActiveTab('thresholds')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all ${activeTab === 'thresholds' ? 'bg-teal-500/20 text-teal-400 border-b-2 border-teal-400' : 'text-dark-muted hover:text-white'}`}
        >
          <Settings className="w-5 h-5" />
          阈值配置
        </button>
      </div>

      {activeTab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card-base p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-primary-400" />
                用户列表
              </h3>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-dark-muted" />
                  <input
                    type="text"
                    placeholder="搜索用户..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 bg-dark-bg border border-dark-border/30 rounded-lg text-white text-sm placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-primary-400 w-48"
                  />
                </div>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-3 py-2 bg-dark-bg border border-dark-border/30 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                >
                  <option value="all">全部角色</option>
                  {Object.entries(roleNames).map(([key, name]) => (
                    <option key={key} value={key}>{name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-dark-border/20">
                    <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">用户名</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">姓名</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">角色</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">邮箱</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">电话</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">状态</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-dark-border/10 hover:bg-dark-bg/50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-primary-500 flex items-center justify-center text-white text-xs font-medium">
                            {user.name.charAt(0)}
                          </div>
                          <span className="text-sm text-white font-medium">{user.username}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-sm text-white">{user.name}</td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                          {roleNames[user.role]}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-sm text-dark-muted">{user.email}</td>
                      <td className="py-4 px-4 text-sm text-dark-muted">{user.phone}</td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${user.status === 'active' ? 'bg-forest-500/20 text-forest-400' : 'bg-red-500/20 text-red-400'}`}>
                          {user.status === 'active' ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          {user.status === 'active' ? '启用' : '禁用'}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <button
                          onClick={() => handleEditUser(user)}
                          className="p-1.5 rounded-lg text-dark-muted hover:text-teal-400 hover:bg-teal-500/10 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-border/20">
              <span className="text-sm text-dark-muted">
                共 {filteredUsers.length} 条记录
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setUserPage(p => Math.max(1, p - 1))}
                  disabled={userPage === 1}
                  className="p-1.5 rounded-lg border border-dark-border/30 text-dark-muted hover:text-white hover:bg-dark-bg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm text-white">
                  {userPage} / {totalUserPages || 1}
                </span>
                <button
                  onClick={() => setUserPage(p => Math.min(totalUserPages, p + 1))}
                  disabled={userPage >= totalUserPages}
                  className="p-1.5 rounded-lg border border-dark-border/30 text-dark-muted hover:text-white hover:bg-dark-bg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="card-base p-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-warning-400" />
              权限说明
            </h3>
            <div className="space-y-4 max-h-[600px] overflow-y-auto scrollbar-thin pr-2">
              {roleOrder.map((role) => (
                <div
                  key={role}
                  className="bg-dark-bg/50 rounded-lg p-4 border border-dark-border/10"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getRoleColor(role)}`}>
                      {roleNames[role]}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {rolePermissions[role].map((perm, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 text-xs text-dark-muted"
                      >
                        <span className="text-teal-400">
                          {getPermissionIcon(perm)}
                        </span>
                        <span>{getPermissionLabel(perm)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'thresholds' && (
        <div className="card-base p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-teal-400" />
              系统阈值配置
            </h3>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 bg-dark-bg border border-dark-border/30 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
            >
              <option value="all">全部类别</option>
              <option value="energy">能源</option>
              <option value="carbon">碳管理</option>
              <option value="alert">告警</option>
              <option value="scheduling">调度</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-border/20">
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">名称</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">类别</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">键</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">值</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">单位</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">描述</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">更新时间</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-muted">操作</th>
                </tr>
              </thead>
              <tbody>
                {paginatedThresholds.map((threshold) => {
                  const categoryInfo = getCategoryBadge(threshold.category);
                  return (
                    <tr
                      key={threshold.id}
                      className="border-b border-dark-border/10 hover:bg-dark-bg/50 transition-colors"
                    >
                      <td className="py-4 px-4 text-sm text-white font-medium">{threshold.name}</td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${categoryInfo.class}`}>
                          {categoryInfo.label}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-sm text-dark-muted font-mono">{threshold.key}</td>
                      <td className="py-4 px-4">
                        <span className="text-lg font-bold text-teal-400">{threshold.value}</span>
                      </td>
                      <td className="py-4 px-4 text-sm text-dark-muted">{threshold.unit}</td>
                      <td className="py-4 px-4 text-sm text-dark-muted">{threshold.description}</td>
                      <td className="py-4 px-4 text-sm text-dark-muted">
                        {new Date(threshold.updatedAt).toLocaleDateString('zh-CN')}
                      </td>
                      <td className="py-4 px-4">
                        <button
                          onClick={() => handleEditThreshold(threshold)}
                          className="p-1.5 rounded-lg text-dark-muted hover:text-teal-400 hover:bg-teal-500/10 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-border/20">
            <span className="text-sm text-dark-muted">
              共 {filteredThresholds.length} 条记录
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setThresholdPage(p => Math.max(1, p - 1))}
                disabled={thresholdPage === 1}
                className="p-1.5 rounded-lg border border-dark-border/30 text-dark-muted hover:text-white hover:bg-dark-bg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-white">
                {thresholdPage} / {totalThresholdPages || 1}
              </span>
              <button
                onClick={() => setThresholdPage(p => Math.min(totalThresholdPages, p + 1))}
                disabled={thresholdPage >= totalThresholdPages}
                className="p-1.5 rounded-lg border border-dark-border/30 text-dark-muted hover:text-white hover:bg-dark-bg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {showUserModal && editingUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-dark-card rounded-xl p-6 w-full max-w-md border border-dark-border/30 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-white">编辑用户信息</h3>
              <button
                onClick={() => setShowUserModal(false)}
                className="text-dark-muted hover:text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3 bg-dark-bg/50 rounded-lg p-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-500 to-primary-500 flex items-center justify-center text-white text-lg font-medium">
                  {editingUser.name.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-white">{editingUser.username}</p>
                  <p className="text-xs text-dark-muted">创建于 {new Date(editingUser.createdAt).toLocaleDateString('zh-CN')}</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-muted mb-1.5">
                  <UserIcon className="w-3.5 h-3.5 inline mr-1.5" />
                  姓名
                </label>
                <input
                  type="text"
                  value={editForm.name || ''}
                  onChange={(e) => setEditForm(f => ({ ...f, name: e.target.value }))}
                  className="input-base"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-muted mb-1.5">
                  <Mail className="w-3.5 h-3.5 inline mr-1.5" />
                  邮箱
                </label>
                <input
                  type="email"
                  value={editForm.email || ''}
                  onChange={(e) => setEditForm(f => ({ ...f, email: e.target.value }))}
                  className="input-base"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-muted mb-1.5">
                  <Phone className="w-3.5 h-3.5 inline mr-1.5" />
                  电话
                </label>
                <input
                  type="tel"
                  value={editForm.phone || ''}
                  onChange={(e) => setEditForm(f => ({ ...f, phone: e.target.value }))}
                  className="input-base"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-muted mb-1.5">
                  <Shield className="w-3.5 h-3.5 inline mr-1.5" />
                  角色
                </label>
                <select
                  value={editForm.role || editingUser.role}
                  onChange={(e) => setEditForm(f => ({ ...f, role: e.target.value as UserRole }))}
                  className="input-base"
                >
                  {Object.entries(roleNames).map(([key, name]) => (
                    <option key={key} value={key}>{name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-muted mb-1.5">
                  状态
                </label>
                <select
                  value={editForm.status || editingUser.status}
                  onChange={(e) => setEditForm(f => ({ ...f, status: e.target.value as 'active' | 'inactive' }))}
                  className="input-base"
                >
                  <option value="active">启用</option>
                  <option value="inactive">禁用</option>
                </select>
              </div>

              <div className="bg-warning-500/10 border border-warning-500/20 rounded-lg p-3">
                <p className="text-sm text-warning-400">
                  <AlertCircle className="w-4 h-4 inline mr-1.5" />
                  修改角色将影响用户的系统访问权限
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowUserModal(false)}
                  className="flex-1 btn-secondary"
                >
                  取消
                </button>
                <button
                  onClick={handleSaveUser}
                  className="flex-1 btn-primary flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  保存
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showThresholdModal && editingThreshold && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-dark-card rounded-xl p-6 w-full max-w-md border border-dark-border/30 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-white">编辑阈值</h3>
              <button
                onClick={() => setShowThresholdModal(false)}
                className="text-dark-muted hover:text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="bg-dark-bg/50 rounded-lg p-4">
                <p className="font-medium text-white">{editingThreshold.name}</p>
                <p className="text-sm text-dark-muted mt-1">{editingThreshold.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-dark-bg/50 rounded-lg p-3">
                  <p className="text-dark-muted text-xs">类别</p>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${getCategoryBadge(editingThreshold.category).class}`}>
                    {getCategoryBadge(editingThreshold.category).label}
                  </span>
                </div>
                <div className="bg-dark-bg/50 rounded-lg p-3">
                  <p className="text-dark-muted text-xs">单位</p>
                  <p className="text-white font-medium">{editingThreshold.unit}</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-muted mb-1.5">
                  阈值设置
                </label>
                <input
                  type="number"
                  value={thresholdValue}
                  onChange={(e) => setThresholdValue(Number(e.target.value))}
                  className="input-base text-lg font-bold text-teal-400"
                />
              </div>

              <div className="bg-teal-500/10 border border-teal-500/20 rounded-lg p-3">
                <p className="text-sm text-teal-400">
                  <AlertCircle className="w-4 h-4 inline mr-1.5" />
                  修改阈值将影响系统告警和调度策略，请谨慎操作
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowThresholdModal(false)}
                  className="flex-1 btn-secondary"
                >
                  取消
                </button>
                <button
                  onClick={handleSaveThreshold}
                  className="flex-1 btn-primary flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  保存
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
