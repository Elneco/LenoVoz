import React, { useState } from 'react';
import { Language } from '../types';
import { getTranslation } from '../utils/i18n';
import { Mic2, AlertCircle } from 'lucide-react';

interface LoginScreenProps {
  onJoin: (name: string) => void;
  lang: Language;
  onSetLang: (l: Language) => void;
  error?: string | null;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onJoin, lang, onSetLang, error }) => {
  const t = getTranslation(lang);
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onJoin(name);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
         <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[100px] rounded-full"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/20 blur-[100px] rounded-full"></div>
      </div>

      <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-500">
         <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-tr from-primary to-accent shadow-2xl shadow-primary/30 mb-6 transform hover:scale-105 transition-transform duration-500">
              <Mic2 size={40} className="text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">{t.welcome}</h1>
            <p className="text-slate-400">{t.enterNameTitle}</p>
         </div>

         <div className="bg-surface/50 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Name Input */}
              <div className="space-y-2">
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.enterNamePlaceholder}
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-4 text-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-center"
                  autoFocus
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="flex items-center justify-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-in fade-in slide-in-from-top-2">
                    <AlertCircle size={16} />
                    <span>{error}</span>
                </div>
              )}

              {/* Submit Button */}
              <button 
                type="submit"
                disabled={!name.trim()}
                className="w-full bg-gradient-to-r from-primary to-secondary py-4 rounded-xl text-white font-bold text-lg shadow-lg shadow-primary/25 hover:shadow-primary/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:-translate-y-1 active:translate-y-0"
              >
                {t.start}
              </button>
            </form>
         </div>
         
         {/* Language Switcher Login */}
         <div className="mt-8 flex justify-center">
            <div className="bg-surface/30 backdrop-blur rounded-full p-1 border border-white/5 flex gap-1">
               <button 
                 onClick={() => onSetLang('es')}
                 className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${lang === 'es' ? 'bg-primary text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
               >
                 Español
               </button>
               <button 
                 onClick={() => onSetLang('en')}
                 className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${lang === 'en' ? 'bg-primary text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
               >
                 English
               </button>
            </div>
         </div>
      </div>
    </div>
  );
};