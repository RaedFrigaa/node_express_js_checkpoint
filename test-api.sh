#!/bin/bash

# Task Manager API - Testing Script
# Make sure the server is running on http://localhost:3000

BASE_URL="http://localhost:3000"
TOKEN=""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== Task Manager API Testing ===${NC}\n"

# 1. Health Check
echo -e "${YELLOW}1. Health Check${NC}"
curl -X GET "$BASE_URL/health"
echo -e "\n\n"

# 2. Register User
echo -e "${YELLOW}2. Register New User${NC}"
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }')
echo "$REGISTER_RESPONSE"
TOKEN=$(echo "$REGISTER_RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo -e "Token: $TOKEN\n\n"

# 3. Get Current User
echo -e "${YELLOW}3. Get Current User${NC}"
curl -s -X GET "$BASE_URL/auth/me" \
  -H "Authorization: Bearer $TOKEN"
echo -e "\n\n"

# 4. Create Task
echo -e "${YELLOW}4. Create Task${NC}"
TASK_RESPONSE=$(curl -s -X POST "$BASE_URL/tasks" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Buy groceries",
    "description": "Milk, eggs, bread, butter"
  }')
echo "$TASK_RESPONSE"
TASK_ID=$(echo "$TASK_RESPONSE" | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
echo -e "Task ID: $TASK_ID\n\n"

# 5. Get All Tasks
echo -e "${YELLOW}5. Get All Tasks${NC}"
curl -s -X GET "$BASE_URL/tasks" \
  -H "Authorization: Bearer $TOKEN"
echo -e "\n\n"

# 6. Get Single Task
echo -e "${YELLOW}6. Get Single Task${NC}"
curl -s -X GET "$BASE_URL/tasks/$TASK_ID" \
  -H "Authorization: Bearer $TOKEN"
echo -e "\n\n"

# 7. Update Task
echo -e "${YELLOW}7. Update Task${NC}"
curl -s -X PUT "$BASE_URL/tasks/$TASK_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Buy groceries and cook dinner",
    "completed": false
  }'
echo -e "\n\n"

# 8. Create Another Task
echo -e "${YELLOW}8. Create Another Task${NC}"
curl -s -X POST "$BASE_URL/tasks" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete project",
    "description": "Finish the Node.js API project"
  }'
echo -e "\n\n"

# 9. Get All Tasks Again
echo -e "${YELLOW}9. Get All Tasks Again${NC}"
curl -s -X GET "$BASE_URL/tasks" \
  -H "Authorization: Bearer $TOKEN"
echo -e "\n\n"

# 10. Delete Task
echo -e "${YELLOW}10. Delete Task${NC}"
curl -s -X DELETE "$BASE_URL/tasks/$TASK_ID" \
  -H "Authorization: Bearer $TOKEN"
echo -e "\n\n"

# 11. Logout
echo -e "${YELLOW}11. Logout${NC}"
curl -s -X GET "$BASE_URL/auth/logout" \
  -H "Authorization: Bearer $TOKEN"
echo -e "\n\n"

echo -e "${GREEN}=== Testing Complete ===${NC}"
