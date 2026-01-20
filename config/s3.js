const AWS = require('aws-sdk');
const multer = require('multer');
const multerS3 = require('multer-s3');
const { v4: uuidv4 } = require('uuid');

// AWS S3 yapılandırması
// Credentials kontrolü
if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
  console.warn('⚠️  AWS credentials eksik! S3 yükleme çalışmayacak.');
  console.warn('   .env dosyasında AWS_ACCESS_KEY_ID ve AWS_SECRET_ACCESS_KEY olmalı.');
} else {
  console.log('✅ AWS S3 credentials yapılandırıldı');
  console.log('   Access Key ID:', process.env.AWS_ACCESS_KEY_ID.substring(0, 10) + '...');
  console.log('   Region:', process.env.AWS_REGION || 'eu-north-1');
  console.log('   Bucket:', process.env.AWS_S3_BUCKET_NAME || 'YOK - KONTROL EDİN!');
}

if (!process.env.AWS_S3_BUCKET_NAME) {
  console.error('❌ AWS_S3_BUCKET_NAME eksik! .env dosyasında bucket adını belirtin.');
}

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'eu-north-1'
});

// Multer S3 storage yapılandırması
const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.AWS_S3_BUCKET_NAME,
    metadata: function (req, file, cb) {
      cb(null, { fieldName: file.fieldname });
    },
    key: function (req, file, cb) {
      const fileName = `blog-images/${uuidv4()}-${Date.now()}-${file.originalname}`;
      cb(null, fileName);
    }
  }),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    // Sadece resim dosyalarına izin ver
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Sadece resim dosyaları yüklenebilir!'));
    }
  }
});

// Dosya silme fonksiyonu
const deleteFile = (key) => {
  return new Promise((resolve, reject) => {
    s3.deleteObject({
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: key
    }, (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });
};

module.exports = {
  s3,
  upload,
  deleteFile
};

