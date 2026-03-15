import React from 'react';
import { motion } from 'motion/react';
import { 
  ChevronRight, 
  MessageCircle, 
  Sparkles,
  BookOpen,
  Calculator,
  Compass,
  Layout,
  Shapes
} from 'lucide-react';
import { Subject } from '../../types';
import { cn } from '../shared/Utils';

interface SubjectCardProps {
  subject: Subject;
  progress: number;
  onStartQuiz: (subject: Subject) => void;
  onOpenTutor: (subject: Subject) => void;
  onGenerateQuiz?: (subject: Subject) => void;
}

const getIcon = (iconName: string) => {
  switch (iconName) {
    case 'calculator': return <Calculator size={24} />;
    case 'compass': return <Compass size={24} />;
    case 'shapes': return <Shapes size={24} />;
    case 'book': return <BookOpen size={24} />;
    default: return <Layout size={24} />;
  }
};

export const SubjectCard: React.FC<SubjectCardProps> = ({ 
  subject, 
  progress, 
  onStartQuiz, 
  onOpenTutor,
  onGenerateQuiz 
}) => {
  return (
    <motion.div 
      whileHover={{ y: -8 }}
      className="glass p-8 rounded-[2.5rem] border-slate-50 transition-all hover:shadow-2xl hover:shadow-blue-200/20 group"
    >
      <div className="flex items-start justify-between mb-8">
        <div className={cn(
          "w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-xl rotate-3 group-hover:rotate-0 transition-transform duration-500",
          subject.color || "bg-premium-blue"
        )}>
          {getIcon(subject.icon)}
        </div>
        <div className="text-right">
          <div className="text-2xl font-black text-slate-800">{progress}%</div>
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Tiến độ</div>
        </div>
      </div>

      <div className="mb-8">
        <h4 className="text-2xl font-bold text-slate-800 mb-2 group-hover:text-premium-blue transition-colors">{subject.name}</h4>
        <p className="text-slate-500 text-sm leading-relaxed">{subject.description}</p>
      </div>

      <div className="w-full h-2.5 bg-slate-50 rounded-full mb-10 overflow-hidden shadow-inner">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={cn(
            "h-full rounded-full",
            progress >= 80 ? "bg-emerald-500" : progress >= 50 ? "bg-orange-500" : "bg-premium-blue"
          )}
        />
      </div>

      <div className="flex gap-2">
        <button 
          onClick={() => onStartQuiz(subject)}
          className="flex-1 bg-gradient-premium text-white py-4 rounded-2xl font-bold text-sm shadow-lg shadow-blue-200/50 hover:shadow-blue-300 transition-all active:scale-95 group/btn overflow-hidden relative"
        >
          <span className="relative z-10 flex items-center justify-center gap-2">
            Bắt đầu <ChevronRight size={16} />
          </span>
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300" />
        </button>

        <button 
          onClick={(e) => {
            e.stopPropagation();
            onOpenTutor(subject);
          }}
          className="px-4 bg-slate-50 text-slate-600 rounded-2xl font-bold hover:bg-white hover:shadow-md transition-all active:scale-95 border border-slate-100"
          title="Hỏi trợ lý AI"
        >
          <MessageCircle size={20} />
        </button>

        <button 
          onClick={(e) => {
            e.stopPropagation();
            if (onGenerateQuiz) onGenerateQuiz(subject);
          }}
          className="px-4 bg-orange-50 text-orange-600 rounded-2xl font-bold hover:bg-white hover:shadow-md transition-all active:scale-95 border border-orange-100"
          title="Tạo bài tập AI"
        >
          <Sparkles size={18} />
        </button>
      </div>
    </motion.div>
  );
};
