import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Users,
  LogOut,
  Smartphone,
  ChevronLeft,
  ChevronRight,
  Tag,
  Layers,
  UserCircle,
  Wrench,
  CreditCard,
  BarChart2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/dashboard/profile', icon: User, label: 'Profile' },
  { to: '/dashboard/device-brands', icon: Tag, label: 'Device Brands', adminOnly: true },
  { to: '/dashboard/device-models', icon: Layers, label: 'Device Models', adminOnly: true },
  { to: '/dashboard/customers', icon: UserCircle, label: 'Customers', adminOnly: true },
  { to: '/dashboard/repairs', icon: Wrench, label: 'Repairs' },
  { to: '/dashboard/users', icon: Users, label: 'All Users', adminOnly: true },
  { to: '/dashboard/payments', icon: CreditCard, label: 'Payments', adminOnly: true },
  { to: '/dashboard/reports', icon: BarChart2, label: 'Reports', adminOnly: true },
];

export default function Sidebar({ collapsed, onToggle }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
      isActive
        ? 'bg-teal-500/20 text-teal-300 shadow-lg shadow-teal-500/10'
        : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`;

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-r border-white/5 flex flex-col transition-all duration-300 z-40 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="flex items-center gap-3 px-5 py-6 border-b border-white/5">
        <div className="p-2.5 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-xl shrink-0">
          <Smartphone className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">Mobile Repair</h1>
            <p className="text-xs text-slate-500">Dashboard</p>
          </div>
        )}
      </div>

      {!collapsed && user && (
        <div className="mx-4 mt-6 p-4 rounded-2xl bg-white/5 border border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
              {user.firstName?.charAt(0)?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user.firstName}</p>
              <p className="text-xs text-slate-400 truncate">{user.role}</p>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        {navItems
          .filter(({ adminOnly }) => !adminOnly || isAdmin)
          .map(({ to, icon: Icon, label, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              <Icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span className="text-sm font-medium">{label}</span>}
            </NavLink>
          ))}

      </nav>

      <div className="p-3 border-t border-white/5 space-y-1">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {!collapsed && <span className="text-sm font-medium">Logout</span>}
        </button>

        <button
          onClick={onToggle}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl w-full text-slate-500 hover:bg-white/5 hover:text-slate-300 transition-all duration-200"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          {!collapsed && <span className="text-xs">Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
