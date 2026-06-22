import { NavLink } from 'react-router-dom';
import {
  User,
  Users,
  Calendar,
  Flame,
  NotebookPen,
  Shield,
  Globe2,
} from 'lucide-react';
import { useAppStore } from '../store';
import { LANGUAGES } from '../types';

const navItems = [
  { path: '/profile', label: '用户档案', icon: User },
  { path: '/match', label: '匹配中心', icon: Users },
  { path: '/booking', label: '会话预约', icon: Calendar },
  { path: '/checkin', label: '学习打卡', icon: Flame },
  { path: '/notes', label: '纠错笔记', icon: NotebookPen },
  { path: '/safety', label: '安全中心', icon: Shield },
];

export function Sidebar() {
  const currentUser = useAppStore((s) => s.currentUser);
  const nativeLang = LANGUAGES.find((l) => l.code === currentUser.nativeLanguage);
  const learningLang = LANGUAGES.find((l) => l.code === currentUser.learningLanguage);

  return (
    <aside className="w-64 h-screen bg-white border-r border-cream-200 flex flex-col fixed left-0 top-0 shadow-soft">
      <div className="p-6 border-b border-cream-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-navy-500 to-coral-400 flex items-center justify-center text-white">
            <Globe2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold text-navy-600">LinguaLink</h1>
            <p className="text-xs text-navy-400">语言交换社区</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 border-b border-cream-200">
        <div className="flex items-center gap-3">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-11 h-11 rounded-full border-2 border-mint-300"
          />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-navy-700 truncate">{currentUser.name}</p>
            <p className="text-xs text-navy-400 truncate">
              {nativeLang?.flag} → {learningLang?.flag} {currentUser.level}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => (isActive ? 'nav-item-active' : 'nav-item')}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-cream-200">
        <div className="text-xs text-navy-400 text-center">
          <p>匹配成功率 92%</p>
          <p className="text-cream-400 mt-1">© 2026 LinguaLink</p>
        </div>
      </div>
    </aside>
  );
}
