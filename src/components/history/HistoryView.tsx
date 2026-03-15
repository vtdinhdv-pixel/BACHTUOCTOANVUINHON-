import React from 'react';
import { motion } from 'motion/react';
import { 
  History as HistoryIcon, 
  ArrowLeft, 
  Trophy, 
  Calendar, 
  Clock, 
  ChevronRight,
  TrendingUp,
  Award
} from 'lucide-react';
import { AppData, Session } from '../../types';
import { cn } from '../shared/Utils';

interface HistoryViewProps {
  data: AppData;
  setCurrentView: (view: 'dashboard' | 'subject' | 'quiz' | 'tutor' | 'history') => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ data, setCurrentView }) => {
  const sessions = [...data.sessions].reverse();
  const subjects = data.subjects;

  const getSubjectName = (id: string) => subjects.find(s => s.id === id)?.name || 'Chủ đề mới';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto px-4 py-8"
    >
      <div className="flex items-center gap-4 mb-10">
        <button 
          onClick={() => setCurrentView('dashboard')}
          className="p-3 hover:bg-white rounded-2xl text-slate-600 transition-all shadow-sm hover:shadow-md"
        >
          <ArrowLeft size={24} />
        </button>
        <div>
          <h2 className="text-3xl font-black text-slate-900">Nhật ký học tập</h2>
          <p className="text-slate-500">Xem lại hành trình chinh phục tri thức của bạn</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="glass p-6 rounded-[2rem] border-slate-100 flex items-center gap-4">
          <div className="w-14 h-14 bg-blue-50 text-premium-blue rounded-2xl flex items-center justify-center shadow-sm">
            <TrendingUp size={28} />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{data.progress.totalAttempts}</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tổng bài giải</div>
          </div>
        </div>
        <div className="glass p-6 rounded-[2rem] border-slate-100 flex items-center gap-4">
          <div className="w-14 h-14 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center shadow-sm">
            <Award size={28} />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{data.progress.averageScore}%</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Độ chính xác TB</div>
          </div>
        </div>
        <div className="glass p-6 rounded-[2rem] border-slate-100 flex items-center gap-4">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-sm">
            <Trophy size={28} />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{data.progress.mountainHeight}m</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Đỉnh núi hiện tại</div>
          </div>
        </div>
      </div>

      {/* Sessions List */}
      <div className="space-y-4">
        {sessions.length === 0 ? (
          <div className="text-center py-20 glass rounded-[3rem]">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
              <HistoryIcon size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Chưa có lịch sử học tập</h3>
            <p className="text-slate-400">Hãy bắt đầu giải bài tập để lưu lại những kết quả đầu tiên nhé!</p>
          </div>
        ) : (
          sessions.map((session: Session) => (
            <motion.div 
              key={session.id}
              whileHover={{ scale: 1.01 }}
              className="glass p-6 rounded-[1.5rem] flex flex-wrap items-center justify-between gap-6 hover:shadow-xl transition-all border-slate-50 group"
            >
              <div className="flex items-center gap-5 min-w-[250px]">
                <div className={cn(
                  "w-16 h-16 rounded-2xl flex flex-col items-center justify-center font-black text-xl shadow-lg",
                  session.score >= 80 ? "bg-emerald-500 text-white" : 
                  session.score >= 50 ? "bg-orange-500 text-white" : "bg-red-500 text-white"
                )}>
                  {session.score}%
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-lg group-hover:text-premium-blue transition-colors">
                    {getSubjectName(session.subjectId)}
                  </h4>
                  <div className="flex items-center gap-4 mt-1">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                      <Calendar size={14} />
                      {new Date(session.date).toLocaleDateString('vi-VN')}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                      <Clock size={14} />
                      {Math.floor(session.timeSpent / 60)}p {session.timeSpent % 60}s
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-8">
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-bold text-slate-700">
                    {session.correctAnswers} / {session.totalQuestions}
                  </div>
                  <div className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Câu đúng</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-premium-blue group-hover:text-white transition-all">
                  <ChevronRight size={20} />
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
};

