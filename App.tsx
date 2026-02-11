import React, { useState, useEffect, useCallback } from 'react';
import { User, Room, ViewState, VoiceNote, Message, Language } from './types';
import { Sidebar } from './components/Sidebar';
import { RoomView } from './components/RoomView';
import { PrivateChat } from './components/PrivateChat';
import { LoginScreen } from './components/LoginScreen';
import { CreateRoomModal } from './components/CreateRoomModal';
import { UserSelectModal } from './components/UserSelectModal';
import { analyzeVoiceNote } from './services/geminiService';
import { storage } from './utils/storage';
import { getTranslation } from './utils/i18n';
import { Menu } from 'lucide-react';

const App: React.FC = () => {
  // --- State Initialization ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allKnownUsers, setAllKnownUsers] = useState<User[]>([]); 
  const [language, setLanguage] = useState<Language>('es');
  const [view, setView] = useState<ViewState>({ type: 'room', roomId: 'r1' });
  const [rooms, setRooms] = useState<Room[]>([]);
  const [privateChats, setPrivateChats] = useState<Record<string, Message[]>>({});
  
  // Login Error State
  const [loginError, setLoginError] = useState<string | null>(null);
  
  // UI State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [showUserSelect, setShowUserSelect] = useState(false);

  // --- Utility: Convert Blob to Base64 for Storage ---
  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // --- Session & Activity Management ---
  const checkSession = useCallback(() => {
    const isValid = storage.checkSessionValidity();
    if (!isValid) {
      setCurrentUser(null);
      setPrivateChats({});
    }
    return isValid;
  }, []);

  useEffect(() => {
    if (!checkSession()) return;

    const handleActivity = () => {
       if (currentUser) storage.updateActivity();
    };

    window.addEventListener('click', handleActivity);
    window.addEventListener('keypress', handleActivity);
    window.addEventListener('mousemove', handleActivity);
    
    // Heartbeat Interval: Tell the world I'm alive every 10 seconds
    // This locks the username for others
    const heartbeatInterval = setInterval(() => {
      if (currentUser) {
        storage.sendHeartbeat(currentUser.id);
        // Refresh known users to see others' status
        setAllKnownUsers(storage.getKnownUsers());
      }
    }, 10000);

    const checkInterval = setInterval(() => {
      if (currentUser) checkSession();
    }, 60000);

    return () => {
      window.removeEventListener('click', handleActivity);
      window.removeEventListener('keypress', handleActivity);
      window.removeEventListener('mousemove', handleActivity);
      clearInterval(heartbeatInterval);
      clearInterval(checkInterval);
    };
  }, [currentUser, checkSession]);


  // --- Persistence Loading & Sync ---
  const loadData = () => {
    const savedRooms = storage.getRooms();
    setRooms(savedRooms);
    const savedChats = storage.getChats();
    setPrivateChats(savedChats);
    const knownUsers = storage.getKnownUsers();
    setAllKnownUsers(knownUsers);
  };

  useEffect(() => {
    const savedUser = storage.getUser();
    if (savedUser) {
        setCurrentUser(savedUser);
    } else {
        setCurrentUser(null);
    }
    
    const savedLang = storage.getLang();
    setLanguage(savedLang);

    loadData();

    const savedRooms = storage.getRooms();
    if (savedRooms.length > 0 && view.type === 'room') {
        if (!savedRooms.find(r => r.id === view.roomId)) {
           setView({ type: 'room', roomId: savedRooms[0].id });
        }
    }

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'lenovoz_rooms' || e.key === 'lenovoz_chats' || e.key === 'lenovoz_known_users') {
        loadData();
      }
      if (e.key === 'lenovoz_user' && e.newValue === null) {
          setCurrentUser(null);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // --- Persistence Saving ---
  useEffect(() => {
    if (currentUser) storage.saveUser(currentUser);
  }, [currentUser]);

  useEffect(() => {
    if (rooms.length > 0) storage.saveRooms(rooms);
  }, [rooms]);

  useEffect(() => {
    storage.saveChats(privateChats);
  }, [privateChats]);
  
  useEffect(() => {
      storage.saveLang(language);
  }, [language]);


  // Filter friends
  const activePrivateChatsUsers = allKnownUsers.filter(u => 
    u.id !== currentUser?.id && privateChats.hasOwnProperty(u.id)
  );
  
  const availableUsersForChat = allKnownUsers.filter(u => 
    u.id !== currentUser?.id && !privateChats.hasOwnProperty(u.id)
  );

  // --- Handlers ---

  const handleJoin = (name: string) => {
    setLoginError(null);
    
    // Check if name is taken by an ACTIVE user
    if (storage.isUsernameLocked(name)) {
        setLoginError(getTranslation(language).userInUse);
        return;
    }

    const knownUsers = storage.getKnownUsers();
    const existingUser = knownUsers.find(u => u.name.toLowerCase() === name.toLowerCase());

    const newUser: User = existingUser || {
      id: `u-${Date.now()}`,
      name: name,
      status: 'online'
    };
    
    setCurrentUser(newUser);
    storage.saveUser(newUser); 
    loadData();
  };
  
  const handleLogout = () => {
      storage.clearUser();
      setCurrentUser(null);
      setView({ type: 'room', roomId: 'r1' });
      setLoginError(null);
  };

  const handleCreateRoom = (name: string, description: string, icon: string) => {
    const newRoom: Room = {
      id: `r${Date.now()}`,
      name,
      description,
      icon,
      activeUsers: 1,
      messages: []
    };
    setRooms(prev => [...prev, newRoom]); 
    setView({ type: 'room', roomId: newRoom.id });
  };

  const startPrivateChat = (userId: string) => {
      setPrivateChats(prev => {
         if (!prev[userId]) {
           return { ...prev, [userId]: [] };
         }
         return prev;
       });
       setView({ type: 'dm', userId });
  };

  const handleSendRoomVoiceNote = async (blob: Blob, duration: number) => {
    if (view.type !== 'room' || !currentUser) return;
    
    const audioBase64 = await blobToBase64(blob);
    
    const newNote: VoiceNote = {
      id: Date.now().toString(),
      userId: currentUser.id,
      audioUrl: audioBase64,
      duration,
      timestamp: Date.now(),
      isTranscribing: true 
    };

    setRooms(prev => prev.map(r => {
      if (r.id === view.roomId) {
        return { ...r, messages: [...r.messages, newNote] };
      }
      return r;
    }));

    const analysis = await analyzeVoiceNote(blob);
    
    setRooms(prev => prev.map(r => {
      if (r.id === view.roomId) {
        return { 
          ...r, 
          messages: r.messages.map(m => 
            m.id === newNote.id 
              ? { ...m, isTranscribing: false, transcription: analysis.transcription, aiSummary: analysis.summary } 
              : m
          ) 
        };
      }
      return r;
    }));
  };

  const handleSendPrivateVoice = async (blob: Blob, duration: number) => {
    if (view.type !== 'dm' || !currentUser) return;
    const partnerId = view.userId;
    
    const audioBase64 = await blobToBase64(blob);

    const newMessage: Message = {
      id: Date.now().toString(),
      userId: currentUser.id,
      audioUrl: audioBase64,
      duration,
      timestamp: Date.now(),
      isTranscribing: true
    };

    setPrivateChats(prev => ({
      ...prev,
      [partnerId]: [...(prev[partnerId] || []), newMessage]
    }));

    const analysis = await analyzeVoiceNote(blob);

    setPrivateChats(prev => ({
        ...prev,
        [partnerId]: (prev[partnerId] || []).map(m => 
            (m.id === newMessage.id)
            ? { ...m, isTranscribing: false, transcription: analysis.transcription }
            : m
        )
    }));
  };

  // --- Render ---

  if (!currentUser) {
    return (
      <LoginScreen 
        onJoin={handleJoin}
        lang={language}
        onSetLang={setLanguage}
        error={loginError}
      />
    );
  }

  const renderContent = () => {
    if (view.type === 'room') {
      const room = rooms.find(r => r.id === view.roomId);
      if (!room) return <div className="p-8 text-slate-400">Sala no encontrada. Selecciona otra.</div>;
      return (
        <RoomView 
          room={room} 
          messages={room.messages} 
          users={allKnownUsers} 
          onSendVoiceNote={handleSendRoomVoiceNote}
          lang={language}
          onUserClick={(userId) => {
            if (userId !== currentUser.id) startPrivateChat(userId);
          }}
        />
      );
    } else {
      const partner = allKnownUsers.find(u => u.id === view.userId);
      const safePartner = partner || { id: view.userId, name: 'Usuario', status: 'offline' };
      const messages = privateChats[view.userId] || [];
      
      return (
        <PrivateChat 
          partner={safePartner} 
          messages={messages} 
          currentUser={currentUser}
          onSendVoice={handleSendPrivateVoice}
          lang={language}
        />
      );
    }
  };

  return (
    <div className="flex h-screen bg-background text-slate-200 font-sans overflow-hidden">
      
      {/* Mobile Menu Button */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 bg-surface rounded-lg border border-white/10 shadow-lg text-white"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-40 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <Sidebar 
          currentUser={currentUser}
          rooms={rooms}
          friends={activePrivateChatsUsers}
          currentView={view}
          onChangeView={(v) => {
            setView(v);
            setMobileMenuOpen(false);
          }}
          lang={language}
          onSetLang={setLanguage}
          onCreateRoom={() => setShowCreateRoom(true)}
          onAddChat={() => setShowUserSelect(true)}
          onLogout={handleLogout}
        />
      </div>
      
      {/* Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 relative w-full h-full bg-gradient-to-br from-background to-slate-900">
        {renderContent()}
      </main>

      {/* Modals */}
      {showCreateRoom && (
        <CreateRoomModal 
          onClose={() => setShowCreateRoom(false)}
          onCreate={handleCreateRoom}
          lang={language}
        />
      )}
      
      {showUserSelect && (
        <UserSelectModal 
           users={availableUsersForChat}
           onSelect={startPrivateChat}
           onClose={() => setShowUserSelect(false)}
           lang={language}
        />
      )}
    </div>
  );
};

export default App;