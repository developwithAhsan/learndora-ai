
import React, { useState, useEffect, useRef } from 'react';
import { Timer, Play, Pause, RotateCcw, Coffee, Brain, Music, Volume2, VolumeX } from 'lucide-react';

const FocusZone: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [isMuted, setIsMuted] = useState(true);
  
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleModeSwitch();
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isActive, timeLeft]);

  const handleModeSwitch = () => {
    setIsActive(false);
    const newMode = mode === 'work' ? 'break' : 'work';
    setMode(newMode);
    setTimeLeft(newMode === 'work' ? 25 * 60 : 5 * 60);
    // Notification could go here
    if (!isMuted) {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.play().catch(() => {});
    }
  };

  const toggleTimer = () => setIsActive(!isActive);
  
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === 'work' ? 25 * 60 : 5 * 60);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progress = (timeLeft / (mode === 'work' ? 25 * 60 : 5 * 60)) * 100;

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-white dark:bg-slate-950 overflow-hidden relative">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-[120px] transition-colors duration-1000 ${isActive ? (mode === 'work' ? 'bg-violet-500' : 'bg-emerald-500') : 'bg-slate-500'}`} />
      </div>

      <div className="max-w-md w-full z-10 space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-sm font-black uppercase tracking-[0.4em] text-slate-400">Deep Work Protocol</h2>
          <h3 className="text-4xl font-black text-slate-900 dark:text-white capitalize">{mode === 'work' ? 'Study Session' : 'Rest Phase'}</h3>
        </div>

        {/* Timer Display */}
        <div className="relative group">
          <svg className="w-80 h-80 mx-auto transform -rotate-90">
            <circle
              cx="160"
              cy="160"
              r="140"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="text-slate-100 dark:text-slate-900"
            />
            <circle
              cx="160"
              cy="160"
              r="140"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={2 * Math.PI * 140}
              strokeDashoffset={2 * Math.PI * 140 * (1 - progress / 100)}
              className={`transition-all duration-1000 ease-linear ${mode === 'work' ? 'text-violet-600' : 'text-emerald-500'}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-7xl font-black tabular-nums text-slate-900 dark:text-white tracking-tighter">
              {formatTime(timeLeft)}
            </span>
            <div className="mt-4 flex items-center gap-2 px-3 py-1 bg-slate-50 dark:bg-slate-900 rounded-full border border-slate-100 dark:border-slate-800">
               {mode === 'work' ? <Brain className="w-3 h-3 text-violet-600" /> : <Coffee className="w-3 h-3 text-emerald-500" />}
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{mode === 'work' ? 'Focus' : 'Break'}</span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6">
          <button 
            onClick={resetTimer}
            className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl text-slate-400 hover:text-violet-600 transition-all hover:scale-110"
            title="Reset Session"
          >
            <RotateCcw className="w-6 h-6" />
          </button>

          <button 
            onClick={toggleTimer}
            className={`w-20 h-20 rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl transition-all hover:scale-105 active:scale-95 ${isActive ? 'bg-rose-500 shadow-rose-500/30' : 'bg-violet-600 shadow-violet-600/30'}`}
          >
            {isActive ? <Pause className="w-10 h-10 fill-current" /> : <Play className="w-10 h-10 fill-current translate-x-1" />}
          </button>

          <button 
            onClick={() => setIsMuted(!isMuted)}
            className={`p-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl transition-all hover:scale-110 ${isMuted ? 'text-slate-400' : 'text-amber-500'}`}
            title={isMuted ? 'Unmute alerts' : 'Mute alerts'}
          >
            {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
          </button>
        </div>

        {/* Ambient Settings (Placeholders for UI completeness) */}
        <div className="flex justify-center gap-4">
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 text-slate-500 hover:text-violet-600 transition-all">
            <Music className="w-4 h-4" />
            <span className="text-xs font-black uppercase tracking-widest">Lo-Fi Beats</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default FocusZone;
