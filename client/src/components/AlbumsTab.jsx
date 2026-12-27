import React from 'react';
import { AlbumFolderIcon } from './MusicIcons';

const DEFAULT_ALBUM_NAMES = new Set([
  'music',
  'my music',
  'local music',
  'unknown album',
  'unknown',
  'single / unknown album',
  'none',
  'n/a'
]);

export default function AlbumsTab({ tracks, onSelectAlbum }) {
  // Aggregate unique custom albums (skip default/placeholder names)
  const albumMap = {};

  tracks.forEach(t => {
    const rawAlbum = typeof t.album === 'string' ? t.album.trim() : '';
    if (!rawAlbum || DEFAULT_ALBUM_NAMES.has(rawAlbum.toLowerCase())) return;

    if (!albumMap[rawAlbum]) {
      albumMap[rawAlbum] = {
        name: rawAlbum,
        artist: t.artist,
        count: 0,
        coverUrl: t.coverUrl,
        tracks: []
      };
    }
    albumMap[rawAlbum].count += 1;
    albumMap[rawAlbum].tracks.push(t);
  });

  const albums = Object.values(albumMap).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-main)', margin: '0 0 4px 0' }}>
          Albums
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
          {albums.length} {albums.length === 1 ? 'album' : 'albums'}
        </p>
      </div>

      {/* Grid of Albums */}
      {albums.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: 'var(--text-muted)',
          fontSize: '14px',
          lineHeight: 1.5,
          backgroundColor: '#faf8f5',
          borderRadius: '20px',
          border: '1px dashed rgba(0, 0, 0, 0.08)'
        }}>
          No albums yet. Edit a song&apos;s album name to create an album folder.
        </div>
      ) : (
      <div className="responsive-music-grid">
        {albums.map(album => (
          <div
            key={album.name}
            onClick={() => onSelectAlbum(album)}
            className="app-card"
            style={{
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              minWidth: 0,
              maxWidth: '100%',
              overflow: 'hidden',
              boxSizing: 'border-box',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.02)';
            }}
          >
            {/* Soft pink square tile with magenta album vinyl icon */}
            {/* Album Image */}
            <div
              className="pink-tile"
              style={{
                width: '100%',
                maxWidth: '100%',
                aspectRatio: '1 / 1',
                backgroundColor: '#FFF0F2',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden'
              }}
            >
              <img
                src="/albums.png"
                alt="Album"
                style={{
                  width: '40%',
                  height: '40%',
                  objectFit: 'contain',
                  display: 'block'
                }}
              />
            </div>

            {/* Title & Album label */}
            <div style={{ marginTop: '12px', paddingLeft: '4px', minWidth: 0, maxWidth: '100%', overflow: 'hidden' }}>
              <h3 style={{
                fontSize: '15px',
                fontWeight: '700',
                color: 'var(--text-main)',
                margin: '0 0 2px 0',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100%',
                display: 'block'
              }}>
                {album.name}
              </h3>
              <p style={{
                fontSize: '13px',
                color: 'var(--text-muted)',
                margin: 0,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100%',
                display: 'block'
              }}>
                Album
              </p>
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
