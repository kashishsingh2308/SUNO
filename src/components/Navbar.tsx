import { Search, Music } from 'lucide-react';

interface NavbarProps {
  onSearch: (query: string) => void;
}

export function Navbar({ onSearch }: NavbarProps) {
  return (
    <header className="h-20 px-8 flex items-center justify-between border-b border-zinc-800/30 sticky top-0 bg-deep-black/80 backdrop-blur-md z-40">
      <div className="relative">
        <input 
          type="text" 
          placeholder="Scan vault for tracks..." 
          onChange={(e) => onSearch(e.target.value)}
          className="w-[400px] bg-zinc-900/50 border border-zinc-800 rounded-xl px-12 py-2.5 text-sm transition-all focus:outline-none focus:border-neon-pink focus:shadow-[0_0_20px_rgba(255,46,136,0.1)] placeholder:text-zinc-700 text-white font-medium"
        />
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700" size={18} />
      </div>

      <div className="flex items-center gap-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-neon-pink/20 to-zinc-900 p-[1px] shadow-2xl">
            <div className="w-full h-full rounded-full bg-deep-black flex items-center justify-center overflow-hidden border border-white/5">
               <Music className="text-neon-pink/50" size={18} />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
