# Task Manager REST API

A secure REST API for managing personal tasks with JWT authentication and Google OAuth support, built with Node.js and Express.js.

## Features

- ✅ **JWT Authentication** - Secure login/signup with JWT tokens
- ✅ **Google OAuth** - Sign in with Google using Passport.js
- ✅ **Task Management** - Create, read, update, and delete personal tasks
- ✅ **Owner-Based Access Control** - Users can only access/manage their own tasks
- ✅ **Security Best Practices**:
  - HTTP-only secure cookies for tokens
  - Helmet for secure headers
  - Input sanitization (MongoDB injection & XSS protection)
  - Rate limiting on login/register routes
- ✅ **Centralized Error Handling** - Consistent error responses
- ✅ **Async Wrapper** - Clean async/await error handling with catchAsync utility

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Google OAuth credentials (for Google login)

## Installation

1. **Clone or download the project**

```bash
cd Node_express_js_checkpoint
```

2. **Install dependencies**

```bash
npm install
```

3. **Create `.env` file**

Copy `.env.example` to `.env` and update with your values:

```bash
cp .env.example .env
```

Update these values in `.env`:

- `MONGODB_URI` - Your MongoDB connection string
- `JWT_SECRET` - Your secret key for JWT signing
- `GOOGLE_CLIENT_ID` - From Google Cloud Console
- `GOOGLE_CLIENT_SECRET` - From Google Cloud Console
- `GOOGLE_CALLBACK_URL` - Your callback URL (e.g., http://localhost:3000/auth/google/callback)

## Running the Application

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The server will start on `http://localhost:3000` by default.

## API Endpoints

### Authentication Routes

#### Register User

```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

Response:

```json
{
  "success": true,
  "token": "eyJhbGc...",
  "user": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Login User

```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User

```http
GET /auth/me
Authorization: Bearer <token>
```

#### Logout

```http
GET /auth/logout
Authorization: Bearer <token>
```

#### Google OAuth Callback

```http
POST /auth/google/callback
Content-Type: application/json

{
  "googleId": "...",
  "name": "John Doe",
  "email": "john@example.com"
}
```

### Task Routes (All require authentication)

#### Create Task

```http
POST /tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread"
}
```

#### Get All Tasks

```http
GET /tasks
Authorization: Bearer <token>
```

#### Get Single Task

```http
GET /tasks/:id
Authorization: Bearer <token>
```

#### Update Task

```http
PUT /tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated title",
  "description": "Updated description",
  "completed": true
}
```

#### Delete Task

```http
DELETE /tasks/:id
Authorization: Bearer <token>
```

## Project Structure

```
.
├── config/
│   ├── database.js         # MongoDB connection
│   └── passport.js         # Google OAuth strategy
├── controllers/
│   ├── authController.js   # Auth logic (register, login, etc.)
│   └── taskController.js   # Task CRUD operations
├── middleware/
│   ├── auth.js             # JWT verification middleware
│   └── errorHandler.js     # Centralized error handling
├── models/
│   ├── User.js             # User schema & model
│   └── Task.js             # Task schema & model
├── routes/
│   ├── auth.js             # Auth endpoints
│   └── tasks.js            # Task endpoints
├── utils/
│   ├── AppError.js         # Custom error class
│   └── catchAsync.js       # Async error wrapper
├── server.js               # Main application file
├── package.json            # Dependencies
└── .env.example            # Environment variables template
```

## Security Implementation

### 1. Authentication

- JWT tokens stored in HTTP-only cookies
- Password hashing with bcryptjs
- Token verification on protected routes

### 2. Input Sanitization

- MongoDB injection prevention with `express-mongo-sanitize`
- XSS protection with `xss-clean`
- Input validation in models and controllers

### 3. Rate Limiting

- 5 requests per 15 minutes on `/auth/login` and `/auth/register`
- 100 requests per 15 minutes globally

### 4. Security Headers

- Helmet middleware for HTTP headers

### 5. Access Control

- Users can only access/modify their own tasks
- Owner verification on task operations

## Error Handling

All errors are handled consistently through the `AppError` class and centralized error-handling middleware:

```javascript
// Example error response
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

## Testing with Postman

1. Start the server: `npm run dev`
2. Create a new collection in Postman
3. Use the endpoint examples above
4. After login, use the returned token in the `Authorization` header

## Next Steps

- Add email verification for signup
- Implement refresh tokens
- Add task categories/tags
- Implement task filtering and search
- Add unit and integration tests
- Deploy to cloud platform (Heroku, AWS, etc.)

## License

MIT

## Support

For issues or questions, please check the error messages and ensure all environment variables are correctly set.
