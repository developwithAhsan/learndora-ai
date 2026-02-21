
import React, { useState, useEffect } from 'react';
import { BookOpen, Loader2, Sparkles, CheckCircle, ChevronDown, ChevronRight, Download, FileText, Layout, BookMarked, ArrowLeft, Menu as MenuIcon } from 'lucide-react';
import { PDFDocument, BookNotes, User } from '../types.ts';
import { geminiService } from '../services/gemini.ts';
import { storageService } from '../services/storage.ts';

interface NotesGeneratorProps {
  user: User;
  doc: PDFDocument | null;
  existingNotes: BookNotes | null;
  onBack: () => void;
  onSave: () => void;
}

const NotesGenerator: React.FC<NotesGeneratorProps> = ({ user, doc, existingNotes, onBack, onSave }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [notes, setNotes] = useState<BookNotes | null>(existingNotes);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [isTOCOpen, setIsTOCOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    summary: true,
    detailed: true,
    concepts: false,
    exam: false
  });

  useEffect(() => {
    if (doc && !existingNotes && !isGenerating) {
      handleGenerate();
    }
  }, [doc, existingNotes]);

  useEffect(() => {
    if (notes && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise();
    }
  }, [notes, activeChapterIndex, expandedSections]);

  const handleGenerate = async () => {
    if (!doc) return;
    setIsGenerating(true);
    setProgress(10);
    
    const progressInterval = setInterval(() => {
      setProgress(prev => (prev >= 90 ? prev : prev + 5));
    }, 1500);

    try {
      const result = await geminiService.generateFullBookNotes(doc.extractedText, doc.name, user.id, doc.id);
      setNotes(result);
      await storageService.saveBookNotes(result);
      onSave();
    } catch (error) {
      console.error(error);
    } finally {
      clearInterval(progressInterval);
      setProgress(100);
      setIsGenerating(false);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const downloadMarkdown = () => {
    if (!notes) return;
    let md = `# ${notes.bookTitle}\n\n`;
    notes.chapters.forEach(ch => {
      md += `## ${ch.chapterTitle}\n\n${ch.detailedNotes}\n\n`;
    });
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${notes.bookTitle.replace(/\s+/g, '_')}_Notes.md`;
    a.click();
  };

  if (isGenerating) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-xl max-w-2xl mx-auto">
        <Loader2 className="w-10 h-10 sm:w-12 sm:h-12 text-indigo-600 animate-spin mb-6" />
        <h2 className="text-xl sm:text-3xl font-black text-slate-900 dark:text-white mb-2 text-center">Synthesizing Book</h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-8 text-center">{progress}% Complete</p>
        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-indigo-600 transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      </div>
    );
  }

  if (!notes) return <div className="text-center py-20">Notes unavailable.</div>;

  const currentChapter = notes.chapters[activeChapterIndex];

  return (
    <div className="flex h-[calc(100vh-140px)] sm:h-full bg-slate-50 dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden relative">
      {/* Table of Contents Drawer */}
      <aside className={`absolute inset-0 lg:relative lg:translate-x-0 z-50 lg:z-auto transition-transform duration-300 w-72 lg:w-80 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col ${isTOCOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={onBack} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
              <ArrowLeft className="w-4 h-4 text-slate-500" />
            </button>
            <span className="font-black text-xs uppercase tracking-widest text-slate-900 dark:text-white">Contents</span>
          </div>
          <button onClick={() => setIsTOCOpen(false)} className="lg:hidden p-2 text-slate-400"><XCircle className="w-5 h-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {notes.chapters.map((ch, idx) => (
            <button
              key={idx}
              onClick={() => { setActiveChapterIndex(idx); setIsTOCOpen(false); }}
              className={`w-full text-left p-3.5 rounded-xl transition-all flex items-center gap-3 ${
                activeChapterIndex === idx ? 'bg-indigo-600 text-white shadow-lg' : 'hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-400'
              }`}
            >
              <span className={`text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-md ${activeChapterIndex === idx ? 'bg-indigo-500' : 'bg-slate-100 dark:bg-slate-800'}`}>{idx + 1}</span>
              <span className="font-bold text-xs truncate">{ch.chapterTitle}</span>
            </button>
          ))}
        </div>
        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
           <button onClick={downloadMarkdown} className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-xs">EXPORT MD</button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-12 no-scrollbar bg-white dark:bg-slate-900">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-6 lg:hidden">
            <button onClick={() => setIsTOCOpen(true)} className="p-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 rounded-lg flex items-center gap-2 text-xs font-black">
              <MenuIcon className="w-4 h-4" /> TABLE OF CONTENTS
            </button>
          </div>
          
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[9px] font-black bg-indigo-600 text-white px-2 py-0.5 rounded-full uppercase">CH {activeChapterIndex + 1}</span>
              <span className="text-[10px] text-slate-400 font-black uppercase truncate">{notes.bookTitle}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white">{currentChapter.chapterTitle}</h1>
          </div>

          <div className="space-y-4 sm:space-y-6 pb-20">
            <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
              <button onClick={() => toggleSection('summary')} className="w-full flex items-center justify-between p-4 sm:p-5 bg-slate-50 dark:bg-slate-950/50">
                <span className="text-[10px] font-black uppercase text-indigo-600">Chapter Summary</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${expandedSections.summary ? '' : '-rotate-90'}`} />
              </button>
              {expandedSections.summary && (
                <div className="p-5 sm:p-8 space-y-3 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                  {currentChapter.summary.map((s, i) => (
                    <div key={i} className="flex gap-3">
                      <CheckCircle className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{s}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
              <button onClick={() => toggleSection('detailed')} className="w-full flex items-center justify-between p-4 sm:p-5 bg-slate-50 dark:bg-slate-950/50">
                <span className="text-[10px] font-black uppercase text-amber-600">Detailed Breakdown</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${expandedSections.detailed ? '' : '-rotate-90'}`} />
              </button>
              {expandedSections.detailed && (
                <div className="p-5 sm:p-8 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                   <div className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-loose whitespace-pre-wrap">{currentChapter.detailedNotes}</div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <div className="bg-slate-900 p-6 rounded-2xl text-white">
                  <h4 className="text-[9px] font-black uppercase tracking-widest mb-4 opacity-50">Core Concepts</h4>
                  <div className="flex flex-wrap gap-2">
                    {currentChapter.keyConcepts.map((c, i) => <span key={i} className="px-2 py-1 bg-slate-800 text-[10px] font-bold rounded-lg">{c}</span>)}
                  </div>
               </div>
               <div className="bg-rose-50 dark:bg-rose-500/10 p-6 rounded-2xl border border-rose-100 dark:border-rose-900/30">
                  <h4 className="text-[9px] font-black uppercase tracking-widest mb-4 text-rose-600">Exam Topics</h4>
                  <ul className="space-y-2">
                    {currentChapter.examTopics.map((t, i) => <li key={i} className="text-xs font-bold text-rose-900 dark:text-rose-400 flex gap-2"><ChevronRight className="w-3 h-3 flex-shrink-0" /> {t}</li>)}
                  </ul>
               </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const XCircle = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="m15 9-6 6M9 9l6 6" />
  </svg>
);

export default NotesGenerator;
