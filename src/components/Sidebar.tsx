import { Music, Heart, ListMusic, Plus, Home } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { dbLocal, LocalPlaylist } from '../lib/localStorage';
import { PlaylistModal } from './PlaylistModal';

interface SidebarProps {
  onUploadClick: () => void;
  onNewPlaylistClick: () => void;
}

export function Sidebar({ onUploadClick, onNewPlaylistClick }: SidebarProps) {
  const [playlists, setPlaylists] = useState<LocalPlaylist[]>([]);

  const loadPlaylists = async () => {
    const list = await dbLocal.playlists.orderBy('createdAt').reverse().toArray();
    setPlaylists(list);
  };

  useEffect(() => {
    loadPlaylists();
    const handleUpdate = () => loadPlaylists();
    window.addEventListener('playlists-updated', handleUpdate);
    return () => window.removeEventListener('playlists-updated', handleUpdate);
  }, []);

  return (
    <aside className="w-64 bg-[#0a0a0a] border-r border-zinc-800/50 h-screen flex flex-col p-8 sticky top-0 left-0 overflow-y-auto">
      <div className="flex items-center gap-3 mb-10">
        <div className="w-8 h-8 bg-neon-pink rounded-lg flex items-center justify-center neon-glow">
          <Music className="text-white w-5 h-5" />
        </div>
        <h1 className="text-2xl font-bold tracking-tighter text-white italic">SUNO</h1>
      </div>

      <nav className="flex flex-col gap-6 flex-1">
        <div className="space-y-3">
          <p className="text-[10px] uppercase text-zinc-500 font-bold mb-2 ml-2 tracking-widest">Vault</p>
          <div className="space-y-1">
            <SidebarLink to="/" icon={<Home size={20} />} label="Library" />
            <SidebarLink to="/favorites" icon={<Heart size={20} />} label="Favorites" />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between mb-2 ml-2">
            <p className="text-[10px] uppercase text-zinc-500 font-bold tracking-widest">Collections</p>
            <button 
              onClick={onNewPlaylistClick}
              className="text-neon-pink hover:text-white transition-colors bg-neon-pink/10 p-1 rounded-lg"
              title="New Collection"
            >
              <Plus size={16} />
            </button>
          </div>
          
          <div className="flex flex-col gap-1 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {playlists.map((playlist) => (
              <SidebarLink 
                key={playlist.id} 
                to={`/playlist/${playlist.id}`} 
                icon={<ListMusic size={20} />} 
                label={playlist.name} 
              />
            ))}
            {playlists.length === 0 && (
              <p className="text-xs text-white/20 italic ml-2 mt-2">No collections yet</p>
            )}
          </div>
        </div>
      </nav>

      <button 
        onClick={onUploadClick}
        className="mt-auto flex items-center justify-center gap-2 bg-white/5 hover:bg-neon-pink/10 border border-white/10 p-3 rounded-xl transition-all group"
      >
        <Music className="w-5 h-5 text-neon-pink" />
        <span className="text-sm font-medium group-hover:text-neon-pink">Upload MP3</span>
      </button>

    </aside>
  );
}

const SidebarLink: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => {
  return (
    <NavLink 
      to={to}
      className={({ isActive }) => `
        flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300
        ${isActive 
          ? 'bg-neon-pink/10 text-neon-pink border border-neon-pink/20' 
          : 'text-zinc-500 hover:text-white hover:bg-white/5'}
      `}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </NavLink>
  );
}
