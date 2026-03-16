import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Typography, Chip, Skeleton } from '@mui/material';
import api from '../../api';

export default function PostView() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/posts/${id}`)
      .then((r) => setPost(r.data.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Skeleton variant="rectangular" height={400} />;
  if (!post) return <Typography>Post not found.</Typography>;

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>{post.title}</Typography>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
        <Chip label={post.status} size="small" />
        {post.category_name && <Chip label={post.category_name} size="small" variant="outlined" />}
        {post.tags?.map((t) => <Chip key={t.tag_id} label={t.name} size="small" variant="outlined" />)}
        <Typography variant="body2" color="text.secondary">{post.author_name} · {post.reading_time} min read · {post.view_count} views</Typography>
      </Box>
      {post.excerpt && <Typography color="text.secondary" sx={{ mb: 2 }}>{post.excerpt}</Typography>}
      <Box component="div" dangerouslySetInnerHTML={{ __html: post.content }} sx={{ '& img': { maxWidth: '100%' } }} />
    </Box>
  );
}
