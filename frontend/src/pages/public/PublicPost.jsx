import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Box, Container, Typography, Chip, Skeleton } from '@mui/material';
import api from '../../api';

export default function PublicPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/posts/slug/${slug}`)
      .then((r) => setPost(r.data.data))
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Container maxWidth="md"><Skeleton variant="rectangular" height={400} /></Container>;
  if (!post) return <Container maxWidth="md"><Typography>Post not found.</Typography></Container>;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography component={Link} to="/" sx={{ color: 'primary.main', textDecoration: 'none', mb: 2, display: 'block' }}>← Back to home</Typography>
      <Typography variant="h3" fontWeight={700} gutterBottom>{post.title}</Typography>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
        {post.category_name && <Chip label={post.category_name} size="small" />}
        {post.tags?.map((t) => <Chip key={t.tag_id} label={t.name} size="small" variant="outlined" />)}
        <Typography variant="body2" color="text.secondary">{post.author_name} · {post.reading_time} min read · {post.view_count} views</Typography>
      </Box>
      {post.excerpt && <Typography color="text.secondary" sx={{ mb: 3 }}>{post.excerpt}</Typography>}
      <Box component="div" dangerouslySetInnerHTML={{ __html: post.content }} sx={{ '& img': { maxWidth: '100%' }, '& pre': { overflow: 'auto' } }} />
    </Container>
  );
}
