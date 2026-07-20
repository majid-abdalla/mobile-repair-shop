import { Link } from 'react-router-dom';
import { ClipboardList, CreditCard, User, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const cards = [
  {
    title: 'Repairs',
    description: 'Track and manage ongoing phone repair requests',
    icon: ClipboardList,
    bg: 'bg-teal-50',
    text: 'text-teal-600',
    link: '/dashboard/repairs',
  },
  {
    title: 'Payments',
    description: 'View and manage repair payments and billing',
    icon: CreditCard,
    bg: 'bg-cyan-50',
    text: 'text-cyan-600',
    link: '/dashboard/payments',
  },
  {
    title: 'Profile',
    description: 'Manage your account and update your password',
    icon: User,
    bg: 'bg-violet-50',
    text: 'text-violet-600',
    link: '/dashboard/profile',
  },
];

export default function DashboardHome() {
  const { user } = useAuth();

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-2 text-teal-600 text-sm font-medium mb-2">
          <Sparkles className="w-4 h-4" />
          Dashboard
        </div>
        <h1 className="text-3xl font-bold text-slate-800">
          Welcome back, {user?.firstName}! 👋
        </h1>
        <p className="text-slate-500 mt-2">
          Here's an overview of your Mobile Repair dashboard. Ready to get started?
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-teal-500 to-cyan-600 rounded-2xl p-6 text-white shadow-xl shadow-teal-500/20">
          <p className="text-teal-100 text-sm font-medium">Your Role</p>
          <p className="text-3xl font-bold mt-1">{user?.role}</p>
          <p className="text-teal-100 text-sm mt-2">Account status: Active</p>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Email</p>
          <p className="text-lg font-semibold text-slate-800 mt-1 truncate">{user?.email}</p>
          <p className="text-slate-400 text-sm mt-2">Primary contact</p>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Quick Action</p>
          <Link
            to="/dashboard/profile"
            className="inline-flex items-center gap-2 mt-2 text-teal-600 font-semibold hover:text-teal-700 transition-colors"
          >
            View Profile <ArrowRight className="w-4 h-4" />
          </Link>
          <p className="text-slate-400 text-sm mt-2">Update your details</p>
        </div>
      </div>

      <h2 className="text-lg font-semibold text-slate-800 mb-4">Quick Access</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map(({ title, description, icon: Icon, bg, text, link }) => {
          const content = (
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all duration-300 group cursor-pointer h-full">
              <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <Icon className={`w-6 h-6 ${text}`} />
              </div>
              <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
              <p className="text-slate-500 text-sm mt-1">{description}</p>
              <div className="flex items-center gap-1 mt-4 text-sm font-medium text-teal-600 opacity-0 group-hover:opacity-100 transition-opacity">
                Learn more <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          );

          return link ? (
            <Link key={title} to={link}>{content}</Link>
          ) : (
            <div key={title}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}
