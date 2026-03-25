# BudgetEase UG - Deployment Guide

## 🚀 Free Hosting Options

### 1. **Render** (Recommended) ⭐⭐⭐⭐⭐
**Best for:** Full-stack Node.js apps with databases
**Free Tier:** 750 hours/month, static IP, auto SSL
**Database:** PostgreSQL (free tier available)

**Deployment Steps:**
1. Sign up at [render.com](https://render.com)
2. Connect your GitHub repository
3. Choose "Web Service" for Node.js
4. Set build command: `npm install`
5. Set start command: `npm start`
6. Add environment variables (see .env.example)
7. Deploy!

### 2. **Railway** ⭐⭐⭐⭐⭐
**Best for:** Node.js apps with great DX
**Free Tier:** $5/month credit, PostgreSQL included

**Deployment Steps:**
1. Sign up at [railway.app](https://railway.app)
2. Connect GitHub repository
3. Railway auto-detects Node.js
4. Add environment variables
5. Deploy automatically

### 3. **Fly.io** ⭐⭐⭐⭐⭐
**Best for:** Global deployment, SQLite support
**Free Tier:** 3 shared CPUs, 256MB RAM, 1GB storage

**Deployment Steps:**
1. Install Fly CLI: `curl -L https://fly.io/install.sh | sh`
2. Sign up: `fly auth signup`
3. Initialize: `fly launch`
4. Deploy: `fly deploy`

### 4. **Vercel** ⭐⭐⭐⭐
**Best for:** Frontend with serverless functions
**Free Tier:** 100GB bandwidth, serverless functions

**Note:** May need to convert to serverless functions for full backend support.

## 📋 Pre-Deployment Checklist

- [ ] Create `.env` file from `.env.example`
- [ ] Set strong `JWT_SECRET`
- [ ] Configure `ALLOWED_ORIGINS` for your domain
- [ ] Test locally: `npm install && npm start`
- [ ] Commit all changes to Git
- [ ] Push to GitHub repository

## 🔧 Environment Variables

Create a `.env` file with:

```env
PORT=3000
NODE_ENV=production
JWT_SECRET=your-super-secret-key
DATABASE_URL=./budgetease.db
ALLOWED_ORIGINS=https://yourdomain.com
```

## 🌐 Domain & SSL

All platforms provide:
- ✅ Free SSL certificates
- ✅ Custom domains
- ✅ Automatic HTTPS

## 💾 Database Options

### SQLite (Current)
- ✅ Works on all platforms
- ✅ No extra cost
- ✅ File-based storage

### PostgreSQL (Recommended for production)
- Render: Free tier available
- Railway: Included in free tier
- Better scalability and reliability

## 🚀 Quick Deploy to Render

1. **Fork/clone this repository**
2. **Create Render account**
3. **Connect GitHub**
4. **Deploy with one click**

## 📊 Platform Comparison

| Platform | Free Tier | Database | Setup Time | Best For |
|----------|-----------|----------|------------|----------|
| Render | 750h/month | PostgreSQL | 5 min | Production apps |
| Railway | $5 credit | PostgreSQL | 3 min | Quick deployment |
| Fly.io | Limited | SQLite/PostgreSQL | 10 min | Global apps |
| Vercel | Generous | Serverless | 5 min | Frontend + API |

## 🔍 Testing Your Deployment

After deployment, test:
- ✅ User registration/login
- ✅ Adding expenses
- ✅ Setting goals
- ✅ Bank account linking
- ✅ Loan applications

## 🆘 Troubleshooting

**Common Issues:**
- Database connection errors → Check DATABASE_URL
- CORS errors → Update ALLOWED_ORIGINS
- Build failures → Check package.json dependencies
- Port issues → Ensure PORT=3000

**Need Help?** Check platform documentation or create an issue in the repository.</content>
<parameter name="filePath">/home/martin/Desktop/BudgetEaseUG/README.md