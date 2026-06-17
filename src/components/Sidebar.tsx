import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Sun,
  Battery,
  Zap,
  Building2,
  Leaf,
  Wrench,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { roleNames } from '../../shared/types';

const menuItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: '首页大屏', permission: null },
  { path: '/solar', icon: Sun, label: '光伏发电', permission: 'solar:view' },
  { path: '/storage', icon: Battery, label: '储能调度', permission: 'storage:view' },
  { path: '/charging', icon: Zap, label: '充电桩', permission: 'charging:view' },
  { path: '/building', icon: Building2, label: '楼宇用能', permission: 'building:view' },
  { path: '/carbon', icon: Leaf, label: '碳排放', permission: 'carbon:view' },
  { path: '/retrofit', icon: Wrench, label: '节能改造', permission: 'retrofit:view' },
  { path: '/demand', icon: Bell, label: '需方响应', permission: 'demand:view' },
  { path: '/system', icon: Settings, label: '系统管理', permission: 'threshold:view' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { user, hasPermission } = useAuthStore();

  const filteredMenuItems = menuItems.filter(
    (item) => !item.permission || hasPermission(item.permission)
  );

  return (
    <div
      className={`h-screen bg-dark-card border-r border-dark-border/10 flex flex-col transition-all duration-300 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-dark-border/10">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-forest-400 to-primary-500 flex items-center justify-center">
              <Leaf className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-white">低碳园区</h1>
              <p className="text-xs text-dark-muted">智慧能源平台</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-full flex justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-forest-400 to-primary-500 flex items-center justify-center">
              <Leaf className="w-6 h-6 text-white" />
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-dark-border/10 transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4 text-dark-muted" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-dark-muted" />
          )}
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin">
        {filteredMenuItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                isActive
                  ? 'bg-gradient-to-r from-primary-500/20 to-forest-500/10 text-teal-400 shadow-inner'
                  : 'text-dark-muted hover:text-white hover:bg-dark-border/5'
              }`}
            >
              <Icon
                className={`w-5 h-5 flex-shrink-0 transition-colors ${
                  isActive ? 'text-teal-400' : 'group-hover:text-teal-400'
                }`}
              />
              {!collapsed && <span className="font-medium text-sm">{item.label}</span>}
              {isActive && !collapsed && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {user && (
        <div className="p-3 border-t border-dark-border/10">
          <div
            className={`flex items-center gap-3 p-3 rounded-xl bg-gradient-to-br from-dark-bg to-dark-card ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-forest-500 flex items-center justify-center text-white font-bold flex-shrink-0">
              {user.name.charAt(0)}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{user.name}</p>
                <p className="text-xs text-dark-muted truncate">
                  {roleNames[user.role]}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
