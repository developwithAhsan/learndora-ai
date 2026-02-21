
import React, { useState, useEffect, useRef } from 'react';
import { User } from '../types.ts';
import { X, Mail, Github, ArrowRight, ShieldCheck, Loader2, Sparkles, AlertCircle, Compass, ExternalLink } from 'lucide-react';
import { authService } from '../services/authService.ts';
import OTPInput from './OTPInput.tsx';

interface AuthProps {
  onAuthSuccess: (user: User) => void;
  onClose: () => void;
}

type AuthStep = 'initial' | 'otp';

const Auth: React.FC<AuthProps> = ({ onAuthSuccess, onClose }) => {
  const [step, setStep] = useState<AuthStep>('initial');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isOriginError, setIsOriginError] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let retryCount = 0;
    const maxRetries = 10;

    const initGoogle = () => {
      if ((window as any).google?.accounts?.id && googleButtonRef.current) {
        const CLIENT_ID = "498627588889-b2dj4nlbanm58cvkmr075dcjjgdjc144.apps.googleusercontent.com";

        try {
          (window as any).google.accounts.id.initialize({
            client_id: CLIENT_ID,
            callback: async (response: any) => {
              setIsLoading(true);
              try {
                const session = await authService.handleGoogleLogin(response.credential);
                authService.saveSession(session);
                onAuthSuccess(session.user);
              } catch (err: any) {
                setError("Identity sync failed. Please try again.");
                setIsLoading(false);
              }
            },
            auto_select: false,
            use_fedcm_for_prompt: true,
            itp_support: true,
            error_callback: (err: any) => {
              console.error("GSI Detail Error:", err);
              if (err.type === 'origin_mismatch' || err.message?.includes('origin')) {
                setError("Domain not whitelisted.");
                setIsOriginError(true);
              }
            }
          });

          (window as any).google.accounts.id.renderButton(
            googleButtonRef.current,
            { 
              theme: "outline", 
              size: "large", 
              width: googleButtonRef.current.offsetWidth || 320,
              shape: "pill",
              text: "continue_with",
              logo_alignment: "left"
            }
          );
        } catch (e) {
          console.error("GSI Script Init Error:", e);
        }
      } else if (retryCount < maxRetries) {
        retryCount++;
        setTimeout(initGoogle, 500);
      }
    };

    if (step === 'initial') {
      initGoogle();
    }
  }, [step]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Please enter a valid explorer email.');
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      const result = await authService.requestOTP(email);
      if (result.success) {
        setStep('otp');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to send verification coordinates.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOTPVerify = async (otp: string) => {
    setIsLoading(true);
    setError('');
    try {
      const session = await authService.verifyOTP(email, otp);
      authService.saveSession(session);
      onAuthSuccess(session.user);
    } catch (err: any) {
      setError(err.message || 'Verification signal lost.');
    } finally {
      setIsLoading(false);
    }
  };

  const currentOrigin = window.location.origin;

  return (
    <div className="bg-white dark:bg-slate-950 rounded-[2.5rem] p-10 shadow-2xl border border-slate-100 dark:border-slate-900 w-full relative overflow-hidden max-w-lg mx-auto">
      <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2" />
      
      <div className="flex justify-between items-center mb-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
            <Compass className="w-5 h-5 text-white" />
          </div>
          <span className="text-sm font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.2em]">Learndora Auth</span>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full transition-colors group">
          <X className="w-5 h-5 text-slate-400 group-hover:rotate-90 transition-transform" />
        </button>
      </div>

      {step === 'initial' ? (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">Identify Yourself</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-8 font-medium">Continue your knowledge expedition with Learndora.</p>

          <form onSubmit={handleEmailSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Explorer Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-violet-600 transition-colors" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); setIsOriginError(false); }}
                  className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-violet-600 focus:ring-8 focus:ring-violet-600/5 transition-all dark:text-white"
                  placeholder="name@university.edu"
                  disabled={isLoading}
                />
              </div>
            </div>

            {error && (
              <div className={`p-4 rounded-xl border flex gap-3 animate-in slide-in-from-top-2 ${isOriginError ? 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/20 dark:border-amber-900/50 dark:text-amber-200' : 'bg-rose-50 border-rose-100 text-rose-600 dark:bg-rose-900/20 dark:border-rose-900/50 dark:text-rose-400'}`}>
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold">{isOriginError ? 'Origin Setup Required' : error}</p>
                  {isOriginError && (
                    <div className="mt-2 space-y-2">
                      <p className="opacity-90">Google Sign-In needs your permission to run on this domain. Add the following to your Cloud Console:</p>
                      <code className="block bg-white/50 dark:bg-black/20 p-2 rounded text-[10px] font-mono select-all break-all border border-black/5">{currentOrigin}</code>
                      <a 
                        href="https://console.cloud.google.com/apis/credentials" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-black underline hover:opacity-80 transition-opacity"
                      >
                        Open Google Console <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !email}
              className="w-full bg-violet-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-violet-700 shadow-xl shadow-violet-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:shadow-none"
            >
              {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <>Identify <ArrowRight className="w-5 h-5" /></>}
            </button>
          </form>

          <div className="relative flex items-center gap-4 my-8">
            <div className="flex-1 h-px bg-slate-100 dark:bg-slate-800"></div>
            <span className="text-[10px] font-black text-slate-300 dark:text-slate-700 uppercase tracking-[0.3em]">Quick Entry</span>
            <div className="flex-1 h-px bg-slate-100 dark:bg-slate-800"></div>
          </div>

          <div className="space-y-4">
            <div ref={googleButtonRef} className="w-full min-h-[44px] flex justify-center overflow-hidden"></div>
            
            <button
              onClick={() => {}}
              className="w-full flex items-center justify-center gap-3 px-4 py-3.5 border-2 border-slate-100 dark:border-slate-800 rounded-2xl font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all active:scale-[0.98] opacity-50 cursor-not-allowed"
            >
              <Github className="w-5 h-5" /> Continue with GitHub
            </button>
          </div>
        </div>
      ) : (
        <div className="animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="mb-8">
            <button 
              onClick={() => setStep('initial')}
              className="text-xs font-black text-violet-600 hover:underline mb-4 flex items-center gap-1"
            >
              <ArrowRight className="w-3 h-3 rotate-180" /> Change Email
            </button>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">Check signal</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium">
              We've sent verification coordinates to <span className="text-slate-900 dark:text-slate-200 font-black">{email}</span>. Use <span className="font-mono bg-slate-100 px-1 rounded">123456</span> for demo.
            </p>
          </div>

          <div className="space-y-10">
            <OTPInput onComplete={handleOTPVerify} disabled={isLoading} />

            {error && (
              <div className="flex items-center gap-2 p-4 bg-rose-50 dark:bg-rose-500/10 text-rose-600 text-sm font-bold rounded-xl">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Auth;
