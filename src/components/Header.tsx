import { useState, useEffect } from 'react';
import {
  Bell,
  Maximize2,
  Minimize2,
  Download,
  Calendar,
  MapPin,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useDataStore } from '../store/useDataStore';

interface HeaderProps {
  title?: string;
  showFilters?: boolean;
  onExportEnergy?: () => void;
  onExportCarbon?: () => void;
}

export default function Header({
  title = '园区能源全景监控',
  showFilters = true,
  onExportEnergy,
  onExportCarbon,
}: HeaderProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState('全部区域');
  const [showRegionDropdown, setShowRegionDropdown] = useState(false);
  const [selectedDate, setSelectedDate] = useState('今天');
  const [showDateDropdown, setShowDateDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const { user, logout, hasPermission } = useAuthStore();
  const { energyAlerts } = useDataStore();

  const regions = ['全部区域', '东区', '西区', '南区', '北区'];
  const dateRanges = ['今天', '昨天', '近7天', '近30天', '本月', '上月', '本季度'];

  const unreadAlerts = energyAlerts.filter((a) => a.status === 'open').length;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      weekday: 'short',
    });
  };

  return (
    <header className="h-16 bg-dark-card border-b border-dark-border/10 flex items-center justify-between px-6">
      <div className="flex items-center gap-6">
        <div>
          <h2 className="font-display text-xl font-bold text-white">{title}</h2>
          <p className="text-xs text-dark-muted">
            实时数据 · 每5秒自动刷新
          </p>
        </div>

        {showFilters && (
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setShowRegionDropdown(!showRegionDropdown)}
                className="flex items-center gap-2 px-3 py-1.5 bg-dark-bg border border-dark-border/20 rounded-lg text-sm text-dark-muted hover:text-white hover:border-primary-400/50 transition-colors"
              >
                <MapPin className="w-4 h-4" />
                {selectedRegion}
                <ChevronDown className="w-3 h-3" />
              </button>
              {showRegionDropdown && (
                <div className="absolute top-full left-0 mt-1 w-32 bg-dark-card border border-dark-border/20 rounded-lg shadow-lg overflow-hidden z-50 animate-slide-down">
                  {regions.map((r) => (
                    <button
                      key={r}
                      onClick={() => {
                        setSelectedRegion(r);
                        setShowRegionDropdown(false);
                      }}
                      className={`w-full px-3 py-2 text-sm text-left hover:bg-dark-border/10 transition-colors ${
                        selectedRegion === r ? 'text-teal-400 bg-teal-400/10' : 'text-dark-muted'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => setShowDateDropdown(!showDateDropdown)}
                className="flex items-center gap-2 px-3 py-1.5 bg-dark-bg border border-dark-border/20 rounded-lg text-sm text-dark-muted hover:text-white hover:border-primary-400/50 transition-colors"
              >
                <Calendar className="w-4 h-4" />
                {selectedDate}
                <ChevronDown className="w-3 h-3" />
              </button>
              {showDateDropdown && (
                <div className="absolute top-full left-0 mt-1 w-32 bg-dark-card border border-dark-border/20 rounded-lg shadow-lg overflow-hidden z-50 animate-slide-down">
                  {dateRanges.map((d) => (
                    <button
                      key={d}
                      onClick={() => {
                        setSelectedDate(d);
                        setShowDateDropdown(false);
                      }}
                      className={`w-full px-3 py-2 text-sm text-left hover:bg-dark-border/10 transition-colors ${
                        selectedDate === d ? 'text-teal-400 bg-teal-400/10' : 'text-dark-muted'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-primary-500/10 to-forest-500/10 rounded-lg border border-primary-400/20">
          <div className="w-2 h-2 rounded-full bg-forest-400 animate-pulse" />
          <span className="text-sm font-mono text-dark-muted">
            {formatTime(currentTime)}
          </span>
        </div>

        {hasPermission('threshold:view') && (
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="p-2 rounded-lg hover:bg-dark-border/10 transition-colors group"
              title="导出报告"
            >
              <Download className="w-5 h-5 text-dark-muted group-hover:text-teal-400 transition-colors" />
            </button>
            {showExportMenu && (
              <div className="absolute top-full right-0 mt-1 w-48 bg-dark-card border border-dark-border/20 rounded-lg shadow-lg overflow-hidden z-50 animate-slide-down">
                <button
                  onClick={() => {
                    onExportEnergy?.();
                    setShowExportMenu(false);
                  }}
                  className="w-full px-4 py-2.5 text-sm text-left hover:bg-dark-border/10 transition-colors text-dark-muted hover:text-white flex items-center gap-2"
                >
                  <Download className="w-4 h-4 text-teal-400" />
                  月度能效分析报告
                </button>
                <button
                  onClick={() => {
                    onExportCarbon?.();
                    setShowExportMenu(false);
                  }}
                  className="w-full px-4 py-2.5 text-sm text-left hover:bg-dark-border/10 transition-colors text-dark-muted hover:text-white flex items-center gap-2"
                >
                  <Download className="w-4 h-4 text-forest-400" />
                  碳资产管理明细
                </button>
              </div>
            )}
          </div>
        )}

        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg hover:bg-dark-border/10 transition-colors relative group"
          >
            <Bell className="w-5 h-5 text-dark-muted group-hover:text-warning-400 transition-colors" />
            {unreadAlerts > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-bounce-slow">
                {unreadAlerts}
              </span>
            )}
          </button>
          {showNotifications && (
            <div className="absolute top-full right-0 mt-1 w-80 max-h-96 bg-dark-card border border-dark-border/20 rounded-lg shadow-lg overflow-hidden z-50 animate-slide-down">
              <div className="p-3 border-b border-dark-border/10">
                <h3 className="font-semibold text-white">告警通知</h3>
                <p className="text-xs text-dark-muted">{unreadAlerts} 条未处理</p>
              </div>
              <div className="overflow-y-auto max-h-72 scrollbar-thin">
                {energyAlerts.slice(0, 5).map((alert) => (
                  <div
                    key={alert.id}
                    className="p-3 border-b border-dark-border/5 hover:bg-dark-border/5 transition-colors"
                  >
                    <div className="flex items-start gap-2">
                      <div
                        className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                          alert.severity === 'critical'
                            ? 'bg-red-500'
                            : alert.severity === 'warning'
                            ? 'bg-warning-500'
                            : 'bg-teal-500'
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">{alert.message}</p>
                        <p className="text-xs text-dark-muted mt-0.5">
                          {new Date(alert.timestamp).toLocaleString('zh-CN')}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={toggleFullscreen}
          className="p-2 rounded-lg hover:bg-dark-border/10 transition-colors group"
          title={isFullscreen ? '退出全屏' : '全屏显示'}
        >
          {isFullscreen ? (
            <Minimize2 className="w-5 h-5 text-dark-muted group-hover:text-teal-400 transition-colors" />
          ) : (
            <Maximize2 className="w-5 h-5 text-dark-muted group-hover:text-teal-400 transition-colors" />
          )}
        </button>

        <div className="h-8 w-px bg-dark-border/20 mx-2" />

        <button
          onClick={logout}
          className="flex items-center gap-2 px-3 py-1.5 text-sm text-dark-muted hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden md:inline">退出</span>
        </button>
      </div>
    </header>
  );
}
