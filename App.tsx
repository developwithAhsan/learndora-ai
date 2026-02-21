
import React, { useState, useEffect } from 'react';
import { User, PDFDocument, BookNotes } from './types.ts';
import { storageService } from './services/storage.ts';
import { authService } from './services/authService.ts';
import Auth from './components/Auth.tsx';
import LandingPage from './components/LandingPage.tsx';
import Dashboard from './components/Dashboard.tsx';
import Library from './components/Library.tsx';
import AIChat from './components/AIChat.tsx';
import Settings from './components/Settings.tsx';
import Sidebar from './components/Sidebar.tsx';
import QuizView from './components/QuizView.tsx';
import SummaryModal from './components/SummaryModal.tsx';
import PhotoSolver from './components/PhotoSolver.tsx';
import NotesGenerator from './components/NotesGenerator.tsx';
import PrivacyConsent from './components/PrivacyConsent.tsx';
import FocusZone from './components/FocusZone.tsx';
import Footer from './components/Footer.tsx';
import { PrivacyPage, TermsPage, FAQPage } from './components/InfoPages.tsx';
import { Menu, X, ArrowLeft } from 'lucide-react';

export type Page = 'landing' | 'dashboard' | 'library' | 'chat' | 'settings' | 'quiz' | 'solver' | 'notes' | 'privacy' | 'terms' | 'faq' | 'focus';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [docs, setDocs] = useState<PDFDocument[]>([]);
  const [allNotes, setAllNotes] = useState<BookNotes[]>([]);
  const [selectedNotesId, setSelectedNotesId] = useState<string | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => 
    localStorage.getItem('theme') === 'dark' || 
    (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );
  
  const [summaryDocId, setSummaryDocId] = useState<string | null>(null);
  const [quizDocId, setQuizDocId] = useState<string | null>(null);

  useEffect(() => {
    const accepted = localStorage.getItem('learndora_privacy_accepted');
    if (!accepted) setShowPrivacy(true);

    const session = authService.getSession();
    if (session) {
      setUser(session.user);
      loadUserData(session.user.id);
    }
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const loadUserData = async (userId: string) => {
    const [userDocs, userNotes] = await Promise.all([
      storageService.getPDFs(userId),
      storageService.getBookNotes(userId)
    ]);
    setDocs(userDocs);
    setAllNotes(userNotes);
  };

  const handleAuthSuccess = (u: User) => {
    setUser(u);
    loadUserData(u.id);
    setIsAuthOpen(false);
    setActivePage('dashboard');
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setDocs([]);
    setAllNotes([]);
    setActivePage('landing');
  };

  const refreshData = () => {
    if (user) loadUserData(user.id);
  };

  const closeSidebar = () => setIsSidebarOpen(false);

  // Helper to render informational pages
  const renderInfoPage = () => {
    switch (activePage) {
      case 'privacy': return <PrivacyPage />;
      case 'terms': return <TermsPage />;
      case 'faq': return <FAQPage />;
      default: return null;
    }
  };

  // Logic for unauthenticated users
  if (!user) {
    const isViewingInfo = ['privacy', 'terms', 'faq'].includes(activePage);

    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 overflow-x-hidden">
        {isViewingInfo ? (
          <div className="flex flex-col min-h-screen">
            <header className="px-8 py-6 border-b border-slate-100 dark:border-slate-900 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
              <div className="max-w-7xl mx-auto flex justify-between items-center">
                <button onClick={() => setActivePage('landing')} className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-bold hover:text-indigo-600 transition-colors">
                  <ArrowLeft className="w-4 h-4" /> Back to Home
                </button>
                <button 
                  onClick={() => setIsAuthOpen(true)}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm font-black hover:bg-indigo-700 transition-all"
                >
                  Sign In
                </button>
              </div>
            </header>
            <div className="flex-1">
              {renderInfoPage()}
            </div>
            <Footer onNavigate={setActivePage} />
          </div>
        ) : (
          <LandingPage onGetStarted={() => setIsAuthOpen(true)} onNavigate={setActivePage} />
        )}

        {isAuthOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
            <div className="w-full max-w-xl animate-in zoom-in duration-300">
              <Auth onAuthSuccess={handleAuthSuccess} onClose={() => setIsAuthOpen(false)} />
            </div>
          </div>
        )}
        {showPrivacy && <PrivacyConsent onAccept={() => setShowPrivacy(false)} onNavigate={setActivePage} />}
      </div>
    );
  }

  const activeDocForQuiz = quizDocId ? docs.find(d => d.id === quizDocId) : null;
  const activeDocForSummary = summaryDocId ? docs.find(d => d.id === summaryDocId) : null;
  const activeDocForNotes = selectedDocId ? docs.find(d => d.id === selectedDocId) : null;
  const activeExistingNotes = selectedNotesId ? allNotes.find(n => n.id === selectedNotesId) : null;

  const renderContent = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard user={user} docs={docs} onSelectDoc={(id) => { setSelectedDocId(id); setActivePage('chat'); }} onUploadSuccess={refreshData} onStartQuiz={(id) => { setQuizDocId(id); setActivePage('quiz'); }} onShowSummary={(id) => setSummaryDocId(id)} onGoToSolver={() => setActivePage('solver')} onGenerateNotes={(id) => { setSelectedDocId(id); setActivePage('notes'); }} />;
      case 'library':
        return <Library docs={docs} onDelete={refreshData} onChat={(id) => { setSelectedDocId(id); setActivePage('chat'); }} onGenerateNotes={(id) => { setSelectedDocId(id); setActivePage('notes'); }} />;
      case 'chat':
        return <AIChat docs={docs} selectedDocId={selectedDocId} onSelectDoc={setSelectedDocId} user={user} />;
      case 'solver':
        return <PhotoSolver user={user} onRefreshHistory={refreshData} />;
      case 'focus':
        return <FocusZone />;
      case 'notes':
        return <NotesGenerator user={user} doc={activeDocForNotes || null} existingNotes={activeExistingNotes || null} onBack={() => setActivePage('dashboard')} onSave={refreshData} />;
      case 'settings':
        return <Settings user={user} docs={docs} notes={allNotes} onUpdateUser={setUser} onDeleteDoc={refreshData} onDeleteNotes={refreshData} onViewNotes={(id) => { setSelectedNotesId(id); setActivePage('notes'); }} />;
      case 'quiz':
        return activeDocForQuiz ? <QuizView doc={activeDocForQuiz} onClose={() => setActivePage('dashboard')} /> : null;
      case 'privacy':
      case 'terms':
      case 'faq':
        return renderInfoPage();
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden relative">
      <div className={`fixed inset-0 z-40 lg:relative lg:z-auto transition-all duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className={`absolute inset-0 bg-slate-900/60 backdrop-blur-sm lg:hidden transition-opacity ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={closeSidebar} />
        <Sidebar 
          activePage={activePage} 
          setActivePage={(p) => {
            setActivePage(p);
            if (p !== 'chat' && p !== 'notes') setSelectedDocId(null);
            setQuizDocId(null);
            setSelectedNotesId(null);
            closeSidebar();
          }} 
          onLogout={handleLogout}
          user={user}
          isDarkMode={isDarkMode}
          toggleTheme={toggleTheme}
        />
      </div>
      
      <main className="flex-1 flex flex-col overflow-hidden relative w-full">
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md flex items-center justify-between px-4 sm:px-8 z-30">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg lg:hidden transition-colors"
            >
              <Menu className="w-6 h-6 text-slate-600 dark:text-slate-300" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-white capitalize truncate max-w-[150px] sm:max-w-none">
              {activePage === 'solver' ? 'AI Photo Solver' : 
               activePage === 'notes' ? (activeExistingNotes ? `Study Guide: ${activeExistingNotes.bookTitle}` : 'Generating Book Notes') :
               activePage === 'quiz' && activeDocForQuiz ? `Quiz: ${activeDocForQuiz.name}` : 
               activePage === 'chat' ? (selectedDocId ? `Chat: ${docs.find(d => d.id === selectedDocId)?.name}` : 'AI Chat') :
               activePage === 'focus' ? 'Focus Zone' :
               activePage}
            </h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="text-xs sm:text-sm font-medium text-slate-500 hidden md:inline">{user.email}</span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-violet-600 overflow-hidden flex items-center justify-center text-white text-xs sm:text-sm font-bold shadow-lg shadow-violet-200 dark:shadow-none">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                user.name[0].toUpperCase()
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto no-scrollbar scroll-smooth flex flex-col">
          <div className="flex-1">
            {renderContent()}
          </div>
        </div>
      </main>

      {activeDocForSummary && (
        <SummaryModal doc={activeDocForSummary} onClose={() => setSummaryDocId(null)} />
      )}
    </div>
  );
};

export default App;
