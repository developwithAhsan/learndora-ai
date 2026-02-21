
import React, { useState } from 'react';
import { PDFDocument } from '../types.ts';
import { FileText, Trash2, MessageSquare, BookOpen, Clock, BookMarked, Search, Filter, MoreHorizontal, Grid, List } from 'lucide-react';
import { storageService } from '../services/storage.ts';

interface LibraryProps {
  docs: PDFDocument[];
  onDelete: () => void;
  onChat: (id: string) => void;
  onGenerateNotes: (id: string) => void;
}

const Library: React.FC<LibraryProps> = ({ docs, onDelete, onChat, onGenerateNotes }) => {
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');

  const filteredDocs = docs.filter(d => d.name.toLowerCase().includes(search.toLowerCase()));

  const handleDelete = async (id: string) => {
    if (confirm('Permanently delete this textbook from your library?')) {
      await storageService.deletePDF(id);
      onDelete();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Academic Vault</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Manage and explore your personalized knowledge base.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
            <input 
              type="text" 
              placeholder="Search library..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 pl-11 pr-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 w-full md:w-64 dark:text-white transition-all"
            />
          </div>
          <div className="flex bg-white dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800 rounded-2xl">
            <button onClick={() => setView('grid')} className={`p-2 rounded-xl transition-all ${view === 'grid' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}><Grid className="w-4 h-4" /></button>
            <button onClick={() => setView('list')} className={`p-2 rounded-xl transition-all ${view === 'list' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}><List className="w-4 h-4" /></button>
          </div>
        </div>
      </div>

      {/* Library Content */}
      {filteredDocs.length > 0 ? (
        <div className={view === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' : 'space-y-3'}>
          {filteredDocs.map((doc) => (
            view === 'grid' ? (
              <div key={doc.id} className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] overflow-hidden hover:shadow-2xl hover:border-indigo-500 transition-all">
                <div className="h-40 bg-slate-50 dark:bg-slate-950 flex items-center justify-center border-b border-slate-50 dark:border-slate-800 group-hover:bg-indigo-50/50 transition-colors">
                  <FileText className="w-16 h-16 text-slate-300 dark:text-slate-700 group-hover:text-indigo-600 transition-colors" />
                </div>
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="overflow-hidden">
                      <h4 className="font-black text-slate-800 dark:text-white truncate mb-1" title={doc.name}>{doc.name}</h4>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Clock className="w-3 h-3" /> {new Date(doc.uploadDate).toLocaleDateString()}
                      </p>
                    </div>
                    <button onClick={() => handleDelete(doc.id)} className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => onChat(doc.id)} className="flex-1 flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl text-xs font-black hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200">
                      <MessageSquare className="w-3.5 h-3.5" /> CHAT
                    </button>
                    <button onClick={() => onGenerateNotes(doc.id)} className="p-3 bg-slate-900 dark:bg-slate-800 text-white rounded-xl hover:bg-indigo-600 transition-all">
                      <BookMarked className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div key={doc.id} className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl hover:border-indigo-500 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg group-hover:bg-indigo-50 transition-colors">
                    <FileText className="w-5 h-5 text-slate-400 group-hover:text-indigo-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-800 dark:text-white">{doc.name}</h4>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest">{(doc.size/1024/1024).toFixed(1)}MB • Added {new Date(doc.uploadDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => onChat(doc.id)} className="px-4 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 rounded-xl text-[10px] font-black hover:bg-indigo-600 hover:text-white transition-all">CHAT AI</button>
                  <button onClick={() => handleDelete(doc.id)} className="p-2 text-slate-300 hover:text-rose-500 rounded-xl"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            )
          ))}
        </div>
      ) : (
        <div className="py-32 text-center bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm">
          <BookOpen className="w-16 h-16 text-slate-200 dark:text-slate-800 mx-auto mb-6" />
          <h3 className="text-2xl font-black dark:text-white mb-2">Library is empty.</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">Upload your first textbook in the dashboard to populate your academic vault.</p>
        </div>
      )}
    </div>
  );
};

export default Library;
