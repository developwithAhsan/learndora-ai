
import React from 'react';
import { Compass, Sparkles, Brain, Zap, ShieldCheck, Github, Star, Quote, ArrowRight, PlayCircle } from 'lucide-react';
import { Page } from '../App.tsx';

interface LandingPageProps {
  onGetStarted: () => void;
  onNavigate: (page: Page) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, onNavigate }) => {
  const testimonials = [
    {
      name: "Alex Rivera",
      role: "Medical Student",
      image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150&h=150",
      content: "Learndora turned my 800-page anatomy textbook into interactive flashcards. It literally saved my finals week.",
      rating: 5
    },
    {
      name: "Sarah Chen",
      role: "CS Major",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150",
      content: "The LaTeX support in the Photo Solver is unmatched. I get step-by-step breakdowns instantly with Learndora.",
      rating: 5
    },
    {
      name: "James Wilson",
      role: "Law Student",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150",
      content: "Chatting with my case files makes cross-referencing precedents so much faster. Game changer branding too.",
      rating: 5
    }
  ];

  const trustLogos = ["Stanford", "MIT", "Harvard", "Oxford", "Berkeley"];

  return (
    <div className="w-full bg-white dark:bg-slate-950">
      {/* Navbar - Sticky & Glass on Mobile */}
      <nav className="sticky top-0 z-[100] flex items-center justify-between px-4 sm:px-8 py-4 sm:py-6 max-w-7xl mx-auto bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-900/50">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('landing')}>
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-600/20">
            <Compass className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <span className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">Learndora</span>
        </div>
        <div className="hidden lg:flex items-center gap-8 text-sm font-bold text-slate-400">
          <a href="#features" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">Features</a>
          <button onClick={() => onNavigate('faq')} className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">FAQ</button>
        </div>
        <button 
          onClick={onGetStarted}
          className="bg-violet-600 text-white px-5 sm:px-8 py-2 sm:py-3 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black hover:bg-violet-700 transition-all hover:scale-105 active:scale-95"
        >
          Sign In
        </button>
      </nav>

      {/* Hero Section */}
      <section className="px-6 sm:px-8 pt-12 sm:pt-24 pb-16 sm:pb-20 max-w-7xl mx-auto text-center relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-40 dark:opacity-20 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-48 h-48 sm:w-96 sm:h-96 bg-violet-400 rounded-full blur-[80px] sm:blur-[150px]" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 sm:w-96 sm:h-96 bg-rose-300 rounded-full blur-[80px] sm:blur-[150px]" />
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-400 rounded-full text-[10px] sm:text-xs font-black mb-8 sm:mb-10 tracking-widest uppercase animate-in fade-in slide-in-from-bottom-4 duration-700">
          <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" />
          Navigating knowledge with Gemini 3
        </div>
        
        <h1 className="text-4xl sm:text-6xl md:text-8xl font-black text-slate-900 dark:text-white mb-6 sm:mb-10 leading-[1.1] sm:leading-[0.9] tracking-tight sm:tracking-tighter animate-in fade-in slide-in-from-bottom-6 duration-1000">
          Your compass through <br className="hidden sm:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-rose-500">the gift of learning.</span>
        </h1>
        
        <p className="text-lg sm:text-xl md:text-2xl text-slate-500 dark:text-slate-400 max-w-3xl mx-auto mb-10 sm:mb-14 font-medium leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000">
          Explore complex textbooks with PhD-level AI precision. Map out your curriculum and solve the unsolvable with Learndora.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 animate-in fade-in slide-in-from-bottom-10 duration-1000">
          <button 
            onClick={onGetStarted}
            className="w-full sm:w-auto px-10 py-5 bg-violet-600 text-white rounded-2xl sm:rounded-3xl font-black text-lg sm:text-xl hover:bg-violet-700 transition-all shadow-2xl shadow-violet-600/20 hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-2"
          >
            Start Exploring Free <ArrowRight className="w-5 h-5" />
          </button>
          <button className="w-full sm:w-auto px-10 py-5 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl font-black text-lg sm:text-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center justify-center gap-3">
            <PlayCircle className="w-6 h-6" /> Explore Demo
          </button>
        </div>
      </section>

      {/* Trust Ticker */}
      <section className="py-10 sm:py-16 border-y border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.3em] mb-8 sm:mb-10">Explored by students at</p>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-20 opacity-30 grayscale dark:invert">
            {trustLogos.map((logo, idx) => (
              <span key={idx} className="text-lg sm:text-2xl font-black italic text-slate-900 tracking-tighter">{logo}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 sm:py-32 px-6 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 sm:mb-20">
            <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Academic Navigation Tools.</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto text-base sm:text-lg">Equip yourself with intelligence designed for explorers.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-10">
            {[
              { 
                icon: Brain, 
                title: 'Knowledge Mapping', 
                desc: 'Ask complex questions and see how concepts connect across your library.',
                color: 'text-violet-600',
                bg: 'bg-violet-50 dark:bg-violet-500/10'
              },
              { 
                icon: Zap, 
                title: 'Instant Discovery', 
                desc: 'Locate core themes in chapters instantly with neural-speed summarization.',
                color: 'text-amber-600',
                bg: 'bg-amber-50 dark:bg-amber-500/10'
              },
              { 
                icon: ShieldCheck, 
                title: 'Private Expedition', 
                desc: 'Your discovery history is your own. Encrypted, localized, and secure.',
                color: 'text-emerald-600',
                bg: 'bg-emerald-50 dark:bg-emerald-500/10'
              }
            ].map((f, i) => (
              <div key={i} className="bg-white dark:bg-slate-900 p-8 sm:p-12 rounded-[2.5rem] sm:rounded-[3.5rem] shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-2xl hover:border-violet-200 transition-all">
                <div className={`w-16 h-16 sm:w-20 sm:h-20 ${f.bg} rounded-2xl sm:rounded-3xl flex items-center justify-center mb-8`}>
                  <f.icon className={`w-8 h-8 sm:w-10 sm:h-10 ${f.color}`} />
                </div>
                <h3 className="text-xl sm:text-2xl font-black mb-4 sm:mb-6 text-slate-900 dark:text-white tracking-tight">{f.title}</h3>
                <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 leading-relaxed font-medium">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 sm:px-8 border-t border-slate-100 dark:border-slate-900">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10 text-center md:text-left">
          <div className="flex items-center gap-2" onClick={() => onNavigate('landing')}>
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center text-white text-[10px] font-black">LD</div>
            <span className="font-black text-slate-900 dark:text-white tracking-tight text-lg">Learndora AI</span>
          </div>
          <div className="flex flex-wrap justify-center gap-6 text-[10px] font-black uppercase tracking-widest text-slate-400">
            <button onClick={() => onNavigate('faq')} className="hover:text-violet-600">Support</button>
            <button onClick={() => onNavigate('privacy')} className="hover:text-violet-600">Privacy</button>
            <button onClick={() => onNavigate('terms')} className="hover:text-violet-600">Rules</button>
          </div>
          <div className="text-slate-400 text-[10px] font-bold">© 2024 Learndora AI. Explore Knowledge.</div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
