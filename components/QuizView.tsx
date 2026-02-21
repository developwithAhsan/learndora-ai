
import React, { useState, useEffect } from 'react';
import { PDFDocument, QuizQuestion } from '../types.ts';
import { geminiService } from '../services/gemini.ts';
import { ArrowLeft, Loader2, CheckCircle2, XCircle, BrainCircuit, RefreshCw } from 'lucide-react';

interface QuizViewProps {
  doc: PDFDocument;
  onClose: () => void;
}

const QuizView: React.FC<QuizViewProps> = ({ doc, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    generateQuiz();
  }, [doc]);

  const generateQuiz = async () => {
    setLoading(true);
    setQuestions([]);
    setCurrentIndex(0);
    setScore(0);
    setIsAnswered(false);
    setSelectedOption(null);
    setShowResults(false);

    try {
      const q = await geminiService.generateQuiz(doc.extractedText);
      setQuestions(q);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleOptionClick = (option: string) => {
    if (isAnswered) return;
    setSelectedOption(option);
  };

  const handleCheck = () => {
    if (!selectedOption) return;
    const currentQ = questions[currentIndex];
    if (selectedOption === currentQ.correctAnswer) {
      setScore(prev => prev + 1);
    }
    setIsAnswered(true);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResults(true);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
        <p className="text-slate-500 font-medium">Gemini is reading "{doc.name}" to create your quiz...</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="text-center p-12">
        <p className="text-slate-500 mb-4">Couldn't generate a quiz for this document. It might be too short or complex.</p>
        <button onClick={onClose} className="text-indigo-600 font-bold">Return to Dashboard</button>
      </div>
    );
  }

  if (showResults) {
    return (
      <div className="max-w-xl mx-auto bg-white p-12 rounded-3xl shadow-sm text-center">
        <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <BrainCircuit className="w-10 h-10 text-indigo-600" />
        </div>
        <h2 className="text-3xl font-bold mb-2">Quiz Complete!</h2>
        <p className="text-slate-500 mb-8">You scored {score} out of {questions.length}</p>
        
        <div className="mb-8">
          <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden">
            <div className="bg-indigo-600 h-full transition-all" style={{ width: `${(score/questions.length)*100}%` }} />
          </div>
        </div>

        <div className="flex gap-4">
          <button onClick={generateQuiz} className="flex-1 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4" /> Try Again
          </button>
          <button onClick={onClose} className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors">
            Finish
          </button>
        </div>
      </div>
    );
  }

  const q = questions[currentIndex];

  return (
    <div className="max-w-3xl mx-auto h-full flex flex-col">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-500" />
        </button>
        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="bg-indigo-600 h-full transition-all duration-500" 
            style={{ width: `${((currentIndex) / questions.length) * 100}%` }} 
          />
        </div>
        <span className="text-sm font-bold text-slate-400">Q{currentIndex + 1} / {questions.length}</span>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm flex-1 flex flex-col">
        <h3 className="text-2xl font-bold text-slate-900 mb-8">{q.question}</h3>
        
        <div className="space-y-4 flex-1">
          {q.options.map((opt, i) => {
            let stateClass = "border-slate-200 hover:border-indigo-300 bg-white";
            if (selectedOption === opt) stateClass = "border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600";
            if (isAnswered) {
              if (opt === q.correctAnswer) stateClass = "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500";
              else if (selectedOption === opt && opt !== q.correctAnswer) stateClass = "border-red-500 bg-red-50 ring-1 ring-red-500";
              else stateClass = "border-slate-100 opacity-50";
            }

            return (
              <button
                key={i}
                disabled={isAnswered}
                onClick={() => handleOptionClick(opt)}
                className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center justify-between group ${stateClass}`}
              >
                <span className="font-medium text-slate-700">{opt}</span>
                {isAnswered && opt === q.correctAnswer && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                {isAnswered && selectedOption === opt && opt !== q.correctAnswer && <XCircle className="w-5 h-5 text-red-600" />}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="mt-8 p-4 bg-slate-50 rounded-2xl border border-slate-100 animate-in fade-in slide-in-from-bottom-2">
            <p className="text-sm font-bold text-slate-900 mb-1">Explanation</p>
            <p className="text-sm text-slate-600 leading-relaxed">{q.explanation}</p>
          </div>
        )}

        <div className="mt-8">
          {!isAnswered ? (
            <button
              onClick={handleCheck}
              disabled={!selectedOption}
              className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 disabled:bg-slate-200 transition-all"
            >
              Check Answer
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
            >
              {currentIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizView;
