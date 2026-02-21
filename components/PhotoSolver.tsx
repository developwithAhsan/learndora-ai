
import React, { useState, useEffect } from 'react';
import { Camera, Upload, Loader2, Sparkles, Brain, CheckCircle, ChevronRight, Image as ImageIcon, Trash2, ClipboardList, Info, Copy, Share2 } from 'lucide-react';
import { geminiService } from '../services/gemini.ts';
import { storageService } from '../services/storage.ts';
import { SolvedProblem, User } from '../types.ts';

interface PhotoSolverProps {
  user: User;
  onRefreshHistory?: () => void;
}

const PhotoSolver: React.FC<PhotoSolverProps> = ({ user, onRefreshHistory }) => {
  const [image, setImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<SolvedProblem | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (result && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise();
    }
  }, [result]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSolve = async () => {
    if (!image) return;
    setIsProcessing(true);
    try {
      const solved = await geminiService.solveProblemFromImage(image, user.id);
      setResult(solved);
      await storageService.saveProblem(solved);
      if (onRefreshHistory) onRefreshHistory();
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const copySolution = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.solution);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">AI Problem Solver</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Turn visual problems into high-fidelity LaTeX solutions.</p>
        </div>
        {result && (
          <button onClick={() => { setImage(null); setResult(null); }} className="px-6 py-2.5 bg-rose-50 dark:bg-rose-500/10 text-rose-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all flex items-center gap-2">
            <Trash2 className="w-4 h-4" /> Start Over
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 h-full">
        {/* Input Zone */}
        <div className="xl:col-span-5 space-y-6">
          <div className={`relative rounded-[3rem] border-4 border-dashed transition-all flex flex-col items-center justify-center bg-white dark:bg-slate-900 overflow-hidden ${image ? 'border-indigo-500 shadow-2xl shadow-indigo-500/10' : 'border-slate-100 dark:border-slate-800 hover:border-indigo-300'}`}>
            {image ? (
              <div className="relative group w-full aspect-square">
                <img src={image} alt="Preview" className="w-full h-full object-contain" />
                <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                   <label className="cursor-pointer bg-white text-indigo-600 px-6 py-3 rounded-2xl font-black shadow-xl">CHANGE PHOTO<input type="file" className="hidden" onChange={handleFileChange} /></label>
                </div>
              </div>
            ) : (
              <label className="w-full aspect-square flex flex-col items-center justify-center cursor-pointer group">
                <div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-500/10 rounded-[2.5rem] flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-6 transition-all">
                  <Camera className="w-10 h-10 text-indigo-600" />
                </div>
                <h4 className="text-xl font-black dark:text-white">Snap or Upload</h4>
                <p className="text-sm text-slate-500 mt-2">Compatible with Math, Physics, and Bio</p>
                <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
              </label>
            )}
          </div>

          {!result && (
            <button
              onClick={handleSolve}
              disabled={!image || isProcessing}
              className="w-full py-5 bg-indigo-600 text-white font-black text-lg rounded-[2rem] hover:bg-indigo-700 disabled:bg-slate-100 dark:disabled:bg-slate-800 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-indigo-600/30 active:scale-95"
            >
              {isProcessing ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
              {isProcessing ? 'ANALYZING CONCEPT...' : 'SOLVE WITH GEMINI'}
            </button>
          )}
        </div>

        {/* Workspace Zone */}
        <div className="xl:col-span-7 bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col min-h-[600px]">
          <div className="px-10 py-8 border-b border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white"><Brain className="w-5 h-5" /></div>
              <h3 className="font-black text-xl text-slate-800 dark:text-white">Solution Workbench</h3>
            </div>
            {result && (
              <div className="flex gap-2">
                <button onClick={copySolution} className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                   {copied ? <CheckCircle className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-10 space-y-12 no-scrollbar">
            {!result && !isProcessing && (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-30">
                <div className="w-32 h-32 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6"><ImageIcon className="w-12 h-12" /></div>
                <p className="font-black uppercase tracking-widest text-xs">Waiting for Knowledge Input</p>
              </div>
            )}

            {isProcessing && (
              <div className="space-y-10">
                <div className="h-1.5 bg-slate-100 dark:bg-slate-800 w-full overflow-hidden rounded-full">
                  <div className="h-full bg-indigo-600 animate-[pulse_2s_infinite]" style={{ width: '60%' }}></div>
                </div>
                {[1, 2, 3].map(i => (
                  <div key={i} className="animate-pulse space-y-4">
                    <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full w-1/4" />
                    <div className="h-20 bg-slate-50 dark:bg-slate-950 rounded-3xl w-full" />
                  </div>
                ))}
              </div>
            )}

            {result && (
              <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
                <div className="mb-12">
                   <span className="px-4 py-1.5 bg-indigo-600 text-white text-[10px] font-black uppercase rounded-full shadow-lg shadow-indigo-600/20">{result.subject}</span>
                </div>

                <section className="mb-12">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6 flex items-center gap-3">
                    <Info className="w-4 h-4" /> Detected Problem
                  </h4>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800">
                    {result.extractedText}
                  </div>
                </section>

                <section className="mb-12">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-500 mb-8 flex items-center gap-3">
                    <Brain className="w-4 h-4" /> Deduction Steps
                  </h4>
                  <div className="space-y-10">
                    {result.steps.map((step, idx) => (
                      <div key={idx} className="relative pl-12 border-l-4 border-slate-100 dark:border-slate-800">
                        <div className="absolute -left-[14px] top-0 w-6 h-6 rounded-full bg-white dark:bg-slate-900 border-4 border-indigo-600 flex items-center justify-center" />
                        <div className="text-xl text-slate-700 dark:text-slate-300 leading-relaxed font-serif italic">
                          {step}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="p-10 bg-indigo-600 text-white rounded-[3rem] shadow-3xl shadow-indigo-600/20">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-200 mb-4 flex items-center gap-3">
                    <CheckCircle className="w-5 h-5" /> Final Conclusion
                  </h4>
                  <div className="text-3xl font-black font-serif">
                    {result.finalAnswer}
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhotoSolver;
