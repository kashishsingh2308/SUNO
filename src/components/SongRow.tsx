import { Heart, Music, ListPlus, Trash2 } from 'lucide-react';
import { LocalSongData, useMusic } from '../context/MusicContext';
import { motion } from 'motion/react';
import { dbLocal } from '../lib/localStorage';
import React, { useState } from 'react';
import { AddToPlaylistModal } from './AddToPlaylistModal';

interface SongRowProps {
  song: LocalSongData;
  index: number;
  allSongs: LocalSongData[];
  onRemove?: () => void;
}

export const SongRow: React.FC<SongRowProps> = ({ song, index, allSongs, onRemove }) => {
  const { currentSong, isPlaying, playSong, togglePlay, stop } = useMusic();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isCurrent = currentSong?.id === song.id;

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await dbLocal.songs.update(song.id, { isFavorite: !song.isFavorite });
    window.dispatchEvent(new CustomEvent('songs-updated'));
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (onRemove) {
      onRemove();
      return;
    }

    if (isDeleting) return;
    
    try {
      setIsDeleting(true);
      console.log(`[VAULT] Starting purge for track: ${song.id}`);
      
      if (isCurrent) {
        stop();
      }
      
      // 1. Delete the song record
      await dbLocal.songs.delete(song.id);
      
      // 2. Remove reference from all playlists
      const playlists = await dbLocal.playlists.toArray();
      for (const pl of playlists) {
        if (pl.songIds.includes(song.id)) {
          await dbLocal.playlists.update(pl.id, {
            songIds: pl.songIds.filter(id => id !== song.id)
          });
        }
      }
      
      console.log(`[VAULT] Deletion successful for: ${song.id}`);
      window.dispatchEvent(new CustomEvent('songs-updated'));
      window.dispatchEvent(new CustomEvent('playlists-updated'));
      alert("Track purged from local vault.");
    } catch (error) {
      console.error("Deletion failed:", error);
      alert("Failed to delete track. Please check console.");
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDuration = (d: number) => {
    const min = Math.floor(d / 60);
    const sec = Math.floor(d % 60);
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={() => isCurrent ? togglePlay() : playSong(song, allSongs)}
      className={`
        group grid grid-cols-[40px_2fr_1fr_80px_140px] items-center px-4 py-3 rounded-xl transition-all cursor-pointer border border-transparent
        ${isCurrent ? 'bg-neon-pink/5 border-neon-pink/10 text-white shadow-[inset_0_0_20px_rgba(255,46,136,0.05)]' : 'hover:bg-white/5 text-zinc-400'}
      `}
    >
      <div className="flex items-center justify-center shrink-0">
        {isCurrent && isPlaying ? (
          <div className="flex items-end gap-0.5 h-4 mb-0.5">
            {[1, 2, 3].map(i => (
              <motion.div 
                key={i}
                animate={{ height: [4, 16, 4] }}
                transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.2 }}
                className="w-1 bg-neon-pink rounded-full"
              />
            ))}
          </div>
        ) : (
          <span className={`text-xs font-mono transition-colors ${isCurrent ? 'text-neon-pink' : 'text-zinc-700 group-hover:text-zinc-500'}`}>
            {(index + 1).toString().padStart(2, '0')}
          </span>
        )}
      </div>

      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 bg-zinc-900 rounded flex items-center justify-center shrink-0 border border-white/5 group-hover:border-neon-pink/20 transition-all">
           <Music className={`w-4 h-4 transition-colors ${isCurrent ? 'text-neon-pink' : 'text-zinc-700 group-hover:text-zinc-400'}`} />
        </div>
        <span className={`text-sm font-medium truncate ${isCurrent ? 'text-white' : 'group-hover:text-zinc-100'}`}>{song.title}</span>
      </div>

      <span className="text-sm text-zinc-500 truncate px-4">{song.artist}</span>

      <span className="text-xs text-zinc-500 font-mono text-right">{formatDuration(song.duration)}</span>

      <div className="flex items-center justify-end gap-3 transition-all pr-2 relative z-10" onClick={(e) => e.stopPropagation()}>
        <button 
          onClick={handleToggleFavorite}
          className={`transition-all hover:scale-110 active:scale-95 z-20 ${song.isFavorite ? 'text-neon-pink' : 'text-zinc-600 hover:text-zinc-400'}`}
        >
          <Heart size={18} fill={song.isFavorite ? "currentColor" : "none"} />
        </button>
        
        <div className="flex items-center gap-2 transition-all">
          <button 
            onClick={(e) => { e.stopPropagation(); setIsAddOpen(true); }}
            className="p-2 text-zinc-400 hover:text-white hover:bg-white/10 rounded-lg transition-all z-20"
            title="Add to Collection"
          >
            <ListPlus size={20} />
          </button>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(e);
            }}
            disabled={isDeleting}
            className={`p-2 rounded-lg transition-all flex items-center justify-center z-20 ${
              onRemove 
                ? 'text-zinc-400 hover:text-white hover:bg-white/10' 
                : `${isDeleting ? 'text-zinc-700 animate-pulse bg-red-500/5' : 'text-red-500/60 hover:text-red-500 hover:bg-red-500/20'}`
            }`}
            title={onRemove ? "Remove from Collection" : "Purge Track"}
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>
      <AddToPlaylistModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} songId={song.id} />
    </motion.div>
  );
}
