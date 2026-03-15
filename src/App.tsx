/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calculator, 
  Brain, 
  Mountain, 
  Settings as SettingsIcon, 
  ChevronLeft, 
  Send, 
  Trophy, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  HelpCircle,
  Menu,
  X,
  User,
  TrendingUp,
  History,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Eye,
  EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { marked } from 'marked';
import Swal from 'sweetalert2';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { AppData, Subject, Question, Session } from './types';
import { INITIAL_DATA, MODELS } from './constants';
import { callGeminiAI, getTutorPrompt } from './services/geminiService';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  // --- State ---
  const [data, setData] = useState<AppData>(() => {
    const saved = localStorage.getItem('atoan_data');
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [showApiKey, setShowApiKey] = useState(false);
  const [currentView, setCurrentView] = useState<'dashboard' | 'subject' | 'quiz' | 'tutor' | 'history'>('dashboard');
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // --- Persistence ---
  useEffect(() => {
    localStorage.setItem('atoan_data', JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    localStorage.setItem('gemini_api_key', apiKey);
  }, [apiKey]);

  // --- MathJax Refresh ---
  useEffect(() => {
    if ((window as any).MathJax) {
      (window as any).MathJax.typesetPromise?.();
    }
  });

  // --- Handlers ---
  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    Swal.fire({
      title: 'Đã lưu!',
      text: 'API Key của bạn đã được lưu an toàn.',
      icon: 'success',
      timer: 1500,
      showConfirmButton: false
    });
  };

  const startQuiz = (subject: Subject) => {
    setSelectedSubject(subject);
    setCurrentView('quiz');
  };

  const openTutor = (subject: Subject) => {
    setSelectedSubject(subject);
    setCurrentView('tutor');
  };

  // --- Components ---

  const Header = () => (
    <header className="sticky top-0 z-30 w-full bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-orange-500 rounded-xl flex items-center justify-center text-white shadow-lg">
            <Calculator size={24} />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-orange-600 bg-clip-text text-transparent">
            A Toán
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
          >
            <SettingsIcon size={20} />
          </button>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-orange-50 text-orange-700 rounded-full text-sm font-medium border border-orange-100">
            <Mountain size={16} />
            <span>{data.progress.mountainHeight}m</span>
          </div>
        </div>
      </div>
    </header>
  );

  const Sidebar = () => (
    <AnimatePresence>
      {isSidebarOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          />
          <motion.aside 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-80 bg-white shadow-2xl z-50 p-6 overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-slate-800">Cài đặt</h2>
              <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-slate-100 rounded-full">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6">
              <section>
                <label className="block text-sm font-medium text-slate-700 mb-2">Gemini API Key</label>
                <div className="relative">
                  <input 
                    type={showApiKey ? "text" : "password"}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Nhập API Key của bạn..."
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  />
                  <button 
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Lấy key tại <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-blue-600 hover:underline">AI Studio</a>. Key được lưu cục bộ trên máy bạn.
                </p>
              </section>

              <section>
                <label className="block text-sm font-medium text-slate-700 mb-2">Mô hình AI</label>
                <select 
                  value={data.settings.model}
                  onChange={(e) => setData({...data, settings: {...data.settings, model: e.target.value}})}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {MODELS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </section>

              <div className="pt-6 border-t border-slate-100">
                <button 
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'atoan_backup.json';
                    a.click();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors mb-3"
                >
                  <History size={18} />
                  <span>Sao lưu dữ liệu</span>
                </button>
                <button 
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = '.json';
                    input.onchange = (e: any) => {
                      const file = e.target.files[0];
                      const reader = new FileReader();
                      reader.onload = (re) => {
                        try {
                          const importedData = JSON.parse(re.target?.result as string);
                          setData(importedData);
                          Swal.fire('Thành công!', 'Dữ liệu đã được khôi phục.', 'success');
                        } catch (err) {
                          Swal.fire('Lỗi', 'File không hợp lệ.', 'error');
                        }
                      };
                      reader.readAsText(file);
                    };
                    input.click();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors mb-3"
                >
                  <TrendingUp size={18} />
                  <span>Khôi phục dữ liệu</span>
                </button>
                <button 
                  onClick={() => {
                    Swal.fire({
                      title: 'Xóa dữ liệu?',
                      text: "Hành động này sẽ xóa toàn bộ tiến trình học tập của bạn!",
                      icon: 'warning',
                      showCancelButton: true,
                      confirmButtonColor: '#ef4444',
                      cancelButtonColor: '#64748b',
                      confirmButtonText: 'Xóa ngay',
                      cancelButtonText: 'Hủy'
                    }).then((result) => {
                      if (result.isConfirmed) {
                        setData(INITIAL_DATA);
                        localStorage.removeItem('atoan_data');
                        Swal.fire('Đã xóa!', 'Dữ liệu đã được đặt lại.', 'success');
                      }
                    });
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <RotateCcw size={18} />
                  <span>Đặt lại ứng dụng</span>
                </button>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );

  const Dashboard = () => (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero Section */}
      <section className="mb-12">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-3xl font-bold mb-2">Chào mừng bạn đến với A Toán!</h2>
            <p className="text-blue-100 max-w-lg mb-6">
              Cùng nhau leo lên đỉnh núi kiến thức bằng cách giải các bài toán thú vị từ bản làng mình nhé.
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="bg-white/20 backdrop-blur-md rounded-2xl px-6 py-4 flex items-center gap-4">
                <div className="w-12 h-12 bg-white/30 rounded-xl flex items-center justify-center">
                  <Mountain size={28} />
                </div>
                <div>
                  <div className="text-xs text-blue-100 uppercase tracking-wider font-semibold">Độ cao hiện tại</div>
                  <div className="text-2xl font-bold">{data.progress.mountainHeight}m</div>
                </div>
              </div>
              <div className="bg-white/20 backdrop-blur-md rounded-2xl px-6 py-4 flex items-center gap-4">
                <div className="w-12 h-12 bg-white/30 rounded-xl flex items-center justify-center">
                  <Trophy size={28} />
                </div>
                <div>
                  <div className="text-xs text-blue-100 uppercase tracking-wider font-semibold">Điểm trung bình</div>
                  <div className="text-2xl font-bold">{data.progress.averageScore}%</div>
                </div>
              </div>
            </div>
          </div>
          {/* Decorative elements */}
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute right-10 top-10 text-white/10">
            <Mountain size={200} />
          </div>
        </div>
      </section>

      {/* Subjects Grid */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-slate-800">Môn học & Chủ đề</h3>
          <div className="text-sm text-slate-500 font-medium">Chọn một chủ đề để bắt đầu</div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.subjects.map((subject) => (
            <motion.div 
              key={subject.id}
              whileHover={{ y: -5 }}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg",
                  subject.icon === 'Calculator' ? "bg-blue-500" : 
                  subject.icon === 'Brain' ? "bg-purple-500" : "bg-emerald-500"
                )}>
                  {subject.icon === 'Calculator' ? <Calculator size={24} /> : 
                   subject.icon === 'Brain' ? <Brain size={24} /> : <Mountain size={24} />}
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full">
                  {subject.questionsCount} bài tập
                </span>
              </div>
              <h4 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
                {subject.name}
              </h4>
              <p className="text-slate-600 text-sm mb-6 line-clamp-2">
                {subject.description}
              </p>
              <div className="flex gap-2">
                <button 
                  onClick={() => startQuiz(subject)}
                  className="flex-1 bg-slate-900 text-white py-2.5 rounded-xl font-semibold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                >
                  Luyện tập
                </button>
                <button 
                  onClick={() => openTutor(subject)}
                  className="px-4 py-2.5 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors"
                  title="Hỏi trợ lý AI"
                >
                  <Sparkles size={18} className="text-orange-500" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Recent Sessions */}
      {data.sessions.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-slate-800">Lịch sử leo núi</h3>
            <button 
              onClick={() => setCurrentView('history')}
              className="text-sm text-blue-600 font-semibold hover:underline"
            >
              Xem tất cả
            </button>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-semibold">Ngày học</th>
                  <th className="px-6 py-4 font-semibold">Chủ đề</th>
                  <th className="px-6 py-4 font-semibold">Kết quả</th>
                  <th className="px-6 py-4 font-semibold">Thời gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.sessions.slice(-5).reverse().map((session) => (
                  <tr key={session.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(session.date).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-800">
                      {data.subjects.find(s => s.id === session.subjectId)?.name}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={cn(
                              "h-full rounded-full",
                              session.score >= 80 ? "bg-emerald-500" : 
                              session.score >= 50 ? "bg-orange-500" : "bg-red-500"
                            )}
                            style={{ width: `${session.score}%` }}
                          />
                        </div>
                        <span className="text-sm font-bold text-slate-700">{session.score}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {Math.floor(session.timeSpent / 60)}p {session.timeSpent % 60}s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );

  const QuizView = () => {
    const questions = useMemo(() => 
      data.questions.filter(q => q.subjectId === selectedSubject?.id),
      [selectedSubject]
    );
    
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [isFinished, setIsFinished] = useState(false);
    const [timeLeft, setTimeLeft] = useState(questions.length * 60); // 1 minute per question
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
        subjectId: selectedSubject!.id,
        score,
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        timeSpent,
        date: new Date().toISOString()
      };

      // Update progress
      const newSessions = [...data.sessions, newSession];
      const avgScore = Math.round(newSessions.reduce((acc, s) => acc + s.score, 0) / newSessions.length);
      const heightGain = Math.floor(score / 10); // Gain height based on score

      setData({
        ...data,
        sessions: newSessions,
        progress: {
          ...data.progress,
          totalAttempts: data.progress.totalAttempts + 1,
          averageScore: avgScore,
          mountainHeight: data.progress.mountainHeight + heightGain
        }
      });

      setIsFinished(true);
    };

    if (isFinished) {
      const session = data.sessions[data.sessions.length - 1];
      return (
        <div className="max-w-3xl mx-auto px-4 py-12 text-center">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-10 shadow-xl border border-slate-100"
          >
            <div className="w-24 h-24 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trophy size={48} />
            </div>
            <h2 className="text-3xl font-bold text-slate-800 mb-2">Kết quả bài học</h2>
            <p className="text-slate-500 mb-8">Bạn đã hoàn thành chủ đề {selectedSubject?.name}</p>
            
            <div className="grid grid-cols-3 gap-4 mb-10">
              <div className="bg-slate-50 p-4 rounded-2xl">
                <div className="text-2xl font-bold text-slate-800">{session.score}%</div>
                <div className="text-xs text-slate-500 uppercase font-semibold">Điểm số</div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl">
                <div className="text-2xl font-bold text-slate-800">{session.correctAnswers}/{session.totalQuestions}</div>
                <div className="text-xs text-slate-500 uppercase font-semibold">Đúng</div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl">
                <div className="text-2xl font-bold text-slate-800">{Math.floor(session.timeSpent / 60)}p</div>
                <div className="text-xs text-slate-500 uppercase font-semibold">Thời gian</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => setCurrentView('dashboard')}
                className="flex-1 bg-slate-900 text-white py-3.5 rounded-2xl font-bold hover:bg-slate-800 transition-all"
              >
                Về trang chủ
              </button>
              <button 
                onClick={() => {
                  setCurrentIndex(0);
                  setAnswers({});
                  setIsFinished(false);
                  setTimeLeft(questions.length * 60);
                }}
                className="flex-1 bg-white border-2 border-slate-200 text-slate-700 py-3.5 rounded-2xl font-bold hover:bg-slate-50 transition-all"
              >
                Làm lại
              </button>
            </div>
          </motion.div>
        </div>
      );
    }

    const currentQuestion = questions[currentIndex];

    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <button 
            onClick={() => setCurrentView('dashboard')}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-medium transition-colors"
          >
            <ChevronLeft size={20} />
            <span>Thoát</span>
          </button>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full text-slate-700 font-bold">
              <Clock size={18} className="text-blue-500" />
              <span>{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</span>
            </div>
            <div className="text-sm font-bold text-slate-400">
              Câu {currentIndex + 1} / {questions.length}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-slate-100 rounded-full mb-10 overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            className="h-full bg-blue-500"
          />
        </div>

        <motion.div 
          key={currentQuestion.id}
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 mb-8"
        >
          <h3 className="text-xl font-bold text-slate-800 mb-8 leading-relaxed">
            {currentQuestion.content}
          </h3>

          <div className="space-y-4">
            {currentQuestion.options?.map((option, idx) => (
              <button 
                key={idx}
                onClick={() => setAnswers({ ...answers, [currentQuestion.id]: option })}
                className={cn(
                  "w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center justify-between group",
                  answers[currentQuestion.id] === option 
                    ? "border-blue-500 bg-blue-50 text-blue-700" 
                    : "border-slate-100 hover:border-slate-200 hover:bg-slate-50 text-slate-600"
                )}
              >
                <span className="font-medium">{option}</span>
                <div className={cn(
                  "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                  answers[currentQuestion.id] === option 
                    ? "border-blue-500 bg-blue-500 text-white" 
                    : "border-slate-200 group-hover:border-slate-300"
                )}>
                  {answers[currentQuestion.id] === option && <CheckCircle2 size={14} />}
                </div>
              </button>
            ))}
          </div>
        </motion.div>

        <div className="flex justify-between items-center">
          <button 
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex(prev => prev - 1)}
            className="px-6 py-3 text-slate-500 font-bold disabled:opacity-30"
          >
            Câu trước
          </button>
          
          {currentIndex === questions.length - 1 ? (
            <button 
              onClick={finishQuiz}
              disabled={!answers[currentQuestion.id]}
              className="bg-orange-500 text-white px-10 py-3.5 rounded-2xl font-bold shadow-lg shadow-orange-200 hover:bg-orange-600 transition-all disabled:opacity-50"
            >
              Nộp bài
            </button>
          ) : (
            <button 
              onClick={() => setCurrentIndex(prev => prev + 1)}
              disabled={!answers[currentQuestion.id]}
              className="bg-blue-600 text-white px-10 py-3.5 rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all disabled:opacity-50"
            >
              Tiếp theo
            </button>
          )}
        </div>
      </div>
    );
  };

  const AITutorView = () => {
    const [messages, setMessages] = useState<{role: 'user' | 'ai', content: string}[]>([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = React.useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }, [messages, isTyping]);

    const handleSend = async () => {
      if (!input.trim() || isTyping) return;
      
      const userMsg = input.trim();
      setInput('');
      setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
      setIsTyping(true);

      try {
        const prompt = getTutorPrompt(userMsg, `Chủ đề hiện tại: ${selectedSubject?.name}.`);
        const response = await callGeminiAI(prompt);
        if (response) {
          setMessages(prev => [...prev, { role: 'ai', content: response }]);
        }
      } catch (error: any) {
        Swal.fire('Lỗi', error.message || 'Không thể kết nối với AI.', 'error');
      } finally {
        setIsTyping(false);
      }
    };

    return (
      <div className="max-w-4xl mx-auto px-4 py-8 h-[calc(100vh-120px)] flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setCurrentView('dashboard')} className="p-2 hover:bg-slate-100 rounded-full">
              <ChevronLeft size={20} />
            </button>
            <div>
              <h3 className="font-bold text-slate-800">Trợ lý A Toán</h3>
              <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                Đang trực tuyến
              </p>
            </div>
          </div>
          <button 
            onClick={() => setMessages([])}
            className="text-xs font-bold text-slate-400 hover:text-slate-600 uppercase tracking-wider"
          >
            Xóa hội thoại
          </button>
        </div>

        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto space-y-6 mb-6 pr-2 scroll-smooth"
        >
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="w-20 h-20 bg-orange-100 text-orange-600 rounded-3xl flex items-center justify-center mb-6">
                <Sparkles size={40} />
              </div>
              <h4 className="text-xl font-bold text-slate-800 mb-2">Chào bạn! Mình là A Toán.</h4>
              <p className="text-slate-500 max-w-sm">
                Bạn đang gặp khó khăn ở bài toán nào? Hãy kể cho mình nghe, mình sẽ gợi ý để bạn tự tìm ra lời giải nhé!
              </p>
            </div>
          )}

          {messages.map((msg, idx) => (
            <motion.div 
              key={idx}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className={cn(
                "flex gap-4",
                msg.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center shadow-sm",
                msg.role === 'user' ? "bg-slate-800 text-white" : "bg-orange-500 text-white"
              )}>
                {msg.role === 'user' ? <User size={20} /> : <Calculator size={20} />}
              </div>
              <div className={cn(
                "max-w-[80%] p-4 rounded-2xl shadow-sm",
                msg.role === 'user' ? "bg-blue-600 text-white rounded-tr-none" : "bg-white border border-slate-100 rounded-tl-none text-slate-800"
              )}>
                <div 
                  className="prose prose-slate max-w-none prose-sm"
                  dangerouslySetInnerHTML={{ __html: marked.parse(msg.content) }}
                />
              </div>
            </motion.div>
          ))}

          {isTyping && (
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-sm">
                <Calculator size={20} />
              </div>
              <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none shadow-sm flex gap-1">
                <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Hỏi A Toán về bài tập của bạn..."
            className="w-full pl-6 pr-14 py-4 bg-white border border-slate-200 rounded-2xl shadow-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    );
  };

  const HistoryView = () => (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => setCurrentView('dashboard')} className="p-2 hover:bg-slate-100 rounded-full">
          <ChevronLeft size={20} />
        </button>
        <h3 className="text-2xl font-bold text-slate-800">Lịch sử leo núi</h3>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4 font-semibold">Ngày học</th>
              <th className="px-6 py-4 font-semibold">Chủ đề</th>
              <th className="px-6 py-4 font-semibold">Điểm số</th>
              <th className="px-6 py-4 font-semibold">Đúng/Tổng</th>
              <th className="px-6 py-4 font-semibold">Thời gian</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.sessions.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                  Chưa có lịch sử học tập. Hãy bắt đầu bài học đầu tiên nhé!
                </td>
              </tr>
            ) : (
              [...data.sessions].reverse().map((session) => (
                <tr key={session.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {new Date(session.date).toLocaleString('vi-VN')}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-800">
                    {data.subjects.find(s => s.id === session.subjectId)?.name}
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-xs font-bold",
                      session.score >= 80 ? "bg-emerald-100 text-emerald-700" : 
                      session.score >= 50 ? "bg-orange-100 text-orange-700" : "bg-red-100 text-red-700"
                    )}>
                      {session.score}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {session.correctAnswers} / {session.totalQuestions}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {Math.floor(session.timeSpent / 60)}p {session.timeSpent % 60}s
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <Sidebar />
      
      <main className="flex-1 pb-20 sm:pb-0">
        <AnimatePresence mode="wait">
          {currentView === 'dashboard' && (
            <motion.div key="dash" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <Dashboard />
            </motion.div>
          )}
          {currentView === 'quiz' && (
            <motion.div key="quiz" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }}>
              <QuizView />
            </motion.div>
          )}
          {currentView === 'tutor' && (
            <motion.div key="tutor" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <AITutorView />
            </motion.div>
          )}
          {currentView === 'history' && (
            <motion.div key="history" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <HistoryView />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer / Bottom Nav for Mobile */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 flex justify-between items-center z-30">
        <button 
          onClick={() => setCurrentView('dashboard')}
          className={cn("p-2 rounded-xl transition-colors", currentView === 'dashboard' ? "text-blue-600 bg-blue-50" : "text-slate-400")}
        >
          <Calculator size={24} />
        </button>
        <button 
          onClick={() => setCurrentView('tutor')}
          className={cn("p-2 rounded-xl transition-colors", currentView === 'tutor' ? "text-orange-600 bg-orange-50" : "text-slate-400")}
        >
          <Sparkles size={24} />
        </button>
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="p-2 text-slate-400"
        >
          <SettingsIcon size={24} />
        </button>
      </nav>
    </div>
  );
}
