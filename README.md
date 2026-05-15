# SUNO - High-Fidelity Music Vault

SUNO is a private, local-first music player and storage vault designed for audiophiles who want to carry their personal collection with them. Featuring a stunning neon pink and deep black interface, SUNO turns your browser into a high-performance audio engine.

## 🚀 Features

- **Private Vault**: Your music stays on your device. SUNO uses advanced local storage (IndexedDB) to keep your tracks private and accessible offline.
- **High-Fidelity UI**: A carefully crafted interface using a "Neon Noir" aesthetic—neon pink accents against deep, rich blacks.
- **Dynamic Collections**: Group your tracks into custom playlists (Collections) for any mood.
- **Instant Search**: Find any track in your vault instantly with zero-latency filtering.
- **Favorite System**: Mark your "Holy Grail" tracks with a single click for quick access.
- **Metadata Management**: Automatic extraction of track duration and high-precision playback controls.

## 🛠️ Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Database**: Dexie.js (IndexedDB wrapper)
- **Icons**: Lucide React
- **Animations**: Framer Motion

## 📂 Project Structure

- `src/components`: Reusable UI components (SongRow, Sidebar, Modals, etc.)
- `src/pages`: Application views (Home, Favorites, PlaylistView)
- `src/context`: Audio state management and playback logic
- `src/lib`: Database configuration and local storage utilities

## 🚧 Getting Started

1. **Upload**: Click the "Upload" button to add audio files (MP3/WAV) to your local vault.
2. **Organize**: Create collections in the sidebar and add songs to them using the `+` icon on any song row.
3. **Listen**: Enjoy seamless, local-first music streaming.

## 🔒 Privacy & Data

SUNO is designed with a "Local-First" philosophy. No audio data ever leaves your computer or is uploaded to a remote server. Your music is stored securely in your browser's internal database (IndexedDB). 

*Note: Clearing your browser's site data or "Storage" for this domain will purge your music vault.*

---
*Built with passion for high-fidelity audio.*
