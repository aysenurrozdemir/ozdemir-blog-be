const express = require('express');
const router = express.Router();
const { dbGet, dbAll, dbRun } = require('../config/database');

router.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');
  if (req.method === 'OPTIONS') return res.status(200).end();
  next();
});

router.get('/', async (req, res) => {
  try {
    const posts = await dbAll('SELECT * FROM posts ORDER BY created_at DESC');
    res.json(posts || []);
  } catch (error) {
    console.error('GET /api/posts Error:', error);
    res.status(500).json({ 
      error: 'Yazılar yüklenirken bir hata oluştu',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const post = await dbGet('SELECT * FROM posts WHERE id = ?', [id]);
    if (!post) {
      return res.status(404).json({ error: 'Post bulunamadı' });
    }
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, content, image_url, author } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: 'Başlık ve içerik gereklidir' });
    }
    const result = await dbRun(
      'INSERT INTO posts (title, content, image_url, author) VALUES (?, ?, ?, ?)',
      [title, content, image_url || null, author || 'Admin']
    );
    const newPost = await dbGet('SELECT * FROM posts WHERE id = ?', [result.id]);
    res.status(201).json(newPost);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, image_url } = req.body;
    const existingPost = await dbGet('SELECT * FROM posts WHERE id = ?', [id]);
    if (!existingPost) {
      return res.status(404).json({ error: 'Post bulunamadı' });
    }
    await dbRun(
      'UPDATE posts SET title = ?, content = ?, image_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [title || existingPost.title, content || existingPost.content, image_url || existingPost.image_url, id]
    );
    const updatedPost = await dbGet('SELECT * FROM posts WHERE id = ?', [id]);
    res.json(updatedPost);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const post = await dbGet('SELECT * FROM posts WHERE id = ?', [id]);
    if (!post) {
      return res.status(404).json({ error: 'Post bulunamadı' });
    }
    
    await dbRun('DELETE FROM posts WHERE id = ?', [id]);
    res.json({ message: 'Post silindi' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

