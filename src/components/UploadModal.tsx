import { X, Upload, Music as MusicIcon, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { dbLocal } from '../lib/localStorage';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function UploadModal({ isOpen, onClose }: UploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleUpload = async () => {
    if (!file || !title || !artist) return;

    setUploading(true);
    const songId = typeof crypto.randomUUID === 'function' 
      ? crypto.randomUUID() 
      : Math.random().toString(36).substring(2, 11) + Date.now();
    
    // Get duration via Audio object
    const audio = new Audio();
    const objectUrl = URL.createObjectURL(file);
    audio.src = objectUrl;
    
    audio.onloadedmetadata = async () => {
      try {
        await dbLocal.songs.add({
          id: songId,
          title,
          artist,
          blob: file,
          duration: audio.duration || 0,
          isFavorite: false,
          createdAt: Date.now()
        });
        
        URL.revokeObjectURL(objectUrl);
        setUploading(false);
        onClose();
        reset();
        window.dispatchEvent(new CustomEvent('songs-updated'));
      } catch (error) {
        console.error("Upload failed:", error);
        alert("Upload failed. Local storage might be full or restricted.");
        setUploading(false);
      }
    };
    
    audio.onerror = () => {
      console.error("Audio failed to load");
      setUploading(false);
      alert("Selected file is not a valid audio track.");
    };
  };

  const reset = () => {
    setFile(null);
    setTitle('');
    setArtist('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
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
            className="relative w-full max-w-lg bg-[#0a0a0a] rounded-3xl p-8 border border-zinc-800/50 shadow-2xl"
          >
            <button onClick={onClose} className="absolute right-6 top-6 text-zinc-600 hover:text-white transition-colors">
              <X size={24} />
            </button>

            <h2 className="text-2xl font-bold mb-6 text-white tracking-tighter">Upload MP3</h2>

            <div className="space-y-6">
              {!file ? (
                <div 
                  className="border-2 border-dashed border-white/10 rounded-2xl p-10 flex flex-col items-center justify-center gap-4 hover:border-neon-pink/50 hover:bg-neon-pink/5 transition-all cursor-pointer group"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
                  }}
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'audio/mpeg,audio/mp3';
                    input.onchange = (e) => {
                      const f = (e.target as HTMLInputElement).files?.[0];
                      if (f) setFile(f);
                    };
                    input.click();
                  }}
                >
                  <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center group-hover:scale-110 group-hover:bg-neon-pink/10 transition-all">
                    <Upload className="text-white/40 group-hover:text-neon-pink" size={32} />
                  </div>
                  <div className="text-center">
                    <p className="font-medium">Click or drag MP3 here</p>
                    <p className="text-sm text-white/40">Stored locally in your browser</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-neon-pink/20">
                  <div className="w-12 h-12 bg-neon-pink/20 rounded-lg flex items-center justify-center">
                    <MusicIcon className="text-neon-pink" size={24} />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="font-medium truncate text-white">{file.name}</p>
                    <p className="text-xs text-zinc-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                  </div>
                  {!uploading && (
                    <button onClick={() => setFile(null)} className="text-white/40 hover:text-white">
                      <X size={18} />
                    </button>
                  )}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="text-xs uppercase font-bold text-zinc-500 ml-1 mb-1.5 block tracking-widest">Song Title</label>
                  <input 
                    type="text" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="E.g. Lunar Dust"
                    disabled={uploading}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-neon-pink text-white transition-all"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase font-bold text-zinc-500 ml-1 mb-1.5 block tracking-widest">Artist Name</label>
                  <input 
                    type="text" 
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                    placeholder="E.g. Synthwave Dreams"
                    disabled={uploading}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-neon-pink text-white transition-all"
                  />
                </div>
              </div>

              {uploading ? (
                <div className="flex items-center justify-center py-4 gap-2 text-neon-pink">
                  <Loader2 className="animate-spin" size={20} />
                  <span className="font-bold">Saving to local vault...</span>
                </div>
              ) : (
                <button 
                  onClick={handleUpload}
                  disabled={!file || !title || !artist}
                  className="w-full bg-neon-pink h-14 rounded-xl font-bold text-lg hover:bg-neon-pink/90 active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100 neon-glow mt-4 text-white shadow-xl"
                >
                  Confirm Local Upload
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
