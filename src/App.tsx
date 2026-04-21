import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  AppBar, Toolbar, InputBase, IconButton,
  Typography, Box, Alert,
  Skeleton, Grid
} from '@mui/material';
import { Search, Menu as MenuIcon, MusicNote, Home, Whatshot, Subscriptions, LibraryMusic } from '@mui/icons-material';

interface Song {
  id: number;
  title: string;
  artist: string;
  url: string;
  thumbnail: string;
}

const App: React.FC = () => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:8080/parungao/songs');
        const data = Array.isArray(response.data) ? response.data : response.data.songs;
        setSongs(data || []);
        setError(null);
      } catch (err) {
        setError("Failed to load songs. Please try again.");
        setSongs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchSongs();
  }, []);

  const filtered = useMemo(() =>
    songs.filter(
      s =>
        s.title.toLowerCase().includes(search.toLowerCase()) ||
        s.artist.toLowerCase().includes(search.toLowerCase())
    ), [songs, search]
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#fff', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <AppBar 
        position="sticky" 
        elevation={0} 
        sx={{
          bgcolor: 'white',
          borderBottom: '1px solid #e0e0e0',
          color: 'text.primary'
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton onClick={() => setSidebarOpen(!sidebarOpen)}>
              <MenuIcon />
            </IconButton>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <MusicNote sx={{ color: '#ff0000', fontSize: 32 }} />
              <Typography variant="h6" fontWeight={700} sx={{ color: '#000' }}>
                SongTube
              </Typography>
            </Box>
          </Box>

          <Box sx={{
            display: { xs: 'none', sm: 'flex' },
            alignItems: 'center',
            bgcolor: '#f0f0f0',
            borderRadius: '20px',
            px: 2,
            width: '100%',
            maxWidth: 500,
            ml: 3,
            mr: 3
          }}>
            <InputBase
              placeholder="Search"
              sx={{ flex: 1, fontSize: '0.95rem' }}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <IconButton size="small">
              <Search sx={{ fontSize: 20, color: '#666' }} />
            </IconButton>
          </Box>

          <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: '#ff0000' }} />
        </Toolbar>
      </AppBar>

      <Box sx={{ display: 'flex', flex: 1 }}>
        {/* Sidebar */}
        <Box
          sx={{
            width: sidebarOpen ? 240 : 0,
            bgcolor: '#f9f9f9',
            borderRight: '1px solid #e0e0e0',
            overflow: 'hidden',
            transition: 'width 0.3s',
            pt: 2
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, px: 2 }}>
            {[
              { icon: <Home />, label: 'Home' },
              { icon: <Whatshot />, label: 'Trending' },
              { icon: <Subscriptions />, label: 'Subscriptions' },
              { icon: <LibraryMusic />, label: 'Library' }
            ].map((item, idx) => (
              <Box
                key={idx}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                  p: 2,
                  cursor: 'pointer',
                  borderRadius: 1,
                  '&:hover': { bgcolor: '#f0f0f0' }
                }}
              >
                <Box sx={{ color: '#030303', fontSize: 24 }}>{item.icon}</Box>
                <Typography sx={{ fontSize: '0.95rem', color: '#030303' }}>
                  {item.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Main Content */}
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          {selectedSong ? (
            <>
              {/* Full-width Player */}
              <Box sx={{ bgcolor: '#000', aspectRatio: '16/9' }}>
                <video
                  key={selectedSong.url}
                  controls
                  autoPlay
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                >
                  <source src={selectedSong.url} type="video/mp4" />
                </video>
              </Box>
              
              {/* Video Info */}
              <Box sx={{ p: 3, borderBottom: '1px solid #e0e0e0' }}>
                <Typography variant="h5" fontWeight={700} gutterBottom>
                  {selectedSong.title}
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 2 }}>
                  {selectedSong.artist}
                </Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Box
                    component="button"
                    onClick={() => setSelectedSong(null)}
                    sx={{
                      px: 3,
                      py: 1,
                      borderRadius: 2,
                      border: '1px solid #e0e0e0',
                      bgcolor: 'transparent',
                      cursor: 'pointer',
                      '&:hover': { bgcolor: '#f0f0f0' }
                    }}
                  >
                    Back
                  </Box>
                </Box>
              </Box>
            </>
          ) : null}

          {/* Grid of Videos */}
          <Box sx={{ p: 3 }}>
            {error && (
              <Alert severity="warning" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            {selectedSong && (
              <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
                Recommended
              </Typography>
            )}

            {loading ? (
              <Grid container spacing={2}>
                {[...Array(12)].map((_, idx) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={idx}>
                    <Box>
                      <Skeleton variant="rectangular" sx={{ width: '100%', aspectRatio: '16/9', borderRadius: 1 }} />
                      <Skeleton variant="text" sx={{ mt: 1 }} width="80%" />
                      <Skeleton variant="text" width="60%" />
                    </Box>
                  </Grid>
                ))}
              </Grid>
            ) : filtered.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography color="text.secondary">
                  No songs found matching your search.
                </Typography>
              </Box>
            ) : (
              <Grid container spacing={2}>
                {filtered.map(song => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={song.id}>
                    <Box
                      onClick={() => setSelectedSong(song)}
                      sx={{
                        cursor: 'pointer',
                        borderRadius: 1,
                        overflow: 'hidden',
                        '&:hover': {
                          '& .thumbnail': { transform: 'scale(1.05)' }
                        }
                      }}
                    >
                      <Box
                        className="thumbnail"
                        sx={{
                          width: '100%',
                          aspectRatio: '16/9',
                          bgcolor: '#000',
                          overflow: 'hidden',
                          position: 'relative',
                          transition: 'transform 0.2s',
                          backgroundImage: `url(${song.thumbnail})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {!song.thumbnail && (
                          <MusicNote sx={{ fontSize: 48, color: '#fff', opacity: 0.5 }} />
                        )}
                      </Box>
                      <Box sx={{ pt: 1 }}>
                        <Typography
                          variant="body2"
                          fontWeight={600}
                          noWrap
                          sx={{ color: '#030303' }}
                        >
                          {song.title}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          noWrap
                        >
                          {song.artist}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default App;