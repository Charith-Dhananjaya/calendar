# Company X Enterprise Authentication System

A complete real-world authentication system with NestJS and Angular 17.

## Features
- Email/Password Login with Bcrypt
- TOTP-based MFA (Google/Microsoft Authenticator)
- Multi-factor JWT flow
- Role-based Access Control (Admin, HR, Finance, etc.)
- Automated Audit Logging for security events
- Admin-only User Management & Audit Dashboard

## Tech Stack
- **Backend**: NestJS, TypeORM, PostgreSQL, Passport.js, Speakeasy
- **Frontend**: Angular 17 (Standalone), Tailwind CSS, Reactive Forms
- **Infrastructure**: Docker Compose

## Prerequisites
- Node.js 20+
- Docker & Docker Compose
- PostgreSQL (if running locally)

## Getting Started from Zero

### 1. Initialize Backend
```bash
cd backend
npm install
# Configure .env (provided)
npm run start:dev
```

### 2. Initialize Frontend
```bash
cd frontend
npm install
# Tailwind CSS is pre-configured
npm start
```

### 3. Running with Docker
```bash
docker-compose up --build
```

### 4. Sample Accounts
The system seeds the following users (Password: `Password123!` for all):
- **Admin**: admin@companyx.com
- **HR**: hr@companyx.com
- **Engineer**: engineer@companyx.com
- **Employee**: employee@companyx.com

## Architecture Flow
1. Login -> Returns `mfa_token` (short-lived JWT)
2. Redirect to `/mfa/verify`
3. Enter TOTP code -> Returns full `access_token`
4. Access `/dashboard` (protected by Guards)
5. Audit logs are automatically created for all attempts
