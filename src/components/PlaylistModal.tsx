import { X, ListMusic } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { dbLocal } from '../lib/localStorage';

interface PlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PlaylistModal({ isOpen, onClose }: PlaylistModalProps) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) return;

    setLoading(true);
    try {
      const id = typeof crypto.randomUUID === 'function' 
        ? crypto.randomUUID() 
        : Math.random().toString(36).substring(2, 15);

      await dbLocal.playlists.add({
        id,
        name: name.trim(),
        songIds: [],
        createdAt: Date.now()
      });
      console.log("Collection created:", name);
      setName('');
      onClose();
      window.dispatchEvent(new CustomEvent('playlists-updated'));
    } catch (error) {
      console.error("Create collection failed:", error);
      alert("Failed to create collection. Check console.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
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

            <div className="flex flex-col items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-neon-pink/10 rounded-2xl flex items-center justify-center text-neon-pink shadow-[0_0_20px_rgba(255,46,136,0.1)]">
                <ListMusic size={32} />
              </div>
              <h2 className="text-xl font-bold text-white italic tracking-tighter uppercase">New Collection</h2>
            </div>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleCreate();
              }}
              className="space-y-4"
            >
              <div>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Collection name"
                  autoFocus
                  required
                  className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-neon-pink transition-all text-center placeholder:text-zinc-700 text-white font-bold"
                />
              </div>

              <button 
                type="submit"
                disabled={!name.trim() || loading}
                className={`
                  w-full h-12 rounded-xl font-black uppercase text-sm tracking-widest transition-all shadow-lg
                  ${loading ? 'bg-zinc-800 text-zinc-500' : 'bg-white text-black hover:scale-[1.02] active:scale-95'}
                `}
              >
                {loading ? 'Initializing...' : 'Confirm'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
