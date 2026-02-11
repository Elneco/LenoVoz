import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Loader2 } from 'lucide-react';

interface AudioPlayerProps {
  src: string;
  duration?: number;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ src, duration: initialDuration }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio(src);
    audioRef.current = audio;

    audio.addEventListener('timeupdate', () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    });

    audio.addEventListener('ended', () => {
      setIsPlaying(false);
      setProgress(0);
    });

    return () => {
      audio.pause();
      audio.src = '';
    };
  }, [src]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  // Generate fake waveform bars
  const bars = Array.from({ length: 30 }, (_, i) => {
    // Random height for aesthetics, but deterministic based on index
    const height = 30 + Math.sin(i * 0.5) * 20 + Math.cos(i * 0.2) * 20;
    return Math.max(10, Math.min(100, height));
  });

  return (
    <div className="flex items-center gap-3 bg-surface/50 rounded-xl p-2 w-full max-w-md">
      <button
        onClick={togglePlay}
        className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full bg-primary hover:bg-primary/80 transition-colors text-white"
      >
        {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-1" />}
      </button>

      <div className="flex-1 flex items-center gap-[2px] h-8 overflow-hidden mask-gradient-to-r">
        {bars.map((height, i) => {
           // Calculate if this bar is "played" based on progress
           const barProgress = (i / bars.length) * 100;
           const isPlayed = barProgress <= progress;
           
           return (
            <div
              key={i}
              className={`w-1.5 rounded-full transition-all duration-200 ${isPlayed ? 'bg-secondary' : 'bg-slate-700'}`}
              style={{ 
                height: `${isPlaying ? Math.max(20, height + Math.random() * 20 - 10) : height}%`,
                opacity: isPlayed ? 1 : 0.5
              }}
            />
           );
        })}
      </div>
      
      <span className="text-xs text-slate-400 font-mono w-10 text-right">
        {audioRef.current?.duration 
          ? `${Math.floor(audioRef.current.currentTime / 60)}:${String(Math.floor(audioRef.current.currentTime % 60)).padStart(2, '0')}`
          : "0:00"
        }
      </span>
    </div>
  );
};