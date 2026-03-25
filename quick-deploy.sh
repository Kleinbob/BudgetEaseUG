#!/bin/bash

# BudgetEase UG - Quick Deployment Script
# This script will help deploy your app to Render

echo "🚀 BudgetEase UG - Quick Deployment to Render"
echo "=============================================="

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit .env file with your actual values before deploying!"
    echo "   - JWT_SECRET: Generate a random string"
    echo "   - ALLOWED_ORIGINS: Add your Render domain"
    echo ""
fi

# Generate JWT secret if not set
if grep -q "your-super-secret-jwt-key" .env; then
    echo "🔑 Generating JWT secret..."
    JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))" 2>/dev/null || echo "fallback-jwt-secret-change-this")
    sed -i "s/your-super-secret-jwt-key-change-this-in-production/$JWT_SECRET/" .env
    echo "✅ JWT secret generated"
fi

echo ""
echo "📋 Deployment Steps:"
echo "===================="
echo ""
echo "1. 📤 Push to GitHub:"
echo "   - Go to https://github.com and create new repository 'BudgetEaseUG'"
echo "   - Copy the repository URL"
echo "   - Run these commands:"
echo "     git init"
echo "     git add ."
echo "     git commit -m 'Initial commit'"
echo "     git remote add origin YOUR_REPO_URL"
echo "     git push -u origin main"
echo ""
echo "2. 🚀 Deploy to Render:"
echo "   - Go to https://render.com"
echo "   - Sign up/Login with GitHub"
echo "   - Click 'New +' → 'Web Service'"
echo "   - Connect your GitHub repository"
echo "   - Configure:"
echo "     • Name: budgetease-ug"
echo "     • Runtime: Node.js"
echo "     • Build Command: npm install"
echo "     • Start Command: npm start"
echo "   - Add Environment Variables:"
echo "     • NODE_ENV = production"
echo "     • JWT_SECRET = (copy from .env)"
echo "     • PORT = 3000"
echo "     • ALLOWED_ORIGINS = https://budgetease-ug.onrender.com"
echo "   - Click 'Create Web Service'"
echo ""
echo "3. 🌐 Your live URL will be:"
echo "   https://budgetease-ug.onrender.com"
echo ""
echo "⏱️  Deployment takes 2-3 minutes"
echo ""
echo "Need help? Check the README.md for detailed instructions!"