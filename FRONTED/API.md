# 📚 InstaClone - API Documentation

Complete REST API documentation for InstaClone Backend

## 🌐 Base URL
```
https://api.instaclone.com
```

## 🔐 Authentication

All authenticated endpoints require JWT token in header:
```
Authorization: Bearer <jwt_token>
```

---

## 📌 Authentication Endpoints

### Register User
```http
POST /auth/signup
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "gender": "Male"
}
```

**Response (200)**
```json
{
  "tokenS": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "User registered successfully"
}
```

---

### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response (200)**
```json
{
  "tokenS": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "Login successful"
}
```

---

## 👤 User Endpoints

### Get User Profile
```http
GET /api/users/:userId
Authorization: Bearer <token>
```

**Response (200)**
```json
{
  "id": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "profileImage": "https://...",
  "followers": [2, 3, 4],
  "following": [5, 6],
  "gender": "Male"
}
```

---

### Get Current User Profile
```http
GET /api/users/profile
Authorization: Bearer <token>
```

**Response (200)** - Same as above

---

### Update User Profile
```http
PUT /api/users/:userId
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "Johnny",
  "lastName": "Doe",
  "email": "johnny@example.com"
}
```

**Response (200)** - Updated user object

---

### Search Users
```http
GET /api/users/search?q=john
Authorization: Bearer <token>
```

**Response (200)**
```json
[
  {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "profileImage": "https://..."
  }
]
```

---

### Follow User
```http
POST /api/users/:userId/follow/:targetUserId
Authorization: Bearer <token>
```

**Response (200)**
```json
{
  "id": 1,
  "following": [2, 3, 4, 5]
}
```

---

### Unfollow User
```http
DELETE /api/users/:userId/follow/:targetUserId
Authorization: Bearer <token>
```

**Response (200)**
```json
{
  "id": 1,
  "following": [2, 3, 4]
}
```

---

### Get User Followers
```http
GET /api/users/:userId/followers
Authorization: Bearer <token>
```

**Response (200)**
```json
[
  {
    "id": 2,
    "firstName": "Jane",
    "lastName": "Smith",
    "profileImage": "https://..."
  }
]
```

---

### Get User Following
```http
GET /api/users/:userId/following
Authorization: Bearer <token>
```

**Response (200)** - Array of user objects

---

### Get Saved Posts
```http
GET /api/users/:userId/saved-posts
Authorization: Bearer <token>
```

**Response (200)** - Array of post objects

---

## 📝 Post Endpoints

### Create Post
```http
POST /api/posts
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "caption": "Beautiful sunset!",
  "image": <file>,
  "userId": 1
}
```

**Response (201)**
```json
{
  "id": 1,
  "caption": "Beautiful sunset!",
  "image": "https://...",
  "user": { "id": 1, "firstName": "John" },
  "createdAt": "2024-01-15T10:30:00Z",
  "liked": [],
  "comments": []
}
```

---

### Get All Posts (Feed)
```http
GET /api/posts?page=0&limit=10
Authorization: Bearer <token>
```

**Response (200)**
```json
[
  {
    "id": 1,
    "caption": "Beautiful sunset!",
    "image": "https://...",
    "user": { "id": 1, "firstName": "John" },
    "createdAt": "2024-01-15T10:30:00Z",
    "liked": [{ "id": 2, "firstName": "Jane" }],
    "comments": [
      {
        "id": 1,
        "content": "Amazing!",
        "user": { "id": 2, "firstName": "Jane" }
      }
    ]
  }
]
```

---

### Get Post by ID
```http
GET /api/posts/:postId
Authorization: Bearer <token>
```

**Response (200)** - Single post object

---

### Update Post
```http
PUT /api/posts/:postId
Authorization: Bearer <token>
Content-Type: application/json

{
  "caption": "Updated caption"
}
```

**Response (200)** - Updated post object

---

### Delete Post
```http
DELETE /api/posts/:postId/:userId
Authorization: Bearer <token>
```

**Response (200)**
```json
{
  "message": "Post deleted successfully"
}
```

---

### Like Post
```http
POST /api/posts/:postId/like/:userId
Authorization: Bearer <token>
```

**Response (200)** - Updated post with like

---

### Save Post
```http
POST /api/posts/:postId/save/:userId
Authorization: Bearer <token>
```

**Response (200)**
```json
{
  "message": "Post saved successfully"
}
```

---

### Get User Posts
```http
GET /api/posts/user/:userId
Authorization: Bearer <token>
```

**Response (200)** - Array of user posts

---

## 💬 Comment Endpoints

### Create Comment
```http
POST /api/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Amazing photo!",
  "postId": 1,
  "userId": 2
}
```

**Response (201)**
```json
{
  "id": 1,
  "content": "Amazing photo!",
  "user": { "id": 2, "firstName": "Jane" },
  "createdAt": "2024-01-15T10:35:00Z",
  "liked": []
}
```

---

### Get Post Comments
```http
GET /api/posts/:postId/comments
Authorization: Bearer <token>
```

**Response (200)** - Array of comments

---

### Delete Comment
```http
DELETE /api/comments/:commentId/:userId
Authorization: Bearer <token>
```

**Response (200)**
```json
{
  "message": "Comment deleted successfully"
}
```

---

### Like Comment
```http
POST /api/comments/:commentId/like/:userId
Authorization: Bearer <token>
```

**Response (200)** - Updated comment with like

---

## 💌 Message Endpoints

### Create Chat
```http
POST /api/chats
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": 2
}
```

**Response (201)**
```json
{
  "id": 1,
  "chatName": "Chat with Jane",
  "chatImage": "https://...",
  "user": [
    { "id": 1, "firstName": "John" },
    { "id": 2, "firstName": "Jane" }
  ]
}
```

---

### Get User Chats
```http
GET /api/chats/user/:userId
Authorization: Bearer <token>
```

**Response (200)** - Array of chats

---

### Get Chat Messages
```http
GET /api/chats/:chatId/messages
Authorization: Bearer <token>
```

**Response (200)**
```json
[
  {
    "id": 1,
    "content": "Hello!",
    "user": { "id": 1, "firstName": "John" },
    "timestamp": "2024-01-15T10:40:00Z"
  }
]
```

---

### Send Message
```http
POST /api/chats/:chatId/messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Hello Jane!",
  "image": null
}
```

**Response (201)**
```json
{
  "id": 1,
  "content": "Hello Jane!",
  "user": { "id": 1, "firstName": "John" },
  "timestamp": "2024-01-15T10:40:00Z"
}
```

---

## 📖 Story Endpoints

### Create Story
```http
POST /api/stories
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "image": <file>,
  "caption": "Beautiful day!",
  "userId": 1
}
```

**Response (201)**
```json
{
  "id": 1,
  "image": "https://...",
  "caption": "Beautiful day!",
  "user": { "id": 1, "firstName": "John" },
  "timestamp": "2024-01-15T10:45:00Z"
}
```

---

### Get User Stories
```http
GET /api/stories/user/:userId
Authorization: Bearer <token>
```

**Response (200)** - Array of stories

---

### Delete Story
```http
DELETE /api/stories/:storyId/:userId
Authorization: Bearer <token>
```

**Response (200)**
```json
{
  "message": "Story deleted successfully"
}
```

---

## 🎬 Reel Endpoints

### Create Reel
```http
POST /api/reels
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "title": "Amazing dance",
  "video": <file>,
  "userId": 1
}
```

**Response (201)**
```json
{
  "id": 1,
  "title": "Amazing dance",
  "video": "https://...",
  "user": { "id": 1, "firstName": "John" }
}
```

---

### Get All Reels
```http
GET /api/reels?page=0&limit=10
Authorization: Bearer <token>
```

**Response (200)** - Array of reels

---

### Get User Reels
```http
GET /api/reels/user/:userId
Authorization: Bearer <token>
```

**Response (200)** - Array of user reels

---

### Like Reel
```http
POST /api/reels/:reelId/like/:userId
Authorization: Bearer <token>
```

**Response (200)**
```json
{
  "message": "Reel liked successfully"
}
```

---

### Comment on Reel
```http
POST /api/reels/:reelId/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Amazing!",
  "userId": 2
}
```

**Response (201)** - Created comment

---

## ❌ Error Responses

### 400 Bad Request
```json
{
  "error": "Invalid request parameters",
  "message": "Email format is invalid"
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized",
  "message": "Token is missing or invalid"
}
```

### 403 Forbidden
```json
{
  "error": "Forbidden",
  "message": "You don't have permission to perform this action"
}
```

### 404 Not Found
```json
{
  "error": "Not Found",
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal Server Error",
  "message": "Something went wrong"
}
```

---

## 🧪 Testing with cURL

### Login and Get Token
```bash
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

### Get User Profile
```bash
curl -X GET http://localhost:8080/api/users/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Create Post
```bash
curl -X POST http://localhost:8080/api/posts \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "caption=Beautiful sunset!" \
  -F "image=@/path/to/image.jpg" \
  -F "userId=1"
```

---

## 📊 Rate Limiting

- **Free Tier**: 100 requests/minute
- **Premium**: 1000 requests/minute

Headers returned:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705315800
```

---

## 🔄 Pagination

All list endpoints support pagination:

```http
GET /api/posts?page=0&limit=10
```

**Parameters**:
- `page`: Starting page (0-indexed)
- `limit`: Items per page (default: 10, max: 100)

**Response includes**:
```json
{
  "content": [...],
  "page": 0,
  "size": 10,
  "totalElements": 100,
  "totalPages": 10
}
```

---

## 📋 Filtering & Sorting

### Sorting
```http
GET /api/posts?sort=createdAt,desc
```

### Filtering
```http
GET /api/posts?caption=sunset&userId=1
```

---

**Last Updated**: 2024
