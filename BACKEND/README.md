# InstaClone - Spring Boot Backend

Complete Spring Boot backend for the Instagram Clone application with JWT authentication, MySQL database, and full REST API.

## 📋 Table of Contents
- [Prerequisites](#prerequisites)
- [Database Setup](#database-setup)
- [Project Configuration](#project-configuration)
- [Building and Running](#building-and-running)
- [API Endpoints](#api-endpoints)
- [Project Structure](#project-structure)
- [Features](#features)
- [Security](#security)
- [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software
- **Java 17 or higher** - [Download](https://www.oracle.com/java/technologies/downloads/)
- **Maven 3.6 or higher** - [Download](https://maven.apache.org/download.cgi)
- **MySQL 8.0 or higher** - [Download](https://dev.mysql.com/downloads/mysql/)
- **Git** (optional) - [Download](https://git-scm.com/)

### Verify Installation
```bash
java -version      # Should be 17+
mvn --version      # Should be 3.6+
mysql --version    # Should be 8.0+
```

## Database Setup

### Step 1: Start MySQL
```bash
# Windows
mysql -u root -p

# macOS/Linux
mysql -u root -p
```

### Step 2: Create Database and User
```sql
CREATE DATABASE instagram_clone;

CREATE USER 'instagram_user'@'localhost' IDENTIFIED BY 'password123';

GRANT ALL PRIVILEGES ON instagram_clone.* TO 'instagram_user'@'localhost';

FLUSH PRIVILEGES;

EXIT;
```

### Step 3: Verify Connection
```bash
mysql -u instagram_user -p instagram_clone
# Enter password: password123
# Should connect successfully
```

## Project Configuration

### application.properties
The file `src/main/resources/application.properties` contains all configuration:

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/instagram_clone
spring.datasource.username=instagram_user
spring.datasource.password=password123

# JWT
jwt.secret=myVeryStrongJwtSecretKeyAtLeast32Chars!!
jwt.expiration=86400000

# Server
server.port=8080
```

### Change Database Credentials
Edit `src/main/resources/application.properties`:
```properties
spring.datasource.username=your_username
spring.datasource.password=your_password
```

### Change JWT Secret
Edit `src/main/resources/application.properties`:
```properties
jwt.secret=your-very-secure-secret-key-at-least-32-chars
```

### Change Server Port
Edit `src/main/resources/application.properties`:
```properties
server.port=9090  # Default is 8080
```

## Building and Running

### Build the Project
```bash
# Navigate to backend directory
cd instaclone-backend

# Clean and build
mvn clean install

# This will download all dependencies and compile the project
```

### Run the Application
```bash
# Using Maven
mvn spring-boot:run

# Or run the JAR file
java -jar target/instagram-clone-1.0.0.jar
```

### Expected Output
```
Started InstagramCloneApplication in X seconds (JVM running for Y seconds)
```

### Verify Backend is Running
```bash
# In another terminal
curl http://localhost:8080/api/users
```

## API Endpoints

### Authentication (Public)
```
POST   /auth/signup          - Register new user
POST   /auth/login           - Login user
```

### Users (Protected)
```
GET    /api/users/{userId}                 - Get user profile
PUT    /api/users/{userId}                 - Update profile
POST   /api/users/{userId}/follow/{targetUserId}     - Follow user
DELETE /api/users/{userId}/follow/{targetUserId}     - Unfollow user
GET    /api/users/search?q=query           - Search users
GET    /api/users                          - Get all users
```

### Posts (Protected)
```
POST   /api/posts                          - Create post
GET    /api/posts                          - Get all posts
GET    /api/posts/{postId}                 - Get post details
GET    /api/posts/user/{userId}            - Get user posts
PUT    /api/posts/{postId}                 - Update post
DELETE /api/posts/{postId}/{userId}        - Delete post
POST   /api/posts/{postId}/like/{userId}   - Like post
POST   /api/posts/{postId}/save/{userId}   - Save post
```

### Comments (Protected)
```
POST   /api/comments                       - Create comment
GET    /api/posts/{postId}/comments        - Get comments
DELETE /api/comments/{commentId}/{userId}  - Delete comment
POST   /api/comments/{commentId}/like/{userId} - Like comment
```

### See API.md for complete documentation

## Project Structure

```
instaclone-backend/
├── src/
│   ├── main/
│   │   ├── java/com/chat/
│   │   │   ├── config/          # Security & JWT
│   │   │   │   ├── AppConfig.java
│   │   │   │   ├── JwtProvider.java
│   │   │   │   ├── JwtValidator.java
│   │   │   │   └── JwtHeader.java
│   │   │   │
│   │   │   ├── entity/          # JPA Entities
│   │   │   │   ├── Userdtls.java
│   │   │   │   ├── Postdtls.java
│   │   │   │   ├── Commentdtls.java
│   │   │   │   ├── Chatdtls.java
│   │   │   │   ├── Messdtls.java
│   │   │   │   ├── Storydtls.java
│   │   │   │   └── Reelsdts.java
│   │   │   │
│   │   │   ├── repository/      # Data Access Layer
│   │   │   │   ├── Userrepo.java
│   │   │   │   ├── Postrepo.java
│   │   │   │   ├── Commentrepo.java
│   │   │   │   ├── Chatrepo.java
│   │   │   │   ├── Messrepo.java
│   │   │   │   ├── Storyrepo.java
│   │   │   │   └── Reelsrepo.java
│   │   │   │
│   │   │   ├── service/         # Service Interfaces
│   │   │   │   ├── Userservice.java
│   │   │   │   ├── PostService.java
│   │   │   │   ├── CommentService.java
│   │   │   │   ├── Chatservice.java
│   │   │   │   ├── messservice.java
│   │   │   │   ├── Storyservice.java
│   │   │   │   ├── Reelsservice.java
│   │   │   │   └── CustomerUserService.java
│   │   │   │
│   │   │   ├── serviceimpl/     # Service Implementations
│   │   │   │   ├── UserserviceImpl.java
│   │   │   │   ├── PostServiceImpl.java
│   │   │   │   ├── CommentserviceImpl.java
│   │   │   │   ├── ChatserviceImpl.java
│   │   │   │   ├── messServiceImpl.java
│   │   │   │   ├── StoryServiceImpl.java
│   │   │   │   └── ReelsServiceImpl.java
│   │   │   │
│   │   │   ├── controller/      # REST Endpoints
│   │   │   │   ├── AuthController.java
│   │   │   │   ├── UserController.java
│   │   │   │   └── PostController.java
│   │   │   │
│   │   │   ├── request/         # Request DTOs
│   │   │   │   └── LoginRequest.java
│   │   │   │
│   │   │   ├── response/        # Response DTOs
│   │   │   │   └── AuthResponse.java
│   │   │   │
│   │   │   └── InstagramCloneApplication.java  # Main class
│   │   │
│   │   └── resources/
│   │       └── application.properties
│   │
│   └── test/
│
├── pom.xml                      # Maven configuration
├── README.md                    # This file
└── BACKEND_SETUP.md            # Setup instructions
```

## Features

✅ **Authentication**
- User registration with email
- Secure login with JWT token
- Password encryption with BCrypt
- Token validation and refresh

✅ **User Management**
- User profiles
- Profile updates
- Follow/unfollow system
- User search
- User discovery

✅ **Social Features**
- Create posts with images/videos
- Like and comment on posts
- Save posts
- Delete posts
- Post feed

✅ **Messaging**
- Direct messaging
- Group chats
- Message history
- Chat management

✅ **Stories & Reels**
- Create stories
- Create reels
- View stories/reels
- Delete stories/reels

## Security

### JWT Authentication
- Token-based authentication
- Stateless sessions
- 24-hour token expiration
- Automatic token validation

### Password Security
- BCrypt encryption
- Never stored in plain text
- Secure password validation

### CORS Protection
- Configured origins
- Allowed methods and headers
- Request validation

### CSRF Protection
- Disabled for stateless API
- Token validation on mutations

## Troubleshooting

### Problem: Database Connection Failed
```
Error: Access denied for user 'instagram_user'
```
**Solution:**
1. Verify MySQL is running
2. Check database credentials in application.properties
3. Ensure database and user exist
4. Test connection: `mysql -u instagram_user -p instagram_clone`

### Problem: Port 8080 Already in Use
```
Error: Address already in use: bind
```
**Solution:**
1. Change port in application.properties: `server.port=9090`
2. Or kill process on port 8080

### Problem: Maven Build Failed
```
Error: [ERROR] Failed to execute goal org.apache.maven.plugins
```
**Solution:**
```bash
mvn clean
mvn install -DskipTests
```

### Problem: Java Version Error
```
Error: Unsupported class-file format
```
**Solution:**
- Ensure Java 17+: `java -version`
- Set JAVA_HOME environment variable
- Update pom.xml if using older Java

### Problem: No tables created
```
Error: Table 'instagram_clone.userdtls' doesn't exist
```
**Solution:**
1. Hibernate will auto-create tables
2. Check spring.jpa.hibernate.ddl-auto=update in application.properties
3. Check logs for any errors

## Frontend Integration

Connect your React frontend to this backend:

```javascript
// In frontend .env file
REACT_APP_API_URL=http://localhost:8080
```

### API Request Example
```javascript
// Sign up
const response = await axios.post('http://localhost:8080/auth/signup', {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  password: 'Password123',
  gender: 'Male'
});

// Login
const response = await axios.post('http://localhost:8080/auth/login', {
  email: 'john@example.com',
  password: 'Password123'
});

// Use token in requests
const config = {
  headers: {
    Authorization: `Bearer ${token}`
  }
};
axios.get('http://localhost:8080/api/users/1', config);
```

## Deployment

### Docker
```dockerfile
FROM openjdk:17
COPY target/instagram-clone-1.0.0.jar app.jar
ENTRYPOINT ["java","-jar","app.jar"]
```

### Heroku
```bash
git push heroku main
```

### AWS
```bash
java -jar target/instagram-clone-1.0.0.jar
```

## Support

- Check application logs for errors
- Review API documentation
- Check database configuration
- Verify JWT configuration

## License

MIT License - See LICENSE file

## Version

**Version:** 1.0.0  
**Status:** Production Ready  
**Last Updated:** 2024
