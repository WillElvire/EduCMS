import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Layout from './layout/Layout';
import PublicLayout from './layout/PublicLayout';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PostsList from './pages/posts/PostsList';
import PostEdit from './pages/posts/PostEdit';
import PostView from './pages/posts/PostView';
import Categories from './pages/Categories';
import Tags from './pages/Tags';
import Comments from './pages/Comments';
import Media from './pages/Media';
import Users from './pages/Users';
import PublicHome from './pages/public/PublicHome';
import PublicPost from './pages/public/PublicPost';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
      <Route path="/register" element={<PublicLayout><Register /></PublicLayout>} />

      <Route path="/" element={<PublicLayout><PublicHome /></PublicLayout>} />
      <Route path="/post/:slug" element={<PublicLayout><PublicPost /></PublicLayout>} />

      <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
      <Route path="/posts" element={<ProtectedRoute roles={['admin', 'editor', 'author']}><Layout><PostsList /></Layout></ProtectedRoute>} />
      <Route path="/posts/new" element={<ProtectedRoute roles={['admin', 'editor', 'author']}><Layout><PostEdit /></Layout></ProtectedRoute>} />
      <Route path="/posts/:id/edit" element={<ProtectedRoute roles={['admin', 'editor', 'author']}><Layout><PostEdit /></Layout></ProtectedRoute>} />
      <Route path="/posts/:id" element={<ProtectedRoute><Layout><PostView /></Layout></ProtectedRoute>} />
      <Route path="/categories" element={<ProtectedRoute roles={['admin', 'editor']}><Layout><Categories /></Layout></ProtectedRoute>} />
      <Route path="/tags" element={<ProtectedRoute roles={['admin', 'editor']}><Layout><Tags /></Layout></ProtectedRoute>} />
      <Route path="/comments" element={<ProtectedRoute roles={['admin', 'editor']}><Layout><Comments /></Layout></ProtectedRoute>} />
      <Route path="/media" element={<ProtectedRoute><Layout><Media /></Layout></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute roles={['admin', 'editor']}><Layout><Users /></Layout></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
