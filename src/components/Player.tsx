import { 
  Play, Pause, SkipForward, SkipBack, Shuffle, Repeat, 
  Volume2, Volume1, VolumeX, List, Maximize2, Music 
} from 'lucide-react';
import { useMusic } from '../context/MusicContext';
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';

export function Player() {
  const { 
    currentSong, isPlaying, togglePlay, next, prev, 
    volume, setVolume, isShuffle, toggleShuffle,
    repeatMode, setRepeatMode, progress, seek, duration
  } = useMusic();

  const [localVolume, setLocalVolume] = useState(volume);

  useEffect(() => {
    setLocalVolume(volume);
  }, [volume]);

  if (!currentSong) return null;

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div 
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 left-0 right-0 h-24 bg-[#0a0a0a]/80 backdrop-blur-2xl border-t border-zinc-800/50 px-8 flex items-center justify-between z-50"
    >
      {/* Song Info */}
      <div className="flex items-center gap-4 w-[300px]">
        <div className="w-14 h-14 bg-gradient-to-br from-neon-pink to-purple-600 rounded-xl flex items-center justify-center border border-white/5 relative group overflow-hidden shadow-lg">
           <Music className="text-white/60 group-hover:text-white transition-colors relative z-10" />
           <motion.div 
            animate={isPlaying ? { opacity: [0.1, 0.3, 0.1] } : { opacity: 0 }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 bg-white" 
           />
        </div>
        <div className="overflow-hidden">
          <h4 className="font-bold text-white text-sm leading-tight truncate">{currentSong.title}</h4>
          <p className="text-[10px] text-zinc-500 font-medium truncate mt-0.5">{currentSong.artist}</p>
        </div>
      </div>

      {/* Main Controls */}
      <div className="flex-1 max-w-[600px] flex flex-col items-center gap-2 px-10">
        <div className="flex items-center gap-8">
          <button 
            onClick={toggleShuffle}
            className={`transition-colors ${isShuffle ? 'text-neon-pink' : 'text-zinc-500 hover:text-white'}`}
          >
            <Shuffle size={18} />
          </button>
          
          <button onClick={prev} className="text-white hover:text-neon-pink transition-colors">
            <SkipBack size={24} fill="currentColor" />
          </button>
          
          <button 
            onClick={togglePlay}
            className="w-12 h-12 bg-white rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]"
          >
            {isPlaying ? <Pause className="text-black" size={24} fill="black" /> : <Play className="text-black translate-x-0.5" size={24} fill="black" />}
          </button>

          <button onClick={next} className="text-white hover:text-neon-pink transition-colors">
            <SkipForward size={24} fill="currentColor" />
          </button>

          <button 
            onClick={() => setRepeatMode(repeatMode === 'none' ? 'all' : (repeatMode === 'all' ? 'one' : 'none'))}
            className={`transition-colors ${repeatMode !== 'none' ? 'text-neon-pink' : 'text-zinc-500 hover:text-white'}`}
          >
            <div className="relative">
                <Repeat size={18} />
                {repeatMode === 'one' && <span className="absolute -top-1 -right-1 text-[8px] font-bold">1</span>}
            </div>
          </button>
        </div>

        <div className="w-full flex items-center gap-3">
          <span className="text-[10px] text-zinc-500 font-mono w-10 text-right">{formatTime(progress)}</span>
          <div className="relative flex-1 h-1.5 bg-zinc-800 rounded-full group cursor-pointer overflow-hidden">
            <input 
              type="range" 
              min="0" 
              max={duration || 100}
              value={progress}
              onChange={(e) => seek(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div 
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-purple-500 to-neon-pink shadow-[0_0_10px_rgba(255,46,136,0.5)] transition-all"
              style={{ width: `${(progress / (duration || 1)) * 100}%` }}
            />
          </div>
          <span className="text-[10px] text-zinc-500 font-mono w-10">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Volume & Extra */}
      <div className="flex items-center justify-end gap-5 w-[300px]">
        <div className="flex items-center gap-2 w-32">
          {localVolume === 0 ? <VolumeX size={18} className="text-zinc-500" /> : <Volume2 size={18} className="text-zinc-500" />}
          <div className="relative flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
            <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01"
                value={localVolume}
                onChange={(e) => {
                    const v = Number(e.target.value);
                    setLocalVolume(v);
                    setVolume(v);
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div 
                className="absolute left-0 top-0 h-full bg-zinc-300"
                style={{ width: `${localVolume * 100}%` }}
            />
          </div>
        </div>
        <button className="text-zinc-500 hover:text-white transition-colors">
          <List size={18} />
        </button>
      </div>
    </motion.div>
  );
}
