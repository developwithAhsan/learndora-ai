
import React, { useState, useRef, useEffect } from 'react';
import { PDFDocument, ChatMessage, User } from '../types.ts';
import { geminiService, getApiKey } from '../services/gemini.ts';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { 
  Send, 
  Bot, 
  User as UserIcon, 
  Loader2, 
  Sparkles, 
  Compass, 
  ChevronRight, 
  MessageSquare, 
  Brain, 
  Trash2, 
  ArrowLeft,
  Paperclip,
  X,
  FileText,
  Copy,
  Check,
  FileUp,
  History,
  Lightbulb,
  Zap,
  HelpCircle,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  PhoneOff,
  Play,
  Pause,
  Square,
  Headphones
} from 'lucide-react';

interface AIChatProps {
  docs: PDFDocument[];
  selectedDocId: string | null;
  onSelectDoc: (id: string | null) => void;
  user: User;
}

interface Attachment {
  file: File;
  previewUrl: string;
  type: 'image' | 'pdf';
  extractedText?: string;
  base64Data?: string;
}

// Manually implement base64 encoding/decoding
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const MessageContent: React.FC<{ content: string; role: 'user' | 'model'; isSpeaking?: boolean; onSpeak?: () => void }> = ({ content, role, isSpeaking, onSpeak }) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const formatText = (text: string) => {
    const parts = text.split(/(```[\s\S]*?```)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('```')) {
        const code = part.replace(/```/g, '').trim();
        return (
          <div key={index} className="my-8 relative group max-w-4xl">
            <div className="absolute right-4 top-4 opacity-0 group-hover:opacity-100 transition-opacity z-10">
              <button 
                onClick={() => handleCopyCode(code)}
                className="p-2 bg-slate-800/80 hover:bg-slate-700 backdrop-blur-md rounded-lg text-slate-300 transition-all border border-slate-600"
              >
                {copiedCode === code ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <pre className="bg-slate-900 text-indigo-100 p-6 rounded-2xl overflow-x-auto font-mono text-sm leading-relaxed border border-slate-800 shadow-xl">
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      return (
        <div key={index} className="space-y-4 max-w-4xl">
          {part.split('\n').map((line, lineIdx) => {
            if (!line.trim()) return <div key={lineIdx} className="h-4" />;
            
            let processedLine: React.ReactNode = line;

            if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
              processedLine = (
                <li className="ml-6 list-disc pl-2 marker:text-violet-500 mb-2">
                  {line.trim().substring(2)}
                </li>
              );
            } 
            else if (/^\d+\.\s/.test(line.trim())) {
              processedLine = (
                <li className="ml-6 list-decimal pl-2 marker:text-violet-500 font-medium mb-2">
                  {line.trim().substring(line.trim().indexOf(' ') + 1)}
                </li>
              );
            }

            const boldRegex = /\*\*(.*?)\*\*/g;
            if (typeof processedLine === 'string') {
              const segments = line.split(boldRegex);
              processedLine = segments.map((seg, sIdx) => 
                sIdx % 2 === 1 ? <strong key={sIdx} className="font-extrabold text-slate-900 dark:text-white">{seg}</strong> : seg
              );
            }

            return <div key={lineIdx} className="mb-2 last:mb-0">{processedLine}</div>;
          })}
        </div>
      );
    });
  };

  return (
    <div className="relative group/message">
      <div className={`
        ${role === 'model' 
          ? 'font-serif text-lg sm:text-xl leading-[1.8] text-slate-800 dark:text-slate-200 antialiased' 
          : 'font-sans text-base sm:text-lg font-medium leading-relaxed'
        }
      `}>
        {formatText(content)}
      </div>
      
      {role === 'model' && (
        <div className="absolute -right-12 top-0 flex flex-col gap-2 opacity-0 group-hover/message:opacity-100 transition-opacity">
           <button 
             onClick={onSpeak}
             className={`p-2 rounded-lg transition-all ${isSpeaking ? 'bg-violet-600 text-white animate-pulse' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-violet-600'}`}
             title={isSpeaking ? 'Stop voice output' : 'Listen to insight'}
           >
             {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
           </button>
        </div>
      )}
    </div>
  );
};

const AIChat: React.FC<AIChatProps> = ({ docs, selectedDocId, onSelectDoc, user }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneralChat, setIsGeneralChat] = useState(false);
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  
  const [isAutoVoice, setIsAutoVoice] = useState(false);
  const [currentSpeakingId, setCurrentSpeakingId] = useState<string | null>(null);
  const [isVoiceLoading, setIsVoiceLoading] = useState(false);
  const [audioSource, setAudioSource] = useState<AudioBufferSourceNode | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [voiceTranscription, setVoiceTranscription] = useState('');
  const [voiceModelTranscription, setVoiceModelTranscription] = useState('');
  const [isModelSpeaking, setIsModelSpeaking] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isAutoScrolling = useRef(true);

  const audioContextOutRef = useRef<AudioContext | null>(null);
  const audioContextInRef = useRef<AudioContext | null>(null);
  const liveSessionRef = useRef<any>(null);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const cleanupRef = useRef<(() => void) | null>(null);

  const selectedDoc = docs.find(d => d.id === selectedDocId);

  const scrollToBottom = (smooth = true) => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto'
      });
    }
  };

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      isAutoScrolling.current = scrollHeight - scrollTop - clientHeight < 100;
    }
  };

  useEffect(() => {
    if (isAutoScrolling.current) scrollToBottom();
    if ((window as any).MathJax) (window as any).MathJax.typesetPromise();
  }, [messages, isLoading]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const resetChat = () => {
    setMessages([]);
    setAttachment(null);
    setIsGeneralChat(!selectedDocId);
    if (isVoiceActive) stopVoiceAssistant();
    stopCurrentSpeech();
  };

  useEffect(() => {
    resetChat();
  }, [selectedDocId]);

  useEffect(() => {
    return () => {
      if (isVoiceActive) stopVoiceAssistant();
      stopCurrentSpeech();
    };
  }, []);

  const stopCurrentSpeech = () => {
    if (audioSource) {
      try { audioSource.stop(); } catch(e) {}
      setAudioSource(null);
    }
    setCurrentSpeakingId(null);
    setIsPaused(false);
  };

  const togglePauseSpeech = () => {
    if (!audioContextOutRef.current || !audioSource) return;
    if (audioContextOutRef.current.state === 'running') {
      audioContextOutRef.current.suspend();
      setIsPaused(true);
    } else {
      audioContextOutRef.current.resume();
      setIsPaused(false);
    }
  };

  const speakMessage = async (message: ChatMessage) => {
    if (currentSpeakingId === message.id) {
      stopCurrentSpeech();
      return;
    }

    stopCurrentSpeech();
    setIsVoiceLoading(true);
    setCurrentSpeakingId(message.id);

    try {
      const base64 = await geminiService.generateSpeech(message.content);
      
      if (!audioContextOutRef.current || audioContextOutRef.current.state === 'closed') {
        audioContextOutRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }

      await audioContextOutRef.current.resume();
      const bytes = decode(base64);
      const buffer = await decodeAudioData(bytes, audioContextOutRef.current, 24000, 1);
      
      const source = audioContextOutRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContextOutRef.current.destination);
      
      source.onended = () => {
        setCurrentSpeakingId(null);
        setAudioSource(null);
      };

      setAudioSource(source);
      source.start();
      setIsVoiceLoading(false);
    } catch (err) {
      console.error("Speech playback error:", err);
      setIsVoiceLoading(false);
      setCurrentSpeakingId(null);
    }
  };

  const startVoiceAssistant = async () => {
    if (isVoiceActive) return;
    stopCurrentSpeech();
    
    setIsVoiceActive(true);
    setVoiceTranscription('Navigating to Learndora Hub...');
    setVoiceModelTranscription('');

    try {
      const apiKey = getApiKey();
      const ai = new GoogleGenAI({ apiKey });
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(err => {
        throw new Error("Microphone access denied or unavailable.");
      });
      
      const audioIn = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const audioOut = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      audioContextInRef.current = audioIn;
      audioContextOutRef.current = audioOut;

      await audioIn.resume();
      await audioOut.resume();
      
      const outNode = audioOut.createGain();
      outNode.connect(audioOut.destination);

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setVoiceTranscription('Exploring your voice...');
            const source = audioIn.createMediaStreamSource(stream);
            const scriptProcessor = audioIn.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(audioIn.destination);
            
            cleanupRef.current = () => {
              stream.getTracks().forEach(t => t.stop());
              scriptProcessor.disconnect();
              source.disconnect();
            };
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              setVoiceTranscription(message.serverContent.inputTranscription.text);
            }
            if (message.serverContent?.outputTranscription) {
              setVoiceModelTranscription(prev => prev + message.serverContent!.outputTranscription!.text);
            }

            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && audioContextOutRef.current) {
              setIsModelSpeaking(true);
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, audioContextOutRef.current.currentTime);
              const buffer = await decodeAudioData(decode(audioData), audioContextOutRef.current, 24000, 1);
              const source = audioContextOutRef.current.createBufferSource();
              source.buffer = buffer;
              source.connect(outNode);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              audioSourcesRef.current.add(source);
              source.onended = () => {
                audioSourcesRef.current.delete(source);
                if (audioSourcesRef.current.size === 0) setIsModelSpeaking(false);
              };
            }

            if (message.serverContent?.interrupted) {
              audioSourcesRef.current.forEach(s => {
                try { s.stop(); } catch(e) {}
              });
              audioSourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setIsModelSpeaking(false);
            }
          },
          onclose: () => stopVoiceAssistant(),
          onerror: (e) => {
            console.error("Gemini Live Error:", e);
            stopVoiceAssistant();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          },
          systemInstruction: `You are Learndora. You are talking to ${user.name.split(' ')[0]}. You are a friendly academic navigator. Short, helpful responses.`
        }
      });

      liveSessionRef.current = await sessionPromise;

    } catch (err: any) {
      console.error("Voice Assistant Startup Error:", err);
      alert(err.message || "Could not start voice assistant.");
      setIsVoiceActive(false);
    }
  };

  const stopVoiceAssistant = () => {
    setIsVoiceActive(false);
    setIsModelSpeaking(false);
    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
    }
    if (liveSessionRef.current) {
      try { liveSessionRef.current.close(); } catch(e) {}
      liveSessionRef.current = null;
    }
    if (audioContextInRef.current) {
      try { audioContextInRef.current.close(); } catch(e) {}
      audioContextInRef.current = null;
    }
    if (audioContextOutRef.current) {
      try { audioContextOutRef.current.close(); } catch(e) {}
      audioContextOutRef.current = null;
    }
    audioSourcesRef.current.forEach(s => {
      try { s.stop(); } catch(e) {}
    });
    audioSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingFile(true);
    const type = file.type.startsWith('image/') ? 'image' : (file.type === 'application/pdf' ? 'pdf' : null);
    
    try {
      if (type === 'image') {
        const reader = new FileReader();
        reader.onload = (event) => {
          setAttachment({
            file,
            type: 'image',
            previewUrl: event.target?.result as string,
            base64Data: (event.target?.result as string).split(',')[1]
          });
          setIsProcessingFile(false);
        };
        reader.readAsDataURL(file);
      } else if (type === 'pdf') {
        const reader = new FileReader();
        reader.onload = async () => {
          const typedArray = new Uint8Array(reader.result as ArrayBuffer);
          const pdf = await (window as any).pdfjsLib.getDocument(typedArray).promise;
          let fullText = '';
          for (let i = 1; i <= Math.min(pdf.numPages, 10); i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            fullText += textContent.items.map((item: any) => item.str).join(' ') + '\n';
          }
          setAttachment({ file, type: 'pdf', previewUrl: '', extractedText: fullText });
          setIsProcessingFile(false);
        };
        reader.readAsArrayBuffer(file);
      }
    } catch (err) {
      console.error(err);
      setIsProcessingFile(false);
    }
  };

  const handleSend = async (overrideText?: string) => {
    const finalInput = overrideText || input;
    if ((!finalInput.trim() && !attachment) || isLoading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: finalInput || (attachment?.type === 'image' ? `[Image: ${attachment.file.name}]` : `[PDF: ${attachment.file.name}]`),
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    const currentAttachment = attachment;
    setAttachment(null);
    setIsLoading(true);

    try {
      let geminiAttachment = undefined;
      if (currentAttachment?.type === 'image') geminiAttachment = { mimeType: currentAttachment.file.type, data: currentAttachment.base64Data };
      else if (currentAttachment?.type === 'pdf') geminiAttachment = { textContext: currentAttachment.extractedText };

      const response = await geminiService.multiModalChat(
        finalInput || "Map out this material.",
        messages.map(m => ({ role: m.role, content: m.content })),
        geminiAttachment || (selectedDoc?.extractedText ? { textContext: selectedDoc.extractedText } : undefined)
      );

      const modelMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'model',
        content: response,
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, modelMsg]);

      if (isAutoVoice) {
        speakMessage(modelMsg);
      }
    } catch (error: any) {
      console.error("handleSend failed:", error);
      const errorMessage = error?.message || "Navigational error. Please re-orient and try again.";
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        role: 'model',
        content: `Error: ${errorMessage}. Check browser console for details.`,
        timestamp: new Date().toISOString(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = [
    { icon: <Zap className="w-4 h-4 text-amber-500" />, text: "Map core concepts" },
    { icon: <Compass className="w-4 h-4 text-violet-500" />, text: "Locate specific data" },
    { icon: <HelpCircle className="w-4 h-4 text-emerald-500" />, text: "Generate discovery quiz" },
    { icon: <Lightbulb className="w-4 h-4 text-rose-500" />, text: "Clarify with analogy" }
  ];

  if (!selectedDocId && !isGeneralChat) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-950">
        <div className="w-full max-w-4xl text-center">
          <h2 className="text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">
            Navigation begins with <span className="text-violet-600">curiosity.</span>
          </h2>
          <p className="text-xl text-slate-500 mb-12 max-w-2xl mx-auto">
            Select a textbook or launch a free-roam session with Learndora AI.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            <button
              onClick={() => setIsGeneralChat(true)}
              className="p-8 bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 hover:border-violet-500 shadow-sm hover:shadow-xl transition-all group"
            >
              <div className="w-14 h-14 bg-violet-600 rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform">
                <MessageSquare className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-black mb-2 dark:text-white">Free-Roam Assistant</h3>
              <p className="text-slate-500 dark:text-slate-400">General study advice or quick concept mapping.</p>
            </button>

            <div className="p-8 bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center">
                  <Compass className="w-5 h-5 text-slate-500" />
                </div>
                <h4 className="text-lg font-black dark:text-white">Knowledge Vault</h4>
              </div>
              <div className="flex-1 overflow-y-auto max-h-48 pr-2 space-y-2 no-scrollbar">
                {docs.map(doc => (
                  <button
                    key={doc.id}
                    onClick={() => onSelectDoc(doc.id)}
                    className="w-full text-left p-4 bg-slate-50 dark:bg-slate-800 hover:bg-violet-50 dark:hover:bg-violet-900/30 rounded-xl flex items-center justify-between group transition-all"
                  >
                    <span className="font-bold text-sm truncate max-w-[200px] dark:text-slate-200">{doc.name}</span>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
                {docs.length === 0 && <p className="text-sm text-slate-400 italic">Vault is currently empty.</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-950 relative overflow-hidden">
      {/* Voice Assistant Overlay */}
      {isVoiceActive && (
        <div className="absolute inset-0 z-50 bg-slate-900/90 dark:bg-violet-950/95 backdrop-blur-3xl flex flex-col items-center justify-center p-8 text-white animate-in fade-in duration-500">
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
             <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-500 rounded-full blur-[150px] animate-pulse" />
             <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-rose-500 rounded-full blur-[150px] animate-pulse [animation-delay:2s]" />
          </div>

          <button 
            onClick={stopVoiceAssistant}
            className="absolute top-8 right-8 p-5 bg-white/10 hover:bg-rose-500 rounded-full transition-all group z-10"
          >
            <PhoneOff className="w-8 h-8 group-hover:scale-110 transition-transform" />
          </button>

          <div className="flex-1 flex flex-col items-center justify-center space-y-12 w-full max-w-4xl z-10 text-center">
            <div className="relative group">
              <div className={`absolute inset-0 bg-white/10 rounded-full blur-3xl transition-all duration-1000 ${isModelSpeaking ? 'scale-150 opacity-100' : 'scale-100 opacity-50'}`} />
              <div className={`w-32 h-32 sm:w-56 sm:h-56 rounded-full border-2 border-white/20 flex items-center justify-center relative bg-white/5 transition-all duration-500 ${isModelSpeaking ? 'scale-110 border-violet-400 shadow-[0_0_50px_rgba(139,92,246,0.3)]' : ''}`}>
                <div className={`absolute inset-0 rounded-full border-4 border-violet-400/30 animate-ping ${isModelSpeaking ? 'opacity-100' : 'opacity-0'}`} />
                <Bot className={`w-12 h-12 sm:w-20 sm:h-20 transition-all ${isModelSpeaking ? 'text-violet-300' : 'text-slate-400'}`} />
              </div>
            </div>

            <div className="space-y-8 w-full">
              <div className="space-y-2">
                <p className="text-violet-300 font-black uppercase tracking-[0.4em] text-xs">Learndora Voice Active</p>
                <h3 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight min-h-[3em] flex items-center justify-center px-4">
                  {voiceModelTranscription || "Navigating your verbal requests..."}
                </h3>
              </div>
              
              <div className="h-px w-32 bg-white/10 mx-auto" />
              
              <div className="min-h-[4rem] flex flex-col items-center justify-center px-4">
                <p className="text-lg sm:text-2xl text-slate-400 font-medium italic opacity-80 leading-relaxed">
                  {voiceTranscription ? `"${voiceTranscription}"` : "Waiting for explorer signal..."}
                </p>
              </div>
            </div>
          </div>
          
          <div className="mt-8 flex items-center gap-4 text-xs font-black text-slate-500 tracking-widest uppercase">
             <Volume2 className="w-4 h-4" /> Real-time Knowledge Expedition
          </div>
        </div>
      )}

      {/* Audio Playback Controller */}
      {currentSpeakingId && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-40 animate-in slide-in-from-top-4 duration-500">
          <div className="bg-slate-900/90 dark:bg-slate-800/95 backdrop-blur-xl px-6 py-3 rounded-full border border-slate-700 shadow-2xl flex items-center gap-5 text-white">
            <div className="flex items-center gap-3 pr-5 border-r border-slate-700">
               {isVoiceLoading ? (
                 <Loader2 className="w-5 h-5 animate-spin text-violet-400" />
               ) : (
                 <div className="flex gap-1 items-center h-4">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className={`w-1 bg-violet-400 rounded-full animate-pulse`} style={{ height: `${20 + Math.random() * 80}%`, animationDelay: `${i * 0.1}s` }} />
                    ))}
                 </div>
               )}
               <span className="text-xs font-black tracking-widest uppercase text-slate-400">Discovery Audio</span>
            </div>
            
            <div className="flex items-center gap-4">
              <button 
                onClick={togglePauseSpeech}
                className="p-2 hover:bg-white/10 rounded-full transition-all text-violet-400"
              >
                {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
              </button>
              <button 
                onClick={stopCurrentSpeech}
                className="p-2 hover:bg-white/10 rounded-full transition-all text-rose-400"
              >
                <Square className="w-5 h-5 fill-current" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Messages Area */}
      <div 
        ref={scrollRef} 
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 sm:px-12 py-8 no-scrollbar scroll-smooth"
      >
        <div className="max-w-4xl mx-auto min-h-full flex flex-col">
          {messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-start justify-center py-20 animate-in fade-in slide-in-from-bottom-8 duration-1000">
              <h1 className="text-6xl font-black mb-4">
                <span className="bg-gradient-to-r from-violet-600 via-rose-500 to-amber-500 bg-clip-text text-transparent">
                  Hello, Explorer
                </span>
              </h1>
              <p className="text-3xl font-medium text-slate-400 mb-12">
                What discovery shall we make today?
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(s.text)}
                    className="p-6 bg-slate-50 dark:bg-slate-900 hover:bg-violet-50 dark:hover:bg-violet-900/30 rounded-2xl border border-slate-100 dark:border-slate-800 text-left transition-all group hover:scale-[1.02]"
                  >
                    <div className="mb-4">{s.icon}</div>
                    <p className="font-bold text-slate-700 dark:text-slate-300">{s.text}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-12 pb-32">
              {messages.map((m) => (
                <div 
                  key={m.id} 
                  className={`flex gap-4 sm:gap-8 ${m.role === 'user' ? 'flex-row-reverse' : ''} group animate-in fade-in slide-in-from-bottom-4 duration-500`}
                >
                  <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl overflow-hidden flex items-center justify-center flex-shrink-0 ${
                    m.role === 'user' ? (user.avatarUrl ? '' : 'bg-violet-600 text-white') : 'bg-slate-100 dark:bg-slate-800 text-violet-600'
                  }`}>
                    {m.role === 'user' ? (
                      user.avatarUrl ? (
                        <img src={user.avatarUrl} alt="User Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <UserIcon className="w-4 h-4 sm:w-5 h-5" />
                      )
                    ) : (
                      <Bot className="w-4 h-4 sm:w-5 h-5" />
                    )}
                  </div>
                  <div className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} flex-1`}>
                    <div className={`${m.role === 'user' ? 'bg-violet-600 text-white px-6 py-4 rounded-[2rem] rounded-tr-none shadow-lg' : ''} w-full`}>
                      <MessageContent 
                        content={m.content} 
                        role={m.role} 
                        isSpeaking={currentSpeakingId === m.id}
                        onSpeak={() => speakMessage(m)}
                      />
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-8 animate-pulse">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 text-violet-400 animate-spin" />
                  </div>
                  <div className="space-y-3 flex-1 mt-2">
                    <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-3/4" />
                    <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/2" />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Input Zone */}
      <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-8 pointer-events-none">
        <div className="max-w-4xl mx-auto pointer-events-auto">
          {attachment && (
            <div className="mb-4 p-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-3xl flex items-center gap-4 animate-in slide-in-from-bottom-4">
              <div className="relative">
                {attachment.type === 'image' ? (
                  <img src={attachment.previewUrl} className="w-16 h-16 object-cover rounded-xl" alt="Preview" />
                ) : (
                  <div className="w-16 h-16 bg-violet-50 dark:bg-violet-500/10 rounded-xl flex items-center justify-center">
                    <FileText className="w-8 h-8 text-violet-600" />
                  </div>
                )}
                <button onClick={() => setAttachment(null)} className="absolute -top-2 -right-2 bg-slate-900 text-white rounded-full p-1 shadow-lg hover:bg-rose-500 transition-colors">
                  <X className="w-3 h-3" />
                </button>
              </div>
              <div>
                <p className="text-sm font-black dark:text-white truncate max-w-xs">{attachment.file.name}</p>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black">Ready for Discovery</p>
              </div>
            </div>
          )}

          <div className="bg-slate-100 dark:bg-slate-900/90 backdrop-blur-2xl border border-slate-200 dark:border-slate-800 rounded-[2.5rem] shadow-2xl p-2 sm:p-3 flex flex-col sm:flex-row items-stretch sm:items-end gap-2 focus-within:ring-4 focus-within:ring-violet-500/10 transition-all">
            <div className="flex flex-1 items-end gap-1">
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading || isProcessingFile}
                className="p-4 text-slate-500 hover:text-violet-600 hover:bg-white dark:hover:bg-slate-800 rounded-full transition-all"
              >
                <Paperclip className="w-6 h-6" />
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*,.pdf" />
              </button>
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder={selectedDocId ? `Ask Learndora about ${selectedDoc?.name}...` : "Discover anything with Learndora..."}
                className="flex-1 bg-transparent py-4 px-4 text-lg outline-none resize-none no-scrollbar dark:text-white"
              />
            </div>
            
            <div className="flex items-center gap-2 p-2 sm:p-0">
               <button
                onClick={() => setIsAutoVoice(!isAutoVoice)}
                className={`p-4 rounded-full transition-all group flex items-center gap-2 ${isAutoVoice ? 'bg-violet-600 text-white' : 'text-slate-400 hover:bg-white dark:hover:bg-slate-800'}`}
                title="Toggle Auto-Voice"
              >
                {isAutoVoice ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
              </button>

              <button
                onClick={startVoiceAssistant}
                className="p-4 text-violet-600 hover:bg-white dark:hover:bg-slate-800 rounded-full transition-all group"
                title="Exploration Voice Mode"
              >
                <Mic className="w-6 h-6 group-hover:scale-110 transition-transform" />
              </button>

              <button
                onClick={() => handleSend()}
                disabled={(!input.trim() && !attachment) || isLoading}
                className="p-4 bg-violet-600 text-white rounded-full hover:bg-violet-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 transition-all shadow-lg hover:scale-105 active:scale-95"
              >
                <Send className="w-6 h-6" />
              </button>
            </div>
          </div>
          <p className="text-center text-[10px] text-slate-400 font-bold mt-4 uppercase tracking-[0.2em]">
            Learndora AI aids your discovery; always verify important coordinates.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
