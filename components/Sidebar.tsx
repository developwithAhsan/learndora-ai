
import React from 'react';
import { 
  LayoutDashboard, 
  Library, 
  MessageSquare, 
  Settings, 
  LogOut,
  Compass,
  Sparkles,
  Moon,
  Sun,
  Timer,
  BookOpen
} from 'lucide-react';
import { User } from '../types.ts';

interface SidebarProps {
  activePage: string;
  setActivePage: (page: any) => void;
  onLogout: () => void;
  user: User;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage, onLogout, user, isDarkMode, toggleTheme }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Explorer Map', icon: LayoutDashboard },
    { id: 'library', label: 'Knowledge Vault', icon: Library },
    { id: 'chat', label: 'Learndora AI', icon: MessageSquare },
    { id: 'solver', label: 'Photo Solver', icon: Compass },
    { id: 'focus', label: 'Focus Zone', icon: Timer },
    { id: 'settings', label: 'Configuration', icon: Settings },
  ];

  return (
    <aside className="w-72 lg:w-64 bg-slate-900 dark:bg-slate-950 text-white flex flex-col h-full border-r border-slate-800 transition-all relative z-50">
      <div className="p-6 lg:p-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 lg:w-11 lg:h-11 bg-violet-600 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-900/50 relative overflow-hidden group">
            <BookOpen className="w-5 h-5 lg:w-6 lg:h-6 text-white group-hover:rotate-12 transition-transform" />
            <Sparkles className="absolute -top-1 -right-1 w-3 h-3 text-amber-300 animate-pulse" />
          </div>
          <span className="text-xl font-black tracking-tight bg-gradient-to-r from-white to-violet-300 bg-clip-text text-transparent">Learndora</span>
        </div>
      </div>

      <nav className="flex-1 px-4 mt-4 lg:mt-6 space-y-2 overflow-y-auto no-scrollbar">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActivePage(item.id)}
            className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all relative group ${
              activePage === item.id 
                ? 'bg-violet-600 text-white shadow-xl shadow-violet-900/20' 
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <item.icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${activePage === item.id ? 'text-white' : 'text-slate-400'}`} />
            <span className="font-bold text-sm tracking-wide">{item.label}</span>
            {activePage === item.id && (
              <div className="absolute right-3 w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
            )}
          </button>
        ))}
      </nav>

      <div className="p-6 space-y-4">
        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-5 py-3 bg-slate-800/50 dark:bg-slate-900/50 rounded-2xl border border-slate-700/50 hover:bg-slate-800 transition-colors group"
        >
          <div className="flex items-center gap-3">
            {isDarkMode ? <Moon className="w-4 h-4 text-violet-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{isDarkMode ? 'Dark' : 'Light'}</span>
          </div>
          <div className={`w-8 h-4 rounded-full relative transition-colors ${isDarkMode ? 'bg-violet-600' : 'bg-slate-600'}`}>
             <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${isDarkMode ? 'left-[1.125rem]' : 'left-0.5'}`} />
          </div>
        </button>

        <div className="px-4 py-4 bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl flex items-center gap-3 border border-slate-700/30">
          <div className="w-10 h-10 rounded-xl bg-violet-500 overflow-hidden flex items-center justify-center text-sm font-black text-white shadow-inner flex-shrink-0">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              user.name.substring(0, 2).toUpperCase()
            )}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold truncate text-white">{user.name}</p>
            <p className="text-[10px] text-violet-400 font-black uppercase tracking-tighter">Academic Pro</p>
          </div>
        </div>

        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-5 py-2 text-slate-500 hover:text-rose-400 transition-all font-bold text-sm group"
        >
          <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Exit Vault</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
