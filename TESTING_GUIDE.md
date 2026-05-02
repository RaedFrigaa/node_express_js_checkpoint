# Testing & Validation Guide

## 🧪 Complete Test Scenarios

### Scenario 1: User Registration and Login

#### Test Case 1.1: Successful Registration

```bash
# Request
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securePassword123"
  }'

# Expected Response (201)
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

#### Test Case 1.2: Duplicate Email Registration

```bash
# Request (email already exists)
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Duplicate",
    "email": "john@example.com",
    "password": "password123"
  }'

# Expected Response (400)
{
  "success": false,
  "message": "email already exists"
}
```

#### Test Case 1.3: Missing Required Fields

```bash
# Request (missing password)
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John",
    "email": "john@example.com"
  }'

# Expected Response (400)
{
  "success": false,
  "message": "Please provide name, email and password"
}
```

#### Test Case 1.4: Valid Login

```bash
# Request
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securePassword123"
  }'

# Expected Response (200)
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  }
}

# Note: Check browser cookies for 'token' (HTTP-only)
```

#### Test Case 1.5: Invalid Credentials

```bash
# Request (wrong password)
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "wrongPassword"
  }'

# Expected Response (401)
{
  "success": false,
  "message": "Invalid credentials"
}
```

---

### Scenario 2: Task Management (Authenticated)

#### Test Case 2.1: Create Task (Success)

```bash
# Assuming TOKEN is from login
TOKEN="eyJhbGciOiJIUzI1NiIs..."

curl -X POST http://localhost:3000/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Buy groceries",
    "description": "Milk, eggs, bread, butter"
  }'

# Expected Response (201)
{
  "success": true,
  "task": {
    "_id": "507f1f77bcf86cd799439012",
    "title": "Buy groceries",
    "description": "Milk, eggs, bread, butter",
    "completed": false,
    "userId": "507f1f77bcf86cd799439011",
    "createdAt": "2024-01-15T10:35:00Z",
    "updatedAt": "2024-01-15T10:35:00Z"
  }
}
```

#### Test Case 2.2: Create Task Without Authentication

```bash
# Request (no token)
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Test"}'

# Expected Response (401)
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

#### Test Case 2.3: Create Task Missing Title

```bash
# Request (missing title)
curl -X POST http://localhost:3000/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"description": "No title"}'

# Expected Response (400)
{
  "success": false,
  "message": "Please provide a task title"
}
```

#### Test Case 2.4: Get All User Tasks

```bash
TOKEN="eyJhbGciOiJIUzI1NiIs..."

curl -X GET http://localhost:3000/tasks \
  -H "Authorization: Bearer $TOKEN"

# Expected Response (200)
{
  "success": true,
  "count": 2,
  "tasks": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "title": "Buy groceries",
      "description": "Milk, eggs, bread, butter",
      "completed": false,
      "userId": "507f1f77bcf86cd799439011",
      "createdAt": "2024-01-15T10:35:00Z"
    },
    {
      "_id": "507f1f77bcf86cd799439013",
      "title": "Complete project",
      "description": "Finish the API",
      "completed": false,
      "userId": "507f1f77bcf86cd799439011",
      "createdAt": "2024-01-15T10:40:00Z"
    }
  ]
}
```

#### Test Case 2.5: Get Single Task (Success)

```bash
TASK_ID="507f1f77bcf86cd799439012"

curl -X GET http://localhost:3000/tasks/$TASK_ID \
  -H "Authorization: Bearer $TOKEN"

# Expected Response (200)
{
  "success": true,
  "task": {
    "_id": "507f1f77bcf86cd799439012",
    "title": "Buy groceries",
    "description": "Milk, eggs, bread, butter",
    "completed": false,
    "userId": "507f1f77bcf86cd799439011",
    "createdAt": "2024-01-15T10:35:00Z"
  }
}
```

#### Test Case 2.6: Get Single Task (Not Found)

```bash
INVALID_ID="507f1f77bcf86cd799999999"

curl -X GET http://localhost:3000/tasks/$INVALID_ID \
  -H "Authorization: Bearer $TOKEN"

# Expected Response (404)
{
  "success": false,
  "message": "Task not found"
}
```

#### Test Case 2.7: Update Task (Success)

```bash
TASK_ID="507f1f77bcf86cd799439012"

curl -X PUT http://localhost:3000/tasks/$TASK_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Buy groceries and cook",
    "completed": true
  }'

# Expected Response (200)
{
  "success": true,
  "task": {
    "_id": "507f1f77bcf86cd799439012",
    "title": "Buy groceries and cook",
    "description": "Milk, eggs, bread, butter",
    "completed": true,
    "userId": "507f1f77bcf86cd799439011",
    "updatedAt": "2024-01-15T10:45:00Z"
  }
}
```

#### Test Case 2.8: Delete Task (Success)

```bash
TASK_ID="507f1f77bcf86cd799439012"

curl -X DELETE http://localhost:3000/tasks/$TASK_ID \
  -H "Authorization: Bearer $TOKEN"

# Expected Response (200)
{
  "success": true,
  "message": "Task deleted successfully"
}
```

---

### Scenario 3: Access Control & Security

#### Test Case 3.1: Owner-Based Access (Unauthorized)

```bash
# Create task with User A's token
TOKEN_A="user_a_token..."
curl -X POST http://localhost:3000/tasks \
  -H "Authorization: Bearer $TOKEN_A" \
  -H "Content-Type: application/json" \
  -d '{"title": "User A Task"}'

# Note the TASK_ID: "507f1f77bcf86cd799439014"

# Try to access with User B's token
TOKEN_B="user_b_token..."
curl -X GET http://localhost:3000/tasks/507f1f77bcf86cd799439014 \
  -H "Authorization: Bearer $TOKEN_B"

# Expected Response (403)
{
  "success": false,
  "message": "Not authorized to access this task"
}
```

#### Test Case 3.2: Owner-Based Update (Unauthorized)

```bash
# Try to update User A's task with User B's token
TOKEN_B="user_b_token..."
TASK_ID="507f1f77bcf86cd799439014"

curl -X PUT http://localhost:3000/tasks/$TASK_ID \
  -H "Authorization: Bearer $TOKEN_B" \
  -H "Content-Type: application/json" \
  -d '{"title": "Hacked!"}'

# Expected Response (403)
{
  "success": false,
  "message": "Not authorized to update this task"
}
```

#### Test Case 3.3: Owner-Based Delete (Unauthorized)

```bash
# Try to delete User A's task with User B's token
TOKEN_B="user_b_token..."
TASK_ID="507f1f77bcf86cd799439014"

curl -X DELETE http://localhost:3000/tasks/$TASK_ID \
  -H "Authorization: Bearer $TOKEN_B"

# Expected Response (403)
{
  "success": false,
  "message": "Not authorized to delete this task"
}
```

#### Test Case 3.4: Invalid Token Format

```bash
curl -X GET http://localhost:3000/tasks \
  -H "Authorization: InvalidTokenFormat"

# Expected Response (401)
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

#### Test Case 3.5: Expired Token

```bash
# Token that has expired
EXPIRED_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X GET http://localhost:3000/tasks \
  -H "Authorization: Bearer $EXPIRED_TOKEN"

# Expected Response (401)
{
  "success": false,
  "message": "Token expired"
}
```

---

### Scenario 4: Rate Limiting

#### Test Case 4.1: Rate Limit Exceeded

```bash
# Make 6 login attempts rapidly (limit is 5 per 15 min)
for i in {1..6}; do
  curl -X POST http://localhost:3000/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"test"}' \
    -w "\nAttempt $i\n"
done

# Expected on 6th attempt (429)
{
  "success": false,
  "message": "Too many login attempts, please try again later"
}
```

---

### Scenario 5: Input Sanitization

#### Test Case 5.1: XSS Protection

```bash
# Attempt to inject script in task title
TOKEN="eyJhbGciOiJIUzI1NiIs..."

curl -X POST http://localhost:3000/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "<img src=x onerror=\"alert(1)\">",
    "description": "XSS attempt"
  }'

# Expected: Script should be sanitized, task created safely
# Title stored as plain text, not executable HTML
```

#### Test Case 5.2: NoSQL Injection Protection

```bash
# Attempt NoSQL injection in email field
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": {"$ne": null},
    "password": "anything"
  }'

# Expected: Should be sanitized, normal validation applies
# Response (400)
{
  "success": false,
  "message": "Invalid credentials"
}
```

---

## ✅ Validation Checklist

Use this checklist to verify all features work:

### Authentication Features

- [ ] User can register with valid data
- [ ] Duplicate email rejected
- [ ] Missing fields rejected
- [ ] Password is hashed (not stored plaintext)
- [ ] User can login with correct credentials
- [ ] Wrong password rejected
- [ ] JWT token returned on login
- [ ] Token stored in HTTP-only cookie
- [ ] Can get current user with valid token
- [ ] Logout clears cookie
- [ ] Expired token rejected

### Task Management

- [ ] Authenticated user can create task
- [ ] Unauthenticated request rejected
- [ ] Task title is required
- [ ] User can get all their tasks
- [ ] Tasks sorted by creation date (newest first)
- [ ] Can get single task by ID
- [ ] Non-existent task returns 404
- [ ] Can update own task
- [ ] Can delete own task

### Access Control

- [ ] User A cannot see User B's tasks
- [ ] User A cannot update User B's task
- [ ] User A cannot delete User B's task
- [ ] Proper 403 responses for unauthorized access

### Security

- [ ] Rate limiting blocks after 5 login attempts
- [ ] XSS attempts are sanitized
- [ ] NoSQL injection attempts are blocked
- [ ] Security headers present (Helmet)
- [ ] Cookies are HTTP-only
- [ ] CORS properly configured (if needed)

### Error Handling

- [ ] All errors return JSON format
- [ ] Proper status codes (400, 401, 403, 404, 500)
- [ ] Error messages are descriptive
- [ ] Stack trace shown only in development
- [ ] Unhandled errors don't crash server

---

## 📊 Performance Testing

### Test Concurrent Requests

```bash
# Make 50 concurrent requests
for i in {1..50}; do
  curl -s http://localhost:3000/health &
done
wait

# Should handle without crashing
# Check response time in logs
```

### Test Large Task List

```bash
# Create 1000 tasks
TOKEN="..."
for i in {1..1000}; do
  curl -s -X POST http://localhost:3000/tasks \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"title\": \"Task $i\"}" &

  # Batch requests in groups of 10
  if (( i % 10 == 0 )); then
    wait
  fi
done

# Then test retrieval
time curl -s -X GET http://localhost:3000/tasks \
  -H "Authorization: Bearer $TOKEN" | wc -l
```

---

## 🐛 Debugging Tips

1. **Check MongoDB Connection**

   ```bash
   # Look for "MongoDB Connected: localhost" in logs
   ```

2. **Verify Environment Variables**

   ```bash
   # Check if JWT_SECRET is set
   node -e "console.log(process.env.JWT_SECRET)"
   ```

3. **Debug Token Issues**

   ```bash
   # Decode JWT at jwt.io to inspect payload
   ```

4. **Monitor Rate Limiter**

   ```bash
   # Check IP being blocked:
   curl -i http://localhost:3000/auth/login  # See headers
   ```

5. **Enable Request Logging**
   ```bash
   # Add logging middleware to see all requests
   app.use((req, res, next) => {
     console.log(`${req.method} ${req.path}`);
     next();
   });
   ```
