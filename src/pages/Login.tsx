import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Leaf, Eye, EyeOff, Lock, User } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const { login, isLoading, error, isAuthenticated, checkAuth } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (isAuthenticated) {
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location.state]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login({ username, password });
    if (success) {
      navigate('/dashboard', { replace: true });
    }
  };

  const testAccounts = [
    { username: 'admin', name: '管理层', role: 'management', password: 'admin123' },
    { username: 'energy_manager', name: '能效主管', role: 'energy_manager', password: 'energy123' },
    { username: 'building_admin', name: '楼宇管理员', role: 'building_admin', password: 'building123' },
    { username: 'charging_op', name: '充电桩运营商', role: 'charging_operator', password: 'charging123' },
    { username: 'employee1', name: '普通员工', role: 'employee', password: 'employee123' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-bg p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-forest-500/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-teal-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md z-10">
        <div className="card-base p-8 animate-fade-in">
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-forest-400 to-primary-500 flex items-center justify-center shadow-lg glow-teal">
              <Leaf className="w-10 h-10 text-white" />
            </div>
            <h1 className="font-display text-3xl font-bold text-white mb-2">
              低碳智慧园区
            </h1>
            <p className="text-dark-muted">综合能源与碳排放管理平台</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-dark-muted mb-2">
                用户名
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input-base pl-10"
                  placeholder="请输入用户名"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-muted mb-2">
                密码
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-base pl-10 pr-10"
                  placeholder="请输入密码"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-muted hover:text-white transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-dark-border/30 bg-dark-bg text-primary-500 focus:ring-primary-400"
                />
                <span className="text-sm text-dark-muted">记住我</span>
              </label>
              <button type="button" className="text-sm text-teal-400 hover:text-teal-300 transition-colors">
                忘记密码？
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-sm text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-3 text-base flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  登录中...
                </>
              ) : (
                '登 录'
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-dark-border/10">
            <p className="text-xs text-dark-muted text-center mb-3">测试账号（点击自动填充）</p>
            <div className="grid grid-cols-2 gap-2">
              {testAccounts.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  onClick={() => {
                    setUsername(acc.username);
                    setPassword(acc.password);
                  }}
                  className="p-2 text-xs bg-dark-bg border border-dark-border/20 rounded-lg text-dark-muted hover:text-white hover:border-primary-400/50 transition-all text-left"
                >
                  <span className="text-white font-medium">{acc.name}</span>
                  <span className="block text-[10px] mt-0.5">{acc.username}</span>
                  <span className="block text-[10px] text-teal-400">密码: {acc.password}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-dark-muted mt-6">
          © 2026 低碳智慧园区能源管理平台 · 版本 1.0.0
        </p>
      </div>
    </div>
  );
}
