import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

export interface LocalSongData {
  id: string;
  title: string;
  artist: string;
  duration: number;
  isFavorite: boolean;
  createdAt: number;
  fileUrl: string; // Blob URL
}

interface MusicContextType {
  currentSong: LocalSongData | null;
  isPlaying: boolean;
  queue: LocalSongData[];
  currentIndex: number;
  volume: number;
  isShuffle: boolean;
  repeatMode: 'none' | 'one' | 'all';
  playSong: (song: LocalSongData, newQueue?: LocalSongData[]) => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  setVolume: (v: number) => void;
  toggleShuffle: () => void;
  setRepeatMode: (mode: 'none' | 'one' | 'all') => void;
  progress: number;
  seek: (time: number) => void;
  duration: number;
  stop: () => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export const MusicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentSong, setCurrentSong] = useState<LocalSongData | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [queue, setQueue] = useState<LocalSongData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [volume, setVolumeState] = useState(0.7);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'none' | 'one' | 'all'>('none');
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement>(new Audio());

  const stop = () => {
    audioRef.current.pause();
    audioRef.current.src = '';
    setCurrentSong(null);
    setIsPlaying(false);
    setCurrentIndex(-1);
  };

  useEffect(() => {
    const audio = audioRef.current;
    
    const updateProgress = () => {
      setProgress(audio.currentTime);
      setDuration(audio.duration || 0);
    };

    const handleEnded = () => {
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play();
      } else {
        next();
      }
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [repeatMode, queue, currentIndex]);

  useEffect(() => {
    audioRef.current.volume = volume;
  }, [volume]);

  const playSong = (song: LocalSongData, newQueue?: LocalSongData[]) => {
    if (newQueue) {
      setQueue(newQueue);
      const idx = newQueue.findIndex(s => s.id === song.id);
      setCurrentIndex(idx);
    } else if (queue.length > 0) {
      const idx = queue.findIndex(s => s.id === song.id);
      setCurrentIndex(idx);
    } else {
      setQueue([song]);
      setCurrentIndex(0);
    }

    if (currentSong?.id !== song.id) {
      setCurrentSong(song);
      audioRef.current.src = song.fileUrl;
      audioRef.current.play().catch(e => console.error("Playback failed", e));
      setIsPlaying(true);
    } else {
      if (audioRef.current.paused) {
        audioRef.current.play().catch(e => console.error("Playback failed", e));
        setIsPlaying(true);
      } else {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const togglePlay = () => {
    if (!currentSong) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => console.error("Playback failed", e));
    }
    setIsPlaying(!isPlaying);
  };

  const next = () => {
    if (queue.length === 0) return;
    
    let nextIdx;
    if (isShuffle) {
      nextIdx = Math.floor(Math.random() * queue.length);
      if (nextIdx === currentIndex && queue.length > 1) {
        nextIdx = (nextIdx + 1) % queue.length;
      }
    } else {
      nextIdx = currentIndex + 1;
      if (nextIdx >= queue.length) {
        if (repeatMode === 'all') {
          nextIdx = 0;
        } else {
          setIsPlaying(false);
          return;
        }
      }
    }
    
    const nextSong = queue[nextIdx];
    setCurrentIndex(nextIdx);
    setCurrentSong(nextSong);
    audioRef.current.src = nextSong.fileUrl;
    audioRef.current.play().catch(e => console.error("Playback failed", e));
    setIsPlaying(true);
  };

  const prev = () => {
    if (queue.length === 0) return;
    
    let prevIdx = currentIndex - 1;
    if (prevIdx < 0) {
      if (repeatMode === 'all') {
        prevIdx = queue.length - 1;
      } else {
        prevIdx = 0;
      }
    }
    
    const prevSong = queue[prevIdx];
    setCurrentIndex(prevIdx);
    setCurrentSong(prevSong);
    audioRef.current.src = prevSong.fileUrl;
    audioRef.current.play().catch(e => console.error("Playback failed", e));
    setIsPlaying(true);
  };

  const setVolume = (v: number) => {
    setVolumeState(v);
  };

  const toggleShuffle = () => setIsShuffle(!isShuffle);

  const seek = (time: number) => {
    audioRef.current.currentTime = time;
    setProgress(time);
  };

  return (
    <MusicContext.Provider value={{
      currentSong, isPlaying, queue, currentIndex, volume, isShuffle, repeatMode,
      playSong, togglePlay, next, prev, setVolume, toggleShuffle, setRepeatMode,
      progress, seek, duration, stop
    }}>
      {children}
    </MusicContext.Provider>
  );
};

export const useMusic = () => {
  const context = useContext(MusicContext);
  if (context === undefined) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return context;
};
