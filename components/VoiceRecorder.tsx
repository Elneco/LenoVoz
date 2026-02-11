import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Send, Trash2 } from 'lucide-react';
import { Language } from '../types';
import { getTranslation } from '../utils/i18n';

interface VoiceRecorderProps {
  onSend: (blob: Blob, duration: number) => void;
  isPrivate?: boolean;
  lang: Language;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onSend, isPrivate = false, lang }) => {
  const t = getTranslation(lang);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      startTimeRef.current = Date.now();
      
      timerRef.current = window.setInterval(() => {
        setRecordingTime(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 100);

    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert("No se pudo acceder al micrófono. Por favor verifica los permisos.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const cancelRecording = () => {
    setAudioBlob(null);
    setRecordingTime(0);
    if (isRecording) stopRecording();
  };

  const sendRecording = () => {
    if (audioBlob) {
      onSend(audioBlob, recordingTime);
      setAudioBlob(null);
      setRecordingTime(0);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Visualizer Animation Bars (Decoration)
  const visualizerBars = Array.from({ length: 12 });

  return (
    <div className={`p-4 ${isPrivate ? '' : 'fixed bottom-0 left-0 md:left-64 right-0'} bg-gradient-to-t from-background via-background to-transparent pb-8`}>
      <div className={`max-w-3xl mx-auto flex items-center justify-between gap-4 p-3 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-xl ${isRecording ? 'bg-red-500/10 border-red-500/30' : 'bg-surface/80'}`}>
        
        {/* Status / Timer */}
        <div className="flex items-center gap-3 w-32">
          {isRecording && (
            <div className="flex gap-1 h-4 items-end">
              {visualizerBars.map((_, i) => (
                <div 
                  key={i} 
                  className="w-1 bg-red-500 rounded-full animate-pulse-fast"
                  style={{ 
                    height: `${Math.random() * 100}%`, 
                    animationDelay: `${i * 0.1}s` 
                  }}
                />
              ))}
            </div>
          )}
          <span className={`font-mono text-sm ${isRecording ? 'text-red-400' : 'text-slate-400'}`}>
            {isRecording ? formatTime(recordingTime) : (audioBlob ? t.readyToSend : t.recordVoice)}
          </span>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4">
          {audioBlob ? (
            <>
              <button onClick={cancelRecording} className="p-3 rounded-full hover:bg-slate-700/50 text-slate-400 hover:text-red-400 transition-colors">
                <Trash2 size={20} />
              </button>
              <button 
                onClick={sendRecording}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white rounded-full font-semibold shadow-lg shadow-primary/25 transition-all transform hover:scale-105"
              >
                <span>{t.send}</span>
                <Send size={18} />
              </button>
            </>
          ) : (
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`p-4 rounded-full transition-all duration-300 transform hover:scale-110 shadow-xl ${
                isRecording 
                  ? 'bg-red-500 text-white shadow-red-500/30 ring-4 ring-red-500/20' 
                  : 'bg-white text-primary shadow-white/10'
              }`}
            >
              {isRecording ? <Square size={24} fill="currentColor" /> : <Mic size={28} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};