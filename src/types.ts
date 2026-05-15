export interface UserProfile {
  userId: string;
  displayName: string;
  photoURL: string;
  createdAt: number;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  fileUrl: string;
  duration: number;
  isFavorite: boolean;
  createdAt: number;
}

export interface Playlist {
  id: string;
  name: string;
  songIds: string[];
  createdAt: number;
}
