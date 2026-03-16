import { useEffect, useState } from 'react';
import { Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import api from '../api';

export default function Comments() {
  const [comments, setComments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');

  const fetchComments = () => {
    const params = { page, limit: 20 };
    if (status) params.status = status;
    api.get('/comments', { params }).then((r) => {
      setComments(r.data.data.comments || []);
      setTotal(r.data.data.total || 0);
    });
  };

  useEffect(() => {
    fetchComments();
  }, [page, status]);

  const updateStatus = (commentId, newStatus) => {
    api.put(`/comments/${commentId}/status`, { status: newStatus }).then(() => fetchComments());
  };

  return (
    <Box>
      <Box component="h2" sx={{ mb: 3 }}>Comments</Box>
      <FormControl size="small" sx={{ minWidth: 120, mb: 2 }}>
        <InputLabel>Status</InputLabel>
        <Select value={status} label="Status" onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <MenuItem value="">All</MenuItem>
          <MenuItem value="pending">Pending</MenuItem>
          <MenuItem value="approved">Approved</MenuItem>
          <MenuItem value="spam">Spam</MenuItem>
        </Select>
      </FormControl>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Post</TableCell>
              <TableCell>Author</TableCell>
              <TableCell>Content</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {comments.map((c) => (
              <TableRow key={c.comment_id}>
                <TableCell>{c.post_title}</TableCell>
                <TableCell>{c.username || 'Guest'}</TableCell>
                <TableCell sx={{ maxWidth: 300 }}>{c.content?.substring(0, 100)}...</TableCell>
                <TableCell><Chip label={c.status} size="small" /></TableCell>
                <TableCell>{new Date(c.created_at).toLocaleDateString()}</TableCell>
                <TableCell>
                  {c.status === 'pending' && (
                    <Chip size="small" label="Approve" color="primary" onClick={() => updateStatus(c.comment_id, 'approved')} />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
