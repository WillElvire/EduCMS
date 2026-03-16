import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Box, TextField, Button, Typography, Alert, Paper } from '@mui/material';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', firstName: '', lastName: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)', p: 2 }}>
      <Paper elevation={2} sx={{ p: 4, maxWidth: 400, width: '100%' }}>
        <Typography variant="h5" gutterBottom fontWeight={700} color="primary.main">
          Create account
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <form onSubmit={handleSubmit}>
          <TextField fullWidth name="username" label="Username" value={form.username} onChange={handleChange} required sx={{ mb: 2 }} />
          <TextField fullWidth name="email" label="Email" type="email" value={form.email} onChange={handleChange} required sx={{ mb: 2 }} />
          <TextField fullWidth name="password" label="Password" type="password" value={form.password} onChange={handleChange} required sx={{ mb: 2 }} />
          <TextField fullWidth name="firstName" label="First name" value={form.firstName} onChange={handleChange} sx={{ mb: 2 }} />
          <TextField fullWidth name="lastName" label="Last name" value={form.lastName} onChange={handleChange} sx={{ mb: 2 }} />
          <Button type="submit" fullWidth variant="contained" size="large" disabled={loading} sx={{ py: 1.5 }}>
            {loading ? 'Creating...' : 'Register'}
          </Button>
        </form>
        <Typography sx={{ mt: 2 }}>Already have an account? <Link to="/login">Sign in</Link></Typography>
      </Paper>
    </Box>
  );
}
