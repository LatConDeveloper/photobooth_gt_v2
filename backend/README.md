# PhotoBooth Pro Backend

RESTful API backend for PhotoBooth Pro application built with Hono.js, TypeScript, and Supabase.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or pnpm
- Supabase account and project
- AWS SES account (for email delivery)
- Twilio account (for SMS delivery)
- Stripe account (for payments)

### Installation

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   # Edit .env with your actual credentials
   ```

3. **Database Setup**
   - Create a new Supabase project
   - Run the SQL in `database/schema.sql` in your Supabase SQL editor
   - Update `.env` with your Supabase credentials

4. **Generate Admin PIN Hash**
   ```bash
   node -e "console.log(require('bcryptjs').hashSync('1234', 10))"
   # Add the output to ADMIN_PIN_HASH in .env
   ```

5. **Start Development Server**
   ```bash
   npm run dev
   ```

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication
Admin endpoints require JWT authentication. Obtain a token via `/api/admin/auth`.

### Endpoints

#### Health Check
```http
GET /health
```

#### Sessions
```http
POST /api/sessions                    # Create session
GET /api/sessions/:id                 # Get session
PATCH /api/sessions/:id/complete      # Complete session
PATCH /api/sessions/:id/cancel        # Cancel session
GET /api/sessions/:id/photos          # Get session photos
GET /api/sessions/analytics/stats     # Session analytics
```

#### Photos
```http
POST /api/photos                      # Upload photo
GET /api/photos/:id                   # Get photo info
POST /api/photos/:id/template         # Apply template
GET /api/photos/:id/download          # Download photo file
DELETE /api/photos/:id                # Delete photo
```

#### Orders
```http
POST /api/orders                      # Create order
```

#### Delivery
```http
POST /api/delivery/email              # Send photos via email
POST /api/delivery/sms                # Send photos via SMS
```

#### Layouts & Templates
```http
GET /api/layouts                      # Get available layouts
GET /api/templates                    # Get available templates
```

#### Admin (Requires Authentication)
```http
POST /api/admin/auth                  # Admin authentication
GET /api/admin/config                 # Get admin configuration
PATCH /api/admin/config               # Update admin configuration
GET /api/admin/status                 # Get system status
GET /api/admin/analytics              # Get admin analytics
POST /api/admin/change-pin            # Change admin PIN
POST /api/admin/restart               # Restart system
```

#### Webhooks
```http
POST /api/webhooks/stripe             # Stripe payment webhooks
```

## 🗄️ Database Schema

### Main Tables

- **sessions** - PhotoBooth sessions
- **photos** - Uploaded and processed photos
- **orders** - Purchase orders with payment info
- **layouts** - Available photo layouts
- **templates** - Photo templates and filters
- **admin_config** - System configuration

### Relationships

```
sessions (1) -> (many) photos
sessions (1) -> (many) orders
orders (many) -> (many) photos (via photo_ids array)
```

## 🔧 Services

### Supabase Service
Handles all database operations with type-safe methods.

```typescript
import { supabaseService } from '@/services/supabase'

// Create a session
const session = await supabaseService.createSession({
  mode: 'coin-op',
  device_id: 'device-123',
  status: 'active'
})
```

### Email Service (AWS SES)
Sends photo delivery emails with HTML templates.

```typescript
import { emailService } from '@/services/email'

await emailService.sendPhotoEmail(
  'user@example.com',
  ['https://example.com/photo1.jpg'],
  'session-123'
)
```

### SMS Service (Twilio)
Sends photo delivery SMS messages.

```typescript
import { smsService } from '@/services/sms'

await smsService.sendPhotoSMS(
  '+1234567890',
  ['https://example.com/photo1.jpg'],
  'session-123'
)
```

### Payment Service (Stripe)
Handles payment processing and webhooks.

```typescript
import { paymentService } from '@/services/payment'

const result = await paymentService.createPaymentIntent(
  1500, // $15.00 in cents
  'usd',
  { order_id: 'order-123' }
)
```

### File Service
Manages photo upload, processing, and storage.

```typescript
import { fileService } from '@/services/file'

const result = await fileService.savePhoto(
  photoBuffer,
  'session-123',
  'layout-single'
)
```

## 🛡️ Security

### Environment Variables
All sensitive data is stored in environment variables:

- Database credentials (Supabase)
- API keys (AWS, Twilio, Stripe)
- JWT secrets
- Admin PIN hash

### Authentication
- Admin routes protected with JWT tokens
- PIN-based admin authentication with bcrypt hashing
- Row Level Security (RLS) enabled on all database tables

### Input Validation
- Zod schemas for request validation
- File type and size validation for uploads
- Phone number format validation

## 🔄 Data Flow

### Typical PhotoBooth Session

1. **Create Session**
   ```http
   POST /api/sessions
   ```

2. **Upload Photos**
   ```http
   POST /api/photos (multiple times)
   ```

3. **Apply Templates** (optional)
   ```http
   POST /api/photos/:id/template
   ```

4. **Create Order**
   ```http
   POST /api/orders
   ```

5. **Process Payment** (if required)
   - Stripe webhook confirms payment
   - Order status updated to 'completed'

6. **Deliver Photos**
   ```http
   POST /api/delivery/email
   POST /api/delivery/sms
   ```

## 📊 Analytics

### Available Metrics

- Session counts by mode (coin-op, rental, etc.)
- Revenue tracking with order totals
- Photo upload statistics
- System status monitoring

### Admin Dashboard Data

```http
GET /api/admin/analytics?start_date=2024-01-01&end_date=2024-01-31
```

Returns comprehensive analytics including:
- Session statistics
- Revenue breakdown
- Popular layouts and templates
- System performance metrics

## 🏗️ Architecture

### Project Structure

```
backend/
├── src/
│   ├── types/           # TypeScript type definitions
│   ├── services/        # Business logic services
│   ├── routes/          # API route handlers
│   ├── middleware/      # Custom middleware
│   ├── utils/           # Utility functions
│   └── index.ts         # Main server file
├── database/
│   └── schema.sql       # Database schema
├── uploads/             # Photo storage directory
└── package.json
```

### Technology Stack

- **Framework**: Hono.js (lightweight, fast)
- **Database**: Supabase (PostgreSQL)
- **File Processing**: Sharp (image manipulation)
- **Authentication**: JWT + bcrypt
- **Validation**: Zod schemas
- **Email**: AWS SES
- **SMS**: Twilio
- **Payments**: Stripe

## 🚦 Testing

### Development Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui
```

### Manual API Testing

Use the provided `requests.http` file with VS Code REST Client extension, or import the collection into Postman.

### Health Check

```bash
curl http://localhost:3000/health
```

## 🚀 Deployment

### Environment Setup

1. **Production Environment Variables**
   - Set all required environment variables
   - Use strong JWT secrets
   - Configure production database URLs

2. **Database Migration**
   - Run `database/schema.sql` in production Supabase

3. **File Storage**
   - Ensure upload directory exists and has proper permissions
   - Consider using cloud storage (AWS S3) for production

4. **Process Management**
   - Use PM2 or similar for production process management
   - Set up health checks and auto-restart

### Docker Deployment (Optional)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🔍 Monitoring

### Health Checks
- `/health` endpoint for basic health monitoring
- Database connection monitoring
- External service availability checks

### Logging
- Request/response logging via Hono logger middleware
- Error logging with stack traces
- Performance metrics logging

### Error Handling
- Global error handler for unhandled exceptions
- Graceful degradation for external service failures
- Detailed error responses for debugging

## 🤝 Contributing

### Development Workflow

1. **Code Style**
   - TypeScript strict mode
   - ESLint configuration
   - Consistent error handling patterns

2. **Testing**
   - Unit tests for services
   - Integration tests for API endpoints
   - Mock external services in tests

3. **API Design**
   - RESTful conventions
   - Consistent response formats
   - Proper HTTP status codes

### Adding New Features

1. **Define Types** - Add TypeScript interfaces in `src/types/`
2. **Create Service** - Implement business logic in `src/services/`
3. **Add Routes** - Create API endpoints in `src/routes/`
4. **Update Schema** - Modify database schema if needed
5. **Write Tests** - Add comprehensive test coverage
6. **Update Documentation** - Update this README

## 📞 Support

For issues and questions:

1. Check the health endpoint: `GET /health`
2. Review application logs
3. Verify environment variables
4. Check database connectivity
5. Validate external service credentials

## 📄 License

This project is part of PhotoBooth Pro and follows the project's licensing terms.