import Dexie, { Table } from 'dexie';

export interface LocalSong {
  id: string;
  title: string;
  artist: string;
  blob: Blob;
  duration: number;
  isFavorite: boolean;
  createdAt: number;
}

export interface LocalPlaylist {
  id: string;
  name: string;
  songIds: string[];
  createdAt: number;
}

class SunoDatabase extends Dexie {
  songs!: Table<LocalSong>;
  playlists!: Table<LocalPlaylist>;

  constructor() {
    super('SunoDB');
    this.version(1).stores({
      songs: 'id, title, artist, createdAt',
      playlists: 'id, name, createdAt'
    });
  }
}

export const dbLocal = new SunoDatabase();

// Helper to convert LocalSong to UI format (with object URL)
export interface SongUI extends Omit<LocalSong, 'blob' | 'createdAt'> {
  fileUrl: string;
  createdAt: Date;
}
