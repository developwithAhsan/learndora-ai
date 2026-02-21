
import React from 'react';
import { Shield, FileText, HelpCircle, ChevronRight, Scale, Lock, Database, UserCheck, Compass } from 'lucide-react';

const InfoWrapper: React.FC<{ children: React.ReactNode, title: string, icon: React.ReactNode }> = ({ children, title, icon }) => (
  <div className="max-w-4xl mx-auto py-10 px-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <div className="flex items-center gap-5 mb-12">
      <div className="w-16 h-16 bg-violet-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-xl shadow-violet-500/20">
        {icon}
      </div>
      <div>
        <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">{title}</h1>
        <p className="text-slate-500 font-medium">Last Exploration: October 2024</p>
      </div>
    </div>
    <div className="prose prose-slate dark:prose-invert max-w-none space-y-12">
      {children}
    </div>
  </div>
);

export const PrivacyPage: React.FC = () => (
  <InfoWrapper title="Exploration Privacy" icon={<Shield className="w-8 h-8" />}>
    <section>
      <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-3">
        <Lock className="w-6 h-6 text-violet-500" /> 1. Vault Security
      </h3>
      <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
        Your discovery materials (PDFs, images, notes) are stored locally in your browser's private vault using <strong>IndexedDB</strong> and <strong>AES-256 encryption</strong>. 
        Learndora does not transmit your raw discovery files to central servers.
      </p>
    </section>

    <section>
      <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-3">
        <Database className="w-6 h-6 text-violet-500" /> 2. Discovery Processing
      </h3>
      <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
        Learndora's intelligence is mapped through the <strong>Google Gemini API</strong>. When processing requests, secure fragments are analyzed. 
        Enterprise privacy ensures your academic findings are never used for model training.
      </p>
    </section>

    <section className="bg-slate-100 dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-200 dark:border-slate-800">
      <h4 className="text-violet-600 font-black uppercase text-xs mb-4 tracking-widest">Our Explorer Promise</h4>
      <p className="text-slate-700 dark:text-slate-300 font-bold italic">
        "Learndora believes that your academic path is yours alone. We never trade, analyze, or map your private study rituals for third-party benefit."
      </p>
    </section>
  </InfoWrapper>
);

export const TermsPage: React.FC = () => (
  <InfoWrapper title="Rules of Exploration" icon={<Scale className="w-8 h-8" />}>
    <section>
      <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">1. Navigational Acceptance</h3>
      <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
        By boarding the Learndora AI platform, you agree to these Rules of Exploration. If you do not agree to navigate by these principles, you are prohibited from using the tool.
      </p>
    </section>

    <section>
      <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-3">
        <UserCheck className="w-6 h-6 text-violet-500" /> 2. Honest Mapping
      </h3>
      <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
        Learndora AI is a <strong>navigational aid</strong>. Users are prohibited from using the platform for academic mapping that bypasses institutional integrity (cheating, plagiarism, or policy evasion).
      </p>
    </section>
  </InfoWrapper>
);

export const FAQPage: React.FC = () => {
  const faqs = [
    { q: "What discovery logs are supported?", a: "Currently, we navigate high-quality PDF files. Support for other field logs is coming soon." },
    { q: "Is Learndora's mapping 100% accurate?", a: "AI coordinates can sometimes drift. While we use Gemini 3 for high fidelity, always verify critical academic coordinates with your textbook." },
    { q: "How do I clear my vault?", a: "Navigate to Settings > Vault Management. You can wipe individual discoveries or reset your entire library." },
  ];

  return (
    <InfoWrapper title="Explorer Support" icon={<HelpCircle className="w-8 h-8" />}>
      <div className="space-y-6">
        {faqs.map((f, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 hover:border-violet-500 transition-all group">
            <h4 className="text-xl font-black text-slate-900 dark:text-white mb-4 flex items-center justify-between">
              {f.q}
              <ChevronRight className="w-5 h-5 text-violet-500 group-hover:translate-x-2 transition-transform" />
            </h4>
            <p className="text-slate-600 dark:text-slate-400 font-medium leading-relaxed">{f.a}</p>
          </div>
        ))}
      </div>
    </InfoWrapper>
  );
};
