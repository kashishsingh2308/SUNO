import { useState, useEffect, useRef } from 'react';
import { dbLocal, SongUI } from '../lib/localStorage';
import { LocalSongData } from '../context/MusicContext';
import { SongRow } from '../components/SongRow';
import { Upload, Music, Clock, Music2 } from 'lucide-react';

import { motion } from 'motion/react';

interface HomeProps {
  searchQuery: string;
  onUploadClick: () => void;
}

export function Home({ searchQuery, onUploadClick }: HomeProps) {
  const [songs, setSongs] = useState<LocalSongData[]>([]);
  const [loading, setLoading] = useState(true);

  const objectUrlsRef = useRef<string[]>([]);

  const loadSongs = async () => {
    const allSongs = await dbLocal.songs.orderBy('createdAt').reverse().toArray();
    
    // Cleanup old URLs
    objectUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
    objectUrlsRef.current = [];

    const uiSongs: LocalSongData[] = allSongs.map(s => {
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
    loadSongs();
    const handleUpdate = () => loadSongs();
    window.addEventListener('songs-updated', handleUpdate);
    return () => {
      window.removeEventListener('songs-updated', handleUpdate);
      objectUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  const filteredSongs = songs.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-8 pb-32 min-h-full bg-deep-black">
      <header className="flex items-end gap-6 mb-12">
        <div className="w-48 h-48 rounded-2xl bg-gradient-to-br from-neon-pink/40 to-deep-black neon-glow flex items-center justify-center group overflow-hidden relative">
          <Music2 size={80} className="text-white opacity-10 group-hover:opacity-30 transition-opacity" />
          <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
             <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">Enjoy Your Rhythm</span>
          </div>
        </div>
        <div className="flex-1">
          <h1 className="text-6xl font-black mb-4 tracking-tighter italic text-white uppercase tracking-tight">SUNO</h1>
          <div className="flex items-center gap-4 text-zinc-500 font-medium">
            <span className="flex items-center gap-1.5"><Music size={14} /> {songs.length} audio files</span>
            <span className="w-1 h-1 bg-zinc-800 rounded-full" />
            <span className="flex items-center gap-1.5"><Clock size={14} /> {Math.floor(songs.length * 3.5)} min local</span>
          </div>
        </div>
        <button 
          onClick={onUploadClick}
          className="flex items-center gap-2 bg-white text-black px-6 py-4 rounded-xl font-black uppercase text-sm hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] tracking-widest"
        >
          <Upload size={18} />
          Add Track
        </button>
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
             <div className="w-12 h-12 border-4 border-neon-pink/10 border-t-neon-pink rounded-full animate-spin" />
             <p className="text-zinc-500 font-medium tracking-widest uppercase text-[10px]">Accessing Local Storage...</p>
          </div>
        ) : filteredSongs.length > 0 ? (
          filteredSongs.map((song, i) => (
            <SongRow key={song.id} song={song} index={i} allSongs={filteredSongs} />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 gap-6 opacity-20">
             <Music2 size={100} />
             <div className="text-center">
                <p className="text-xl font-bold italic uppercase tracking-tighter">Vault is empty</p>
                <p className="text-sm font-medium">Start building your private audio ecosystem.</p>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
