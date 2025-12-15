# Promotion Code API

A backend server built with ExpressJS and TypeScript, implementing Domain-Driven Design (DDD) architecture for managing promotion codes with JWT authentication.

## Architecture

This project follows Domain-Driven Design (DDD) principles with clear separation of concerns:

- **Domain Layer** (`src/domain/`): Contains entities, value objects, domain services, and repository interfaces
- **Application Layer** (`src/application/`): Contains use cases and DTOs
- **Infrastructure Layer** (`src/infrastructure/`): Contains database configuration and repository implementations
- **Presentation Layer** (`src/presentation/`): Contains Express controllers, routes, and middleware

## Features

- ✅ User registration and authentication with JWT
- ✅ CRUD operations for promotion codes
- ✅ Filtering and pagination support
- ✅ JWT Bearer token authentication for protected endpoints
- ✅ PostgreSQL database with Docker Compose for data persistence
- ✅ Config module for environment-based configuration management
- ✅ TypeScript for type safety
- ✅ Domain-Driven Design architecture

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Docker and Docker Compose

## Installation

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the root directory (optional, config uses environment variables):

```bash
cp .env.example .env
```

3. Start PostgreSQL database using Docker Compose:

```bash
npm run db:start
```

Or manually:

```bash
docker-compose up -d
```

4. The configuration is managed through the `config` module:
   - Default values are in `config/default.json`
   - Environment-specific overrides in `config/development.json` and `config/production.json`
   - Environment variables can override any config value (see `config/custom-environment-variables.json`)

The database will be available at `localhost:5432` with:
- Database: `promotion_code_db`
- User: `postgres`
- Password: `postgres123`

## Running the Application

### Development Mode

**Option 1: Start database and server separately**

```bash
# Start PostgreSQL
npm run db:start

# Start the server (in another terminal)
npm run dev
```

**Option 2: Start everything together**

```bash
npm run dev:full
```

This will start PostgreSQL and then the server with hot-reload using `ts-node-dev`.

### Production Mode

1. Build the TypeScript code:

```bash
npm run build
```

2. Set `NODE_ENV=production` and ensure PostgreSQL is running:

```bash
NODE_ENV=production npm start
```

The server will start on `http://localhost:3000` (or the port specified in your config).

### Database Management

```bash
# Start PostgreSQL
npm run db:start

# Stop PostgreSQL
npm run db:stop

# View PostgreSQL logs
npm run db:logs

# Setup database (start + run migrations)
npm run setup:db
```

## API Endpoints

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

### Promotion Code Endpoints

All promotion code endpoints require JWT Bearer token authentication.

#### Create Promotion Code
```http
POST /api/promotion-codes
Authorization: Bearer <token>
Content-Type: application/json

{
  "code": "SUMMER2024",
  "description": "Summer sale promotion",
  "discountType": "PERCENTAGE",
  "discountValue": 20,
  "status": "ACTIVE",
  "maxUses": 100,
  "validFrom": "2024-01-01T00:00:00Z",
  "validUntil": "2024-12-31T23:59:59Z"
}
```

**Discount Types:**
- `PERCENTAGE`: Percentage discount (e.g., 20 = 20%)
- `FIXED_AMOUNT`: Fixed amount discount (e.g., 50 = $50)

**Status Values:**
- `ACTIVE`: Active promotion code
- `INACTIVE`: Inactive promotion code
- `EXPIRED`: Expired promotion code

#### List Promotion Codes
```http
GET /api/promotion-codes?status=ACTIVE&limit=10&offset=0
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` (optional): Filter by status (ACTIVE, INACTIVE, EXPIRED)
- `createdBy` (optional): Filter by creator user ID
- `code` (optional): Search by code (partial match)
- `limit` (optional): Number of results per page
- `offset` (optional): Number of results to skip

#### Get Promotion Code by ID
```http
GET /api/promotion-codes/:id
Authorization: Bearer <token>
```

#### Update Promotion Code
```http
PUT /api/promotion-codes/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "description": "Updated description",
  "status": "INACTIVE"
}
```

#### Delete Promotion Code
```http
DELETE /api/promotion-codes/:id
Authorization: Bearer <token>
```

### Health Check

```http
GET /health
```

## Example Usage

### 1. Register a new user

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123",
    "name": "Admin User"
  }'
```

### 2. Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

Save the token from the response.

### 3. Create a promotion code

```bash
curl -X POST http://localhost:3000/api/promotion-codes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "code": "WELCOME10",
    "description": "Welcome discount",
    "discountType": "PERCENTAGE",
    "discountValue": 10,
    "status": "ACTIVE",
    "maxUses": 1000
  }'
```

### 4. List all promotion codes

```bash
curl -X GET http://localhost:3000/api/promotion-codes \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 5. Get a specific promotion code

```bash
curl -X GET http://localhost:3000/api/promotion-codes/PROMOTION_CODE_ID \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 6. Update a promotion code

```bash
curl -X PUT http://localhost:3000/api/promotion-codes/PROMOTION_CODE_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "status": "INACTIVE"
  }'
```

### 7. Delete a promotion code

```bash
curl -X DELETE http://localhost:3000/api/promotion-codes/PROMOTION_CODE_ID \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Project Structure

```
problem5/
├── src/
│   ├── domain/                 # Domain Layer
│   │   ├── entities/          # Domain entities (User, PromotionCode)
│   │   ├── repositories/      # Repository interfaces
│   │   └── services/          # Domain services
│   ├── application/            # Application Layer
│   │   ├── dtos/              # Data Transfer Objects
│   │   └── use-cases/         # Application use cases
│   ├── infrastructure/         # Infrastructure Layer
│   │   ├── database/           # Database configuration
│   │   └── repositories/      # Repository implementations
│   ├── presentation/           # Presentation Layer
│   │   ├── controllers/       # Express controllers
│   │   ├── routes/            # Route definitions
│   │   └── middleware/        # Express middleware
│   └── index.ts               # Application entry point
├── .env.example               # Environment variables template
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Database

The application uses PostgreSQL database for data persistence. The database runs in a Docker container managed by docker-compose.

### Database Configuration

Database configuration is managed through the `config` module:
- Default configuration: `config/default.json`
- Development overrides: `config/development.json`
- Production overrides: `config/production.json`
- Environment variable mapping: `config/custom-environment-variables.json`

### Database Schema

- **users**: Stores user information
- **promotion_codes**: Stores promotion code information

### Migrations

TypeORM migrations are supported. To create and run migrations:

```bash
# Generate a new migration
npm run migration:generate src/migrations/MigrationName

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

## Configuration

This project uses the `config` module for configuration management:

1. **Default Configuration** (`config/default.json`): Base configuration values
2. **Environment-Specific** (`config/development.json`, `config/production.json`): Overrides based on `NODE_ENV`
3. **Environment Variables** (`config/custom-environment-variables.json`): Maps environment variables to config paths

The `config` module automatically:
- Loads the appropriate config file based on `NODE_ENV`
- Overrides values with environment variables when provided
- Provides type-safe access to configuration values

Example usage in code:
```typescript
import config from './infrastructure/config';

const port = config.get<number>('server.port');
const dbHost = config.get<string>('postgres.host');
```

## Security Notes

- Always change the `JWT_SECRET` in production
- Use strong database passwords in production
- Set `NODE_ENV=production` for production deployments
- The database uses `synchronize: true` for development. In production, set `DB_SYNCHRONIZE=false` and use migrations instead
- Never commit sensitive credentials to version control

## Development

### TypeScript Configuration

The project uses TypeScript with strict mode enabled. Type definitions are available for all dependencies.

### Scripts

- `npm run dev`: Start development server with hot-reload
- `npm run build`: Build TypeScript to JavaScript
- `npm start`: Start production server

## License

ISC

