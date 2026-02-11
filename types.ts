export type Language = 'es' | 'en';

export interface User {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'busy';
  lastHeartbeat?: number; // Timestamp of last active signal
}

export interface VoiceNote {
  id: string;
  userId: string;
  audioUrl: string; // Blob URL or Data URL
  duration: number; // in seconds
  timestamp: number;
  transcription?: string;
  aiSummary?: string;
  isTranscribing: boolean;
}

// All messages are now VoiceNotes
export type Message = VoiceNote;

export interface Room {
  id: string;
  name: string;
  description: string;
  icon: string;
  activeUsers: number;
  messages: VoiceNote[]; 
}

export interface PrivateChat {
  id: string; // Usually the other user's ID
  userId: string;
  messages: Message[]; 
}

export type ViewState = 
  | { type: 'room'; roomId: string }
  | { type: 'dm'; userId: string };