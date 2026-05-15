import { X, Search, Plus, Music } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { dbLocal, LocalSong } from '../lib/localStorage';

interface AddSongsToPlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  playlistId: string;
  existingSongIds: string[];
}

export function AddSongsToPlaylistModal({ isOpen, onClose, playlistId, existingSongIds }: AddSongsToPlaylistModalProps) {
  const [songs, setSongs] = useState<LocalSong[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const loadLibrary = async () => {
      const all = await dbLocal.songs.toArray();
      // Filter out songs already in playlist
      const available = all.filter(s => !existingSongIds.includes(s.id));
      setSongs(available);
    };
    loadLibrary();
  }, [isOpen, existingSongIds]);

  const handleAddSong = async (songId: string) => {
    setLoading(true);
    try {
      const pl = await dbLocal.playlists.get(playlistId);
      if (pl) {
        await dbLocal.playlists.update(playlistId, {
          songIds: [...pl.songIds, songId]
        });
        // Remove from local list to avoid double add
        setSongs(prev => prev.filter(s => s.id !== songId));
        window.dispatchEvent(new CustomEvent('playlists-updated'));
      }
    } catch (error) {
      console.error("Add failed", error);
    } finally {
      setLoading(false);
    }
  };

  const filtered = songs.filter(s => 
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.artist.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-md"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl bg-[#0a0a0a] rounded-3xl border border-zinc-800/50 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
          >
            <div className="p-8 border-b border-zinc-900 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">Inject Tracks</h2>
                <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mt-1">Select from vault</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-zinc-500 transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="px-8 py-4 bg-white/2">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
                <input 
                  type="text" 
                  placeholder="Filter vault..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-neon-pink transition-all text-white"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              {filtered.length > 0 ? (
                <div className="space-y-1">
                  {filtered.map(s => (
                    <div 
                      key={s.id} 
                      className="group flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-all cursor-pointer border border-transparent hover:border-white/5"
                      onClick={() => handleAddSong(s.id)}
                    >
                      <div className="w-10 h-10 bg-zinc-900 rounded-lg flex items-center justify-center shrink-0 border border-white/5 group-hover:border-neon-pink/30">
                        <Music className="w-4 h-4 text-zinc-600 group-hover:text-neon-pink transition-colors" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white truncate">{s.title}</p>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest truncate">{s.artist}</p>
                      </div>
                      <button 
                        disabled={loading}
                        className="w-8 h-8 rounded-full border border-zinc-800 flex items-center justify-center text-zinc-500 group-hover:border-neon-pink group-hover:text-neon-pink transition-all"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-zinc-700 opacity-50 italic">
                  <p className="text-sm">No compatible tracks found.</p>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-zinc-900 flex justify-end">
               <button 
                onClick={onClose}
                className="px-8 py-3 bg-white text-black rounded-xl font-black uppercase text-xs tracking-widest hover:scale-105 transition-all shadow-xl"
               >
                 Done
               </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
