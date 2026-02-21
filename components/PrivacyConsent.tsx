
import React, { useState, useEffect } from 'react';
import { Compass, Lock, ExternalLink, CheckCircle2 } from 'lucide-react';
import { Page } from '../App.tsx';

interface PrivacyConsentProps {
  onAccept: () => void;
  onNavigate: (page: Page) => void;
}

const PrivacyConsent: React.FC<PrivacyConsentProps> = ({ onAccept, onNavigate }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem('learndora_privacy_accepted');
    if (!accepted) {
      const timer = setTimeout(() => setIsVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('learndora_privacy_accepted', 'true');
    setIsVisible(false);
    setTimeout(onAccept, 300);
  };

  const navigateTo = (page: Page) => {
    setIsVisible(false);
    onNavigate(page);
  };

  if (!isVisible && localStorage.getItem('learndora_privacy_accepted')) return null;

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md transition-all duration-500 ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      <div className={`bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl border border-slate-100 dark:border-slate-800 transition-all duration-500 transform ${isVisible ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'}`}>
        <div className="flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-violet-50 dark:bg-violet-500/10 rounded-3xl flex items-center justify-center mb-8 animate-bounce-subtle">
            <Compass className="w-10 h-10 text-violet-600 dark:text-violet-400" />
          </div>
          
          <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">Set Your Coordinates</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-8 font-medium leading-relaxed">
            Welcome to Learndora AI. Before we map your curriculum, please review our 
            <button onClick={() => navigateTo('privacy')} className="text-violet-600 dark:text-violet-400 font-bold mx-1 hover:underline">Discovery Privacy</button> and 
            <button onClick={() => navigateTo('terms')} className="text-violet-600 dark:text-violet-400 font-bold mx-1 hover:underline">Rules of Exploration</button>.
          </p>

          <div className="w-full space-y-3 mb-10">
            <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
              <Lock className="w-5 h-5 text-slate-400" />
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300 text-left">Your vault is encrypted and never traded for profit.</span>
            </div>
            <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
              <CheckCircle2 className="w-5 h-5 text-slate-400" />
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300 text-left">AI mapping is personal and secure.</span>
            </div>
          </div>

          <div className="flex flex-col w-full gap-4">
            <button
              onClick={handleAccept}
              className="w-full bg-violet-600 text-white py-5 rounded-2xl font-black text-lg hover:bg-violet-700 shadow-xl shadow-violet-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
            >
              Accept & Start Journey
            </button>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-subtle {
          animation: bounce-subtle 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default PrivacyConsent;
