import { Room, User, Message } from '../types';

const KEYS = {
  USER: 'lenovoz_user', // Current logged in user
  KNOWN_USERS: 'lenovoz_known_users', // Directory of all users on this device
  ROOMS: 'lenovoz_rooms',
  CHATS: 'lenovoz_chats',
  LANG: 'lenovoz_lang',
  LAST_ACTIVE: 'lenovoz_last_active'
};

const SESSION_TIMEOUT = 10 * 60 * 1000; // 10 minutes session timeout
const LOCK_TIMEOUT = 60 * 1000; // 1 minute heartbeat timeout (if no heartbeat in 1 min, user is free)

// Default rooms only if totally empty
const DEFAULT_ROOMS: Room[] = [
  { id: 'r1', name: 'General', description: 'Sala principal', icon: '🌍', activeUsers: 0, messages: [] },
];

export const storage = {
  // --- Session Management ---
  updateActivity: () => {
    localStorage.setItem(KEYS.LAST_ACTIVE, Date.now().toString());
  },

  checkSessionValidity: (): boolean => {
    const lastActive = localStorage.getItem(KEYS.LAST_ACTIVE);
    if (!lastActive) return true; 

    const diff = Date.now() - parseInt(lastActive, 10);
    if (diff > SESSION_TIMEOUT) {
      console.warn("Session expired. Wiping private data.");
      storage.clearPrivateData();
      return false;
    }
    return true;
  },

  clearPrivateData: () => {
    localStorage.removeItem(KEYS.USER);
    localStorage.removeItem(KEYS.CHATS);
    localStorage.removeItem(KEYS.LAST_ACTIVE);
  },

  // --- User Locking Logic ---
  isUsernameLocked: (name: string): boolean => {
      const users = storage.getKnownUsers();
      const targetUser = users.find(u => u.name.toLowerCase() === name.toLowerCase());
      
      if (!targetUser) return false; // Does not exist, free to take
      
      const lastHeartbeat = targetUser.lastHeartbeat || 0;
      const timeSinceHeartbeat = Date.now() - lastHeartbeat;
      
      // If heartbeat was less than LOCK_TIMEOUT ago, user is "online" elsewhere
      return timeSinceHeartbeat < LOCK_TIMEOUT;
  },

  sendHeartbeat: (userId: string) => {
      const users = storage.getKnownUsers();
      const index = users.findIndex(u => u.id === userId);
      if (index >= 0) {
          users[index] = { ...users[index], lastHeartbeat: Date.now(), status: 'online' };
          localStorage.setItem(KEYS.KNOWN_USERS, JSON.stringify(users));
      }
  },

  // --- Current User ---
  getUser: (): User | null => {
    const isValid = storage.checkSessionValidity();
    if (!isValid) return null;

    const data = localStorage.getItem(KEYS.USER);
    if (data) {
        storage.updateActivity();
    }
    return data ? JSON.parse(data) : null;
  },
  
  saveUser: (user: User) => {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
    storage.registerUser(user);
    storage.updateActivity();
  },
  
  clearUser: () => {
    localStorage.removeItem(KEYS.USER);
    localStorage.removeItem(KEYS.LAST_ACTIVE);
  },

  // --- Global Directory (The "Network") ---
  getKnownUsers: (): User[] => {
    const data = localStorage.getItem(KEYS.KNOWN_USERS);
    return data ? JSON.parse(data) : [];
  },

  registerUser: (user: User) => {
    const users = storage.getKnownUsers();
    const index = users.findIndex(u => u.id === user.id);
    const updatedUser = { ...user, lastHeartbeat: Date.now(), status: 'online' as const };

    if (index >= 0) {
      users[index] = updatedUser; 
    } else {
      users.push(updatedUser);
    }
    localStorage.setItem(KEYS.KNOWN_USERS, JSON.stringify(users));
  },

  // --- Rooms ---
  getRooms: (): Room[] => {
    const data = localStorage.getItem(KEYS.ROOMS);
    return data ? JSON.parse(data) : DEFAULT_ROOMS;
  },

  saveRooms: (rooms: Room[]) => {
    try {
      localStorage.setItem(KEYS.ROOMS, JSON.stringify(rooms));
      storage.updateActivity();
    } catch (e) {
      console.error("Storage full or error saving rooms", e);
    }
  },

  // --- Chats ---
  getChats: (): Record<string, Message[]> => {
    const isValid = storage.checkSessionValidity();
    if (!isValid) return {};

    const data = localStorage.getItem(KEYS.CHATS);
    return data ? JSON.parse(data) : {};
  },

  saveChats: (chats: Record<string, Message[]>) => {
    try {
      localStorage.setItem(KEYS.CHATS, JSON.stringify(chats));
      storage.updateActivity();
    } catch (e) {
      console.error("Storage full or error saving chats", e);
    }
  },
  
  // --- Settings ---
  getLang: (): 'es' | 'en' => {
      return (localStorage.getItem(KEYS.LANG) as 'es' | 'en') || 'es';
  },
  
  saveLang: (lang: 'es' | 'en') => {
      localStorage.setItem(KEYS.LANG, lang);
      storage.updateActivity();
  }
};