# LawVriksh Credit Management System

A robust credit tracking service for LawVriksh that manages user credit balances, provides comprehensive APIs for credit operations, and includes automated daily credit bonuses.

## Features

- **User Management**: Complete CRUD operations for users with email validation
- **Credit Balance Tracking**: Real-time credit balance management with transaction history
- **Credit Operations**: Add, deduct, and reset credits with proper validation
- **Automated Daily Bonus**: Background job that adds credits to all users daily at midnight UTC
- **Transaction Audit Trail**: Complete history of all credit transactions
- **PostgreSQL Database**: Reliable SQL database with proper relationships and constraints
- **Input Validation**: Comprehensive request validation using Joi
- **Error Handling**: Robust error handling with appropriate HTTP status codes
- **Rate Limiting**: API rate limiting to prevent abuse
- **System Statistics**: Admin endpoints for monitoring credit system health

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL with Sequelize ORM
- **Validation**: Joi validation library
- **Background Jobs**: Node-cron for scheduled tasks
- **Security**: Helmet.js, CORS, Rate limiting
- **Development**: Nodemon, ESLint

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn package manager

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Navigate to the project directory
cd backend-intern-credits

# Install dependencies
npm install
```

### 2. PostgreSQL Database Setup

1. **Install PostgreSQL**:
   - Windows: Download from [PostgreSQL official website](https://www.postgresql.org/download/windows/)
   - macOS: `brew install postgresql`
   - Linux: `sudo apt-get install postgresql postgresql-contrib`

2. **Create Database**:
   ```sql
   -- Connect to PostgreSQL as superuser
   psql -U postgres
   
   -- Create database
   CREATE DATABASE lawvriksh_credits;
   
   -- Create user (optional)
   CREATE USER lawvriksh_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE lawvriksh_credits TO lawvriksh_user;
   ```

3. **Run Schema**:
   ```bash
   # Execute the schema file
   psql -U postgres -d lawvriksh_credits -f schema.sql
   ```

### 3. Environment Configuration

```bash
# Copy example environment file
cp .env.example .env
```

Edit `.env` file with your configurations:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=lawvriksh_credits
DB_USER=postgres
DB_PASSWORD=your_postgres_password

# Alternative: Full PostgreSQL connection string
DATABASE_URL=postgresql://username:password@localhost:5432/lawvriksh_credits

# Server Configuration
PORT=3001
NODE_ENV=development

# API Configuration
API_RATE_LIMIT_WINDOW=15
API_RATE_LIMIT_MAX=100

# Timezone for cron jobs
TZ=UTC
```

### 4. Database Initialization

```bash
# Run database setup script (creates sample data)
npm run db:setup

# Or use the SQL schema directly
psql -U postgres -d lawvriksh_credits -f schema.sql
```

### 5. Start the Application

```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start

# Run linting
npm run lint
```

The server will start on `http://localhost:3001`

## API Documentation

### User Management Endpoints

#### 1. Get All Users
```
GET /api/users?limit=10&offset=0
```

**Success Response:**
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": {
    "users": [
      {
        "user_id": 1,
        "email": "user@example.com",
        "name": "Sample User",
        "is_active": true,
        "created_at": "2024-01-01T00:00:00.000Z",
        "credit": {
          "credits": 150,
          "last_updated": "2024-01-01T00:00:00.000Z"
        }
      }
    ],
    "total": 1,
    "limit": 10,
    "offset": 0
  }
}
```

#### 2. Create New User
```
POST /api/users
Content-Type: application/json

{
  "email": "newuser@example.com",
  "name": "New User"
}
```

### Credit Management Endpoints

#### 1. Get Credit Balance
```
GET /api/credits/:user_id
```

**Success Response:**
```json
{
  "success": true,
  "message": "Credit balance retrieved successfully",
  "data": {
    "user_id": 1,
    "credits": 150,
    "last_updated": "2024-01-01T12:00:00.000Z",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "name": "Sample User"
    }
  }
}
```

#### 2. Add Credits
```
POST /api/credits/:user_id/add
Content-Type: application/json

{
  "amount": 50,
  "description": "Reward for publishing article"
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "Successfully added 50 credits",
  "data": {
    "user_id": 1,
    "previous_balance": 150,
    "amount_added": 50,
    "new_balance": 200,
    "last_updated": "2024-01-01T12:30:00.000Z"
  }
}
```

#### 3. Deduct Credits
```
POST /api/credits/:user_id/deduct
Content-Type: application/json

{
  "amount": 25,
  "description": "Purchase premium feature"
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "Successfully deducted 25 credits",
  "data": {
    "user_id": 1,
    "previous_balance": 200,
    "amount_deducted": 25,
    "new_balance": 175,
    "last_updated": "2024-01-01T12:45:00.000Z"
  }
}
```

#### 4. Reset Credits
```
PATCH /api/credits/:user_id/reset
Content-Type: application/json

{
  "description": "Account reset requested by user"
}
```

#### 5. Get Transaction History
```
GET /api/credits/:user_id/transactions?limit=20&offset=0
```

**Success Response:**
```json
{
  "success": true,
  "message": "Transaction history retrieved successfully",
  "data": {
    "user_id": 1,
    "transactions": [
      {
        "transaction_id": 1,
        "transaction_type": "ADD",
        "amount": 50,
        "previous_balance": 150,
        "new_balance": 200,
        "description": "Reward for publishing article",
        "created_at": "2024-01-01T12:30:00.000Z"
      }
    ],
    "total": 5,
    "limit": 20,
    "offset": 0
  }
}
```

### System Administration Endpoints

#### 1. Get Credit Statistics
```
GET /api/credits/system/stats
```

**Success Response:**
```json
{
  "success": true,
  "data": {
    "user_statistics": {
      "total_users": 5,
      "users_with_credits": 5,
      "total_credits": 1025,
      "average_credits": 205,
      "max_credits": 300,
      "min_credits": 50
    },
    "transaction_statistics": [
      {
        "transaction_type": "ADD",
        "count": 15,
        "total_amount": 750
      },
      {
        "transaction_type": "DAILY_BONUS",
        "count": 25,
        "total_amount": 125
      }
    ]
  }
}
```

#### 2. Trigger Daily Bonus
```
POST /api/credits/system/daily-bonus
Content-Type: application/json

{
  "amount": 5
}
```

### Error Responses

#### 400 Bad Request (Validation Error)
```json
{
  "success": false,
  "error": "Validation Error",
  "message": "Amount must be at least 1",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

#### 400 Bad Request (Insufficient Credits)
```json
{
  "success": false,
  "error": "Insufficient Credits",
  "message": "Insufficient credits. Current balance: 50, Required: 100",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

#### 404 Not Found
```json
{
  "success": false,
  "error": "Not Found",
  "message": "User not found",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

#### 409 Conflict
```json
{
  "success": false,
  "error": "Conflict",
  "message": "User with this email already exists",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

## Automated Daily Credit Update

The system includes a background job that automatically adds 5 credits to every active user daily at midnight UTC.

### Cron Job Configuration

- **Schedule**: `0 0 * * *` (Every day at midnight UTC)
- **Bonus Amount**: 5 credits per user
- **Target**: All users with `is_active = true`
- **Logging**: Complete audit trail in credit_transactions table

### Manual Trigger

You can manually trigger the daily bonus using the API:

```bash
POST /api/credits/system/daily-bonus
Content-Type: application/json

{
  "amount": 5
}
```

### Alternative Schedules (for development/testing)

```javascript
// Every minute (testing)
const testJob = cron.schedule('* * * * *', handler);

// Every hour (development)
const hourlyJob = cron.schedule('0 * * * *', handler);
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);
```

### Credits Table
```sql
CREATE TABLE credits (
    user_id INTEGER PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    credits INTEGER NOT NULL DEFAULT 0 CHECK (credits >= 0),
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### Credit Transactions Table
```sql
CREATE TABLE credit_transactions (
    transaction_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('ADD', 'DEDUCT', 'RESET', 'DAILY_BONUS')),
    amount INTEGER NOT NULL,
    previous_balance INTEGER NOT NULL,
    new_balance INTEGER NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

## Testing with Postman

1. **Import Collection**: Import `LawVriksh_Credits_API.postman_collection.json`
2. **Set Variables**: Update base_url variable if needed
3. **Test Scenarios**:

### Sample Test Workflow

1. **Create a User**:
   ```
   POST /api/users
   {
     "email": "testuser@example.com",
     "name": "Test User"
   }
   ```

2. **Check Initial Balance**:
   ```
   GET /api/credits/1
   ```

3. **Add Credits**:
   ```
   POST /api/credits/1/add
   {
     "amount": 100,
     "description": "Welcome bonus"
   }
   ```

4. **Deduct Credits**:
   ```
   POST /api/credits/1/deduct
   {
     "amount": 25,
     "description": "Service usage"
   }
   ```

5. **Check Transaction History**:
   ```
   GET /api/credits/1/transactions
   ```

6. **Test Error Cases**:
   - Try to deduct more credits than available
   - Try invalid user ID
   - Try negative amounts

## Project Structure

```
src/
├── app.js                 # Main application file
├── config/
│   └── database.js        # PostgreSQL connection
├── models/
│   ├── User.js           # User model
│   ├── Credit.js         # Credit model
│   └── CreditTransaction.js # Transaction model
├── services/
│   └── creditService.js   # Business logic for credits
├── routes/
│   ├── credits.js        # Credit API routes
│   └── users.js          # User API routes
├── validators/
│   └── creditValidators.js # Request validation schemas
├── jobs/
│   └── dailyCredits.js   # Background job for daily credits
└── scripts/
    └── setupDatabase.js   # Database setup script
```

## Security Features

- **Input Validation**: Joi schema validation for all inputs
- **SQL Injection Prevention**: Sequelize ORM with parameterized queries
- **Rate Limiting**: Express rate limiter to prevent API abuse
- **CORS Protection**: Configured CORS for secure cross-origin requests
- **Helmet.js**: Security headers for common vulnerabilities
- **Database Constraints**: CHECK constraints to prevent negative credits

## Monitoring and Logging

- **Request Logging**: All API requests logged with timestamps
- **Error Logging**: Comprehensive error logging for debugging
- **Transaction Audit**: Complete audit trail for all credit operations
- **System Statistics**: Endpoint for monitoring system health
- **Database Monitoring**: Connection status in health check endpoint

## Environment Modes

### Development
- Detailed error messages
- SQL query logging
- Auto-sync database models
- Relaxed CORS policy

### Production
- Generic error messages
- No SQL logging
- Manual database migrations
- Strict CORS policy

## What I Did and Why

### Architecture Decisions

1. **PostgreSQL Database**: Chosen for ACID compliance and complex relational queries needed for financial transactions
2. **Sequelize ORM**: Provides model abstraction, migrations, and prevents SQL injection
3. **Modular Design**: Separated concerns into models, services, routes, and validators
4. **Transaction-based Operations**: Ensures data consistency for credit operations
5. **Comprehensive Validation**: Joi validation for robust input sanitization

### Credit Management System Design

1. **Separate Credits Table**: Dedicated table for credit balances linked to users
2. **Transaction Audit Trail**: Complete history of all credit operations for accountability
3. **Negative Balance Prevention**: Database constraints and application logic prevent negative balances
4. **Atomic Operations**: Database transactions ensure credit operations are atomic
5. **Timestamp Tracking**: last_updated field tracks when credits were last modified

### Background Job Implementation

1. **Node-cron**: Simple, reliable scheduling for daily credit bonuses
2. **UTC Timezone**: Consistent timing regardless of server location
3. **Error Handling**: Robust error handling for failed bonus distributions
4. **Audit Trail**: Daily bonuses recorded in transaction history
5. **Manual Trigger**: Admin endpoint for testing and manual execution

### API Design Principles

1. **RESTful Design**: Follows REST conventions for predictable API behavior
2. **Consistent Response Format**: Standardized JSON responses with success/error indicators
3. **Comprehensive Error Handling**: Appropriate HTTP status codes and error messages
4. **Pagination Support**: Limit/offset pagination for list endpoints
5. **Request Validation**: Thorough validation with detailed error messages

### Security Implementation

1. **Rate Limiting**: Prevents API abuse and DoS attacks
2. **Input Sanitization**: Comprehensive validation prevents injection attacks
3. **Database Constraints**: Prevents invalid data at the database level
4. **Error Message Sanitization**: Prevents information disclosure in error messages
5. **Audit Logging**: Complete transaction history for security monitoring

This credit management system provides a robust, secure, and scalable solution for tracking user credits with automated daily bonuses and comprehensive audit trails.

## Support

For questions or issues, please refer to the API documentation or contact the development team.

---

**LawVriksh Credit Management System** - Reliable, Secure, and Automated
