import { useState, useEffect, useRef } from 'react';
import { useParams, Navigate, useNavigate } from 'react-router-dom';
import { dbLocal, LocalPlaylist } from '../lib/localStorage';
import { LocalSongData } from '../context/MusicContext';
import { SongRow } from '../components/SongRow';
import { ListMusic, Music, Clock, Trash2, PlusCircle, LayoutGrid } from 'lucide-react';
import { AddSongsToPlaylistModal } from '../components/AddSongsToPlaylistModal';

import { motion } from 'motion/react';

interface PlaylistViewProps {
  searchQuery: string;
}

export function PlaylistView({ searchQuery }: PlaylistViewProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [playlist, setPlaylist] = useState<LocalPlaylist | null>(null);
  const [songs, setSongs] = useState<LocalSongData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddSongsOpen, setIsAddSongsOpen] = useState(false);

  const objectUrlsRef = useRef<string[]>([]);

  const loadPlaylistData = async () => {
    if (!id) return;
    const pl = await dbLocal.playlists.get(id);
    if (!pl) {
      setLoading(false);
      return;
    }
    setPlaylist(pl);

    // Get songs in playlist
    const allSongs = await dbLocal.songs.toArray();
    const plSongs = pl.songIds.map(sid => allSongs.find(s => s.id === sid)).filter(s => !!s) as any[];
    
    // Cleanup old URLs
    objectUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
    objectUrlsRef.current = [];

    const uiSongs: LocalSongData[] = plSongs.map(s => {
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
    loadPlaylistData();
    const handleUpdate = () => loadPlaylistData();
    window.addEventListener('songs-updated', handleUpdate);
    window.addEventListener('playlists-updated', handleUpdate);
    return () => {
      window.removeEventListener('songs-updated', handleUpdate);
      window.removeEventListener('playlists-updated', handleUpdate);
      objectUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
    };
  }, [id]);

  const handleDeletePlaylist = async () => {
    if (!id) return;
    try {
      await dbLocal.playlists.delete(id);
      window.dispatchEvent(new CustomEvent('playlists-updated'));
      navigate('/');
    } catch (error) {
      console.error("Failed to delete collection:", error);
    }
  };

  const handleRemoveSong = async (songId: string) => {
    if (!id || !playlist) return;
    try {
      await dbLocal.playlists.update(id, {
        songIds: playlist.songIds.filter(sid => sid !== songId)
      });
      console.log(`[VAULT] Track removed from collection: ${playlist.name}`);
      window.dispatchEvent(new CustomEvent('playlists-updated'));
    } catch (error) {
      console.error("[VAULT] Removal Failed:", error);
    }
  };

  if (!id) return <Navigate to="/" />;

  const filteredSongs = songs.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-8 pb-32 min-h-full bg-deep-black">
      <header className="flex items-end gap-6 mb-12">
        <div className="w-48 h-48 rounded-2xl bg-gradient-to-br from-blue-500/40 to-deep-black neon-glow flex items-center justify-center p-8 group overflow-hidden relative shadow-2xl border border-blue-500/20">
          <ListMusic size={80} className="text-white opacity-20 group-hover:opacity-40 transition-opacity" />
          <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
             <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">Collection</span>
          </div>
        </div>
        <div className="flex-1 flex flex-col justify-end min-h-[192px]">
          <h1 className="text-6xl font-black mb-4 tracking-tighter italic text-white uppercase tracking-tight leading-[0.8]">{playlist?.name || '...'}</h1>
          <div className="flex items-center gap-6 text-zinc-500 font-medium">
            <span className="flex items-center gap-1.5"><Music size={14} /> {songs.length} audio files</span>
            <span className="flex items-center gap-1.5"><Clock size={14} /> {Math.floor(songs.length * 3.5)} min total</span>
            <div className="w-px h-4 bg-zinc-800" />
            <button 
              onClick={handleDeletePlaylist}
              className="text-[10px] hover:text-red-500 flex items-center gap-1.5 transition-colors uppercase font-black tracking-[0.1em] opacity-40 hover:opacity-100"
            >
               <Trash2 size={12} /> Purge Collection
            </button>
          </div>
        </div>
        <button 
          onClick={() => setIsAddSongsOpen(true)}
          className="bg-blue-500 hover:bg-blue-400 text-white px-6 py-4 rounded-xl font-black uppercase text-xs tracking-[0.2em] transition-all shadow-[0_0_20px_rgba(59,130,246,0.2)] flex items-center gap-2 group mb-2"
        >
          <PlusCircle size={18} className="group-hover:rotate-90 transition-transform duration-300" />
          Inject Audio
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
              <div className="w-12 h-12 border-4 border-white/10 border-t-white rounded-full animate-spin" />
              <p className="text-zinc-500 font-medium tracking-widest uppercase text-[10px]">Assembling Collection...</p>
           </div>
        ) : filteredSongs.length > 0 ? (
          filteredSongs.map((song, i) => (
            <SongRow 
              key={`${song.id}-${i}`} 
              song={song} 
              index={i} 
              allSongs={filteredSongs} 
              onRemove={() => handleRemoveSong(song.id)}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 gap-6 opacity-20">
             <ListMusic size={100} />
             <div className="text-center">
                <p className="text-xl font-bold italic uppercase tracking-tighter text-white">Empty Collection</p>
                <p className="text-sm font-medium">Inject some audio into this space.</p>
             </div>
          </div>
        )}
      </div>
      <AddSongsToPlaylistModal 
        isOpen={isAddSongsOpen} 
        onClose={() => setIsAddSongsOpen(false)} 
        playlistId={id} 
        existingSongIds={playlist?.songIds || []} 
      />
    </div>
  );
}
