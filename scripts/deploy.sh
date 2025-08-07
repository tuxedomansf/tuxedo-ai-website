#!/bin/bash

# Tuxedo AI Website Deployment Script
# This script handles deployment to Vercel with proper environment setup

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="tuxedo-ai-website"
VERCEL_PROJECT_ID=${VERCEL_PROJECT_ID:-""}
VERCEL_ORG_ID=${VERCEL_ORG_ID:-""}

echo -e "${GREEN}🚀 Starting deployment for ${PROJECT_NAME}${NC}"

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo -e "${YELLOW}⚠️  Vercel CLI not found. Installing...${NC}"
    npm install -g vercel@latest
fi

# Check for required environment variables
if [[ -z "$VERCEL_TOKEN" ]]; then
    echo -e "${RED}❌ VERCEL_TOKEN environment variable is required${NC}"
    exit 1
fi

# Function to deploy to preview
deploy_preview() {
    echo -e "${YELLOW}📦 Deploying to preview environment...${NC}"
    
    # Pull environment information
    vercel pull --yes --environment=preview --token="$VERCEL_TOKEN"
    
    # Build the project
    vercel build --token="$VERCEL_TOKEN"
    
    # Deploy
    DEPLOYMENT_URL=$(vercel deploy --prebuilt --token="$VERCEL_TOKEN")
    
    echo -e "${GREEN}✅ Preview deployment successful!${NC}"
    echo -e "${GREEN}🔗 Preview URL: $DEPLOYMENT_URL${NC}"
}

# Function to deploy to production
deploy_production() {
    echo -e "${YELLOW}🏭 Deploying to production environment...${NC}"
    
    # Confirm production deployment
    read -p "Are you sure you want to deploy to production? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo -e "${YELLOW}⏹️  Production deployment cancelled${NC}"
        exit 0
    fi
    
    # Pull environment information
    vercel pull --yes --environment=production --token="$VERCEL_TOKEN"
    
    # Build the project
    vercel build --prod --token="$VERCEL_TOKEN"
    
    # Deploy
    DEPLOYMENT_URL=$(vercel deploy --prebuilt --prod --token="$VERCEL_TOKEN")
    
    echo -e "${GREEN}✅ Production deployment successful!${NC}"
    echo -e "${GREEN}🔗 Production URL: $DEPLOYMENT_URL${NC}"
}

# Function to run pre-deployment checks
run_checks() {
    echo -e "${YELLOW}🔍 Running pre-deployment checks...${NC}"
    
    # Install dependencies
    npm ci
    
    # Run linting
    echo -e "${YELLOW}📝 Running linter...${NC}"
    npm run lint
    
    # Run type checking
    echo -e "${YELLOW}🔍 Running type check...${NC}"
    npx tsc --noEmit
    
    # Run tests
    echo -e "${YELLOW}🧪 Running tests...${NC}"
    npm run test
    
    # Build locally to check for build errors
    echo -e "${YELLOW}🏗️  Running build check...${NC}"
    npm run build
    
    echo -e "${GREEN}✅ All checks passed!${NC}"
}

# Main script logic
case "${1:-preview}" in
    "preview")
        run_checks
        deploy_preview
        ;;
    "production")
        run_checks
        deploy_production
        ;;
    "checks")
        run_checks
        ;;
    *)
        echo "Usage: $0 {preview|production|checks}"
        echo "  preview    - Deploy to preview environment (default)"
        echo "  production - Deploy to production environment"
        echo "  checks     - Run pre-deployment checks only"
        exit 1
        ;;
esac

echo -e "${GREEN}🎉 Deployment process completed!${NC}"