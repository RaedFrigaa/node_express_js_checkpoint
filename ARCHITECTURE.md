# Application Architecture & Flow

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client (Browser/Postman)                 │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTP Requests
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                    Express.js Server                            │
├─────────────────────────────────────────────────────────────────┤
│  Middleware Stack (in order):                                  │
│  1. helmet()                    → Security headers             │
│  2. rate limiter               → Prevent brute force           │
│  3. express.json()             → Parse JSON body              │
│  4. cookie-parser              → Parse cookies                │
│  5. mongoSanitize              → NoSQL injection protection   │
│  6. xss                        → XSS attack prevention        │
│  7. passport.initialize()      → OAuth setup                  │
└──────────────────┬──────────────────────┬──────────────────────┘
                   │                      │
         ┌─────────▼──────────┐  ┌───────▼──────────┐
         │  Auth Routes       │  │  Task Routes     │
         │ /auth/register     │  │  /tasks          │
         │ /auth/login        │  │  /tasks/:id      │
         │ /auth/me           │  └──────────────────┘
         │ /auth/logout       │
         │ /auth/google/...   │
         └──────┬─────────────┘
                │
         ┌──────▼─────────────────────────────────┐
         │  Route Handlers (Controllers)          │
         │  - authController.js                   │
         │  - taskController.js                   │
         └──────┬──────────────┬──────────────────┘
                │              │
         ┌──────▼────┐  ┌──────▼─────────┐
         │  Models   │  │  Middleware    │
         │           │  │                │
         │ User.js   │  │ auth.js        │
         │ Task.js   │  │ (verifyToken)  │
         └──────┬────┘  │ errorHandler   │
                │       │ .js            │
                │       └────────────────┘
                │
         ┌──────▼────────────────┐
         │   MongoDB Database    │
         │   - Users collection  │
         │   - Tasks collection  │
         └───────────────────────┘
```

## Request-Response Flow

### Authentication Flow (Login)

```
User Login Request
    ↓
POST /auth/login
    ↓
Middleware Chain
  - Parse JSON
  - Sanitize
  - Rate limit check
    ↓
authController.login()
    ↓
Find user in DB
    ↓
Verify password (bcryptjs)
    ↓
Generate JWT token
    ↓
Store in HTTP-only cookie
    ↓
Response: { token, user }
    ↓
Client stores token
```

### Protected Route Flow (Create Task)

```
User Create Task Request
    ↓
POST /tasks with "Authorization: Bearer TOKEN"
    ↓
Cookie Parser extracts token
    ↓
Middleware Chain
  - Parse JSON
  - Sanitize
  - Rate limit check
    ↓
verifyToken Middleware
    ↓
Decode JWT
    ↓
Fetch user from DB
    ↓
Attach user to req.user
    ↓
taskController.createTask()
    ↓
Save task with userId
    ↓
Response: { success: true, task }
```

### Error Handling Flow

```
Request Handler
    ↓
Try-Catch (or catchAsync wrapper)
    ↓
Error thrown
    ↓
Error passed to next(error)
    ↓
Error Handler Middleware
    ↓
Transform/normalize error
    ↓
Check error type:
  - Mongoose errors?
  - JWT errors?
  - Custom AppError?
    ↓
Send JSON response:
{
  "success": false,
  "message": "Error description"
}
```

## Data Models

### User Schema

```javascript
{
  _id: ObjectId,
  name: String (required),
  email: String (unique, required),
  password: String (hashed, optional),
  googleId: String (unique, optional),
  createdAt: Date,
  updatedAt: Date
}
```

### Task Schema

```javascript
{
  _id: ObjectId,
  title: String (required, max 100),
  description: String (max 1000),
  completed: Boolean (default: false),
  userId: ObjectId (ref: User, required),
  createdAt: Date,
  updatedAt: Date
}
```

## Security Layers

```
┌─────────────────────────────────────────┐
│  Layer 1: HTTP Headers (Helmet)        │
│  - X-Frame-Options                     │
│  - X-Content-Type-Options              │
│  - Content-Security-Policy             │
└─────────────────────────────────────────┘
           ↓
┌─────────────────────────────────────────┐
│  Layer 2: Rate Limiting                │
│  - Auth: 5 req/15 min                  │
│  - Global: 100 req/15 min              │
└─────────────────────────────────────────┘
           ↓
┌─────────────────────────────────────────┐
│  Layer 3: Input Sanitization           │
│  - mongoSanitize (NoSQL injection)      │
│  - xss-clean (XSS attacks)              │
└─────────────────────────────────────────┘
           ↓
┌─────────────────────────────────────────┐
│  Layer 4: Authentication                │
│  - JWT verification                    │
│  - User lookup in DB                   │
└─────────────────────────────────────────┘
           ↓
┌─────────────────────────────────────────┐
│  Layer 5: Authorization                 │
│  - Owner-based access control          │
│  - Resource ownership verification     │
└─────────────────────────────────────────┘
```

## Middleware Execution Order

```
1. require('dotenv').config() - Load environment variables
2. helmet() - Set security headers
3. generalLimiter - Rate limiting (global)
4. express.json() - Parse JSON body
5. express.urlencoded() - Parse URL-encoded body
6. cookieParser() - Parse cookies
7. mongoSanitize() - Sanitize NoSQL queries
8. xss() - Sanitize HTML/XSS
9. passport.initialize() - Initialize Passport
10. Route handlers - Process requests
11. 404 handler - Catch undefined routes
12. errorHandler - Centralized error handling (LAST)
```

## Authentication Methods

### JWT Token

```
Header: "Authorization: Bearer eyJhbGc..."
Cookie: token=eyJhbGc... (HTTP-only, Secure, SameSite=Strict)

Payload:
{
  id: "user_id",
  iat: 1234567890,
  exp: 1234654290
}
```

### Google OAuth

```
User clicks "Login with Google"
    ↓
Redirected to Google
    ↓
User authenticates with Google
    ↓
Google redirects to /auth/google/callback
    ↓
Passport deserializes Google profile
    ↓
Find or create user in DB
    ↓
Generate JWT token
    ↓
Respond with token + user
```

## Access Control Logic

### Task Ownership Check

```javascript
// Example: Get task
const task = await Task.findById(taskId);

if (task.userId.toString() !== req.user._id.toString()) {
  throw new AppError("Not authorized", 403);
}

return task;
```

## Error Categories

```
┌─────────────────────────────────────────────┐
│  400 Bad Request                            │
│  - Validation failed                        │
│  - Missing required fields                  │
│  - Invalid input format                     │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  401 Unauthorized                           │
│  - Invalid credentials                      │
│  - Missing/expired token                    │
│  - Invalid JWT                              │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  403 Forbidden                              │
│  - Resource ownership violation             │
│  - Insufficient permissions                 │
│  - Access denied                            │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  404 Not Found                              │
│  - Resource doesn't exist                   │
│  - User not found                           │
│  - Route not found                          │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  429 Too Many Requests                      │
│  - Rate limit exceeded                      │
│  - Too many login attempts                  │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  500 Internal Server Error                  │
│  - Database connection failed               │
│  - Unhandled exception                      │
└─────────────────────────────────────────────┘
```

## Token Lifecycle

```
1. User Registration/Login
   ↓
2. JWT generated with user ID and expiration
   ↓
3. Stored in HTTP-only cookie
   ↓
4. Sent with each protected request
   ↓
5. Verified by verifyToken middleware
   ↓
6. User attached to req.user
   ↓
7. Route handler processes with user context
   ↓
8. When expired: User must login again
   ↓
9. Logout: Cookie cleared
```

## Database Indexing

```
User collection:
- email (unique) - Fast lookup by email
- googleId (unique, sparse) - Fast Google OAuth lookup

Task collection:
- userId + createdAt (compound index)
  - Fast retrieval of user's tasks in chronological order
  - Supports sorting by date
```

## Performance Considerations

1. **Indexing** - Compound index on userId + createdAt for task queries
2. **Pagination** - Could be added for large task lists (not implemented)
3. **Caching** - Could cache user profile (not implemented)
4. **Connection Pooling** - Mongoose handles automatically
5. **Query Optimization** - Select only needed fields with .select()

## Deployment Checklist

- [ ] Set NODE_ENV=production
- [ ] Set strong JWT_SECRET
- [ ] Configure production MongoDB connection
- [ ] Enable HTTPS (secure cookie requires it)
- [ ] Set up proper logging
- [ ] Configure CORS if needed
- [ ] Add request validation library (joi, etc.)
- [ ] Implement API documentation (Swagger)
- [ ] Add unit/integration tests
- [ ] Set up CI/CD pipeline
- [ ] Configure monitoring and alerts
