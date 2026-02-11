import React, { useState } from 'react';
import { User, Language } from '../types';
import { X, Search } from 'lucide-react';
import { getTranslation } from '../utils/i18n';

interface UserSelectModalProps {
  users: User[];
  onSelect: (userId: string) => void;
  onClose: () => void;
  lang: Language;
}

export const UserSelectModal: React.FC<UserSelectModalProps> = ({ users, onSelect, onClose, lang }) => {
  const t = getTranslation(lang);
  const [searchTerm, setSearchTerm] = useState('');

  const getInitials = (name: string) => name ? name.charAt(0).toUpperCase() : '?';

  // Filter users based on search
  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md bg-surface border border-white/10 rounded-2xl shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">{t.startChat}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder={t.search}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-background border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50"
            autoFocus
          />
        </div>

        {/* User List */}
        <div className="space-y-2 overflow-y-auto pr-2 flex-1 custom-scrollbar">
          {filteredUsers.length === 0 ? (
             <p className="text-slate-500 text-center py-8 flex flex-col items-center gap-2">
                <Search size={32} className="opacity-20" />
                {searchTerm ? t.noResults : t.noUsersFound}
             </p>
          ) : (
            filteredUsers.map(user => (
              <button
                key={user.id}
                onClick={() => {
                  onSelect(user.id);
                  onClose();
                }}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors group text-left"
              >
                <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold shadow-lg ring-1 ring-white/10">
                   {getInitials(user.name)}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-200 group-hover:text-primary transition-colors">{user.name}</p>
                  <div className="flex items-center gap-2">
                     <span className={`w-2 h-2 rounded-full ${user.status === 'online' ? 'bg-green-500' : 'bg-slate-600'}`}></span>
                     <p className="text-xs text-slate-500 capitalize">{user.status}</p>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};