
import React from 'react';
import { Page } from '../App.tsx';
import { Github, Twitter, Linkedin, BookOpen } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: Page) => void;
}

const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 pt-10 pb-16 px-4">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="text-lg font-black text-slate-900 dark:text-white tracking-tight">EduMind AI</span>
        </div>

        <div className="flex flex-wrap justify-center gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-600">
          <button onClick={() => onNavigate('dashboard')} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Dashboard</button>
          <button onClick={() => onNavigate('library')} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">My Library</button>
          <button onClick={() => onNavigate('faq')} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">FAQ</button>
          <button onClick={() => onNavigate('privacy')} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Privacy</button>
          <button onClick={() => onNavigate('terms')} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Terms</button>
        </div>

        <div className="flex items-center gap-5 text-slate-400 dark:text-slate-600">
          <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"><Twitter className="w-5 h-5" /></a>
          <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"><Github className="w-5 h-5" /></a>
          <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"><Linkedin className="w-5 h-5" /></a>
        </div>
      </div>
      <p className="text-center mt-10 text-[10px] text-slate-400 dark:text-slate-700 font-bold uppercase tracking-widest">
        Designed for Excellence • &copy; 2024 EduMind AI 
      </p>
    </footer>
  );
};

export default Footer;
