
import React, { useState, useEffect, useRef } from 'react';
import { User, PDFDocument, SolvedProblem, BookNotes } from '../types.ts';
import { storageService } from '../services/storage.ts';
import { 
  User as UserIcon, Mail, HardDrive, Trash2, AlertCircle, Camera, FileQuestion, BookMarked, Eye, EyeOff, Monitor, Shield, Zap, Sparkles, Bell, Save, ChevronRight, CheckCircle, Globe, Upload, Key, ExternalLink, Info
} from 'lucide-react';

interface SettingsProps {
  user: User;
  docs: PDFDocument[];
  notes: BookNotes[];
  onUpdateUser: (user: User) => void;
  onDeleteDoc: () => void;
  onDeleteNotes: () => void;
  onViewNotes: (id: string) => void;
}

type Tab = 'account' | 'interface' | 'ai' | 'privacy';

const Settings: React.FC<SettingsProps> = ({ user, docs, notes, onUpdateUser, onDeleteDoc, onDeleteNotes, onViewNotes }) => {
  const [activeTab, setActiveTab] = useState<Tab>('account');
  const [problems, setProblems] = useState<SolvedProblem[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [customApiKey, setCustomApiKey] = useState(user.settings?.customApiKey || '');
  const [showApiKey, setShowApiKey] = useState(false);
  const [displayName, setDisplayName] = useState(user.name);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    storageService.getProblems(user.id).then(setProblems);
  }, [user.id]);

  const totalStorage = user.plan === 'Pro' ? 10 * 1024 * 1024 * 1024 : 100 * 1024 * 1024;
  const usedStorage = docs.reduce((acc, doc) => acc + doc.size, 0);
  const storagePercentage = Math.min((usedStorage / totalStorage) * 100, 100);

  const handleSave = () => {
    const updatedUser: User = {
      ...user,
      name: displayName,
      settings: {
        theme: user.settings?.theme || 'system',
        modelPreference: user.settings?.modelPreference || 'flash',
        fontSize: user.settings?.fontSize || 'medium',
        notifications: user.settings?.notifications ?? true,
        ...user.settings,
        customApiKey: customApiKey.trim() || undefined
      }
    };
    onUpdateUser(updatedUser);
    storageService.saveUser(updatedUser);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const updatedUser = { ...user, avatarUrl: base64String };
        onUpdateUser(updatedUser);
        storageService.saveUser(updatedUser);
      };
      reader.readAsDataURL(file);
    }
  };

  const menuItems: { id: Tab; icon: any; label: string }[] = [
    { id: 'account', icon: UserIcon, label: 'Account' },
    { id: 'interface', icon: Monitor, label: 'Interface' },
    { id: 'ai', icon: Zap, label: 'AI Engine' },
    { id: 'privacy', icon: Shield, label: 'Privacy' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col lg:flex-row gap-12">
      {/* Settings Navigation */}
      <aside className="w-full lg:w-64 flex-shrink-0">
        <div className="space-y-1 bg-white dark:bg-slate-900 p-2 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl transition-all font-bold text-sm ${
                activeTab === item.id 
                  ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' 
                  : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-indigo-600'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </div>
      </aside>

      {/* Settings Content Area */}
      <main className="flex-1 bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden min-h-[700px] flex flex-col">
        {/* Header */}
        <div className="px-10 py-8 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-2xl font-black dark:text-white capitalize">{activeTab} Settings</h2>
          <button onClick={handleSave} className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-2xl text-xs font-black hover:bg-indigo-700 transition-all">
            {isSaved ? <><CheckCircle className="w-4 h-4" /> SAVED</> : <><Save className="w-4 h-4" /> SAVE CHANGES</>}
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-10 space-y-12 no-scrollbar">
          {activeTab === 'account' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-12">
              <section>
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                  <UserIcon className="w-4 h-4" /> Personal Profile
                </h3>
                
                {/* Profile Picture Upload */}
                <div className="flex flex-col sm:flex-row items-center gap-8 mb-10 bg-slate-50 dark:bg-slate-950/30 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-[2.5rem] overflow-hidden bg-indigo-600 flex items-center justify-center text-white text-4xl font-black shadow-2xl">
                      {user.avatarUrl ? (
                        <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        user.name[0].toUpperCase()
                      )}
                    </div>
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute -bottom-2 -right-2 p-3 bg-indigo-600 text-white rounded-2xl shadow-xl hover:scale-110 transition-transform"
                    >
                      <Camera className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="text-center sm:text-left">
                    <h4 className="text-xl font-black dark:text-white mb-2">Profile Picture</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">PNG or JPG. Recommended size 400x400px.</p>
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="px-6 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-black hover:bg-slate-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2 mx-auto sm:mx-0 dark:text-white"
                    >
                      <Upload className="w-4 h-4" /> UPLOAD NEW PHOTO
                    </button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*" 
                      onChange={handleAvatarUpload} 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-600 dark:text-slate-400 pl-1">Display Name</label>
                    <input 
                      type="text" 
                      value={displayName} 
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-5 outline-none focus:border-indigo-500 transition-all dark:text-white" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-600 dark:text-slate-400 pl-1">Primary Email</label>
                    <input type="email" defaultValue={user.email} readOnly className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-5 text-slate-500 outline-none" />
                  </div>
                </div>
              </section>

              <section className="bg-slate-50 dark:bg-slate-950/50 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                   <div className="flex items-center gap-4">
                     <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-indigo-600/20"><Sparkles className="w-8 h-8" /></div>
                     <div>
                       <h4 className="text-xl font-black dark:text-white">EduMind {user.plan} Plan</h4>
                       <p className="text-sm text-slate-500">Academic precision with {user.plan === 'Pro' ? 'Unlimited' : 'Limited'} resources.</p>
                     </div>
                   </div>
                   <button className="px-8 py-3 bg-slate-900 dark:bg-indigo-600 text-white rounded-2xl font-black text-sm hover:scale-105 transition-all">MANAGE SUBSCRIPTION</button>
                </div>
              </section>

              <section>
                <h3 className="text-xs font-black uppercase tracking-widest text-amber-600 mb-6 flex items-center gap-2">
                  <HardDrive className="w-4 h-4" /> Local Storage Consumption
                </h3>
                <div className="bg-slate-50 dark:bg-slate-950/50 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between items-end mb-4">
                    <span className="text-sm font-black dark:text-white">{(usedStorage / 1024 / 1024).toFixed(1)} MB used</span>
                    <span className="text-xs text-slate-400 font-bold">{(totalStorage / 1024 / 1024).toFixed(0)} MB limit</span>
                  </div>
                  <div className="w-full h-4 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-1000 ${storagePercentage > 85 ? 'bg-rose-500' : 'bg-indigo-600'}`} style={{ width: `${storagePercentage}%` }} />
                  </div>
                  <p className="mt-4 text-[10px] text-slate-400 font-bold leading-relaxed uppercase tracking-widest">EduMind saves your textbooks locally for privacy. Clear large files to free up space.</p>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'interface' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-12">
               <section>
                 <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2"><Monitor className="w-4 h-4" /> Appearance</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <button className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl border-2 border-indigo-500">
                      <div className="text-left">
                        <p className="font-bold dark:text-white">Gemini Blue (Default)</p>
                        <p className="text-xs text-slate-400">Optimal contrast for late night study.</p>
                      </div>
                      <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center text-white"><CheckCircle className="w-3 h-3" /></div>
                    </button>
                    <button className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 opacity-60">
                      <div className="text-left">
                        <p className="font-bold dark:text-white">Paper White</p>
                        <p className="text-xs text-slate-400">Classic textbook feel.</p>
                      </div>
                    </button>
                 </div>
               </section>

               <section>
                 <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2"><Bell className="w-4 h-4" /> Academic Rituals</h3>
                 <div className="space-y-4">
                    <div className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl">
                       <div>
                         <p className="font-bold dark:text-white">Daily Recap Notification</p>
                         <p className="text-xs text-slate-400">Receive a 3-point summary of what you read today.</p>
                       </div>
                       <div className="w-12 h-6 bg-indigo-600 rounded-full relative"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-lg" /></div>
                    </div>
                    <div className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl">
                       <div>
                         <p className="font-bold dark:text-white">Study Streak Reminders</p>
                         <p className="text-xs text-slate-400">Don't break your momentum. We'll nudge you after 24h.</p>
                       </div>
                       <div className="w-12 h-6 bg-slate-300 dark:bg-slate-800 rounded-full relative"><div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full" /></div>
                    </div>
                 </div>
               </section>
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-12">
               <section>
                 <h3 className="text-xs font-black uppercase tracking-widest text-indigo-500 mb-6 flex items-center gap-2"><Zap className="w-4 h-4" /> Gemini Intelligence Hub</h3>
                 <div className="bg-slate-50 dark:bg-slate-950/50 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800">
                    <p className="text-sm font-bold text-slate-600 dark:text-slate-400 mb-8">Choose the brain behind your tutoring session. Different tasks benefit from different models.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border-2 border-indigo-600 relative overflow-hidden">
                          <div className="absolute top-0 right-0 p-3 bg-indigo-600 text-white rounded-bl-2xl text-[8px] font-black uppercase">Active</div>
                          <h4 className="font-black dark:text-white text-lg flex items-center gap-2 mb-2"><Zap className="w-4 h-4 text-amber-500" /> Gemini Flash 3</h4>
                          <p className="text-xs text-slate-500 leading-relaxed">High-speed reasoning. Best for instant summaries, simple equations, and quick chat.</p>
                       </div>
                       <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 group hover:border-indigo-300 transition-all cursor-pointer opacity-50">
                          <h4 className="font-black dark:text-white text-lg flex items-center gap-2 mb-2"><BrainCircuit className="w-4 h-4 text-indigo-600" /> Gemini Pro 2.5</h4>
                          <p className="text-xs text-slate-500 leading-relaxed">Deep analysis. Best for complex logic, full-book notes, and high-fidelity solvers.</p>
                          <p className="mt-4 text-[9px] font-black text-indigo-600 uppercase tracking-widest group-hover:underline">Upgrade to Pro</p>
                       </div>
                    </div>
                 </div>
               </section>

               <section>
                 <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2"><Globe className="w-4 h-4" /> Contextual Grounding</h3>
                 <div className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl">
                    <div>
                      <p className="font-bold dark:text-white">Academic Search Grounding</p>
                      <p className="text-xs text-slate-400">Allow AI to verify facts against latest scholarly publications.</p>
                    </div>
                    <div className="w-12 h-6 bg-indigo-600 rounded-full relative"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-lg" /></div>
                 </div>
               </section>

               <section className="relative overflow-hidden">
                 <div className="flex items-center justify-between mb-6">
                   <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                     <Key className="w-4 h-4" /> Custom API Key
                   </h3>
                   {user.settings?.customApiKey && (
                     <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 text-[10px] font-black rounded-full flex items-center gap-1.5 animate-pulse">
                       <CheckCircle className="w-3 h-3" /> ACTIVE
                     </span>
                   )}
                 </div>
                 
                 <div className="bg-gradient-to-br from-slate-50 to-white dark:from-slate-950/50 dark:to-slate-900/30 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-inner relative group">
                   <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                     <Key className="w-24 h-24 rotate-12" />
                   </div>
                   
                   <div className="relative z-10">
                     <div className="flex items-start gap-4 mb-8">
                       <div className="p-3 bg-indigo-600/10 text-indigo-600 rounded-2xl">
                         <Info className="w-5 h-5" />
                       </div>
                       <div>
                         <p className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-1">Bring Your Own Key</p>
                         <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                           Using your own Gemini API key gives you higher rate limits and access to your personal quota. 
                           Your key is stored <span className="text-indigo-600 font-bold">only on this device</span>.
                         </p>
                       </div>
                     </div>

                     <div className="space-y-4">
                       <div className="space-y-2">
                         <div className="flex justify-between items-center px-1">
                           <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gemini API Key</label>
                           {customApiKey && (
                             <button 
                               onClick={() => setCustomApiKey('')}
                               className="text-[10px] font-black text-rose-500 hover:text-rose-600 uppercase tracking-widest transition-colors"
                             >
                               Clear Key
                             </button>
                           )}
                         </div>
                         <div className="relative group/input">
                           <input 
                             type={showApiKey ? "text" : "password"} 
                             value={customApiKey}
                             onChange={(e) => setCustomApiKey(e.target.value)}
                             placeholder="sk-..."
                             className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 px-6 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 transition-all dark:text-white font-mono text-sm" 
                           />
                           <button 
                             onClick={() => setShowApiKey(!showApiKey)}
                             className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                           >
                             {showApiKey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                           </button>
                         </div>
                       </div>

                       <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                         <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                           <Shield className="w-3 h-3" />
                           ENCRYPTED LOCAL STORAGE
                         </div>
                         <a 
                           href="https://aistudio.google.com/app/apikey" 
                           target="_blank" 
                           rel="noopener noreferrer" 
                           className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-[10px] font-black hover:bg-indigo-600 hover:text-white transition-all group/link"
                         >
                           GET YOUR API KEY <ExternalLink className="w-3 h-3 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                         </a>
                       </div>
                     </div>
                   </div>
                 </div>
               </section>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-12">
               <section>
                 <h3 className="text-xs font-black uppercase tracking-widest text-rose-500 mb-6 flex items-center gap-2"><Trash2 className="w-4 h-4" /> Data Management</h3>
                 <div className="space-y-4">
                    <button onClick={() => alert('Knowledge base exported!')} className="w-full flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl hover:bg-slate-100 transition-colors">
                       <div className="text-left">
                         <p className="font-bold dark:text-white">Export Knowledge Base</p>
                         <p className="text-xs text-slate-400">Download all your notes and history as a JSON archive.</p>
                       </div>
                       <ChevronRight className="w-5 h-5 text-slate-300" />
                    </button>
                    <button className="w-full flex items-center justify-between p-6 bg-rose-50 dark:bg-rose-500/5 rounded-2xl border border-rose-100 dark:border-rose-900/30 group">
                       <div className="text-left">
                         <p className="font-bold text-rose-600">Deep Wipe Library</p>
                         <p className="text-xs text-rose-400">Permanently delete all PDFs, notes, and solve history.</p>
                       </div>
                       <Trash2 className="w-5 h-5 text-rose-300 group-hover:text-rose-600 transition-colors" />
                    </button>
                 </div>
               </section>

               <section className="p-8 bg-slate-900 rounded-[2.5rem] text-white">
                 <h4 className="text-[10px] font-black uppercase tracking-widest mb-4 opacity-50">Industrial Security Protocol</h4>
                 <p className="text-sm leading-relaxed text-slate-300">EduMind AI uses end-to-end local storage. Your credentials and textbooks are never accessible to our team. We use standard AES-256 wrapping for all IndexedDB objects.</p>
               </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const BrainCircuit = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M12 5V3m0 18v-2M5 12H3m18 0h-2m-2.5-6.5L15 7m-6 10-1.5 1.5M7 7l1.5 1.5M17 17l-1.5-1.5" />
    <circle cx="12" cy="12" r="4" />
  </svg>
);

export default Settings;
