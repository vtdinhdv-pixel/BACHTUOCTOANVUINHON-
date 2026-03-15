import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Eye, EyeOff, History, TrendingUp, RotateCcw } from 'lucide-react';
import Swal from 'sweetalert2';
import { AppData } from '../../types';
import { INITIAL_DATA, MODELS } from '../../constants';

interface SidebarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  apiKey: string;
  setApiKey: (key: string) => void;
  showApiKey: boolean;
  setShowApiKey: (show: boolean) => void;
  data: AppData;
  setData: (data: AppData) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  isSidebarOpen, 
  setIsSidebarOpen, 
  apiKey, 
  setApiKey, 
  showApiKey, 
  setShowApiKey,
  data,
  setData 
}) => (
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
          className="fixed right-0 top-0 h-full w-80 glass z-50 p-6 overflow-y-auto"
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-slate-800">Cài đặt</h2>
            <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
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
                  className="w-full px-4 py-2.5 bg-white/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-premium-blue focus:border-transparent outline-none transition-all shadow-inner"
                />
                <button 
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Lấy key tại <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-premium-blue hover:underline">AI Studio</a>. Key được lưu cục bộ trên máy bạn.
              </p>
            </section>

            <section>
              <label className="block text-sm font-medium text-slate-700 mb-2">Mô hình AI</label>
              <select 
                value={data.settings.model}
                onChange={(e) => setData({...data, settings: {...data.settings, model: e.target.value}})}
                className="w-full px-4 py-2.5 bg-white/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-premium-blue outline-none shadow-inner"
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
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-100 transition-all mb-3 shadow-sm active:scale-95"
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
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-100 transition-all mb-3 shadow-sm active:scale-95"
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
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-xl transition-all font-medium active:scale-95"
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
