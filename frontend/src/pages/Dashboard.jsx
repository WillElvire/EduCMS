import { useEffect, useState } from 'react';
import { Box, Grid, Card, CardContent, Typography, Skeleton } from '@mui/material';
import ArticleIcon from '@mui/icons-material/Article';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PeopleIcon from '@mui/icons-material/People';
import CommentIcon from '@mui/icons-material/Comment';
import api from '../api';

const StatCard = ({ title, value, icon, color }) => (
  <Card>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography color="text.secondary">{title}</Typography>
          <Typography variant="h4" fontWeight={700}>{value}</Typography>
        </Box>
        <Box sx={{ color, opacity: 0.8 }}>{icon}</Box>
      </Box>
    </CardContent>
  </Card>
);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/dashboard')
      .then((res) => setStats(res.data.data))
      .catch(() => setStats({ totalPosts: 0, publishedPosts: 0, totalUsers: 0, totalComments: 0 }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Box>
        <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>Dashboard</Typography>
        <Grid container spacing={3}>
          {[1, 2, 3, 4].map((i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Skeleton variant="rounded" height={120} />
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>Dashboard</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total posts" value={stats?.totalPosts ?? 0} icon={<ArticleIcon sx={{ fontSize: 48 }} />} color="primary.main" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Published" value={stats?.publishedPosts ?? 0} icon={<CheckCircleIcon sx={{ fontSize: 48 }} />} color="success.main" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Users" value={stats?.totalUsers ?? 0} icon={<PeopleIcon sx={{ fontSize: 48 }} />} color="secondary.main" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Comments" value={stats?.totalComments ?? 0} icon={<CommentIcon sx={{ fontSize: 48 }} />} color="info.main" />
        </Grid>
      </Grid>
      {stats?.recentPosts?.length > 0 && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Recent posts</Typography>
            <Box component="ul" sx={{ m: 0, pl: 2 }}>
              {stats.recentPosts.map((p) => (
                <li key={p.post_id}>
                  <Typography>{p.title} — {p.status} ({p.author})</Typography>
                </li>
              ))}
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
