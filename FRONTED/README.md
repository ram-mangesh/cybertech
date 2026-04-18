# InstaClone - Instagram Clone with React & Spring Boot

A full-featured Instagram clone built with React, Vite, Tailwind CSS, and a Spring Boot backend. Includes all major Instagram features like posts, stories, reels, direct messaging, and more.

## 🎯 Features

### ✅ Implemented
- **Authentication**: JWT-based login/signup with secure password handling
- **User Profiles**: Create, view, and edit user profiles with follow/unfollow functionality
- **Posts**: Create, delete, like, comment, and save posts with image/video support
- **Stories**: Upload and view stories with expiration
- **Reels**: Short-form video content with like and comment functionality
- **Direct Messages**: Real-time messaging between users with chat groups
- **Notifications**: Get notified about likes, comments, and follows
- **Search & Explore**: Discover posts and users
- **Light/Dark Mode**: Full theme support with local storage persistence
- **Responsive Design**: Fully responsive UI for mobile, tablet, and desktop

## 📋 Prerequisites

### Backend
- Java 17+
- Spring Boot 3.0+
- PostgreSQL or MySQL
- Maven

### Frontend
- Node.js 16+ and npm/yarn
- Modern browser with ES6+ support

## 🚀 Backend Setup

### 1. Clone Backend Repository
```bash
cd ~/instagram-clone-backend
```

### 2. Configure Database
Edit `application.properties` or `application.yml`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/instagram_clone
spring.datasource.username=root
spring.datasource.password=your_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.jpa.hibernate.ddl-auto=update
```

### 3. Configure JWT Secret
```properties
jwt.secret=your-very-secure-jwt-secret-key-at-least-32-characters-long!!
jwt.expiration=86400000
```

### 4. Configure CORS
Update `AppConfig.java`:
```java
cors.setAllowedOrigins(Arrays.asList("http://localhost:3000"));
```

### 5. Build and Run Backend
```bash
mvn clean install
mvn spring-boot:run
```

Backend will run on `http://localhost:8080`

## 🎨 Frontend Setup

### 1. Clone Frontend Repository
```bash
cd instagram-clone-frontend
```

### 2. Install Dependencies
```bash
npm install
# or
yarn install
```

### 3. Configure Environment
Create `.env` file:
```bash
cp .env.example .env
```

Edit `.env`:
```env
REACT_APP_API_URL=http://localhost:8080
```

### 4. Start Development Server
```bash
npm run dev
# or
yarn dev
```

Frontend will run on `http://localhost:3000`

## 📁 Project Structure

### Backend Structure
```
src/
├── main/
│   ├── java/com/chat/
│   │   ├── config/          # Security, JWT, CORS configuration
│   │   ├── entity/          # JPA entities (User, Post, Comment, etc.)
│   │   ├── repository/      # Spring Data JPA repositories
│   │   ├── service/         # Business logic interfaces
│   │   ├── serviceimpl/     # Service implementations
│   │   ├── controller/      # REST API endpoints
│   │   ├── request/         # Request DTOs
│   │   ├── response/        # Response DTOs
│   │   └── ChatApplication.java
│   └── resources/
│       └── application.properties
```

### Frontend Structure
```
src/
├── components/           # Reusable components
│   ├── Navbar.jsx
│   ├── Sidebar.jsx
│   ├── PostCard.jsx
│   ├── CreatePostModal.jsx
│   ├── CommentSection.jsx
│   ├── StoryCarousel.jsx
│   ├── EditProfileModal.jsx
│   └── ...
├── context/              # React Context providers
│   ├── AuthContext.jsx
│   └── ThemeContext.jsx
├── pages/                # Page components
│   ├── LandingPage.jsx
│   ├── LoginPage.jsx
│   ├── SignUpPage.jsx
│   ├── HomePage.jsx
│   ├── ExplorePage.jsx
│   ├── MessagesPage.jsx
│   ├── ReelsPage.jsx
│   ├── ProfilePage.jsx
│   ├── SavedPostsPage.jsx
│   └── NotificationsPage.jsx
├── services/             # API service functions
│   └── api.js
├── styles/
│   └── index.css
├── App.jsx
└── main.jsx
```

## 🔑 API Endpoints

### Authentication
- `POST /auth/signup` - Register new user
- `POST /auth/login` - Login user

### Users
- `GET /api/users/:id` - Get user profile
- `GET /api/users/profile` - Get current user
- `PUT /api/users/:id` - Update profile
- `POST /api/users/:userId/follow/:targetUserId` - Follow user
- `DELETE /api/users/:userId/follow/:targetUserId` - Unfollow user
- `GET /api/users/:userId/followers` - Get followers
- `GET /api/users/:userId/following` - Get following
- `GET /api/users/search?q=query` - Search users
- `GET /api/users/:userId/saved-posts` - Get saved posts

### Posts
- `POST /api/posts` - Create post
- `GET /api/posts` - Get all posts (feed)
- `GET /api/posts/:id` - Get post by ID
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id/:userId` - Delete post
- `POST /api/posts/:id/like/:userId` - Like post
- `POST /api/posts/:id/save/:userId` - Save post
- `GET /api/posts/user/:userId` - Get user posts
- `GET /api/posts/trending` - Get trending posts

### Comments
- `POST /api/comments` - Create comment
- `GET /api/posts/:postId/comments` - Get post comments
- `DELETE /api/comments/:id/:userId` - Delete comment
- `POST /api/comments/:id/like/:userId` - Like comment
- `PUT /api/comments/:id` - Update comment

### Messages
- `POST /api/chats` - Create or get chat
- `GET /api/chats/user/:userId` - Get user chats
- `GET /api/chats/:chatId/messages` - Get chat messages
- `POST /api/chats/:chatId/messages` - Send message
- `DELETE /api/messages/:id` - Delete message

### Stories
- `POST /api/stories` - Create story
- `GET /api/stories/user/:userId` - Get user stories
- `GET /api/users/:userId/stories` - Get stories from following
- `DELETE /api/stories/:id/:userId` - Delete story

### Reels
- `POST /api/reels` - Create reel
- `GET /api/reels` - Get all reels
- `GET /api/reels/user/:userId` - Get user reels
- `POST /api/reels/:id/like/:userId` - Like reel
- `POST /api/reels/:id/comments` - Comment on reel

## 🎮 Usage Guide

### Creating a Post
1. Click the `+` button in the navbar
2. Upload an image or video
3. Add a caption (optional)
4. Click "Post"

### Sending a Message
1. Go to Messages page
2. Select an existing chat or create a new one
3. Type your message and press Enter or click Send

### Following a User
1. Go to Explore or visit their profile
2. Click the "Follow" button
3. Their posts will appear in your feed

### Saving a Post
1. Click the bookmark icon on any post
2. View all saved posts in your Saved section

### Switching Themes
1. Click the sun/moon icon in the navbar
2. Your preference is saved automatically

## 🔒 Security Features

- ✅ JWT-based authentication
- ✅ Password encryption with BCrypt
- ✅ CORS protection
- ✅ CSRF protection
- ✅ Input validation and sanitization
- ✅ Secure HTTP-only cookies
- ✅ Rate limiting (to be implemented)

## 📱 Responsive Design

- Mobile (< 768px): Single column layout with hamburger menu
- Tablet (768px - 1024px): Two column layout
- Desktop (> 1024px): Full three column layout with sidebar

## 🎨 Theming

The app supports light and dark modes:
- Light mode: Clean white background with dark text
- Dark mode: Dark background with light text
- Automatic detection based on system preferences
- Manual toggle in navbar
- Persistent storage in localStorage

## 🐛 Common Issues & Solutions

### Backend Connection Failed
```
Error: Cannot connect to localhost:8080
```
**Solution:**
- Ensure backend is running on port 8080
- Check `REACT_APP_API_URL` in `.env`
- Clear browser cache and restart dev server

### Database Connection Error
```
Error: Unknown database 'instagram_clone'
```
**Solution:**
```sql
CREATE DATABASE instagram_clone;
```

### JWT Token Expired
- The app automatically logs out and redirects to login
- Login again to get a new token

### CORS Error
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution:**
- Verify CORS configuration in `AppConfig.java`
- Restart backend server
- Clear browser cache

## 📊 Performance Tips

- **Images**: Compress images before uploading
- **Pagination**: Feed loads 10 posts at a time
- **Lazy Loading**: Images load as you scroll
- **Caching**: Browser caches static assets

## 🚢 Deployment

### Frontend (Vercel/Netlify)
```bash
npm run build
# Deploy dist folder
```

### Backend (Heroku/AWS)
```bash
mvn clean package
# Deploy JAR file
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see LICENSE file for details.

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Contact: support@instaclone.com

## 🙏 Acknowledgments

- React community
- Spring Boot community
- Tailwind CSS
- Lucide React Icons
- Date-fns library

---

**Happy Coding! 🚀**

Built with ❤️ using React, Spring Boot, and Tailwind CSS
