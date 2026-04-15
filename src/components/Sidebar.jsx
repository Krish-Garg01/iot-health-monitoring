import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/dashboard', label: 'Live Dashboard', icon: '📊' },
    { path: '/analytics', label: 'Analytics', icon: '📈' },
    { path: '/settings', label: 'Settings', icon: '⚙️' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className={`fixed left-0 top-0 h-full bg-slate-900 border-r border-slate-700 transition-all duration-300 ${isOpen ? 'w-64' : 'w-20'} z-40`}>
      {/* Header */}
      <div className="p-4 border-b border-slate-700 flex items-center justify-between">
        {isOpen && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">❤️</span>
            </div>
            <div>
              <p className="text-white font-bold text-sm">HealthAI</p>
              <p className="text-slate-400 text-xs">Monitor</p>
            </div>
          </div>
        )}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1 hover:bg-slate-800 rounded-lg transition"
        >
          {isOpen ? '<<' : '>>'}
        </button>
      </div>

      {/* Navigation */}
      <nav className="py-6 flex flex-col gap-2 px-3">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              isActive(item.path)
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            {isOpen && <span className="text-sm font-medium">{item.label}</span>}
          </Link>
        ))}
      </nav>

      {/* Status Card */}
      {isOpen && (
        <div className="absolute bottom-6 left-3 right-3 bg-slate-800 border border-slate-700 rounded-lg p-4">
          <p className="text-slate-400 text-xs font-semibold mb-2">System Status</p>
          <p className="text-cyan-400 font-bold text-sm">🟢 Active</p>
          <p className="text-slate-400 text-xs mt-2">Monitoring System Ready</p>
          <div className="mt-3 flex gap-1">
            <div className="w-full h-1 bg-green-500 rounded-full"></div>
            <div className="w-full h-1 bg-green-500 rounded-full"></div>
            <div className="w-full h-1 bg-green-500 rounded-full"></div>
          </div>
        </div>
      )}
    </div>
  );
}
