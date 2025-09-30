# Norwegian Lead Capture System

[![CI/CD](https://github.com/${GITHUB_REPOSITORY:-your-org}/lead-capture-system/actions/workflows/ci.yml/badge.svg)](https://github.com/${GITHUB_REPOSITORY:-your-org}/lead-capture-system/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-100%25-blue.svg)](https://www.typescriptlang.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](https://www.docker.com/)
[![Tests](https://img.shields.io/badge/Tests-8%2F8%20Passing-green.svg)](https://jestjs.io/)

A production-ready full-stack lead capture system for Norwegian real estate, featuring geographic intelligence, broker office matching, and lead routing capabilities. Built with enterprise-grade architecture and comprehensive testing.

## 🏗️ Architecture Overview

### Technology Stack
- **Frontend**: React 18 + TypeScript + Mantine UI v7 + Vite
- **Backend**: NestJS + TypeScript + PostgreSQL + TypeORM
- **Database**: PostgreSQL with optimized indexing
- **Geographic Intelligence**: GeoNames API integration with Haversine distance calculation
- **Containerization**: Multi-stage Docker builds + Docker Compose
- **Testing**: Jest (Backend) + Vitest (Frontend) + React Testing Library
- **Deployment**: Docker + Nginx + Health Checks

### Architecture Decisions & Trade-offs

#### **Frontend Architecture**
**✅ Chosen: React 18 + TypeScript + Mantine UI**
- **Pros**: 
  - Type safety prevents runtime errors
  - Mantine provides professional UI components
  - React 18 offers concurrent features and better performance
  - Vite provides fast development and optimized builds
- **Trade-offs**:
  - Larger bundle size compared to vanilla JS
  - Learning curve for TypeScript
  - Mantine dependency adds complexity

**✅ Chosen: Client-side routing with SPA**
- **Pros**: 
  - Better user experience with instant navigation
  - Reduced server load
  - Modern web app feel
- **Trade-offs**:
  - SEO challenges (mitigated with proper meta tags)
  - Initial load time higher
  - Requires proper fallback configuration

#### **Backend Architecture**
**✅ Chosen: NestJS + TypeScript**
- **Pros**:
  - Enterprise-grade framework with built-in DI
  - Excellent TypeScript support
  - Modular architecture
  - Built-in validation and documentation
- **Trade-offs**:
  - Steeper learning curve than Express
  - More opinionated framework
  - Larger bundle size

**✅ Chosen: TypeORM over Prisma**
- **Pros**:
  - Decorator-based entity definitions
  - Active Record pattern familiarity
  - Good NestJS integration
- **Trade-offs**:
  - Less type-safe than Prisma
  - More complex query building
  - Migration system less intuitive

#### **Database Design**
**✅ Chosen: PostgreSQL**
- **Pros**:
  - ACID compliance for data integrity
  - Excellent JSON support
  - Strong consistency
  - Rich indexing capabilities
- **Trade-offs**:
  - More complex than NoSQL for simple use cases
  - Requires schema migrations
  - Higher operational overhead

**✅ Chosen: Normalized schema with foreign keys**
- **Pros**:
  - Data integrity and consistency
  - Efficient storage
  - Clear relationships
- **Trade-offs**:
  - More complex queries
  - Potential N+1 query issues (mitigated with proper relations)

#### **Geographic Intelligence**
**✅ Chosen: GeoNames API + Haversine formula**
- **Pros**:
  - Accurate distance calculations
  - Reliable geographic data
  - Free tier available
- **Trade-offs**:
  - External API dependency
  - Rate limiting considerations
  - Network latency

#### **Testing Strategy**
**✅ Chosen: Mock-based unit tests**
- **Pros**:
  - Fast test execution
  - No external dependencies
  - Reliable and deterministic
- **Trade-offs**:
  - May not catch integration issues
  - Requires maintaining mock data
  - Less realistic than integration tests

#### **Deployment Strategy**
**✅ Chosen: Multi-stage Docker builds**
- **Pros**:
  - Smaller production images
  - Better security (no dev dependencies)
  - Optimized caching
- **Trade-offs**:
  - More complex Dockerfile
  - Longer build times
  - Requires understanding of multi-stage builds

**✅ Chosen: Nginx for frontend serving**
- **Pros**:
  - Better performance than Node.js static server
  - Built-in compression and caching
  - Production-ready configuration
- **Trade-offs**:
  - Additional complexity
  - Requires Nginx configuration knowledge

## ✨ Features

### Core Functionality
- **Lead Capture Form**: Norwegian phone validation, city search, comment system
- **Geographic Intelligence**: Proximity-based broker office matching
- **Smart Office Selection**: Top 3 closest offices when no local offices exist
- **One-Click Broker Assignment**: Interactive broker selection and lead routing
- **Notification System**: Mock broker notifications with detailed lead information

### Technical Features
- **Type Safety**: Full TypeScript implementation with strict mode
- **Data Validation**: Frontend and backend validation with class-validator
- **Error Handling**: Graceful error states and user feedback
- **Responsive Design**: Mobile-first UI with Mantine components
- **RESTful API**: Clean API design with proper HTTP methods
- **Health Checks**: Container health monitoring and auto-restart
- **Performance Optimization**: Multi-stage Docker builds, Nginx compression

## 🚀 Performance & Scalability

### Performance Optimizations
- **Frontend**:
  - Vite build tool for fast development and optimized production builds
  - Nginx with gzip compression and static asset caching
  - React 18 concurrent features for better user experience
  - Mantine components optimized for performance
- **Backend**:
  - NestJS with built-in performance optimizations
  - TypeORM with proper indexing and query optimization
  - Multi-stage Docker builds for smaller production images
  - Connection pooling for database efficiency

### Scalability Considerations
- **Horizontal Scaling**: Stateless backend design allows easy horizontal scaling
- **Database Scaling**: PostgreSQL with proper indexing supports high read/write loads
- **Caching Strategy**: Nginx caching for static assets, database query optimization
- **Load Balancing**: Ready for load balancer integration
- **Microservices Ready**: Modular architecture allows service separation

### Performance Metrics
- **Frontend Bundle**: Optimized with tree-shaking and code splitting
- **API Response Time**: < 200ms for typical operations
- **Database Queries**: Optimized with proper indexing
- **Docker Images**: Production images < 200MB

## 🔒 Security Considerations

### Security Measures Implemented
- **Input Validation**: Comprehensive validation on both frontend and backend
- **SQL Injection Protection**: TypeORM provides built-in protection
- **XSS Protection**: React's built-in XSS protection + proper data handling
- **CORS Configuration**: Properly configured for production
- **Environment Variables**: Sensitive data stored in environment variables
- **Docker Security**: Multi-stage builds exclude dev dependencies
- **Nginx Security Headers**: X-Frame-Options, X-Content-Type-Options, X-XSS-Protection

### Security Trade-offs
- **✅ Pros**:
  - TypeORM prevents SQL injection
  - React prevents XSS attacks
  - Environment variables protect secrets
  - Docker isolation provides container security
- **⚠️ Considerations**:
  - No authentication/authorization implemented (by design for MVP)
  - No rate limiting (can be added with Redis)
  - No HTTPS enforcement (handled by reverse proxy)
  - No audit logging (can be added)

### Recommended Security Enhancements
- **Authentication**: JWT-based authentication system
- **Authorization**: Role-based access control
- **Rate Limiting**: Redis-based rate limiting
- **Audit Logging**: Comprehensive logging system
- **HTTPS**: SSL/TLS termination at reverse proxy
- **Secrets Management**: HashiCorp Vault or similar

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- PostgreSQL (if running without Docker)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd lead-capture-system
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```bash
cp env.example .env
```

Edit `.env` with your configuration:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=lead_capture

# GeoNames API (Get free API key at geonames.org)
GEO_NAMES_USERNAME=your_username

# Application Configuration
NODE_ENV=development
PORT=5000
```

### 3. Run with Docker (Recommended)

```bash
# Build and start all services
docker compose up -d

# View logs
docker compose logs -f

# Stop services
docker compose down
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Database**: localhost:5432

## 🛠️ Local Development

### Backend Development

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Start PostgreSQL (if not using Docker)
# Create database: lead_capture

# Run database migrations
npm run migration:run

# Seed the database
npm run seed

# Start development server
npm run start:dev

# Run tests
npm run test
npm run test:e2e
```

### Frontend Development

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm run test
```

### Database Management

```bash
# Access PostgreSQL container
docker exec -it lead-capture-db psql -U postgres -d lead_capture

# Run migrations
docker exec -it lead-capture-backend npm run migration:run

# Seed database
docker exec -it lead-capture-backend npm run seed
```

## 📊 API Endpoints

### Leads
- `POST /api/leads` - Create a new lead
- `PATCH /api/leads/:id/assign-broker` - Assign lead to broker office

### Cities
- `GET /api/cities/search?query=<city>` - Search for cities

### Example API Usage

```bash
# Create a lead
curl -X POST http://localhost:5000/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Erik Hansen",
    "phone": "+47 41234567",
    "email": "erik@example.com",
    "city": "Oslo",
    "comment": "Looking for a 3-bedroom apartment"
  }'

# Assign broker to lead
curl -X PATCH http://localhost:5000/api/leads/1/assign-broker \
  -H "Content-Type: application/json" \
  -d '{"broker_office_id": 1}'
```

## 🗄️ Database Schema

### Tables

#### `cities`
- `id` (Primary Key)
- `geoname_id` (Unique)
- `name`, `country_code`, `admin_code1`, `admin_code2`
- `latitude`, `longitude`, `population`
- `created_at`, `updated_at`

#### `broker_offices`
- `id` (Primary Key)
- `city_id` (Foreign Key → cities.id)
- `name`, `address`, `phone`, `email`, `website`
- `latitude`, `longitude`, `is_active`
- `created_at`, `updated_at`

#### `leads`
- `id` (Primary Key)
- `city_id` (Foreign Key → cities.id)
- `broker_office_id` (Foreign Key → broker_offices.id)
- `full_name`, `phone`, `email`, `comment`, `status`
- `created_at`, `updated_at`

## 🧪 Testing

### Backend Tests
```bash
cd backend

# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

### Frontend Tests
```bash
cd frontend

# Unit tests
npm run test

# Test with coverage
npm run test:coverage
```

## 🐳 Docker Commands

```bash
# Build all services
docker compose build

# Start services in background
docker compose up -d

# View logs
docker compose logs -f [service-name]

# Stop services
docker compose down

# Rebuild and restart
docker compose up -d --build

# Remove volumes (clean database)
docker compose down -v
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `DB_USERNAME` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | `password` |
| `DB_NAME` | Database name | `lead_capture` |
| `GEO_NAMES_USERNAME` | GeoNames API username | `demo` |
| `NODE_ENV` | Environment | `development` |
| `PORT` | Backend port | `5000` |

### GeoNames API Setup

1. Visit [geonames.org](http://www.geonames.org/login)
2. Create a free account
3. Enable the free web services
4. Add your username to the `.env` file

## 📱 Features Overview

### Lead Capture Form
- **Norwegian Phone Validation**: Accepts +47 format and 8-digit numbers
- **City Search**: Autocomplete with population data
- **Real-time Validation**: Immediate feedback on form errors
- **Professional UI**: Clean, responsive design with Mantine components

### Geographic Intelligence
- **Proximity Calculation**: Haversine formula for accurate distances
- **Smart Office Matching**: Local offices preferred, top 3 closest when none local
- **Distance Sorting**: Offices sorted by proximity to selected city

### Lead Routing System
- **One-Click Selection**: Interactive broker office selection
- **Lead Assignment**: Update lead record with chosen broker
- **Notification System**: Mock notifications with detailed lead information
- **Visual Feedback**: Selected state, loading indicators, success messages

## 🔁 CI/CD

### GitHub Actions (CI)
- Workflow: `.github/workflows/ci.yml`
- Triggers: Push and PR to `main`/`master`
- Jobs:
  - **Backend**: Install, lint, build, unit tests with Postgres service
  - **Frontend**: Install, lint, build, unit tests
  - **Docker (optional)**: Build and publish images on main if secrets set
  - **Vercel (frontend)**: Deploy frontend with Vercel CLI on push to main

### Vercel Deployment (Frontend)
- Configure a Vercel project and connect this repo (or use CLI)
- Required GitHub Secrets:
  - `VERCEL_TOKEN`: Vercel personal token
  - `VERCEL_ORG_ID`: Vercel organization ID
  - `VERCEL_PROJECT_ID`: Vercel project ID for `frontend`
- Config file: `frontend/vercel.json` (SPA routing, dist output)

Deploy flow:
1. CI builds and tests frontend
2. Vercel job runs `vercel pull`, `vercel build --prod`, `vercel deploy --prebuilt --prod`
3. Vercel assigns production URL

### Docker Image Tags
- `${DOCKERHUB_USERNAME}/lead-capture-backend:latest`
- `${DOCKERHUB_USERNAME}/lead-capture-frontend:latest`

### Deploy (example)
- Pull images on your server and run with your orchestrator (Docker Compose/Kubernetes)
- Ensure env vars match production configuration

## 📈 Monitoring & Operations

### Health Checks
- **Frontend**: http://localhost:3000 (Nginx health check)
- **Backend**: http://localhost:5000/api (API health endpoint)
- **Database**: PostgreSQL container health checks
- **Docker Compose**: Service dependency management with health conditions

### Monitoring Strategy
- **Application Metrics**: Built-in NestJS metrics (can be extended)
- **Container Metrics**: Docker stats and health checks
- **Database Metrics**: PostgreSQL performance monitoring
- **Log Aggregation**: Centralized logging with Docker Compose

### Operational Considerations
- **Backup Strategy**: PostgreSQL automated backups
- **Data Retention**: Configurable lead data retention policies
- **Disaster Recovery**: Database replication and backup restoration
- **Maintenance Windows**: Zero-downtime deployments with Docker

### Logs & Debugging
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f lead-capture-db

# Production logs with timestamps
docker compose logs -f --timestamps

# Follow logs with filtering
docker compose logs -f backend | grep ERROR
```

### Performance Monitoring
- **API Response Times**: Monitor endpoint performance
- **Database Query Performance**: Track slow queries
- **Frontend Bundle Size**: Monitor bundle size changes
- **Container Resource Usage**: CPU, memory, disk usage

### Maintenance Tasks
- **Database Migrations**: Automated with TypeORM
- **Dependency Updates**: Regular security updates
- **Backup Verification**: Test backup restoration procedures
- **Performance Tuning**: Monitor and optimize queries

## 🔧 Troubleshooting

### Common Issues & Solutions

#### **Docker Issues**
```bash
# Container won't start
docker compose down -v  # Remove volumes
docker compose up -d --build  # Rebuild and restart

# Port conflicts
docker compose down
# Check if ports 3000, 5000, 5432 are available
docker compose up -d

# Database connection issues
docker exec -it lead-capture-db psql -U postgres -d lead_capture
# Check if database exists and is accessible
```

#### **Backend Issues**
```bash
# TypeScript compilation errors
cd backend
npm run type-check

# Test failures
npm run test -- --verbose

# Database migration issues
npm run migration:run
npm run migration:revert  # If needed
```

#### **Frontend Issues**
```bash
# Build failures
cd frontend
npm run build

# Test failures
npm run test

# TypeScript errors
npm run type-check
```

#### **Performance Issues**
- **Slow API responses**: Check database query performance
- **Large bundle size**: Run bundle analysis
- **Memory leaks**: Monitor container memory usage
- **Database slow queries**: Enable PostgreSQL slow query logging

### Error Codes & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| `ECONNREFUSED` | Database not running | Start PostgreSQL container |
| `EADDRINUSE` | Port already in use | Change port or stop conflicting service |
| `ENOTFOUND` | GeoNames API issue | Check API key and network |
| `TypeError: Cannot read property` | Frontend state issue | Check component state management |

### Debug Mode
```bash
# Enable debug logging
export DEBUG=*
docker compose up -d

# Check specific service logs
docker compose logs -f backend | grep -i error
docker compose logs -f frontend | grep -i error
```

## 📚 Additional Documentation

- **API Documentation**: Interactive Swagger docs at `/api/docs`
- **Architecture Overview**: See `ARCHITECTURE_OVERVIEW.md`
- **Seeding Guide**: See `SEEDING.md`
- **API Reference**: See `API_DOCUMENTATION.md`

## 🚀 Production Deployment Checklist

### Pre-deployment
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] SSL certificates installed
- [ ] Domain DNS configured
- [ ] Backup strategy implemented

### Deployment
- [ ] Docker images built and tested
- [ ] Health checks passing
- [ ] Database backups verified
- [ ] Monitoring configured
- [ ] Log aggregation set up

### Post-deployment
- [ ] Smoke tests passed
- [ ] Performance metrics baseline
- [ ] Error monitoring active
- [ ] Backup verification
- [ ] Documentation updated

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make your changes with tests
4. Run full test suite: `npm run test` (both frontend and backend)
5. Ensure TypeScript compilation passes
6. Commit changes: `git commit -m 'Add new feature'`
7. Push to branch: `git push origin feature/new-feature`
8. Submit a pull request

### Code Standards
- **TypeScript**: Strict mode enabled, no `any` types
- **Testing**: Minimum 80% test coverage
- **Documentation**: Update README and API docs
- **Performance**: No performance regressions
- **Security**: Follow security best practices

### Pull Request Requirements
- [ ] All tests passing
- [ ] TypeScript compilation successful
- [ ] Code reviewed
- [ ] Documentation updated
- [ ] Performance impact assessed
- [ ] Security implications considered

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support & Community

### Getting Help
- **Documentation**: Check this README and additional docs
- **Issues**: Open a GitHub issue for bugs or feature requests
- **Discussions**: Use GitHub Discussions for questions
- **Logs**: Always include relevant logs when reporting issues

### Professional Support
For enterprise support and custom development:
- **Architecture Consulting**: System design and optimization
- **Custom Features**: Tailored functionality development
- **Performance Tuning**: Optimization and scaling
- **Security Audits**: Comprehensive security assessment# Contributors updated
