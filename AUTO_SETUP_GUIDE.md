# Automated Setup Guide

This guide explains how to use the automated setup scripts to get Sentinel Patrol running in seconds.

## 🚀 Quick Start (One Command)

### Windows
```powershell
# Open PowerShell in the project folder and run:
.\setup-windows.ps1
```

### Mac/Linux
```bash
# Open Terminal in the project folder and run:
chmod +x setup-unix.sh
./setup-unix.sh
```

That's it! The script will handle everything automatically.

## 📋 What the Script Does

The automated setup script performs these steps:

1. **Checks Prerequisites** - Verifies Node.js, npm, and Git are installed
2. **Installs pnpm** - Global package manager installation
3. **Installs Dependencies** - All npm packages via `pnpm install`
4. **Creates Configuration** - Generates `.env.local` with default values
5. **Generates Migrations** - Creates database migration files
6. **Sets Up Database** - Creates database and applies migrations
7. **Verifies TypeScript** - Checks for compilation errors
8. **Runs Tests** - Executes test suite (11 tests)
9. **Starts Server** - Optionally starts development server

## 🔧 Customization

### Windows - Custom Configuration

```powershell
# Use custom MySQL password and database name
.\setup-windows.ps1 -MySQLPassword "your-password" -DatabaseName "custom_db" -Port 3001

# Example:
.\setup-windows.ps1 -MySQLPassword "MySecurePassword123" -DatabaseName "my_security_db" -Port 3000
```

### Mac/Linux - Custom Configuration

```bash
# Use custom MySQL password and database name
./setup-unix.sh "your-password" "custom_db" 3001

# Example:
./setup-unix.sh "MySecurePassword123" "my_security_db" 3000
```

## 📊 Default Configuration

If you run the script without parameters:

| Setting | Default Value |
|---------|---------------|
| MySQL User | root |
| MySQL Password | sentinel123 |
| Database Name | sentinel_patrol |
| Port | 3000 |
| JWT Secret | Auto-generated |

## ✅ Success Indicators

After the script completes, you should see:

```
✓ Node.js found
✓ npm found
✓ pnpm installed
✓ Dependencies installed
✓ .env.local created
✓ Migrations generated
✓ Database ready
✓ Migrations applied
✓ TypeScript compilation successful
✓ All tests passed
```

## 🌐 Accessing the Application

After setup completes, open your browser:

```
http://localhost:3000
```

You should see the Sentinel Patrol landing page.

## 🔐 Important Notes

### First Time Setup

1. The script creates `.env.local` with default values
2. Default MySQL password is `sentinel123`
3. You can change these values in `.env.local` after setup
4. Make sure MySQL is running before running the script

### Subsequent Setups

If you run the script again:
- Existing `.env.local` will be preserved
- Dependencies will be updated
- Database will be updated (non-destructive)
- Tests will run again

## 🐛 Troubleshooting

### "Permission denied" on Mac/Linux

```bash
chmod +x setup-unix.sh
./setup-unix.sh
```

### "MySQL not accessible"

Make sure MySQL is running:

**Windows:**
- Open Services (Win+R → services.msc)
- Look for "MySQL80"
- If stopped, right-click and select "Start"

**Mac:**
```bash
brew services start mysql
```

**Linux:**
```bash
sudo systemctl start mysql
```

### "Node.js not found"

Install from https://nodejs.org/ (LTS version recommended)

### Script stops unexpectedly

Check the error message and:
1. Ensure all prerequisites are installed
2. Check MySQL is running
3. Verify internet connection
4. Try running the script again

## 📝 Manual Configuration

If you prefer manual setup, follow these steps:

```bash
# 1. Install dependencies
pnpm install

# 2. Create .env.local
cp .env.local.template .env.local
# Edit .env.local with your values

# 3. Generate migrations
pnpm drizzle-kit generate

# 4. Apply migrations
pnpm drizzle-kit migrate

# 5. Start development server
pnpm dev
```

## 🔄 Rerunning Setup

To reset and rerun setup:

```bash
# Windows
.\setup-windows.ps1

# Mac/Linux
./setup-unix.sh
```

This is safe and won't delete your data.

## 📚 Next Steps

After successful setup:

1. **Explore the Application**
   - Visit http://localhost:3000
   - Check out the landing page
   - Review the features

2. **Read Documentation**
   - WINDOWS_SETUP_GUIDE.md - Detailed setup guide
   - GITHUB_DEPLOYMENT.md - Push to GitHub
   - COMPANY_ESSAY_GUIDE.md - Essay submission

3. **Customize Configuration**
   - Edit `.env.local` with your values
   - Update company name and branding
   - Configure OAuth if needed

4. **Start Development**
   - Run `pnpm dev` to start server
   - Make code changes
   - Server auto-reloads (HMR)

5. **Run Tests**
   - `pnpm test` - Run all tests
   - `pnpm test --watch` - Watch mode

6. **Build for Production**
   - `pnpm build` - Create production build
   - `pnpm start` - Start production server

## 🎯 Common Tasks

### Start Development Server
```bash
pnpm dev
```

### Run Tests
```bash
pnpm test
```

### Check TypeScript
```bash
pnpm check
```

### Format Code
```bash
pnpm format
```

### Build for Production
```bash
pnpm build
```

### Start Production Server
```bash
pnpm start
```

## 💾 Backup Your Data

Before major changes:

```bash
# Backup database
mysqldump -u root -p sentinel_patrol > backup.sql

# Restore from backup
mysql -u root -p sentinel_patrol < backup.sql
```

## 🆘 Getting Help

If you encounter issues:

1. Check TROUBLESHOOTING_WINDOWS.md
2. Review error messages carefully
3. Ensure all prerequisites are installed
4. Try running the script again
5. Check MySQL is running
6. Verify internet connection

## 📞 Support

For additional help:
- Review the comprehensive README.md
- Check WINDOWS_SETUP_GUIDE.md for detailed instructions
- See GITHUB_DEPLOYMENT.md for GitHub setup
- Consult COMPANY_ESSAY_GUIDE.md for essay submission

---

**That's it! Your Sentinel Patrol system is ready to use.** 🎉

For any questions, refer to the documentation files included in the project.
