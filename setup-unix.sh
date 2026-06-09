#!/bin/bash

# Sentinel Patrol Intelligence System - Automated Unix/Mac Setup
# This script automatically configures everything needed to run the project
# Usage: chmod +x setup-unix.sh && ./setup-unix.sh

set -e

# Configuration
MYSQL_PASSWORD="${1:-sentinel123}"
DATABASE_NAME="${2:-sentinel_patrol}"
PORT="${3:-3000}"

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Helper functions
success() {
    echo -e "${GREEN}✓ $1${NC}"
}

error() {
    echo -e "${RED}✗ $1${NC}"
}

info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Banner
echo ""
echo -e "${BLUE}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Sentinel Patrol Intelligence System - Auto Setup    ║${NC}"
echo -e "${BLUE}║              Unix/Mac Automated Configuration          ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════╝${NC}"
echo ""

# Phase 1: Check Prerequisites
info "Phase 1: Checking prerequisites..."

# Check Node.js
echo -n "  Checking Node.js... "
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    success "Node.js $NODE_VERSION found"
else
    error "Node.js not found"
    echo "  Please install from: https://nodejs.org/"
    exit 1
fi

# Check npm
echo -n "  Checking npm... "
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    success "npm $NPM_VERSION found"
else
    error "npm not found"
    exit 1
fi

# Check Git
echo -n "  Checking Git... "
if command -v git &> /dev/null; then
    success "Git found"
else
    warning "Git not found (optional, but recommended)"
fi

echo ""

# Phase 2: Install pnpm
info "Phase 2: Installing package manager (pnpm)..."
echo -n "  Installing pnpm globally... "
npm install -g pnpm > /dev/null 2>&1
if command -v pnpm &> /dev/null; then
    PNPM_VERSION=$(pnpm --version)
    success "pnpm $PNPM_VERSION installed"
else
    error "Failed to install pnpm"
    exit 1
fi

echo ""

# Phase 3: Install Dependencies
info "Phase 3: Installing project dependencies..."
echo "  This may take 2-5 minutes..."
pnpm install
if [ $? -ne 0 ]; then
    error "Failed to install dependencies"
    exit 1
fi
success "Dependencies installed"

echo ""

# Phase 4: Create Environment Configuration
info "Phase 4: Creating environment configuration..."

RANDOM_SECRET=$((RANDOM * 32768 + RANDOM))

ENV_CONTENT="# Sentinel Patrol Intelligence System - Environment Configuration
# Auto-generated on $(date)

# Database Configuration
DATABASE_URL=mysql://root:$MYSQL_PASSWORD@localhost:3306/$DATABASE_NAME

# Authentication & Security
JWT_SECRET=your-secret-key-change-in-production-$RANDOM_SECRET

# OAuth Configuration (Manus)
VITE_APP_ID=local-dev-app
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
OAUTH_SERVER_URL=https://api.manus.im

# Owner Information
OWNER_NAME=Admin
OWNER_OPEN_ID=admin-local

# API Configuration
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=local-dev-key
VITE_FRONTEND_FORGE_API_KEY=local-dev-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im

# Analytics (Optional)
VITE_ANALYTICS_ENDPOINT=https://analytics.example.com
VITE_ANALYTICS_WEBSITE_ID=local-dev
"

if [ -f ".env.local" ]; then
    warning ".env.local already exists, skipping creation"
else
    echo "$ENV_CONTENT" > .env.local
    success ".env.local created"
fi

echo ""

# Phase 5: Generate Database Migrations
info "Phase 5: Generating database migrations..."
echo -n "  Running drizzle-kit generate... "
pnpm drizzle-kit generate > /dev/null 2>&1
success "Migrations generated"

echo ""

# Phase 6: Database Setup
info "Phase 6: Setting up database..."
echo -n "  Checking MySQL connection... "

# Check if MySQL is running
if command -v mysql &> /dev/null; then
    if mysql -u root -p"$MYSQL_PASSWORD" -e "SELECT 1" > /dev/null 2>&1; then
        success "MySQL connection successful"
        
        # Create database if it doesn't exist
        echo -n "  Creating database '$DATABASE_NAME'... "
        mysql -u root -p"$MYSQL_PASSWORD" -e "CREATE DATABASE IF NOT EXISTS $DATABASE_NAME;" > /dev/null 2>&1
        success "Database ready"
        
        # Run migrations
        echo -n "  Applying migrations... "
        pnpm drizzle-kit migrate > /dev/null 2>&1
        success "Migrations applied"
    else
        warning "MySQL not accessible"
        echo "  Make sure MySQL is running and root password is correct"
        echo "  Update the MySQL password in .env.local if needed"
    fi
else
    warning "MySQL client not found"
    echo "  Install MySQL: brew install mysql (macOS) or apt-get install mysql-client (Linux)"
fi

echo ""

# Phase 7: TypeScript Check
info "Phase 7: Verifying TypeScript compilation..."
echo -n "  Running type check... "
pnpm check > /dev/null 2>&1
if [ $? -eq 0 ]; then
    success "TypeScript compilation successful"
else
    error "TypeScript errors found"
    echo "  Run 'pnpm check' to see details"
fi

echo ""

# Phase 8: Run Tests
info "Phase 8: Running tests..."
echo -n "  Executing test suite... "
pnpm test > /dev/null 2>&1
if [ $? -eq 0 ]; then
    success "All tests passed"
else
    warning "Some tests may have failed"
fi

echo ""

# Summary
echo -e "${GREEN}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║              Setup Complete! ✓                         ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════╝${NC}"
echo ""

echo -e "${BLUE}📋 Configuration Summary:${NC}"
echo "  Database: $DATABASE_NAME"
echo "  MySQL User: root"
echo "  MySQL Password: $MYSQL_PASSWORD"
echo "  Port: $PORT"
echo ""

echo -e "${BLUE}🚀 Next Steps:${NC}"
echo "  1. Start the development server:"
echo -e "     ${YELLOW}pnpm dev${NC}"
echo ""
echo "  2. Open in browser:"
echo -e "     ${YELLOW}http://localhost:$PORT${NC}"
echo ""
echo "  3. To stop the server, press Ctrl+C"
echo ""

echo -e "${BLUE}📚 Documentation:${NC}"
echo "  - Setup Guide: WINDOWS_SETUP_GUIDE.md"
echo "  - Troubleshooting: TROUBLESHOOTING_WINDOWS.md"
echo "  - GitHub Guide: GITHUB_DEPLOYMENT.md"
echo "  - Essay Guide: COMPANY_ESSAY_GUIDE.md"
echo ""

echo -e "${BLUE}💡 Tips:${NC}"
echo "  - Update .env.local with your actual credentials"
echo "  - Keep MySQL running in the background"
echo "  - Use 'pnpm test' to run tests anytime"
echo "  - Use 'pnpm build' to create production build"
echo ""

# Ask if user wants to start dev server
echo -e "${BLUE}Would you like to start the development server now? (Y/n)${NC}"
read -r response
if [ "$response" = "Y" ] || [ "$response" = "y" ] || [ -z "$response" ]; then
    echo ""
    info "Starting development server..."
    echo -e "${YELLOW}Press Ctrl+C to stop the server${NC}"
    echo ""
    pnpm dev
else
    echo ""
    success "Setup complete! Run 'pnpm dev' when you're ready to start."
    echo ""
fi
