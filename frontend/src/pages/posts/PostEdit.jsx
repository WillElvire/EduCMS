import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, TextField, Button, FormControl, InputLabel, Select, MenuItem, FormControlLabel, Switch, Chip, OutlinedInput } from '@mui/material';
import api from '../../api';

export default function PostEdit() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(!isNew);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [form, setForm] = useState({
    title: '',
    content: '',
    excerpt: '',
    categoryId: '',
    status: 'draft',
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    isFeatured: false,
    allowComments: true,
    tagIds: []
  });

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data.data || []));
    api.get('/tags').then((r) => setTags(r.data.data || []));
  }, []);

  useEffect(() => {
    if (!isNew) {
      api.get(`/posts/${id}`)
        .then((r) => {
          const p = r.data.data;
          setForm({
            title: p.title || '',
            content: p.content || '',
            excerpt: p.excerpt || '',
            categoryId: p.category_id || '',
            status: p.status || 'draft',
            metaTitle: p.meta_title || '',
            metaDescription: p.meta_description || '',
            metaKeywords: p.meta_keywords || '',
            isFeatured: p.is_featured || false,
            allowComments: p.allow_comments !== false,
            tagIds: (p.tags || []).map((t) => t.tag_id)
          });
        })
        .finally(() => setLoading(false));
    }
  }, [id, isNew]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleTagChange = (event) => {
    setForm((f) => ({ ...f, tagIds: event.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      categoryId: form.categoryId || undefined,
      tagIds: form.tagIds
    };
    if (isNew) {
      api.post('/posts', payload).then(() => navigate('/posts'));
    } else {
      api.put(`/posts/${id}`, payload).then(() => navigate('/posts'));
    }
  };

  if (loading) return <Box>Loading...</Box>;

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ maxWidth: 800 }}>
      <Box sx={{ mb: 3 }}>
        <TextField fullWidth name="title" label="Title" value={form.title} onChange={handleChange} required />
      </Box>
      <Box sx={{ mb: 3 }}>
        <TextField fullWidth name="content" label="Content" value={form.content} onChange={handleChange} required multiline rows={12} />
      </Box>
      <Box sx={{ mb: 3 }}>
        <TextField fullWidth name="excerpt" label="Excerpt" value={form.excerpt} onChange={handleChange} multiline rows={2} />
      </Box>
      <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Category</InputLabel>
          <Select name="categoryId" value={form.categoryId} label="Category" onChange={handleChange}>
            <MenuItem value="">None</MenuItem>
            {categories.map((c) => <MenuItem key={c.category_id} value={c.category_id}>{c.name}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel>Status</InputLabel>
          <Select name="status" value={form.status} label="Status" onChange={handleChange}>
            <MenuItem value="draft">Draft</MenuItem>
            <MenuItem value="published">Published</MenuItem>
            <MenuItem value="archived">Archived</MenuItem>
          </Select>
        </FormControl>
        <FormControlLabel control={<Switch name="isFeatured" checked={form.isFeatured} onChange={handleChange} />} label="Featured" />
        <FormControlLabel control={<Switch name="allowComments" checked={form.allowComments} onChange={handleChange} />} label="Allow comments" />
      </Box>
      <Box sx={{ mb: 3 }}>
        <InputLabel>Tags</InputLabel>
        <Select multiple name="tagIds" value={form.tagIds} onChange={handleTagChange} input={<OutlinedInput label="Tags" />} renderValue={(selected) => selected.map((tid) => tags.find((t) => t.tag_id === tid)?.name).filter(Boolean).join(', ')}>
          {tags.map((t) => <MenuItem key={t.tag_id} value={t.tag_id}>{t.name}</MenuItem>)}
        </Select>
      </Box>
      <Box sx={{ mb: 3 }}>
        <TextField fullWidth name="metaTitle" label="Meta title (SEO)" value={form.metaTitle} onChange={handleChange} />
        <TextField fullWidth name="metaDescription" label="Meta description" value={form.metaDescription} onChange={handleChange} multiline sx={{ mt: 1 }} />
        <TextField fullWidth name="metaKeywords" label="Meta keywords" value={form.metaKeywords} onChange={handleChange} sx={{ mt: 1 }} />
      </Box>
      <Box sx={{ display: 'flex', gap: 2 }}>
        <Button type="submit" variant="contained">Save</Button>
        <Button type="button" onClick={() => navigate(-1)}>Cancel</Button>
      </Box>
    </Box>
  );
}
