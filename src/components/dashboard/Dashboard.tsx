import React from 'react';
import { motion } from 'motion/react';
import { 
  Mountain, 
  Sparkles, 
  ArrowRight, 
  Calculator, 
  History, 
  Trophy,
  Award 
} from 'lucide-react';
import { AppData, Subject, Session } from '../../types';
import { SubjectCard } from './SubjectCard';
import { MountainProgress } from './MountainProgress';
import { cn } from '../shared/Utils';

interface DashboardProps {
  data: AppData;
  startQuiz: (subject: Subject) => void;
  openTutor: (subject: Subject) => void;
  onGenerateQuiz: (subject: Subject) => void;
  setCurrentView: (view: 'dashboard' | 'subject' | 'quiz' | 'tutor' | 'history') => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  data, 
  startQuiz, 
  openTutor, 
  onGenerateQuiz,
  setCurrentView 
}) => {
  const subjects = data.subjects;
  const progress = data.progress.subjectProgress;
  const recentSessions = data.sessions;

  return (
    <motion.main 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto px-4 py-8 space-y-12"
    >
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-premium rounded-[2.5rem] p-8 md:p-12 text-white shadow-2xl">
        <div className="relative z-10 max-w-2xl">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-sm font-medium mb-6 border border-white/10"
          >
            <Sparkles size={16} />
            <span>Học tập thông minh cùng AI</span>
          </motion.div>
          
          <h2 className="text-4xl md:text-5xl font-black mb-6 leading-tight">
            Chinh phục đỉnh cao tri thức cùng <span className="text-orange-300">A Toán</span>
          </h2>
          
          <p className="text-blue-50 mb-10 text-lg leading-relaxed opacity-90">
            Hệ thống bài tập cá nhân hóa, gia sư ảo 24/7 và lộ trình học tập tối ưu giúp bạn tiến bộ mỗi ngày.
          </p>

          <div className="flex flex-wrap gap-4">
            <button 
              onClick={() => startQuiz(subjects[0])}
              className="px-8 py-4 bg-white text-premium-blue rounded-2xl font-bold flex items-center gap-2 hover:bg-blue-50 transition-all shadow-xl active:scale-95"
            >
              Bắt đầu học ngay
              <ArrowRight size={20} />
            </button>
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10">
              <div className="text-center border-r border-white/20 pr-4">
                <div className="text-2xl font-black">{data.progress.mountainHeight}m</div>
                <div className="text-[10px] uppercase tracking-wider opacity-60">Độ cao</div>
              </div>
              <div className="text-center pl-2">
                <div className="text-2xl font-black">{data.progress.averageScore}%</div>
                <div className="text-[10px] uppercase tracking-wider opacity-60">Độ chính xác</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-1/2 right-10 -translate-y-1/2 hidden lg:block opacity-20 transform rotate-12">
          <Calculator size={300} strokeWidth={1} />
        </div>
      </section>

      {/* Mountain Progress Section */}
      <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex items-center gap-2 mb-6">
          <Trophy className="text-orange-500" size={24} />
          <h3 className="text-2xl font-bold text-slate-800">Thành tích học tập</h3>
        </div>
        <MountainProgress 
          height={data.progress.mountainHeight} 
          targetHeight={Math.ceil((data.progress.mountainHeight + 100) / 100) * 100} 
        />
      </section>

      {/* Badges Section */}
      <section className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
        <div className="flex items-center gap-2 mb-6">
          <Award className="text-emerald-500" size={24} />
          <h3 className="text-2xl font-bold text-slate-800">Huy hiệu đạt được</h3>
        </div>
        <div className="flex flex-wrap gap-4">
          {[
            { id: 'bronze', minHeight: 10, label: 'Người mới bắt đầu', icon: '🥉', color: 'bg-orange-100 text-orange-700' },
            { id: 'silver', minHeight: 50, label: 'Học sinh tiên tiến', icon: '🥈', color: 'bg-slate-100 text-slate-700' },
            { id: 'gold', minHeight: 100, label: 'Nhà leo núi tập sự', icon: '🥇', color: 'bg-yellow-100 text-yellow-700' },
            { id: 'platinum', minHeight: 200, label: 'Chiến binh bản làng', icon: '💎', color: 'bg-premium-blue/10 text-premium-blue' },
          ].map(badge => {
            const isEarned = data.progress.mountainHeight >= badge.minHeight;
            return (
              <motion.div 
                key={badge.id}
                whileHover={isEarned ? { scale: 1.05 } : {}}
                className={cn(
                  "flex items-center gap-3 px-6 py-3 rounded-2xl border transition-all shadow-sm",
                  isEarned 
                    ? cn(badge.color, "border-transparent font-bold") 
                    : "bg-slate-50 border-slate-100 text-slate-300 grayscale opacity-50"
                )}
              >
                <span className="text-2xl">{badge.icon}</span>
                <span className="text-sm">{badge.label}</span>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Subjects Grid */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-2xl font-bold text-slate-800">Kho tàng kiến thức</h3>
            <p className="text-slate-500 mt-1">Lựa chọn chủ đề bạn muốn rèn luyện hôm nay</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {subjects.map(subject => (
            <SubjectCard 
              key={subject.id} 
              subject={subject} 
              progress={progress[subject.id] || 0}
              onStartQuiz={startQuiz}
              onOpenTutor={openTutor}
              onGenerateQuiz={onGenerateQuiz}
            />
          ))}
        </div>
      </section>

      {/* Recent Activities */}
      {recentSessions.length > 0 && (
        <section className="glass rounded-[2rem] p-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 text-orange-600 rounded-xl">
                <History size={24} />
              </div>
              <h3 className="text-2xl font-bold text-slate-800">Lịch sử rèn luyện</h3>
            </div>
            <button 
              onClick={() => setCurrentView('history')}
              className="text-premium-blue font-semibold hover:underline flex items-center gap-1"
            >
              Xem tất cả
              <ArrowRight size={16} />
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-slate-400 text-xs uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 font-semibold">Chủ đề</th>
                  <th className="px-6 py-4 font-semibold">Ngày</th>
                  <th className="px-6 py-4 font-semibold text-center">Kết quả</th>
                  <th className="px-6 py-4 font-semibold text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentSessions.slice(-5).reverse().map((session: Session) => (
                  <tr key={session.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">
                        {subjects.find(s => s.id === session.subjectId)?.name || 'Chủ đề mới'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(session.date).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col items-center gap-1">
                        <span className={`text-sm font-bold ${
                          session.score >= 80 ? 'text-emerald-600' : 
                          session.score >= 50 ? 'text-orange-600' : 'text-red-600'
                        }`}>
                          {session.score}%
                        </span>
                        <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              session.score >= 80 ? 'bg-emerald-500' : 
                              session.score >= 50 ? 'bg-orange-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${session.score}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => {
                          const subject = subjects.find(s => s.id === session.subjectId);
                          if (subject) startQuiz(subject);
                        }}
                        className="p-2 text-slate-400 hover:text-premium-blue hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <History size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </motion.main>
  );
};
