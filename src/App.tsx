import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MusicProvider } from './context/MusicContext';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { Player } from './components/Player';
import { Home } from './pages/Home';
import { Favorites } from './pages/Favorites';
import { PlaylistView } from './pages/PlaylistView';
import { UploadModal } from './components/UploadModal';
import { PlaylistModal } from './components/PlaylistModal';
import { AnimatePresence, motion } from 'motion/react';

function AppRoutes({ searchQuery, onUploadClick }: { searchQuery: string, onUploadClick: () => void }) {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <motion.div 
        key={location.pathname}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.02 }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
        className="min-h-full w-full bg-deep-black"
      >
        <Routes location={location}>
          <Route path="/" element={<Home searchQuery={searchQuery} onUploadClick={onUploadClick} />} />
          <Route path="/favorites" element={<Favorites searchQuery={searchQuery} />} />
          <Route path="/playlist/:id" element={<PlaylistView searchQuery={searchQuery} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false);

  return (
    <MusicProvider>
      <Router>
        <div className="flex h-screen overflow-hidden bg-deep-black">
          <Sidebar 
            onUploadClick={() => setIsUploadOpen(true)} 
            onNewPlaylistClick={() => setIsPlaylistModalOpen(true)}
          />
          
          <main className="flex-1 flex flex-col overflow-hidden relative">
             <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-neon-pink/5 blur-[150px] -z-10 pointer-events-none" />
             
             <Navbar onSearch={setSearchQuery} />
             
             <div className="flex-1 overflow-y-auto relative bg-deep-black">
                <AppRoutes searchQuery={searchQuery} onUploadClick={() => setIsUploadOpen(true)} />
             </div>

             <Player />
          </main>
        </div>
      </Router>
      <UploadModal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} />
      <PlaylistModal isOpen={isPlaylistModalOpen} onClose={() => setIsPlaylistModalOpen(false)} />
    </MusicProvider>
  );
}
