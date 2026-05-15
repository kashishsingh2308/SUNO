import { useState, useEffect, useRef } from 'react';
import { dbLocal } from '../lib/localStorage';
import { LocalSongData } from '../context/MusicContext';
import { SongRow } from '../components/SongRow';
import { Heart, Music, Clock } from 'lucide-react';
import { motion } from 'motion/react';

interface FavoritesProps {
  searchQuery: string;
}

export function Favorites({ searchQuery }: FavoritesProps) {
  const [songs, setSongs] = useState<LocalSongData[]>([]);
  const [loading, setLoading] = useState(true);

  const objectUrlsRef = useRef<string[]>([]);

  const loadFavorites = async () => {
    const allSongs = await dbLocal.songs.toArray();
    const filtered = allSongs.filter(s => s.isFavorite).sort((a, b) => b.createdAt - a.createdAt);

    // Cleanup old URLs
    objectUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
    objectUrlsRef.current = [];

    const uiSongs: LocalSongData[] = filtered.map(s => {
      const url = URL.createObjectURL(s.blob);
      objectUrlsRef.current.push(url);
      return {
        ...s,
        fileUrl: url
      };
    });
    setSongs(uiSongs);
    setLoading(false);
  };

  useEffect(() => {
    loadFavorites();
    const handleUpdate = () => loadFavorites();
    window.addEventListener('songs-updated', handleUpdate);
    return () => {
      window.removeEventListener('songs-updated', handleUpdate);
      objectUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  const handleRemoveFavorite = async (songId: string) => {
    try {
      await dbLocal.songs.update(songId, { isFavorite: false });
      window.dispatchEvent(new CustomEvent('songs-updated'));
    } catch (error) {
      console.error("[VAULT] Unfavorite Failed:", error);
    }
  };

  const filteredSongs = songs.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-8 pb-32 min-h-full bg-deep-black">
      <header className="flex items-end gap-6 mb-12">
        <div className="w-48 h-48 rounded-2xl bg-gradient-to-br from-red-500 to-deep-black neon-glow flex items-center justify-center p-8 group overflow-hidden relative shadow-2xl">
          <Heart size={80} className="text-white opacity-20 group-hover:opacity-40 transition-opacity" fill="currentColor" />
          <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/60 to-transparent">
             <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">Curated</span>
          </div>
        </div>
        <div className="flex-1">
          <h1 className="text-6xl font-black mb-4 tracking-tighter italic text-white uppercase">Favorites</h1>
          <div className="flex items-center gap-4 text-zinc-500 font-medium">
            <span className="flex items-center gap-1.5"><Heart size={16} fill="currentColor" className="text-red-500" /> {songs.length} liked tracks</span>
            <span className="w-1 h-1 bg-zinc-800 rounded-full" />
            <span className="flex items-center gap-1.5"><Clock size={14} /> {Math.floor(songs.length * 3.5)} min total</span>
          </div>
        </div>
      </header>

      <div className="space-y-1">
        <div className="grid grid-cols-[40px_2fr_1fr_80px_140px] items-center px-4 py-2 text-[10px] uppercase font-black text-zinc-600 tracking-[0.2em] border-b border-zinc-900 mb-4">
          <span className="text-center">#</span>
          <span>Title</span>
          <span className="px-4">Artist</span>
          <span className="text-right">Time</span>
          <span className="text-right pr-4">Actions</span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
             <div className="w-12 h-12 border-4 border-red-500/10 border-t-red-500 rounded-full animate-spin" />
             <p className="text-zinc-500 font-medium tracking-widest uppercase text-[10px]">Filtering Vault...</p>
          </div>
        ) : filteredSongs.length > 0 ? (
          filteredSongs.map((song, i) => (
            <SongRow 
              key={song.id} 
              song={song} 
              index={i} 
              allSongs={filteredSongs} 
              onRemove={() => handleRemoveFavorite(song.id)}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 gap-6 opacity-20">
             <Heart size={100} />
             <div className="text-center">
                <p className="text-xl font-bold italic uppercase tracking-tighter">No heartbeats found</p>
                <p className="text-sm font-medium">Your favorite tracks are waiting to be tagged.</p>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
