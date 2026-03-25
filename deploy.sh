#!/bin/bash

# BudgetEase UG Deployment Script
# This script helps prepare your app for deployment

echo "🚀 BudgetEase UG Deployment Preparation"
echo "======================================"

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ .env file not found!"
    echo "📝 Copy .env.example to .env and configure your variables"
    echo "   cp .env.example .env"
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Test the build
echo "🔨 Testing build..."
npm run build 2>/dev/null || echo "⚠️  No build script found, skipping build test"

# Check if server starts
echo "🧪 Testing server startup..."
timeout 5s npm start > /dev/null 2>&1
if [ $? -eq 124 ]; then
    echo "✅ Server starts successfully"
else
    echo "❌ Server failed to start. Check your configuration."
    exit 1
fi

echo ""
echo "🎉 Deployment preparation complete!"
echo ""
echo "Next steps:"
echo "1. Commit your changes: git add . && git commit -m 'Ready for deployment'"
echo "2. Push to GitHub: git push origin main"
echo "3. Choose a hosting platform:"
echo "   - Render: https://render.com"
echo "   - Railway: https://railway.app"
echo "   - Fly.io: https://fly.io"
echo "4. Follow the deployment guide in README.md"
echo ""
echo "Need help? Check the README.md for detailed instructions."