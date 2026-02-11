import React, { useState } from 'react';
import { Language } from '../types';
import { getTranslation } from '../utils/i18n';
import { X } from 'lucide-react';

interface CreateRoomModalProps {
  onClose: () => void;
  onCreate: (name: string, description: string, icon: string) => void;
  lang: Language;
}

export const CreateRoomModal: React.FC<CreateRoomModalProps> = ({ onClose, onCreate, lang }) => {
  const t = getTranslation(lang);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('💬');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onCreate(name, description, icon);
      onClose();
    }
  };

  const emojis = ['💬', '🎮', '🎵', '💻', '⚽', '🎨', '🚀', '🧠', '☕', '🔥'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md bg-surface border border-white/10 rounded-2xl shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">{t.newRoomTitle}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">{t.roomName}</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="# General"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">{t.roomDesc}</label>
            <textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 h-24 resize-none"
              placeholder="..."
            />
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-400 mb-2">{t.roomIcon}</label>
             <div className="flex flex-wrap gap-2">
               {emojis.map(e => (
                 <button
                   key={e}
                   type="button"
                   onClick={() => setIcon(e)}
                   className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all ${icon === e ? 'bg-primary text-white scale-110' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}
                 >
                   {e}
                 </button>
               ))}
             </div>
          </div>

          <div className="flex gap-3 mt-8">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-medium transition-colors"
            >
              {t.cancel}
            </button>
            <button 
              type="submit"
              disabled={!name.trim()}
              className="flex-1 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold shadow-lg shadow-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t.create}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};