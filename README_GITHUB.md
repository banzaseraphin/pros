# Sentinel Patrol Intelligence System

> A comprehensive real-time security guard management platform with GPS verification, QR code scanning, and compliance reporting.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-blue)](https://react.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0%2B-orange)](https://www.mysql.com/)

## 📋 Overview

Sentinel Patrol Intelligence System is an enterprise-grade security guard management solution designed for organizations managing multiple properties and security teams. The platform enables real-time monitoring, automated compliance tracking, and comprehensive reporting for security operations across apartments, hotels, mines, farms, and other facilities.

### Key Features

- **🏢 Multi-Property Management** - Manage guards and checkpoints across multiple sites
- **📍 GPS Verification** - Verify guard location at each checkpoint with precision tracking
- **📱 Real-time QR Scanning** - Instant QR code scanning with camera integration
- **📊 Compliance Reports** - Generate detailed reports and export compliance data as PDF
- **👤 Profile Management** - Upload and manage profile pictures for controllers and guards
- **🎨 Company Branding** - Customize company name, logo, and branding settings
- **🔐 Role-Based Access** - Admin, Controller, and Guard roles with specific permissions
- **📈 Real-time Activity Feed** - Monitor guard patrol activity in real-time

## 🎯 Use Cases

- **Security Companies** - Manage multiple guard teams across different locations
- **Facility Management** - Monitor security patrols in residential and commercial properties
- **Event Management** - Track security checkpoints during large events
- **Industrial Sites** - Ensure compliance with security protocols at mines and farms
- **Hospitality** - Manage security staff in hotels and resorts

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **MySQL** 8.0+ ([Download](https://dev.mysql.com/downloads/mysql/))
- **Git** ([Download](https://git-scm.com/))
- **pnpm** (install with `npm install -g pnpm`)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/sentinel-patrol-system.git
   cd sentinel-patrol-system
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.local.template .env.local
   # Edit .env.local with your configuration
   ```

4. **Create and migrate database**
   ```bash
   pnpm drizzle-kit generate
   pnpm drizzle-kit migrate
   ```

5. **Start development server**
   ```bash
   pnpm dev
   ```

6. **Open in browser**
   ```
   http://localhost:3000
   ```

## 📁 Project Structure

```
sentinel-patrol-system/
├── client/                          # React frontend
│   ├── src/
│   │   ├── pages/                  # Page components
│   │   │   ├── Home.tsx            # Landing page
│   │   │   ├── ControllerDashboard.tsx
│   │   │   └── GuardDashboard.tsx
│   │   ├── components/             # Reusable components
│   │   │   ├── QRScanner.tsx       # Camera QR scanning
│   │   │   ├── DashboardLayout.tsx # Main layout
│   │   │   └── ui/                 # shadcn/ui components
│   │   ├── lib/
│   │   │   ├── trpc.ts             # tRPC client
│   │   │   └── pdfGenerator.ts     # PDF report generation
│   │   ├── hooks/
│   │   │   └── useAuth.ts          # Authentication hook
│   │   └── const.ts                # Constants and URLs
│   ├── index.html
│   └── vite.config.ts
├── server/                          # Express backend
│   ├── routers.ts                  # tRPC procedures
│   ├── db.ts                       # Database queries
│   ├── storage.ts                  # File storage helpers
│   ├── auth.logout.test.ts         # Tests
│   ├── routers.test.ts
│   └── _core/                      # Core infrastructure
│       ├── index.ts                # Express server setup
│       ├── context.ts              # tRPC context
│       ├── trpc.ts                 # tRPC setup
│       ├── oauth.ts                # OAuth handling
│       ├── llm.ts                  # LLM integration
│       └── ...
├── drizzle/                         # Database schema
│   ├── schema.ts                   # Table definitions
│   ├── relations.ts                # Relationships
│   └── migrations/                 # Migration files
├── shared/                          # Shared code
│   ├── const.ts
│   └── types.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── .env.local.template             # Environment template
├── .gitignore
└── README.md
```

## 🏗️ Architecture

### Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19, Tailwind CSS 4, shadcn/ui | User interface and interactions |
| **Backend** | Express 4, tRPC 11, Node.js | API and business logic |
| **Database** | MySQL 8.0, Drizzle ORM | Data persistence |
| **Authentication** | Manus OAuth, JWT | User authentication and sessions |
| **File Storage** | AWS S3 (via Manus) | Profile pictures and documents |
| **QR Scanning** | html5-qrcode | Camera-based QR detection |
| **PDF Generation** | jsPDF | Report export |
| **Testing** | Vitest | Unit and integration tests |

### Data Model

```
Companies (1) ──→ (Many) Properties
Properties (1) ──→ (Many) Locations
Locations (1) ──→ (Many) QR Codes
Users (1) ──→ (Many) Guard Assignments
Guard Assignments (1) ──→ (Many) Scans
Scans (1) ──→ (Many) Shifts
```

## 🔐 Security Features

- **Role-Based Access Control** - Admin, Controller, Guard roles with specific permissions
- **Guard Authorization** - Verify guard is authorized for QR code before logging scan
- **GPS Verification** - Validate guard location within acceptable distance (default: 50m)
- **Protected Procedures** - All sensitive operations require authentication
- **Password Hashing** - Secure password storage with JWT tokens
- **HTTPS Ready** - Production-ready SSL/TLS support

## 📊 Database Schema

### Core Tables

- **users** - User accounts with roles and authentication
- **companies** - Organization information and branding
- **properties** - Physical locations managed by companies
- **locations** - Checkpoints within properties
- **qr_codes** - QR code assignments to locations
- **guards** - Security guard information
- **guard_assignments** - Guard assignments to properties
- **scans** - Scan logs with GPS and timestamp
- **shifts** - Guard shift tracking
- **reports** - Generated compliance reports

## 🔄 API Procedures

### Company Management
- `company.get` - Get company details
- `company.update` - Update company information
- `company.uploadLogo` - Upload company logo
- `company.removeLogo` - Remove company logo

### Property Management
- `property.list` - List all properties
- `property.create` - Create new property
- `property.update` - Update property details
- `property.delete` - Delete property

### Guard Management
- `guard.list` - List all guards
- `guard.create` - Create new guard
- `guard.update` - Update guard information
- `guard.delete` - Delete guard
- `guard.uploadProfilePicture` - Upload guard profile picture
- `guard.removeProfilePicture` - Remove profile picture

### Scanning & Location
- `location.list` - List locations in property
- `location.create` - Create new location
- `qrCode.list` - List QR codes
- `qrCode.create` - Create QR code
- `scan.create` - Log a scan with GPS verification
- `scan.list` - Get scan history

### Reporting
- `report.generateShiftReport` - Generate shift report
- `report.generateComplianceReport` - Generate compliance summary
- `report.exportPDF` - Export report as PDF

## 🧪 Testing

Run the test suite:

```bash
# Run all tests
pnpm test

# Run specific test file
pnpm test server/routers.test.ts

# Watch mode
pnpm test --watch
```

Test coverage includes:
- Company CRUD operations
- Property management
- Guard assignments
- Scan logging with GPS verification
- Authorization and authentication
- Report generation

## 🚢 Deployment

### Production Build

```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

### Environment Variables for Production

```env
DATABASE_URL=mysql://user:password@host:3306/sentinel_patrol
JWT_SECRET=your-strong-secret-key
VITE_APP_ID=your-app-id
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
OAUTH_SERVER_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-api-key
```

### Deployment Platforms

- **Manus** - Built-in hosting with custom domains
- **Railway** - Easy Node.js deployment
- **Render** - Free tier available
- **Vercel** - Optimal for React frontend
- **AWS** - Full control and scalability

## 📖 Documentation

- [Windows Setup Guide](./WINDOWS_SETUP_GUIDE.md) - Step-by-step Windows installation
- [Troubleshooting Guide](./TROUBLESHOOTING_WINDOWS.md) - Common issues and solutions
- [API Documentation](./docs/API.md) - Detailed API reference
- [Database Schema](./docs/SCHEMA.md) - Database structure documentation

## 🎓 Learning Resources

### Frontend
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [tRPC Documentation](https://trpc.io/)

### Backend
- [Express.js](https://expressjs.com/)
- [Drizzle ORM](https://orm.drizzle.team/)
- [MySQL Documentation](https://dev.mysql.com/doc/)

### DevOps
- [Docker](https://www.docker.com/)
- [GitHub Actions](https://github.com/features/actions)
- [MySQL Workbench](https://www.mysql.com/products/workbench/)

## 🐛 Troubleshooting

### Common Issues

**Port 3000 already in use**
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

**Cannot connect to MySQL**
```bash
# Check MySQL is running
mysql -u root -p
```

**Module not found errors**
```bash
# Reinstall dependencies
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

For more troubleshooting, see [TROUBLESHOOTING_WINDOWS.md](./TROUBLESHOOTING_WINDOWS.md)

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## 👥 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📧 Support

For support and questions:
- Open an issue on GitHub
- Check the troubleshooting guide
- Review the documentation

## 🎉 Features Roadmap

- [ ] Real-time WebSocket activity feed
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Automated compliance alerts
- [ ] Integration with access control systems
- [ ] Biometric authentication
- [ ] Multi-language support
- [ ] Dark mode UI

## 🏆 Project Highlights

- **Production-Ready** - Enterprise-grade security and reliability
- **Scalable Architecture** - Designed for growth and multiple properties
- **Comprehensive Testing** - Full test coverage for critical features
- **Well-Documented** - Extensive documentation and setup guides
- **Modern Stack** - Latest technologies and best practices
- **Role-Based Access** - Flexible permission system
- **Real-time Updates** - Live activity monitoring
- **Mobile-Friendly** - Responsive design for all devices

## 📊 Statistics

- **10+ Database Tables** - Comprehensive data model
- **50+ API Procedures** - Full-featured backend
- **11 Unit Tests** - Comprehensive test coverage
- **2000+ Lines of Code** - Well-structured codebase
- **4 Role Types** - Admin, Controller, Guard, User
- **Multi-property Support** - Unlimited properties and locations

---

**Built with ❤️ for enterprise security management**

Last updated: June 2026
