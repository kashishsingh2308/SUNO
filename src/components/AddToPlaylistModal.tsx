import { X, ListMusic, Plus } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { dbLocal, LocalPlaylist } from '../lib/localStorage';

interface AddToPlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  songId: string;
}

export function AddToPlaylistModal({ isOpen, onClose, songId }: AddToPlaylistModalProps) {
  const [playlists, setPlaylists] = useState<LocalPlaylist[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const loadPlaylists = async () => {
      const list = await dbLocal.playlists.orderBy('createdAt').reverse().toArray();
      setPlaylists(list);
    };
    loadPlaylists();
  }, [isOpen]);

  const handleAddToPlaylist = async (playlistId: string) => {
    setLoading(true);
    try {
      const playlist = await dbLocal.playlists.get(playlistId);
      if (playlist) {
        if (!playlist.songIds.includes(songId)) {
          await dbLocal.playlists.update(playlistId, {
            songIds: [...playlist.songIds, songId]
          });
          window.dispatchEvent(new CustomEvent('playlists-updated'));
        }
      }
      onClose();
    } catch (error) {
      console.error("Add to playlist failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-sm bg-[#0a0a0a] rounded-3xl p-8 border border-zinc-800/50 shadow-2xl"
          >
            <button onClick={onClose} className="absolute right-6 top-6 text-zinc-600 hover:text-white transition-colors">
              <X size={20} />
            </button>

            <h2 className="text-xl font-bold mb-6 text-center text-white italic tracking-tighter uppercase">Collect into...</h2>

            <div className="space-y-2 max-h-60 overflow-y-auto px-1 custom-scrollbar">
              {playlists.map((p) => (
                <button 
                  key={p.id}
                  onClick={() => handleAddToPlaylist(p.id)}
                  disabled={loading}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all text-left group border border-transparent hover:border-neon-pink/20"
                >
                  <div className="w-10 h-10 bg-neon-pink/10 rounded-lg flex items-center justify-center text-neon-pink group-hover:bg-neon-pink group-hover:text-white transition-all shadow-[0_0_15px_rgba(255,46,136,0.05)]">
                    <ListMusic size={20} />
                  </div>
                  <span className="font-medium flex-1 text-zinc-300 group-hover:text-white">{p.name}</span>
                  <Plus size={16} className="opacity-0 group-hover:opacity-100 text-neon-pink" />
                </button>
              ))}
              {playlists.length === 0 && (
                <p className="text-center text-zinc-600 py-10 italic text-sm">No collections found.</p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
