
// Local storage utilities for StudyStream
export interface UserPreferences {
  nickname: string;
  lastRoom: string;
  pinnedStream: string | null;
  theme: 'dark' | 'light';
}

const STORAGE_KEYS = {
  USER_PREFS: 'studystream_user_prefs',
  STREAMS: 'studystream_streams'
} as const;

// Get user preferences
export function getUserPreferences(): UserPreferences {
  const stored = localStorage.getItem(STORAGE_KEYS.USER_PREFS);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Error parsing user preferences:', e);
    }
  }
  
  return {
    nickname: '',
    lastRoom: 'general',
    pinnedStream: null,
    theme: 'dark'
  };
}

// Save user preferences
export function saveUserPreferences(prefs: UserPreferences): void {
  localStorage.setItem(STORAGE_KEYS.USER_PREFS, JSON.stringify(prefs));
}

// Get streams for a room
export function getStreamsForRoom(roomId: string): any[] {
  const stored = localStorage.getItem(STORAGE_KEYS.STREAMS);
  if (stored) {
    try {
      const allStreams = JSON.parse(stored);
      return allStreams.filter((stream: any) => stream.room === roomId);
    } catch (e) {
      console.error('Error parsing streams:', e);
    }
  }
  return [];
}

// Save stream
export function saveStream(stream: any): void {
  const stored = localStorage.getItem(STORAGE_KEYS.STREAMS);
  let streams = [];
  
  if (stored) {
    try {
      streams = JSON.parse(stored);
    } catch (e) {
      console.error('Error parsing existing streams:', e);
    }
  }
  
  streams.push(stream);
  localStorage.setItem(STORAGE_KEYS.STREAMS, JSON.stringify(streams));
}

// Remove stream
export function removeStream(streamId: string): void {
  const stored = localStorage.getItem(STORAGE_KEYS.STREAMS);
  if (stored) {
    try {
      const streams = JSON.parse(stored);
      const filteredStreams = streams.filter((stream: any) => stream.id !== streamId);
      localStorage.setItem(STORAGE_KEYS.STREAMS, JSON.stringify(filteredStreams));
    } catch (e) {
      console.error('Error removing stream:', e);
    }
  }
}
