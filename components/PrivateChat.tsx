import React, { useRef, useEffect } from 'react';
import { Message, User, VoiceNote, Language } from '../types';
import { AudioPlayer } from './AudioPlayer';
import { VoiceRecorder } from './VoiceRecorder';
import { getTranslation } from '../utils/i18n';

interface PrivateChatProps {
  partner: User;
  messages: Message[];
  currentUser: User;
  onSendVoice: (blob: Blob, duration: number) => void;
  lang: Language;
}

export const PrivateChat: React.FC<PrivateChatProps> = ({ partner, messages, currentUser, onSendVoice, lang }) => {
  const t = getTranslation(lang);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getInitials = (name: string) => name ? name.charAt(0).toUpperCase() : '?';

  return (
    <div className="flex flex-col h-full bg-background relative">
      {/* Header */}
      <div className="h-16 border-b border-white/5 flex items-center px-6 bg-background/50 backdrop-blur-md sticky top-0 z-10 gap-4">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-lg">
          {getInitials(partner.name)}
        </div>
        <div>
          <h2 className="font-bold text-slate-100">{partner.name}</h2>
          <p className="text-xs text-green-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
            {t.privateChat}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-32">
        {messages.map((msg) => {
          const isMe = msg.userId === currentUser.id;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] md:max-w-[60%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                
                <div className={`${isMe ? 'bg-primary/20 border-primary/30' : 'bg-surface border-white/5'} p-3 rounded-2xl border`}>
                    <AudioPlayer src={msg.audioUrl} duration={msg.duration} />
                    {/* Transcription for DM */}
                    {(msg as VoiceNote).transcription && (
                      <p className="mt-2 text-xs text-slate-400 italic border-l border-white/10 pl-2">
                        "{(msg as VoiceNote).transcription}"
                      </p>
                    )}
                </div>
                
                <span className="text-[10px] text-slate-500 mt-1 px-1">
                  {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input Area - Voice Only */}
      <div className="border-t border-white/5 bg-surface/30">
        <VoiceRecorder 
          onSend={(blob, duration) => {
            onSendVoice(blob, duration);
          }} 
          isPrivate={true} 
          lang={lang}
        />
      </div>
    </div>
  );
};