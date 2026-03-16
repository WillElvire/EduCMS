import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Container, Typography, Card, CardContent, CardActionArea, Grid, Chip } from '@mui/material';
import api from '../../api';

export default function PublicHome() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    api.get('/posts', { params: { status: 'published', limit: 12 } }).then((r) => {
      setPosts(r.data.data.posts || []);
    });
  }, []);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography variant="h3" fontWeight={800} color="primary.main" gutterBottom>
          EduCMS
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Educational Content Management System — Courses, articles & resources
        </Typography>
      </Box>
      <Grid container spacing={3}>
        {posts.map((p) => (
          <Grid item xs={12} sm={6} md={4} key={p.post_id}>
            <Card>
              <CardActionArea component={Link} to={`/post/${p.slug}`}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>{p.title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{p.excerpt?.substring(0, 120)}...</Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {p.category_name && <Chip label={p.category_name} size="small" />}
                    {p.tags?.slice(0, 2).map((t) => <Chip key={t.tag_id} label={t.name} size="small" variant="outlined" />)}
                  </Box>
                  <Typography variant="caption" color="text.secondary">{p.author_name} · {p.reading_time} min</Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
      {posts.length === 0 && (
        <Typography color="text.secondary" align="center" sx={{ py: 4 }}>No published posts yet.</Typography>
      )}
    </Container>
  );
}
