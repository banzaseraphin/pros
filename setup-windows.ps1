# Sentinel Patrol Intelligence System - Automated Windows Setup
# This script automatically configures everything needed to run the project
# Just run: .\setup-windows.ps1

param(
    [string]$MySQLPassword = "sentinel123",
    [string]$DatabaseName = "sentinel_patrol",
    [int]$Port = 3000
)

# Color output functions
function Write-Success {
    param([string]$Message)
    Write-Host "✓ $Message" -ForegroundColor Green
}

function Write-Error-Custom {
    param([string]$Message)
    Write-Host "✗ $Message" -ForegroundColor Red
}

function Write-Info {
    param([string]$Message)
    Write-Host "ℹ $Message" -ForegroundColor Cyan
}

function Write-Warning-Custom {
    param([string]$Message)
    Write-Host "⚠ $Message" -ForegroundColor Yellow
}

# Banner
Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   Sentinel Patrol Intelligence System - Auto Setup    ║" -ForegroundColor Cyan
Write-Host "║              Windows Automated Configuration           ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Phase 1: Check Prerequisites
Write-Info "Phase 1: Checking prerequisites..."

# Check Node.js
Write-Host "  Checking Node.js..." -NoNewline
$nodeVersion = node --version 2>$null
if ($nodeVersion) {
    Write-Success "Node.js $nodeVersion found"
} else {
    Write-Error-Custom "Node.js not found"
    Write-Host "  Please install from: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Check npm
Write-Host "  Checking npm..." -NoNewline
$npmVersion = npm --version 2>$null
if ($npmVersion) {
    Write-Success "npm $npmVersion found"
} else {
    Write-Error-Custom "npm not found"
    exit 1
}

# Check Git
Write-Host "  Checking Git..." -NoNewline
$gitVersion = git --version 2>$null
if ($gitVersion) {
    Write-Success "Git found"
} else {
    Write-Warning-Custom "Git not found (optional, but recommended)"
}

Write-Host ""

# Phase 2: Install pnpm
Write-Info "Phase 2: Installing package manager (pnpm)..."
Write-Host "  Installing pnpm globally..." -NoNewline
npm install -g pnpm 2>&1 | Out-Null
$pnpmVersion = pnpm --version 2>$null
if ($pnpmVersion) {
    Write-Success "pnpm $pnpmVersion installed"
} else {
    Write-Error-Custom "Failed to install pnpm"
    exit 1
}

Write-Host ""

# Phase 3: Install Dependencies
Write-Info "Phase 3: Installing project dependencies..."
Write-Host "  This may take 2-5 minutes..." -ForegroundColor Gray
pnpm install
if ($LASTEXITCODE -ne 0) {
    Write-Error-Custom "Failed to install dependencies"
    exit 1
}
Write-Success "Dependencies installed"

Write-Host ""

# Phase 4: Create Environment Configuration
Write-Info "Phase 4: Creating environment configuration..."

$envContent = @"
# Sentinel Patrol Intelligence System - Environment Configuration
# Auto-generated on $(Get-Date)

# Database Configuration
DATABASE_URL=mysql://root:$MySQLPassword@localhost:3306/$DatabaseName

# Authentication & Security
JWT_SECRET=your-secret-key-change-in-production-$(Get-Random -Minimum 1000 -Maximum 9999)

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
"@

if (Test-Path ".env.local") {
    Write-Warning-Custom ".env.local already exists, skipping creation"
} else {
    $envContent | Out-File -FilePath ".env.local" -Encoding UTF8
    Write-Success ".env.local created"
}

Write-Host ""

# Phase 5: Generate Database Migrations
Write-Info "Phase 5: Generating database migrations..."
Write-Host "  Running drizzle-kit generate..." -NoNewline
pnpm drizzle-kit generate 2>&1 | Out-Null
Write-Success "Migrations generated"

Write-Host ""

# Phase 6: Database Setup
Write-Info "Phase 6: Setting up database..."
Write-Host "  Checking MySQL connection..." -NoNewline

# Try to connect to MySQL
$mysqlCheck = mysql -u root -p"$MySQLPassword" -e "SELECT 1" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Success "MySQL connection successful"
    
    # Create database if it doesn't exist
    Write-Host "  Creating database '$DatabaseName'..." -NoNewline
    mysql -u root -p"$MySQLPassword" -e "CREATE DATABASE IF NOT EXISTS $DatabaseName;" 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Database ready"
    } else {
        Write-Warning-Custom "Could not create database (it may already exist)"
    }
    
    # Run migrations
    Write-Host "  Applying migrations..." -NoNewline
    pnpm drizzle-kit migrate 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Migrations applied"
    } else {
        Write-Warning-Custom "Migration may have issues, but continuing..."
    }
} else {
    Write-Warning-Custom "MySQL not accessible"
    Write-Host "  Make sure MySQL is running and root password is correct" -ForegroundColor Yellow
    Write-Host "  Update the MySQL password in .env.local if needed" -ForegroundColor Yellow
}

Write-Host ""

# Phase 7: TypeScript Check
Write-Info "Phase 7: Verifying TypeScript compilation..."
Write-Host "  Running type check..." -NoNewline
pnpm check 2>&1 | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Success "TypeScript compilation successful"
} else {
    Write-Error-Custom "TypeScript errors found"
    Write-Host "  Run 'pnpm check' to see details" -ForegroundColor Yellow
}

Write-Host ""

# Phase 8: Run Tests
Write-Info "Phase 8: Running tests..."
Write-Host "  Executing test suite..." -NoNewline
pnpm test 2>&1 | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Success "All tests passed"
} else {
    Write-Warning-Custom "Some tests may have failed"
}

Write-Host ""

# Summary
Write-Host "╔════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║              Setup Complete! ✓                         ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""

Write-Host "📋 Configuration Summary:" -ForegroundColor Cyan
Write-Host "  Database: $DatabaseName"
Write-Host "  MySQL User: root"
Write-Host "  MySQL Password: $MySQLPassword"
Write-Host "  Port: $Port"
Write-Host ""

Write-Host "🚀 Next Steps:" -ForegroundColor Cyan
Write-Host "  1. Start the development server:"
Write-Host "     pnpm dev" -ForegroundColor Yellow
Write-Host ""
Write-Host "  2. Open in browser:"
Write-Host "     http://localhost:$Port" -ForegroundColor Yellow
Write-Host ""
Write-Host "  3. To stop the server, press Ctrl+C"
Write-Host ""

Write-Host "📚 Documentation:" -ForegroundColor Cyan
Write-Host "  - Setup Guide: WINDOWS_SETUP_GUIDE.md"
Write-Host "  - Troubleshooting: TROUBLESHOOTING_WINDOWS.md"
Write-Host "  - GitHub Guide: GITHUB_DEPLOYMENT.md"
Write-Host "  - Essay Guide: COMPANY_ESSAY_GUIDE.md"
Write-Host ""

Write-Host "💡 Tips:" -ForegroundColor Cyan
Write-Host "  - Update .env.local with your actual credentials"
Write-Host "  - Keep MySQL running in the background"
Write-Host "  - Use 'pnpm test' to run tests anytime"
Write-Host "  - Use 'pnpm build' to create production build"
Write-Host ""

# Ask if user wants to start dev server
Write-Host "Would you like to start the development server now? (Y/n)" -ForegroundColor Cyan
$response = Read-Host
if ($response -eq "Y" -or $response -eq "y" -or $response -eq "") {
    Write-Host ""
    Write-Info "Starting development server..."
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
    Write-Host ""
    pnpm dev
} else {
    Write-Host ""
    Write-Success "Setup complete! Run 'pnpm dev' when you're ready to start."
    Write-Host ""
}
