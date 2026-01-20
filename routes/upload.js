const express = require('express');
const router = express.Router();
const { upload } = require('../config/s3');

router.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');
  if (req.method === 'OPTIONS') return res.status(200).end();
  next();
});

router.get('/test', (req, res) => {
  res.json({
    hasCredentials: !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY),
    hasBucket: !!process.env.AWS_S3_BUCKET_NAME,
    bucket: process.env.AWS_S3_BUCKET_NAME || 'YOK',
    region: process.env.AWS_REGION || 'eu-north-1',
    message: 'Upload endpoint test'
  });
});

router.options('/image', (req, res) => {
  res.status(200).end();
});

router.post('/image', (req, res, next) => {
  console.log('=== UPLOAD REQUEST ===');
  console.log('Method:', req.method);
  console.log('Content-Type:', req.headers['content-type']);
  console.log('Body type:', typeof req.body);
  console.log('Body keys:', Object.keys(req.body || {}));
  console.log('Has files:', !!req.files);
  console.log('=====================');
  
  upload.single('image')(req, res, (err) => {
    if (err) {
      console.error('Upload Error:', err);
      console.error('Error stack:', err.stack);
      
      if (err.message && err.message.includes('this.client.send is not a function')) {
        return res.status(500).json({ 
          error: 'AWS SDK hatası',
          message: 'AWS SDK konfigürasyonu hatalı. AWS credentials ve region kontrol edin.',
          details: 'Multer dosyayı aldı ama S3\'e yüklerken hata oluştu'
        });
      }
      
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ 
          error: 'Dosya çok büyük',
          message: 'Maksimum dosya boyutu 5MB'
        });
      }
      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        return res.status(400).json({ 
          error: 'Beklenmeyen dosya alanı',
          message: 'Sadece "image" field\'ı kabul edilir'
        });
      }
      if (err.code === 'AccessDenied' || err.statusCode === 403) {
        return res.status(403).json({ 
          error: 'S3 erişim hatası',
          message: 'AWS credentials veya IAM permissions kontrol edin',
          code: err.code
        });
      }
      if (err.code === 'NoSuchBucket') {
        return res.status(404).json({ 
          error: 'S3 bucket bulunamadı',
          message: 'Bucket adını kontrol edin'
        });
      }
      if (err.code === 'CredentialsError' || err.code === 'InvalidAccessKeyId') {
        return res.status(401).json({ 
          error: 'AWS credentials hatası',
          message: 'AWS credentials kontrol edin'
        });
      }
      return res.status(500).json({ 
        error: 'Dosya yüklenirken bir hata oluştu',
        message: err.message || 'Bilinmeyen hata',
        code: err.code || 'UPLOAD_ERROR'
      });
    }
    if (!req.file) {
      console.error('No file received:', {
        body: req.body,
        files: req.files,
        contentType: req.headers['content-type']
      });
      return res.status(400).json({ 
        error: 'Dosya yüklenmedi',
        message: 'FormData içinde "image" field\'ı bulunamadı. Postman\'de: Body -> form-data -> Key: "image" (File tipinde)',
        hint: 'Content-Type: multipart/form-data olmalı'
      });
    }
    console.log('File uploaded successfully:', req.file.location);
    res.json({
      message: 'Dosya başarıyla yüklendi',
      image_url: req.file.location,
      key: req.file.key
    });
  });
});

module.exports = router;
