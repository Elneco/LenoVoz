import React, { useEffect, useRef, useState } from 'react';
import { VoiceNote, User, Room, Language } from '../types';
import { AudioPlayer } from './AudioPlayer';
import { VoiceRecorder } from './VoiceRecorder';
import { Sparkles, Clock, Globe, Users, X, MessageSquare } from 'lucide-react';
import { getTranslation } from '../utils/i18n';

interface RoomViewProps {
  room: Room;
  messages: VoiceNote[];
  users: User[]; // All known users to look up name
  onSendVoiceNote: (blob: Blob, duration: number) => Promise<void>;
  lang: Language;
  onUserClick: (userId: string) => void;
}

export const RoomView: React.FC<RoomViewProps> = ({ room, messages, users, onSendVoiceNote, lang, onUserClick }) => {
  const t = getTranslation(lang);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [showMembersMobile, setShowMembersMobile] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getUser = (id: string) => users.find(u => u.id === id) || { 
    id, 
    name: t.unknown, 
    status: 'offline' as const 
  };

  const getInitials = (name: string) => name ? name.charAt(0).toUpperCase() : '?';

  // Mock active members: For this demo, all "friends" + "unknowns" who have spoken are considered members
  const activeMembers = users.filter(u => u.status !== 'offline'); 

  return (
    <div className="flex h-full relative overflow-hidden">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative min-w-0">
        {/* Room Header */}
        <div className="h-16 border-b border-white/5 flex items-center justify-between px-6 bg-background/50 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
               {room.icon && room.icon.length < 5 ? <span>{room.icon}</span> : <Globe size={18} />}
            </div>
            <div>
              <h2 className="font-bold text-lg text-slate-100 leading-tight">{room.name}</h2>
              <p className="text-xs text-slate-400">{room.description}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500 bg-surface/50 px-3 py-1 rounded-full border border-white/5">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                {room.activeUsers} {t.listening}
              </div>
              
              {/* Mobile toggle button (hidden on md/desktop) */}
              <button 
                onClick={() => setShowMembersMobile(!showMembersMobile)}
                className={`md:hidden p-2 rounded-lg transition-colors ${showMembersMobile ? 'bg-primary text-white' : 'bg-surface hover:bg-white/10 text-slate-400'}`}
              >
                <Users size={20} />
              </button>
          </div>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-32 space-y-6">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 opacity-60">
              <Globe size={64} strokeWidth={1} className="mb-4" />
              <p className="text-lg font-light">{t.quietRoom}</p>
              <p className="text-sm">{t.beFirst}</p>
            </div>
          )}

          {messages.map((msg) => {
            const user = getUser(msg.userId);
            return (
              <div key={msg.id} className="flex gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div 
                  className="w-10 h-10 mt-1 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-white font-bold shadow-lg ring-2 ring-surface cursor-pointer hover:ring-primary/50 transition-all flex-shrink-0"
                  onClick={() => onUserClick(user.id)}
                >
                  {getInitials(user.name)}
                </div>
                
                <div className="flex-1 max-w-2xl">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span 
                      className="font-semibold text-slate-200 cursor-pointer hover:text-primary transition-colors"
                      onClick={() => onUserClick(user.id)}
                    >
                        {user.name}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock size={10} />
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="bg-gradient-to-br from-surface to-slate-900/50 p-4 rounded-2xl rounded-tl-none border border-white/5 shadow-xl hover:shadow-2xl hover:border-white/10 transition-all group">
                    {/* AI Summary Badge */}
                    {(msg.aiSummary || msg.isTranscribing) && (
                        <div className="mb-3 flex items-center gap-2">
                          <div className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${msg.isTranscribing ? 'bg-yellow-500/10 text-yellow-500' : 'bg-secondary/10 text-secondary'}`}>
                            <Sparkles size={10} />
                            {msg.isTranscribing ? t.analyzing : msg.aiSummary}
                          </div>
                        </div>
                    )}

                    <AudioPlayer src={msg.audioUrl} duration={msg.duration} />
                    
                    {/* Transcription Area */}
                    {(msg.transcription && !msg.isTranscribing) && (
                      <div className="mt-3 pl-2 border-l-2 border-white/10">
                          <p className="text-sm text-slate-400 italic leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">
                            "{msg.transcription}"
                          </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Recorder Area - Voice Only */}
        <VoiceRecorder onSend={onSendVoiceNote} isPrivate={false} lang={lang} />
      </div>

      {/* Members Sidebar */}
      {/* Logic: Hidden on mobile by default (slide over), Fixed on Desktop (md:flex) */}
      <div className={`
        fixed inset-y-0 right-0 w-72 bg-surface/95 backdrop-blur-xl border-l border-white/10 shadow-2xl z-20 transition-transform duration-300
        md:relative md:translate-x-0 md:flex md:flex-col md:shadow-none md:bg-surface/50
        ${showMembersMobile ? 'translate-x-0' : 'translate-x-full'}
      `}>
        <div className="h-full flex flex-col">
          <div className="p-4 border-b border-white/5 flex items-center justify-between h-16">
            <h3 className="font-semibold text-slate-200">{t.members}</h3>
            {/* Close button only for mobile view */}
            <button onClick={() => setShowMembersMobile(false)} className="md:hidden text-slate-400 hover:text-white">
              <X size={20} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {activeMembers.map(member => (
              <button
                key={member.id}
                onClick={() => onUserClick(member.id)}
                className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors group"
              >
                <div className="relative">
                   <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold text-sm">
                      {getInitials(member.name)}
                   </div>
                   <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-surface ${member.status === 'online' ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="font-medium text-sm text-slate-200 truncate">{member.name}</p>
                  <p className="text-xs text-slate-500">{member.status}</p>
                </div>
                <MessageSquare size={16} className="text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Mobile Overlay */}
      {showMembersMobile && (
        <div 
          className="fixed inset-0 bg-black/50 z-10 md:hidden backdrop-blur-sm"
          onClick={() => setShowMembersMobile(false)}
        />
      )}
    </div>
  );
};