
import React, { useState } from 'react';
import { User, PDFDocument } from '../types.ts';
import { Upload, FileText, Plus, BrainCircuit, Sparkles, Loader2, Camera, BookMarked, TrendingUp, Clock, Zap, Target } from 'lucide-react';
import { storageService } from '../services/storage.ts';

interface DashboardProps {
  user: User;
  docs: PDFDocument[];
  onSelectDoc: (id: string) => void;
  onUploadSuccess: () => void;
  onStartQuiz: (docId: string) => void;
  onShowSummary: (docId: string) => void;
  onGoToSolver: () => void;
  onGenerateNotes: (docId: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, docs, onSelectDoc, onUploadSuccess, onStartQuiz, onShowSummary, onGoToSolver, onGenerateNotes }) => {
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.type !== 'application/pdf') return;

    setIsUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const typedArray = new Uint8Array(reader.result as ArrayBuffer);
        const pdf = await (window as any).pdfjsLib.getDocument(typedArray).promise;
        
        let fullText = '';
        const maxPages = Math.min(pdf.numPages, 100);
        for (let i = 1; i <= maxPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => item.str).join(' ');
          fullText += pageText + '\n\n';
        }

        const doc: PDFDocument = {
          id: crypto.randomUUID(),
          userId: user.id,
          name: file.name,
          size: file.size,
          uploadDate: new Date().toISOString(),
          extractedText: fullText || `Failed to extract text from ${file.name}.`,
        };

        await storageService.savePDF(doc, file);
        onUploadSuccess();
        setIsUploading(false);
      };
      reader.readAsArrayBuffer(file);
    } catch (error) {
      console.error(error);
      setIsUploading(false);
    }
  };

  const recentDocs = [...docs].sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()).slice(0, 3);
  const latestDocId = docs.length > 0 ? recentDocs[0].id : null;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 pb-20">
      {/* Welcome Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-12">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-3xl overflow-hidden flex items-center justify-center text-3xl shadow-2xl shadow-indigo-500/20 border-2 border-white dark:border-slate-800">
             {user.avatarUrl ? (
               <img src={user.avatarUrl} alt="User Avatar" className="w-full h-full object-cover" />
             ) : (
               "🎓"
             )}
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">Welcome back, {user.name.split(' ')[0]}</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Ready to explore new boundaries today?</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4 min-w-[160px]">
            <div className="w-10 h-10 bg-amber-50 dark:bg-amber-500/10 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Streak</p>
              <p className="text-lg font-black dark:text-white">4 Days</p>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4 min-w-[160px]">
            <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl flex items-center justify-center">
              <Target className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target</p>
              <p className="text-lg font-black dark:text-white">75%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Action Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {[
          { icon: Upload, title: "Vault Import", desc: "Add PDF Textbooks", color: "indigo", action: "Upload" },
          { icon: Camera, title: "Photo Solver", desc: "Scientific reasoning", color: "rose", action: "Open Solver", onClick: onGoToSolver },
          { icon: BrainCircuit, title: "Neural Quiz", desc: "Test discovery logs", color: "emerald", action: "Generate", onClick: () => latestDocId && onStartQuiz(latestDocId), disabled: !latestDocId },
          { icon: BookMarked, title: "Study Maps", desc: "Chapter breakdown", color: "violet", action: "Map Notes", onClick: () => latestDocId && onGenerateNotes(latestDocId), disabled: !latestDocId }
        ].map((card, idx) => (
          <div key={idx} className="group bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 hover:border-violet-500 transition-all hover:shadow-2xl hover:shadow-violet-500/10 relative overflow-hidden">
            <div className={`absolute -right-4 -top-4 w-24 h-24 bg-${card.color}-500/5 rounded-full group-hover:scale-150 transition-transform`} />
            <div className={`w-14 h-14 bg-${card.color}-50 dark:bg-${card.color}-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
              <card.icon className={`w-7 h-7 text-${card.color}-600`} />
            </div>
            <h3 className="text-xl font-black mb-2 dark:text-white tracking-tight">{card.title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">{card.desc}</p>
            
            {card.action === 'Upload' ? (
              <label className="block">
                <div className={`w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-xs text-center cursor-pointer transition-all ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  {isUploading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'UPLOAD PDF'}
                </div>
                <input type="file" className="hidden" accept=".pdf" onChange={handleFileUpload} disabled={isUploading} />
              </label>
            ) : (
              <button 
                disabled={card.disabled}
                onClick={card.onClick}
                className={`w-full py-3.5 rounded-2xl font-black text-xs transition-all ${
                  card.disabled 
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed' 
                    : 'bg-slate-900 dark:bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                {card.action.toUpperCase()}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Recent Activity Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <h2 className="text-2xl font-black dark:text-white flex items-center gap-3">
            <Clock className="w-6 h-6 text-violet-500" />
            Exploration History
          </h2>
          <button className="text-xs font-black text-violet-600 uppercase tracking-widest hover:underline">Full Vault</button>
        </div>

        {recentDocs.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {recentDocs.map(doc => (
              <div key={doc.id} className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 hover:shadow-xl transition-all group">
                <div className="flex items-start justify-between mb-6">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    <FileText className="w-8 h-8 text-slate-400 group-hover:text-violet-600 transition-colors" />
                  </div>
                  <div className="px-2 py-1 bg-violet-50 dark:bg-violet-500/10 rounded text-[9px] font-black text-violet-600 uppercase">Document</div>
                </div>
                <h4 className="font-black text-slate-800 dark:text-white truncate mb-1">{doc.name}</h4>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">
                  {(doc.size / 1024 / 1024).toFixed(1)} MB • {new Date(doc.uploadDate).toLocaleDateString()}
                </p>
                <div className="flex gap-2">
                  <button onClick={() => onSelectDoc(doc.id)} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl text-[10px] font-black hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 uppercase">Analyze</button>
                  <button onClick={() => onShowSummary(doc.id)} className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-[10px] font-black hover:bg-slate-200 transition-all uppercase">Summary</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800 py-24 text-center">
            <Zap className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-black dark:text-white">Your vault is ready.</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-xs mx-auto">Upload textbook fragments to start mapping your academic journey with AI.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
