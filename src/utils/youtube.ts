
// YouTube API utilities for stream handling
export interface StreamData {
  id: string;
  youtubeUrl: string;
  nickname: string;
  title: string;
  room: string;
  timestamp: number;
  isLive: boolean;
}

export interface RoomData {
  id: string;
  name: string;
  description: string;
  icon: string;
  streams: StreamData[];
  activeCount: number;
}

// Extract YouTube video ID from URL
export function extractYouTubeId(url: string): string | null {
  const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
}

// Validate YouTube URL
export function isValidYouTubeUrl(url: string): boolean {
  return extractYouTubeId(url) !== null;
}

// Generate unique ID for streams
export function generateStreamId(): string {
  return `stream_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Get YouTube embed URL with autoplay and muted options
export function getYouTubeEmbedUrl(videoId: string, autoplay: boolean = true, muted: boolean = true): string {
  const autoplayParam = autoplay ? '1' : '0';
  const mutedParam = muted ? '1' : '0';
  return `https://www.youtube.com/embed/${videoId}?autoplay=${autoplayParam}&mute=${mutedParam}&controls=1&modestbranding=1&rel=0&enablejsapi=1`;
}

// Create stream object
export function createStream(youtubeUrl: string, nickname: string, room: string): StreamData {
  const videoId = extractYouTubeId(youtubeUrl);
  if (!videoId) throw new Error('Invalid YouTube URL');

  return {
    id: generateStreamId(),
    youtubeUrl,
    nickname: nickname || 'Anonymous',
    title: `${nickname || 'Anonymous'}'s Study Stream`,
    room,
    timestamp: Date.now(),
    isLive: true // In a real app, you'd check if the stream is actually live
  };
}
