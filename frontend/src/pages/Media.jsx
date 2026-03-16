import { useEffect, useState } from 'react';
import { Box, Button, Grid, Card, CardMedia, CardContent, Typography } from '@mui/material';
import UploadIcon from '@mui/icons-material/Upload';
import api from '../api';

export default function Media() {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMedia = () => {
    api.get('/media').then((r) => {
      setMedia(r.data.data.media || []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => fetchMedia(), []);

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    api.post('/media/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(() => fetchMedia());
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Box component="h2" sx={{ m: 0 }}>Media</Box>
        <Button component="label" variant="contained" startIcon={<UploadIcon />}>
          Upload
          <input type="file" hidden accept="image/*,.pdf,.doc,.docx" onChange={handleUpload} />
        </Button>
      </Box>
      {loading ? <Typography>Loading...</Typography> : (
        <Grid container spacing={2}>
          {media.map((m) => (
            <Grid item xs={6} sm={4} md={3} key={m.media_id}>
              <Card>
                {m.file_type === 'image' && (
                  <CardMedia component="img" height="140" image={m.file_path ? `/${m.file_path}` : undefined} alt={m.alt_text || m.original_name} />
                )}
                <CardContent>
                  <Typography noWrap variant="body2">{m.original_name}</Typography>
                  <Typography variant="caption" color="text.secondary">{m.file_size ? `${(m.file_size / 1024).toFixed(1)} KB` : ''}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
