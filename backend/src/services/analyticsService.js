const { query } = require('../config/database');

const getDashboard = async () => {
  const [
    postsCount,
    publishedCount,
    usersCount,
    commentsCount,
    recentPosts,
    topViewed
  ] = await Promise.all([
    query('SELECT COUNT(*) FROM posts'),
    query("SELECT COUNT(*) FROM posts WHERE status = 'published'"),
    query('SELECT COUNT(*) FROM users WHERE is_active = true'),
    query("SELECT COUNT(*) FROM comments WHERE status = 'approved'"),
    query(
      `SELECT p.post_id, p.title, p.status, p.created_at, u.username as author
       FROM posts p LEFT JOIN users u ON p.author_id = u.user_id
       ORDER BY p.created_at DESC LIMIT 5`
    ),
    query(
      `SELECT post_id, title, view_count FROM posts WHERE status = 'published' ORDER BY view_count DESC LIMIT 5`
    )
  ]);

  return {
    totalPosts: parseInt(postsCount.rows[0].count, 10),
    publishedPosts: parseInt(publishedCount.rows[0].count, 10),
    totalUsers: parseInt(usersCount.rows[0].count, 10),
    totalComments: parseInt(commentsCount.rows[0].count, 10),
    recentPosts: recentPosts.rows,
    topViewed: topViewed.rows
  };
};

const getPostStats = async () => {
  const result = await query('SELECT * FROM post_statistics LIMIT 100');
  return result.rows;
};

module.exports = {
  getDashboard,
  getPostStats
};

