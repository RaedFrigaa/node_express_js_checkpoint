# 🚀 Quick Start Guide - Task Manager API

## 5-Minute Setup

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Configure Environment

```bash
cp .env.example .env
```

**Edit `.env` and set:**

```
MONGODB_URI=mongodb://localhost:27017/task-manager
JWT_SECRET=your-super-secret-key-change-this
NODE_ENV=development
```

### Step 3: Start MongoDB (if local)

```bash
# Make sure MongoDB service is running
mongod
```

### Step 4: Run the Server

```bash
npm run dev
```

**You should see:**

```
Server running in development mode on port 3000
MongoDB Connected: localhost
```

## First API Test

### 1. Register a User

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Your Name",
    "email": "you@example.com",
    "password": "password123"
  }'
```

**Response:** Save the `token` from the response

### 2. Create a Task

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Task",
    "description": "Learning Node.js API"
  }'
```

### 3. Get Your Tasks

```bash
curl -X GET http://localhost:3000/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 📚 Recommended Testing Tools

### Postman (GUI)

1. Import `Task_Manager_API.postman_collection.json`
2. Set `base_url` to `http://localhost:3000`
3. After login, copy token to `token` variable
4. Test all endpoints

### Bash Script

```bash
bash test-api.sh
```

## 🔑 Environment Variables

| Variable               | Purpose           | Example                                  |
| ---------------------- | ----------------- | ---------------------------------------- |
| `NODE_ENV`             | Environment       | `development` or `production`            |
| `MONGODB_URI`          | Database          | `mongodb://localhost:27017/task-manager` |
| `JWT_SECRET`           | Token signing key | `your-secret-key-here`                   |
| `JWT_EXPIRE`           | Token expiration  | `7d`                                     |
| `PORT`                 | Server port       | `3000`                                   |
| `GOOGLE_CLIENT_ID`     | Google OAuth      | From Google Cloud Console                |
| `GOOGLE_CLIENT_SECRET` | Google OAuth      | From Google Cloud Console                |

## 📋 Available Endpoints

### 🔐 Authentication

```
POST   /auth/register           Register new user
POST   /auth/login              Login user
GET    /auth/me                 Get current user (protected)
GET    /auth/logout             Logout (protected)
POST   /auth/google/callback    Google OAuth callback
```

### 📝 Tasks (All protected - require token)

```
POST   /tasks                   Create task
GET    /tasks                   Get all user tasks
GET    /tasks/:id               Get single task
PUT    /tasks/:id               Update task
DELETE /tasks/:id               Delete task
```

## 🛡️ Security Features Active

- ✅ JWT authentication with HTTP-only cookies
- ✅ Rate limiting: 5 requests/15min on auth, 100 global
- ✅ XSS protection (xss-clean)
- ✅ NoSQL injection protection (express-mongo-sanitize)
- ✅ Secure HTTP headers (helmet)
- ✅ Password hashing (bcryptjs)

## 🐛 Common Issues

**Issue:** `MongooseError: Cannot connect to MongoDB`

- **Solution:** Make sure MongoDB is running (`mongod`)

**Issue:** `JWT_SECRET not defined`

- **Solution:** Add `JWT_SECRET` to your `.env` file

**Issue:** `Port 3000 already in use`

- **Solution:** Change PORT in `.env` or kill the process: `lsof -i :3000` then `kill -9 PID`

**Issue:** Token not working

- **Solution:** Make sure you're sending it in the `Authorization` header as `Bearer TOKEN`

## 📖 Learn More

- **Full Documentation:** Read [README.md](README.md)
- **Implementation Details:** Check [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)
- **API Examples:** See [Task_Manager_API.postman_collection.json](Task_Manager_API.postman_collection.json)

## ✨ Next Steps

1. ✅ Test all endpoints
2. ✅ Verify authentication flow works
3. ✅ Test task access control (can't see others' tasks)
4. ✅ Try error cases (invalid token, not found, etc.)
5. 📌 Consider: Email verification, refresh tokens, task categories
6. 📌 Deploy to: Heroku, AWS, or your preferred platform

---

**Need help?** Check the full README.md or IMPLEMENTATION_SUMMARY.md
