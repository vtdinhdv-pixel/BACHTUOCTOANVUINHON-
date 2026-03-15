import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Sparkles, 
  ChevronRight,
  Trophy,
  RotateCcw,
  Home,
  Calculator
} from 'lucide-react';
import { Question, Subject, AppData, Session } from '../../types';
import { cn } from '../shared/Utils';

interface QuizViewProps {
  data: AppData;
  setData: (data: AppData) => void;
  selectedSubject: Subject;
  setCurrentView: (view: 'dashboard' | 'subject' | 'quiz' | 'tutor' | 'history') => void;
  onOpenTutor: (subject: Subject) => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  data,
  setData,
  selectedSubject,
  setCurrentView,
  onOpenTutor
}) => {
  const questions = useMemo(() => 
    data.questions.filter(q => q.subjectId === selectedSubject?.id),
    [selectedSubject, data.questions]
  );
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(questions.length * 60);
  const [startTime] = useState(Date.now());

  useEffect(() => {
    if (isFinished) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          finishQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isFinished]);

  const finishQuiz = () => {
    const correctCount = questions.reduce((acc, q) => 
      answers[q.id] === q.correctAnswer ? acc + 1 : acc, 0
    );
    const score = Math.round((correctCount / questions.length) * 100);
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);

    const newSession: Session = {
      id: Date.now().toString(),
      subjectId: selectedSubject.id,
      score,
      totalQuestions: questions.length,
      correctAnswers: correctCount,
      timeSpent,
      date: new Date().toISOString()
    };

    const newSessions = [...data.sessions, newSession];
    const avgScore = Math.round(newSessions.reduce((acc, s) => acc + s.score, 0) / newSessions.length);
    const heightGain = Math.floor(score / 10);

    const updatedSubjectProgress = { ...data.progress.subjectProgress };
    if (!updatedSubjectProgress[selectedSubject.id] || score > updatedSubjectProgress[selectedSubject.id]) {
        updatedSubjectProgress[selectedSubject.id] = score;
    }

    setData({
      ...data,
      sessions: newSessions,
      progress: {
        ...data.progress,
        totalAttempts: data.progress.totalAttempts + 1,
        averageScore: avgScore,
        mountainHeight: data.progress.mountainHeight + heightGain,
        subjectProgress: updatedSubjectProgress
      }
    });

    setIsFinished(true);
  };

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;
  const score = isFinished ? Math.round((questions.reduce((acc, q) => answers[q.id] === q.correctAnswer ? acc + 1 : acc, 0) / questions.length) * 100) : 0;

  if (isFinished) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto px-4 py-12 text-center"
      >
        <div className="glass rounded-[3rem] p-12 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-slate-100">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${score}%` }}
              className={cn(
                "h-full transition-all duration-1000",
                score >= 80 ? "bg-emerald-500" : score >= 50 ? "bg-orange-500" : "bg-red-500"
              )}
            />
          </div>

          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-8 inline-flex p-6 rounded-full bg-slate-50 text-orange-500 relative"
          >
            <Trophy size={64} className="animate-bounce" />
            <div className="absolute -top-2 -right-2 bg-gradient-premium p-2 rounded-full text-white shadow-lg">
              <Sparkles size={20} />
            </div>
          </motion.div>

          <h2 className="text-4xl font-black text-slate-900 mb-4">Hoàn thành thử thách!</h2>
          <p className="text-slate-500 text-lg mb-10">
            Chúc mừng bạn đã chinh phục được chủ đề <span className="font-bold text-premium-blue">{selectedSubject.name}</span>.
          </p>

          <div className="grid grid-cols-2 gap-6 mb-12">
            <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
              <div className="text-3xl font-black text-slate-900 mb-1">{score}%</div>
              <div className="text-sm font-medium text-slate-400 uppercase tracking-widest">Độ chính xác</div>
            </div>
            <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
              <div className="text-3xl font-black text-slate-900 mb-1">
                {Math.round(score * questions.length / 100)}/{questions.length}
              </div>
              <div className="text-sm font-medium text-slate-400 uppercase tracking-widest">Số câu đúng</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              onClick={() => setCurrentView('dashboard')}
              className="flex-1 px-8 py-4 bg-gradient-premium text-white rounded-2xl font-bold shadow-xl hover:shadow-blue-200/50 transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <Home size={20} />
              Về trang chủ
            </button>
            <button 
              onClick={() => {
                setCurrentIndex(0);
                setAnswers({});
                setIsFinished(false);
                setTimeLeft(questions.length * 60);
              }}
              className="flex-1 px-8 py-4 bg-white border-2 border-slate-100 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <RotateCcw size={20} />
              Làm lại
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={() => setCurrentView('dashboard')}
          className="p-3 hover:bg-white rounded-2xl text-slate-600 transition-all shadow-sm hover:shadow-md"
        >
          <ArrowLeft size={24} />
        </button>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 px-5 py-2.5 glass rounded-2xl shadow-sm border-slate-100">
            <Clock size={20} className={cn(timeLeft < 10 ? "text-red-500 animate-pulse" : "text-premium-blue")} />
            <span className={cn("text-xl font-black tabular-nums", timeLeft < 10 ? "text-red-500" : "text-slate-800")}>
              {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
            </span>
          </div>
          
          <button 
            onClick={() => onOpenTutor(selectedSubject)}
            className="flex items-center gap-2 px-5 py-2.5 bg-orange-50 text-orange-700 rounded-2xl font-bold border border-orange-100 shadow-sm hover:bg-orange-100 transition-all group"
          >
            <Sparkles size={18} className="group-hover:rotate-12 transition-transform" />
            <span>Hỏi AI</span>
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-10">
        <div className="flex justify-between items-end mb-3">
          <span className="text-sm font-bold text-slate-400 tracking-widest uppercase">
            Câu hỏi {currentIndex + 1} / {questions.length}
          </span>
          <span className="text-xl font-black text-premium-blue">{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden shadow-inner">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-gradient-premium rounded-full"
          />
        </div>
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="glass rounded-[2.5rem] p-8 md:p-12 mb-8 shadow-2xl overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Calculator size={120} />
          </div>

          <h3 className="text-2xl md:text-3xl font-bold text-slate-800 mb-12 leading-tight">
            {currentQuestion?.text}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion?.options.map((option, idx) => (
              <button
                key={idx}
                disabled={answers[currentQuestion.id] !== undefined}
                onClick={() => setAnswers({ ...answers, [currentQuestion.id]: idx })}
                className={cn(
                  "relative group flex items-center p-6 rounded-[1.5rem] text-left transition-all duration-300 border-2 overflow-hidden",
                  answers[currentQuestion.id] === undefined
                    ? "bg-white border-slate-100 hover:border-premium-blue hover:shadow-xl hover:-translate-y-1" 
                    : idx === currentQuestion.correctAnswer
                      ? "bg-emerald-50 border-emerald-500 scale-[1.02] shadow-lg shadow-emerald-100"
                      : answers[currentQuestion.id] === idx
                        ? "bg-red-50 border-red-500 opacity-80"
                        : "bg-white border-slate-50 opacity-40"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center mr-4 font-bold text-lg shrink-0 transition-colors",
                  answers[currentQuestion.id] === undefined
                    ? "bg-slate-50 text-slate-400 group-hover:bg-premium-blue group-hover:text-white"
                    : idx === currentQuestion.correctAnswer
                      ? "bg-emerald-500 text-white"
                      : answers[currentQuestion.id] === idx
                        ? "bg-red-500 text-white"
                        : "bg-slate-50 text-slate-300"
                )}>
                  {String.fromCharCode(65 + idx)}
                </div>
                
                <span className={cn(
                  "text-lg font-semibold transition-colors",
                  answers[currentQuestion.id] === undefined ? "text-slate-700" : "text-slate-800"
                )}>
                  {option}
                </span>

                {answers[currentQuestion.id] !== undefined && idx === currentQuestion.correctAnswer && (
                  <CheckCircle2 className="absolute right-6 text-emerald-500" size={24} />
                )}
                {answers[currentQuestion.id] === idx && answers[currentQuestion.id] !== currentQuestion.correctAnswer && (
                  <XCircle className="absolute right-6 text-red-500" size={24} />
                )}
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex justify-end h-16">
        <AnimatePresence>
          {answers[currentQuestion.id] !== undefined && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={() => {
                if (currentIndex === questions.length - 1) {
                  finishQuiz();
                } else {
                  setCurrentIndex(prev => prev + 1);
                }
              }}
              className="px-10 py-5 bg-gradient-premium text-white rounded-[1.5rem] font-bold shadow-xl hover:shadow-blue-200/50 flex items-center gap-2 active:scale-95 transition-all"
            >
              <span>{currentIndex === questions.length - 1 ? "Xem kết quả" : "Câu tiếp theo"}</span>
              <ChevronRight size={20} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
