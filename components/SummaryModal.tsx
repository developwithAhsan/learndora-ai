
import React, { useState, useEffect } from 'react';
import { PDFDocument } from '../types.ts';
import { geminiService } from '../services/gemini.ts';
import { X, Loader2, Sparkles, BookOpen, Copy, Check } from 'lucide-react';

interface SummaryModalProps {
  doc: PDFDocument;
  onClose: () => void;
}

const SummaryModal: React.FC<SummaryModalProps> = ({ doc, onClose }) => {
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      try {
        const text = await geminiService.generateSummary(doc.extractedText);
        setSummary(text);
      } catch (e) {
        setSummary("Failed to generate summary.");
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [doc]);

  const handleCopy = () => {
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Smart Summary</h3>
              <p className="text-xs text-slate-500 truncate max-w-[300px]">{doc.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 prose prose-slate max-w-none">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-10 h-10 text-amber-500 animate-spin mb-4" />
              <p className="text-slate-500 font-medium">Analyzing document contents...</p>
            </div>
          ) : (
            <div className="animate-in fade-in duration-500">
              {summary.split('\n').map((line, i) => (
                <p key={i} className="mb-4 text-slate-700 leading-relaxed">
                  {line.startsWith('#') ? <span className="font-bold text-slate-900 text-lg">{line.replace(/#/g, '')}</span> : line}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-4">
          <button 
            onClick={handleCopy}
            className="flex-1 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-100 transition-all flex items-center justify-center gap-2"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy Summary'}
          </button>
          <button 
            onClick={onClose}
            className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SummaryModal;
