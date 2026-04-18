# 🚀 InstaClone - Complete Setup Guide

This guide will walk you through setting up the entire Instagram Clone application from scratch.

## 📋 Table of Contents
1. [System Requirements](#system-requirements)
2. [Backend Setup](#backend-setup)
3. [Frontend Setup](#frontend-setup)
4. [Database Setup](#database-setup)
5. [Running the Application](#running-the-application)
6. [Testing](#testing)
7. [Troubleshooting](#troubleshooting)

---

## System Requirements

### Minimum Requirements
- **CPU**: 2-core processor
- **RAM**: 4GB minimum (8GB recommended)
- **Disk Space**: 500MB free space
- **Internet**: Required for dependency downloads

### Software Requirements

#### For Backend
- **Java**: JDK 17 or higher
  ```bash
  java -version  # Check if installed
  ```
  [Download Java](https://www.oracle.com/java/technologies/downloads/)

- **Maven**: 3.6.0 or higher
  ```bash
  mvn -version  # Check if installed
  ```
  [Download Maven](https://maven.apache.org/download.cgi)

- **Database**: MySQL 8.0 or PostgreSQL 12+
  [Download MySQL](https://dev.mysql.com/downloads/mysql/)
  [Download PostgreSQL](https://www.postgresql.org/download/)

#### For Frontend
- **Node.js**: 16+ (comes with npm)
  ```bash
  node -version  # Check if installed
  npm -version
  ```
  [Download Node.js](https://nodejs.org/)

- **Git**: For version control
  ```bash
  git --version
  ```

---

## Backend Setup

### Step 1: Prepare Backend Files

Copy all backend Java files to your Spring Boot project:

```
src/
├── main/
│   └── java/com/chat/
│       ├── config/
│       │   ├── AppConfig.java
│       │   ├── JwtHeader.java
│       │   ├── JwtProvider.java
│       │   └── validator.java
│       ├── entity/
│       │   ├── Userdtls.java
│       │   ├── Postdtls.java
│       │   ├── Commentdtls.java
│       │   ├── Chatdtls.java
│       │   ├── Messdtls.java
│       │   ├── Storydtls.java
│       │   └── Reelsdts.java
│       ├── repository/
│       │   ├── Userrepo.java
│       │   ├── Postrepo.java
│       │   ├── Commentrepo.java
│       │   ├── Chatrepo.java
│       │   ├── Messrepo.java
│       │   ├── Storyrepo.java
│       │   └── Reelsrepo.java
│       ├── service/
│       │   ├── Chatservice.java
│       │   ├── CommentService.java
│       │   ├── CustomerUserService.java
│       │   ├── messservice.java
│       │   ├── PostService.java
│       │   ├── Reelsservice.java
│       │   ├── Storyservice.java
│       │   └── Userservice.java
│       ├── serviceimpl/
│       │   ├── ChatserviceImpl.java
│       │   ├── CommentserviceImpl.java
│       │   ├── messServiceImpl.java
│       │   ├── PostServiceImpl.java
│       │   ├── ReelsServiceImpl.java
│       │   ├── StoryServiceImpl.java
│       │   └── UserserviceImpl.java
│       ├── request/
│       │   ├── Chatreq.java
│       │   └── LoginReuest.java
│       ├── response/
│       │   └── AuthResponse.java
│       └── ChatApplication.java
```

### Step 2: Create Spring Boot Project

```bash
# Using Spring Initializr (Recommended)
1. Go to https://start.spring.io/
2. Select:
   - Project: Maven Project
   - Language: Java
   - Spring Boot: 3.0+
   - JDK: 17
3. Add Dependencies:
   - Spring Web
   - Spring Data JPA
   - MySQL Driver (or PostgreSQL)
   - Spring Security
   - JWT (add manually from pom.xml)
4. Generate and extract
```

Or clone existing Spring Boot project:
```bash
git clone <your-spring-boot-repo>
cd instagram-clone-backend
```

### Step 3: Update pom.xml Dependencies

Add these dependencies to `pom.xml`:

```xml
<!-- JWT -->
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.11.5</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.11.5</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-jackson</artifactId>
    <version>0.11.5</version>
    <scope>runtime</scope>
</dependency>

<!-- Jakarta Servlet -->
<dependency>
    <groupId>jakarta.servlet</groupId>
    <artifactId>jakarta.servlet-api</artifactId>
    <version>6.0.0</version>
</dependency>
```

### Step 4: Configure Database

#### MySQL Setup

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE instagram_clone;
CREATE USER 'instagram_user'@'localhost' IDENTIFIED BY 'password123';
GRANT ALL PRIVILEGES ON instagram_clone.* TO 'instagram_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

#### application.properties Configuration

Create/edit `src/main/resources/application.properties`:

```properties
# Server Configuration
server.port=8080
server.servlet.context-path=/

# Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/instagram_clone
spring.datasource.username=instagram_user
spring.datasource.password=password123
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect
spring.jpa.properties.hibernate.format_sql=true

# JWT Configuration
jwt.secret=myVeryStrongJwtSecretKeyAtLeast32Chars!!
jwt.expiration=86400000

# Logging
logging.level.root=INFO
logging.level.com.chat=DEBUG

# File Upload
spring.servlet.multipart.max-file-size=10MB
spring.servlet.multipart.max-request-size=10MB
```

### Step 5: Build Backend

```bash
cd instagram-clone-backend
mvn clean install
```

### Step 6: Run Backend

```bash
mvn spring-boot:run
```

You should see:
```
Tomcat started on port(s): 8080
Started ChatApplication in X seconds
```

✅ Backend is running on `http://localhost:8080`

---

## Frontend Setup

### Step 1: Create React App with Vite

```bash
# Navigate to your projects folder
cd ~/projects

# Create Vite project
npm create vite@latest instagram-clone-frontend -- --template react

# Navigate to project
cd instagram-clone-frontend
```

### Step 2: Install Dependencies

```bash
npm install
```

This installs all packages from `package.json`:
- react & react-dom
- react-router-dom
- axios
- tailwindcss
- lucide-react
- react-hot-toast
- date-fns
- And more...

### Step 3: Set Up Environment Variables

```bash
# Copy example file
cp .env.example .env

# Edit .env (use your preferred editor)
# Windows: notepad .env
# Mac/Linux: nano .env
```

Content of `.env`:
```env
REACT_APP_API_URL=http://localhost:8080
REACT_APP_APP_NAME=InstaClone
REACT_APP_VERSION=1.0.0
```

### Step 4: Verify Installation

```bash
# Check if all dependencies are installed correctly
npm list

# Should show all packages with versions
```

### Step 5: Start Development Server

```bash
npm run dev
```

You should see:
```
VITE v4.x.x  ready in XXX ms

➜  Local:   http://localhost:5173/
```

✅ Frontend is running on `http://localhost:5173`

---

## Database Setup

### Tables will be automatically created by Hibernate

When you run the backend with `spring.jpa.hibernate.ddl-auto=update`, Hibernate will automatically:
1. Create all entity tables
2. Set up relationships
3. Create indexes

### Initial Data (Optional)

```sql
-- Login to database
mysql -u instagram_user -p instagram_clone

-- Insert test users
INSERT INTO userdtls (first_name, last_name, email, password, gender) VALUES
('John', 'Doe', 'john@example.com', '$2a$10$...', 'Male'),
('Jane', 'Smith', 'jane@example.com', '$2a$10$...', 'Female');

-- Passwords should be bcrypt encrypted (handle in backend)
```

---

## Running the Application

### Start All Services

```bash
# Terminal 1: Start Backend
cd instagram-clone-backend
mvn spring-boot:run
# Backend runs on http://localhost:8080

# Terminal 2: Start Frontend
cd instagram-clone-frontend
npm run dev
# Frontend runs on http://localhost:5173 (or 3000)
```

### Access the Application

1. **Landing Page**: http://localhost:5173/
2. **Sign Up**: http://localhost:5173/signup
3. **Login**: http://localhost:5173/login
4. **Home Feed**: http://localhost:5173/home (after login)

### Default Test Credentials

After running the backend, you can:
1. Create a new account via sign-up
2. Or use existing credentials if you populated the database

---

## Testing

### Backend API Testing

Use **Postman** or **Thunder Client**:

```bash
# 1. Download Postman: https://www.postman.com/downloads/
```

#### Test Login Endpoint
```
POST http://localhost:8080/auth/login
Content-Type: application/json

{
    "email": "john@example.com",
    "password": "password123"
}
```

Expected Response:
```json
{
    "tokenS": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "message": "Login successful"
}
```

### Frontend Testing

Open browser developer tools (F12):
1. **Console**: Check for errors
2. **Network**: Monitor API calls
3. **Application**: Check localStorage for token

---

## Troubleshooting

### 🔴 Backend Won't Start

**Error**: `java: command not found`
```bash
# Solution: Install Java
# Download from https://www.oracle.com/java/technologies/downloads/
# Verify: java -version
```

**Error**: `Maven command not found`
```bash
# Solution: Install Maven
# Follow: https://maven.apache.org/install.html
# Verify: mvn -version
```

**Error**: `Unable to connect to database`
```bash
# Solution: Check MySQL is running
# Windows: Check Services (services.msc)
# Mac: brew services list
# Linux: sudo systemctl status mysql
```

### 🔴 Frontend Won't Start

**Error**: `npm: command not found`
```bash
# Solution: Install Node.js
# Download from https://nodejs.org/
# Verify: node -version
```

**Error**: `Module not found`
```bash
# Solution: Reinstall dependencies
rm -rf node_modules
rm package-lock.json
npm install
```

**Error**: `Port 5173 already in use`
```bash
# Solution: Kill process on that port
# Mac/Linux: lsof -i :5173 | grep LISTEN | awk '{print $2}' | xargs kill
# Windows: netstat -ano | findstr :5173
```

### 🔴 API Connection Error

**Error**: `Cannot reach localhost:8080`
```
# Solution:
1. Verify backend is running
2. Check REACT_APP_API_URL in .env
3. Clear browser cache (Ctrl+Shift+Delete)
4. Restart frontend: npm run dev
```

**Error**: `CORS error`
```
# Solution: Check AppConfig.java
cors.setAllowedOrigins(Arrays.asList("http://localhost:5173"));
# Then restart backend
```

### 🔴 Authentication Issues

**Error**: `Invalid credentials`
```bash
# Solution:
1. Verify email and password are correct
2. Create a new account via signup
3. Check database has the user
```

**Error**: `Token expired`
```
# Solution: 
1. Login again to get new token
2. Token is valid for 24 hours by default
```

---

## 🎯 Next Steps

1. ✅ Read the main [README.md](README.md)
2. ✅ Explore the [API Endpoints](README.md#-api-endpoints)
3. ✅ Create your first post
4. ✅ Follow other users
5. ✅ Customize the app

## 📚 Additional Resources

- [React Documentation](https://react.dev)
- [Spring Boot Guides](https://spring.io/guides)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [JWT Introduction](https://jwt.io/introduction)

---

## 💬 Need Help?

1. Check the [Troubleshooting](#troubleshooting) section
2. Review backend and frontend logs
3. Open an issue on GitHub
4. Contact support

**Happy Coding! 🚀**
