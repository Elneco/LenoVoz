import React, { useState } from 'react';
import { User, Room, ViewState, Language } from '../types';
import { Hash, Mic2, LogOut, Plus, Search } from 'lucide-react';
import { getTranslation } from '../utils/i18n';

interface SidebarProps {
  currentUser: User;
  rooms: Room[];
  friends: User[];
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  lang: Language;
  onSetLang: (l: Language) => void;
  onCreateRoom: () => void;
  onAddChat: () => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentUser, rooms, friends, currentView, onChangeView, lang, onSetLang, onCreateRoom, onAddChat, onLogout
}) => {
  const t = getTranslation(lang);
  const [friendSearch, setFriendSearch] = useState('');

  const getInitials = (name: string) => name.charAt(0).toUpperCase();

  const filteredFriends = friends.filter(f => 
    f.name.toLowerCase().includes(friendSearch.toLowerCase())
  );

  return (
    <div className="w-64 bg-surface border-r border-white/5 h-screen flex flex-col hidden md:flex">
      {/* Header */}
      <div className="p-6 border-b border-white/5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
          <Mic2 className="text-white" size={20} />
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight">LenoVoz</h1>
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
            {t.online}
          </span>
        </div>
      </div>

      {/* Rooms Section */}
      <div className="flex-1 overflow-y-auto py-6 space-y-8">
        <div className="px-4">
          <div className="flex items-center justify-between mb-4 px-2">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.voiceRooms}</h2>
            <button 
              onClick={onCreateRoom}
              className="p-1 rounded-md bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              title={t.createRoom}
            >
              <Plus size={14} />
            </button>
          </div>
          
          <div className="space-y-1">
            {rooms.map(room => (
              <button
                key={room.id}
                onClick={() => onChangeView({ type: 'room', roomId: room.id })}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                  currentView.type === 'room' && currentView.roomId === room.id
                    ? 'bg-primary/10 text-primary'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                {room.icon && room.icon.length < 5 ? (
                  <span className="w-5 text-center text-lg leading-none">{room.icon}</span>
                ) : (
                   <Hash size={18} className="opacity-70" />
                )}
                
                <span className="flex-1 text-left truncate font-medium">{room.name}</span>
                {room.activeUsers > 0 && (
                  <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded-md">
                    {room.activeUsers}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Direct Messages Section */}
        <div className="px-4">
          <div className="flex items-center justify-between mb-2 px-2">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.privateMessages}</h2>
            <button 
              onClick={onAddChat}
              className="p-1 rounded-md bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              title={t.startChat}
            >
              <Plus size={14} />
            </button>
          </div>

          {/* Search bar inside sidebar if there are friends */}
          {friends.length > 5 && (
              <div className="px-2 mb-3">
                 <div className="relative">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-500" size={12} />
                    <input 
                      type="text" 
                      placeholder={t.search}
                      value={friendSearch}
                      onChange={(e) => setFriendSearch(e.target.value)}
                      className="w-full bg-black/20 border border-white/5 rounded-lg pl-7 pr-2 py-1.5 text-xs text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-white/20 transition-colors"
                    />
                 </div>
              </div>
          )}
          
          {friends.length === 0 ? (
            <p className="px-2 text-xs text-slate-600 italic cursor-pointer hover:text-primary transition-colors mt-4" onClick={onAddChat}>
                {t.startChat}...
            </p>
          ) : (
            <div className="space-y-1">
              {filteredFriends.length === 0 && friendSearch ? (
                  <p className="text-xs text-slate-600 px-4 py-2">{t.noResults}</p>
              ) : (
                  filteredFriends.map(friend => (
                    <button
                      key={friend.id}
                      onClick={() => onChangeView({ type: 'dm', userId: friend.id })}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group ${
                        currentView.type === 'dm' && currentView.userId === friend.id
                          ? 'bg-secondary/10 text-secondary'
                          : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                      }`}
                    >
                      <div className="relative">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-xs font-bold text-white border border-white/5">
                            {getInitials(friend.name)}
                        </div>
                        <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-surface ${
                          friend.status === 'online' ? 'bg-green-500' : 'bg-slate-500'
                        }`}></span>
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <p className={`text-sm font-medium leading-none mb-1 group-hover:text-white transition-colors truncate ${
                          currentView.type === 'dm' && currentView.userId === friend.id ? 'text-secondary' : 'text-slate-300'
                        }`}>
                          {friend.name}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">{t.clickToChat}</p>
                      </div>
                    </button>
                  ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Language Switcher & User Profile Footer */}
      <div className="p-4 border-t border-white/5 space-y-3">
        {/* Language Toggles */}
        <div className="flex gap-2 p-1 bg-black/20 rounded-lg">
          <button 
            onClick={() => onSetLang('es')} 
            className={`flex-1 text-xs py-1.5 rounded-md transition-all font-medium ${lang === 'es' ? 'bg-surface text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
          >
            ES
          </button>
          <button 
             onClick={() => onSetLang('en')} 
             className={`flex-1 text-xs py-1.5 rounded-md transition-all font-medium ${lang === 'en' ? 'bg-surface text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
          >
            EN
          </button>
        </div>

        <div className="flex items-center gap-3 p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center font-bold text-white">
            {getInitials(currentUser.name)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-200 truncate">{currentUser.name}</p>
            <p className="text-xs text-slate-500 truncate">{t.online}</p>
          </div>
          <button onClick={onLogout} className="text-slate-400 hover:text-red-400 transition-colors" title={t.logout}>
              <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};