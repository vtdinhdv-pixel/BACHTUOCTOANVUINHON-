import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  Eraser,
  MessageCircle,
  AlertCircle,
  ChevronLeft
} from 'lucide-react';
import { Subject } from '../../types';
import { marked } from 'marked';
import Swal from 'sweetalert2';
import { callGeminiAI, getTutorPrompt } from '../../services/geminiService';
import { cn } from '../shared/Utils';

interface AITutorViewProps {
  selectedSubject: Subject;
  setCurrentView: (view: 'dashboard' | 'subject' | 'quiz' | 'tutor' | 'history') => void;
}

export const AITutorView: React.FC<AITutorViewProps> = ({ 
  selectedSubject, 
  setCurrentView 
}) => {
  const [messages, setMessages] = useState<{role: 'user' | 'model', content: string}[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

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
      const prompt = getTutorPrompt(userMsg, `Chủ đề hiện tại: ${selectedSubject.name}.`);
      const response = await callGeminiAI(prompt);
      if (response) {
        setMessages(prev => [...prev, { role: 'model', content: response }]);
      }
    } catch (error: any) {
      Swal.fire('Lỗi', error.message || 'Không thể kết nối với AI.', 'error');
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="max-w-4xl mx-auto px-4 py-8 h-[calc(100vh-120px)] flex flex-col"
    >
      <div className="flex-1 glass rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <header className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-white/50">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setCurrentView('dashboard')}
              className="p-2 hover:bg-slate-100 rounded-full transition-colors"
            >
              <ChevronLeft size={24} />
            </button>
            <div className="w-12 h-12 bg-gradient-premium rounded-2xl flex items-center justify-center text-white shadow-lg">
              <Bot size={28} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                Gia sư AI A Toán
                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] uppercase font-black border border-emerald-100">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                  Trực tuyến
                </div>
              </h3>
              <p className="text-xs text-slate-500">Đang hỗ trợ: {selectedSubject?.name || 'Toán học'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={clearChat}
              className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              title="Xóa cuộc trò chuyện"
            >
              <Eraser size={20} />
            </button>
            <button 
              onClick={() => setCurrentView('dashboard')}
              className="p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
            >
              <X size={20} />
            </button>
          </div>
        </header>

        {/* Chat Messages */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/30"
        >
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center px-8">
              <div className="w-20 h-20 bg-white rounded-3xl shadow-xl flex items-center justify-center text-premium-blue mb-6">
                <MessageCircle size={40} />
              </div>
              <h4 className="text-xl font-bold text-slate-800 mb-2">Xin chào! Tôi là gia sư A Toán</h4>
              <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
                Bạn đang gặp khó khăn với bài tập về <span className="font-bold text-premium-blue">{selectedSubject.name}</span>? Đừng ngần ngại hỏi tôi nhé!
              </p>
            </div>
          )}

          {messages.map((msg, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={cn(
                "flex items-start gap-4",
                msg.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-md",
                msg.role === 'user' ? "bg-slate-700" : "bg-gradient-premium"
              )}>
                {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
              </div>
              <div className={cn(
                "max-w-[80%] px-5 py-4 rounded-3xl text-sm leading-relaxed shadow-sm",
                msg.role === 'user' 
                  ? "bg-slate-800 text-white rounded-tr-none" 
                  : "bg-white text-slate-700 rounded-tl-none border border-slate-100"
              )}>
                <div 
                  className="prose prose-sm max-w-none prose-slate"
                  dangerouslySetInnerHTML={{ __html: marked.parse(msg.content) as string }}
                />
              </div>
            </motion.div>
          ))}

          {isTyping && (
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-premium flex items-center justify-center text-white shadow-md">
                <Bot size={20} />
              </div>
              <div className="bg-white border border-slate-100 px-5 py-4 rounded-3xl rounded-tl-none shadow-sm flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" />
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <footer className="p-6 bg-white border-t border-slate-100">
          <div className="relative flex items-center gap-3">
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Hỏi gia sư A Toán về bài tập này..."
              className="flex-1 px-6 py-4 bg-slate-50 border border-slate-200 rounded-[1.5rem] focus:ring-2 focus:ring-premium-blue outline-none transition-all placeholder:text-slate-400 font-medium"
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="p-4 bg-gradient-premium text-white rounded-[1.25rem] shadow-xl hover:shadow-blue-200 disabled:opacity-50 disabled:shadow-none transition-all active:scale-90"
            >
              <Send size={20} />
            </button>
          </div>
          <div className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-slate-400 font-medium uppercase tracking-widest">
            <AlertCircle size={10} />
            AI có thể mắc sai lầm, hãy kiểm tra lại thông tin quan trọng.
          </div>
        </footer>
      </div>
    </motion.div>
  );
};
