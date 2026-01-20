# Özdemir Blog - Backend

Node.js Express backend API for the blog application.

## 📚 Tech Stack

- Node.js & Express
- MySQL Database
- AWS S3 (Image Storage)
- Multer & Multer-S3

## 🚀 Setup

```bash
npm install
```

## 🔧 Environment Variables

Create a `.env` file:

```
PORT=5001
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=ozdemir_blog
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_REGION=eu-north-1
AWS_S3_BUCKET_NAME=ozdemir-blog-files
FRONTEND_URL=http://localhost:3000
```

## 🏃 Run

```bash
npm run dev
```

Server runs on `http://localhost:5001`

## 📖 API Endpoints

- `GET /api/posts` - Get all posts
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/upload/image` - Upload image to S3
- `GET /api/health` - Health check

## 🚢 Deployment

See deployment guide for Railway/Render/Heroku instructions.
